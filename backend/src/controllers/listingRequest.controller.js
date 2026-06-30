import { ListingRequest } from "../models/listingRequest.model.js";
import Listing from "../models/listing.model.js";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { sendNotification } from "../utils/notify.js";
import { io, users } from "../socket.js";

// Create a listing request
export const createListingRequest = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { receiverId, listingId } = req.body;

    if (!receiverId || !listingId) {
      return res.status(400).json({ message: "receiverId and listingId are required" });
    }

    if (senderId.toString() === receiverId) {
      return res.status(400).json({ message: "You cannot invite yourself" });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(444).json({ message: "Receiver user not found" });
    }

    const listing = await Listing.findById(listingId).populate("partnerId", "name");
    if (!listing) {
      return res.status(444).json({ message: "Listing not found" });
    }

    const existing = await ListingRequest.findOne({ senderId, receiverId, listingId, status: "pending" });
    if (existing) {
      return res.status(409).json({ message: "Invitation request is already pending" });
    }

    const request = await ListingRequest.create({ senderId, receiverId, listingId });

    const sender = await User.findById(senderId).select("firstname lastname");
    const partnerName = listing.partnerId?.name || "Special Deal";
    const listingDesc = listing.overview ? (listing.overview.length > 40 ? listing.overview.substring(0, 40) + "..." : listing.overview) : (listing.category || "Travel Deal");
    const displayTitle = `${partnerName} - ${listingDesc}`;

    await sendNotification(
      io,
      users,
      receiverId,
      "listing_invite",
      `${sender.firstname} ${sender.lastname} invited you to join them for "${displayTitle}"!`,
      { listingId, listingRequestId: request._id, status: "pending", senderName: `${sender.firstname} ${sender.lastname}` },
      "listings"
    );

    return res.status(201).json({
      success: true,
      message: "Invitation sent successfully",
      data: request
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Update request status (accept or reject)
export const updateListingRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const receiverId = req.user._id;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const request = await ListingRequest.findOne({ _id: id, receiverId });
    if (!request) {
      return res.status(404).json({ message: "Invitation request not found" });
    }

    request.status = status;
    await request.save();

    // Update status in the corresponding notification's metadata
    await Notification.updateMany(
      { "meta.listingRequestId": id },
      { $set: { "meta.status": status } }
    );

    const receiver = await User.findById(receiverId).select("firstname lastname");
    const listing = await Listing.findById(request.listingId).populate("partnerId", "name");
    const partnerName = listing?.partnerId?.name || "Special Deal";
    const listingDesc = listing?.overview ? (listing.overview.length > 40 ? listing.overview.substring(0, 40) + "..." : listing.overview) : "Travel Deal";
    const displayTitle = `${partnerName} - ${listingDesc}`;

    const msg = status === "accepted"
      ? `${receiver.firstname} ${receiver.lastname} accepted your invite to "${displayTitle}"!`
      : `${receiver.firstname} ${receiver.lastname} declined your invite to "${displayTitle}".`;

    await sendNotification(
      io,
      users,
      request.senderId.toString(),
      "listing_invite_response",
      msg,
      { listingId: request.listingId, listingRequestId: id, status },
      "listings"
    );

    return res.status(200).json({
      success: true,
      message: `Invitation ${status} successfully`,
      data: request
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Get listing requests where current user is sender or receiver
export const getMyListingRequests = async (req, res) => {
  try {
    const userId = req.user._id;
    const requests = await ListingRequest.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    })
      .populate("senderId", "firstname lastname profilephoto")
      .populate("receiverId", "firstname lastname profilephoto")
      .populate("listingId", "overview category listingImage");

    return res.status(200).json({
      success: true,
      data: requests
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

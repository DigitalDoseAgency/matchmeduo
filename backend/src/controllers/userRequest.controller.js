import { UserRequest } from "../models/userRequest.model.js";
import { User } from "../models/user.model.js";
import { sendNotification } from "../utils/notify.js";
import { io, users } from "../socket.js";

export const createRequest = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { receiverId } = req.body;

    if (!receiverId) {
      return res.status(400).json({ message: "receiverId is required" });
    }

    if (senderId.toString() === receiverId) {
      return res
        .status(400)
        .json({ message: "You cannot send a request to yourself" });
    }

    const existing = await UserRequest.findOne({ senderId, receiverId });
    if (existing) {
      return res.status(409).json({ message: "Request already sent" });
    }

    const request = await UserRequest.create({ senderId, receiverId });

    const sender = await User.findById(senderId).select("firstname lastname");
    await sendNotification(
      io,
      users,
      receiverId,
      "buddy_request",
      `${sender.firstname} ${sender.lastname} sent you a buddy request!`,
      { senderId },
    );

    return res
      .status(201)
      .json({ message: "Request sent successfully", data: request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSpecificUserRequests = async (req, res) => {
  try {
    const receiverId = req.params.id;
    const requests = await UserRequest.find({ receiverId }).populate(
      "senderId",
      "firstname lastname profilephoto country shortbio",
    );
    return res.status(200).json({ data: requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const receiverId = req.user._id;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const request = await UserRequest.findOne({ _id: id, receiverId });
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    const receiver =
      await User.findById(receiverId).select("firstname lastname");
    if (status === "accepted") {
      const user = await User.findByIdAndUpdate(receiverId, {
        $addToSet: { followers: request.senderId },
      });
      await User.findByIdAndUpdate(request.senderId, {
        $addToSet: { following: receiverId },
      });
      await UserRequest.findByIdAndDelete(id);

      await sendNotification(
        io,
        users,
        request.senderId.toString(),
        "buddy_request",
        `${receiver.firstname} ${receiver.lastname} accepted your buddy request!`,
        { receiverId },
      );

      return res.status(200).json({ message: "Request accepted", data: user });
    } else {
      await sendNotification(
        io,
        users,
        request.senderId.toString(),
        "buddy_request",
        `${receiver.firstname} ${receiver.lastname} Rejected your buddy request!`,
        { receiverId },
      );
    }

    request.status = "rejected";
    await request.save();
    return res.status(200).json({ message: "Request rejected" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

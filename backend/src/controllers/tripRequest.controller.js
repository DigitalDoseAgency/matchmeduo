import { TripRequest } from "../models/tripRequest.model.js";
import { User } from "../models/user.model.js";
import { Trip } from "../models/trip.model.js";
import { sendNotification } from "../utils/notify.js";
import { io, users } from "../socket.js";

const createTripRequest = async (req, res) => {
  try {
    const { tripId } = req.body;
    const requesterId = req.user._id;

    const tripRequest = await TripRequest.create({
      tripId,
      requesterId,
    });

    const tripRequestDetails = await tripRequest.populate(
      "requesterId",
      "firstname lastname",
    );
    const tripOwner = await Trip.findById(tripRequest.tripId);
    if (!tripOwner) {
      return res.status(404).json({ success: false, message: "Trip not found" });
    }
    await sendNotification(
      io,
      users,
      tripOwner.userId.toString(),
      "trip_request",
      `${tripRequestDetails.requesterId.firstname} ${tripRequestDetails.requesterId.lastname} sent you a trip request on ${
        tripOwner.tripName
      }!`,
      { requesterId },
    );

    return res
      .status(201)
      .json({ success: true, data: tripRequest, message: "Trip request send" });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
const getTripRequestsbyTripId = async (req, res) => {
  try {
    const { tripId } = req.params;
    const tripRequests = await TripRequest.find({ tripId }).populate(
      "requesterId",
      "firstname lastname profilephoto",
    );

    return res.status(200).json({ success: true, data: tripRequests });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const updateTripRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const tripRequest = await TripRequest.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    ).populate("tripId", "userId tripName");
    console.log(tripRequest);

    if (!tripRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Trip request not found" });
    }
    const tripIdObj = tripRequest.tripId || {};
    if (status === "accepted") {
      const tripOwnerId = tripIdObj.userId;
      const requesterId = tripRequest.requesterId;
      if (tripOwnerId && requesterId) {
        await User.findByIdAndUpdate(tripOwnerId, {
          $addToSet: { following: requesterId },
        });
        await User.findByIdAndUpdate(requesterId, {
          $addToSet: { followers: tripOwnerId },
        });
      }
    }
    await sendNotification(
      io,
      users,
      tripRequest.requesterId.toString(),
      "trip_request",
      `Your request to join ${tripIdObj.tripName || "the trip"} is ${status}!`,
      { tripRequestId: tripRequest._id },
    );
    return res.json({ message: `Request ${status}` });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export { createTripRequest, getTripRequestsbyTripId, updateTripRequestStatus };

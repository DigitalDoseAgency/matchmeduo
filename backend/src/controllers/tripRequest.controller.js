import { TripRequest } from "../models/tripRequest.model.js";
import { User } from "../models/user.model.js";

const createTripRequest = async (req, res) => {
  try {
    const { tripId } = req.body;
    const requesterId = req.user._id;

    const tripRequest = await TripRequest.create({
      tripId,
      requesterId,
    });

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
    // const { requestId } = req.params;
    const { status, requestId } = req.body;

    const tripRequest = await TripRequest.findByIdAndUpdate(
      requestId,
      { status },
      { new: true },
    ).populate("tripId");

    if (!tripRequest) {
      return res
        .status(404)
        .json({ success: false, message: "Trip request not found" });
    }
    if (status === "accepted") {
      const tripOwnerId = tripRequest.tripId.userId;
      const requesterId = tripRequest.requesterId;
      console.log(tripOwnerId, requesterId);
      await User.findByIdAndUpdate(tripOwnerId, {
        $addToSet: { following: requesterId },
      });
      await User.findByIdAndUpdate(requesterId, {
        $addToSet: { followers: tripOwnerId },
      });
    }

    return res.json({ message: `Request ${status}` });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

export { createTripRequest, getTripRequestsbyTripId, updateTripRequestStatus };

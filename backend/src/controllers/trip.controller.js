import { Trip } from "../models/trip.model.js";
import { TripRequest } from "../models/tripRequest.model.js";

export const createTrip = async (req, res) => {
  try {
    const tripData = { ...req.body, userId: req.user._id };
    // console.log("Trip Data:", tripData);
    const trip = new Trip(tripData);
    await trip.save();
    res.status(201).json({ message: "Trip created successfully", trip });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Error creating trip", error: error.message });
  }
};

export const getAllTrips = async (req, res) => {
  try {
    const trips = await Trip.find()
      .populate("userId", "firstname lastname country")
      .sort({ createdAt: -1 });
    res.json({ data: trips });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching all trips", error: error.message });
  }
};

export const getTripById = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.json({ trip });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching trip", error: error.message });
  }
};
export const updateTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body.formData;
    const trip = await Trip.findByIdAndUpdate(id, updatedData, {
      new: true,
    });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.json({ message: "Trip updated successfully", trip });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Error updating trip", error: error.message });
  }
};
export const addTravelBuddy = async (req, res) => {
  try {
    const { tripId, userId } = req.body;
    const trip = await Trip.updateOne(
      { _id: tripId },
      { $set: { travelbuddy: userId } },
    );
    if (trip.matchedCount === 0) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.json({ message: "Travel Buddy added successfully" });
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "Error adding travel buddy", error });
  }
};
export const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    await TripRequest.deleteMany({ tripId: id });
    const trip = await Trip.findByIdAndDelete(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.json({ message: "Trip deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting trip", error: error.message });
  }
};

export const getTripsByUserId = async (req, res) => {
  try {
    const { id } = req.params;
    const trips = await Trip.find({ userId: id })
      .populate("travelbuddy", "firstname lastname country")
      .populate("userId", "firstname lastname country");
    res.status(200).json({ data: trips });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching trip", error: error.message });
  }
};

export const getTripwithTripRequests = async (req, res) => {
  try {
    const userId = req.params.id;
    const trips = await Trip.find({ userId })
      .populate("travelbuddy", "firstname  lastname")
      .lean();

    const tripsWithRequests = await Promise.all(
      trips.map(async (trip) => {
        const tripRequests = await TripRequest.find({
          tripId: trip._id,
        }).populate("requesterId", "firstname lastname country profilephoto");
        return { ...trip, tripRequests };
      }),
    );

    res.status(200).json({ data: tripsWithRequests });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching trips with requests",
      error: error.message,
    });
  }
};

export const getTravelledBuddy = async (req, res) => {
  try {
    const userId = req.user._id;
    const trips = await Trip.find({
      userId: userId,
      travelbuddy: { $ne: null },
    }).populate(
      "travelbuddy",
      "firstname lastname country profilephoto shortbio",
    );
    res.status(200).json({ data: trips });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching travelled buddy",
      error: error.message,
    });
  }
};

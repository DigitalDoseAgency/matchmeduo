import { Trip } from "../models/trip.model.js";

const createTrip = async (req, res) => {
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

const getTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user._id });
    res.status(200).json({ trips });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching trips", error: error.message });
  }
};
const getTripById = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.status(200).json({ trip });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching trip", error: error.message });
  }
};
const updateTrip = async (req, res) => {
  try {
    const { id } = req.body;
    const updatedData = req.body.formData;
    const trip = await Trip.findByIdAndUpdate(id, updatedData, {
      new: true,
    });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.status(200).json({ message: "Trip updated successfully", trip });
  } catch (error) {
    res
      .status(400)
      .json({ message: "Error updating trip", error: error.message });
  }
};
const deleteTrip = async (req, res) => {
  try {
    const { id } = req.params;
    const trip = await Trip.findByIdAndDelete(id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.status(200).json({ message: "Trip deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting trip", error: error.message });
  }
};
export { createTrip, getTrips, getTripById, updateTrip, deleteTrip };

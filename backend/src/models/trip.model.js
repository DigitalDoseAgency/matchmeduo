import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    tripName: {
      type: String,
      required: true,
    },
    startCountry: {
      type: String,
      required: true,
    },
    destinationCountry: {
      type: String,
      required: true,
    },
    destinationState: {
      type: String,
      required: true,
    },
    destinationCity: {
      type: String,
    },
    departureDate: {
      type: Date,
      required: true,
    },
    returnDate: {
      type: Date,
      required: true,
    },
    modeOfTransport: {
      type: String,
      required: true,
    },
    travelBuddyGender: {
      type: String,
      required: true,
    },
    travelBuddyCommunity: {
      type: String,
      required: true,
    },
    userBudget: {
      type: Number,
      required: true,
    },
    buddyBudget: {
      type: Number,
      required: true,
    },
    budgetRange: {
      type: Number,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    travelbuddy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const Trip = mongoose.model("Trip", tripSchema);

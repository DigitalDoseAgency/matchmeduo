import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import {
  ACCESS_TOKEN_EXPIRY,
  ACCESS_TOKEN_SECRET,
} from "../utils/constant.js";

const userSchema = new mongoose.Schema(
  {
    firstname: { type: String, required: true, trim: true },
    lastname: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6 },
    number: { type: String, required: true },
    age: { type: Number, required: true, min: 18, max: 100 },
    gender: {
      type: String,
      required: true,
      enum: ["male", "female", "other"],
    },
    country: { type: String, required: true },
    states: { type: String },
    idType: {
      type: String,
      required: function () {
        return this.country?.toLowerCase() === "india";
      },
      enum: ["aadhaar", "pan", "voter_id", "driving_license"],
    },
    idDoc: {
      type: String,
      required: function () {
        return this.country?.toLowerCase() === "india";
      },
    },
    idDocVerified: {
      type: String,
      default: "pending",
      enum: ["pending", "verified", "rejected"],
      required: function () {
        return this.country?.toLowerCase() === "india";
      },
    },
    passport: { type: String, required: true },
    passportVerified: {
      type: String,
      default: "pending",
      enum: ["pending", "verified", "rejected"],
    },
    profilephoto: { type: String, required: true },
    shortbio: { type: String, required: true, maxlength: 150 },
    languages: { type: [String], required: true },
    interests: { type: [String], default: [] },
    travelFrequency: {
      type: String,
      required: true,
    },
    aboutme: { type: String, maxlength: 500 },
    coverImage: { type: String, default: "" },
    followers: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    following: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    favorites: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    allowedReviewListings: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Listing" }],
      default: [],
    },
    profileVisibility: {
      type: String,
      default: "public",
      enum: ["public", "private", "friends_only"],
    },
    subscription: { type: mongoose.Schema.Types.ObjectId, ref: "UserSubscriptions", default: null },
    active: { type: Boolean, default: true },
    verified: {
      type: String,
      default: "pending",
      enum: ["pending", "verified", "rejected"],
    },
    referralCode: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    rewardPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
    achievements: {
      type: [String],
      default: [],
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    reputationScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 1000,
    },
    engagementScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    userSegment: {
      type: String,
      default: "New User",
      enum: ["New User", "Explorer", "Active User", "Power User", "Ambassador", "Dormant"],
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
    },
    ACCESS_TOKEN_SECRET,
    {
      expiresIn: ACCESS_TOKEN_EXPIRY,
    },
  );
};

export const User = mongoose.model("User", userSchema);

import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import {
  APP_EMAIL,
  APP_EMAIL_PASS,
  REFRESH_TOKEN_SECRET,
} from "../constant.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: APP_EMAIL,
    pass: APP_EMAIL_PASS,
  },
});
const verifyemails = {};

const generateAccessAndRefereshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong while generating refresh and access token",
    });
  }
};

const registerUser = async (req, res) => {
  try {
    const {
      fullname,
      email,
      mobile,
      countryCode,
      country,
      idType,
      bio,
      languages,
      travelFrequency,
    } = req.body;
    if (
      !fullname ||
      !email ||
      !mobile ||
      !country ||
      !countryCode ||
      !bio ||
      !languages ||
      !travelFrequency
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }
    //email alreasy exits
    const existedUser = await User.findOne({ email });
    if (existedUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const idDocPath = req.files?.idDoc?.[0]?.path;
    const avatarPath = req.files?.avatar?.[0]?.path;

    if (!idDocPath) {
      return res.status(400).json({ message: "ID document is required" });
    }
    if (!avatarPath) {
      return res.status(400).json({ message: "Profile image is required" });
    }

    const [idDoc, avatar] = await Promise.all([
      uploadOnCloudinary(idDocPath, "UserProfileImages"),
      uploadOnCloudinary(avatarPath, "UserProfileImages"),
    ]);

    if (!idDoc) {
      return res.status(400).json({ message: "ID document upload failed" });
    }
    if (!avatar) {
      return res.status(400).json({ message: "Profile image upload failed" });
    }

    const user = new User({
      fullname,
      email,
      number: `${countryCode} ${mobile}`,
      country,
      idType,
      idDoc: idDoc.url,
      bio,
      avatar: avatar.url,
      languages,
      oftenTravel: travelFrequency,
    });
    await user.save();
    delete user.refreshToken;

    return res
      .status(201)
      .json({ message: "User registered successfully", data: user });
  } catch (error) {
    console.log("Error in registerUser:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const otp = generateOTP();
    verifyemails[user.email] = { otp, expiresAt: new Date() * 1000 * 60 * 15 };
    transporter.sendMail(
      {
        from: APP_EMAIL,
        to: user.email,
        subject: "Login Verification OTP",
        text: `Your OTP is ${otp}. It is valid for 15 minutes.`,
        secure: true,
      },
      (error, info) => {
        if (error) {
          console.log(error);
        } else {
          console.log("Email sent: " + info.response);
        }
      },
    );
    res.json({ message: "OTP sent" });
  } catch (error) {
    console.log("Error in loginUser:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
const loginVerification = async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ message: "All fields are required" });
  }
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  const verifyemail = verifyemails[email];
  if (verifyemail.otp === otp && new Date() < verifyemail.expiresAt) {
    const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(
      user._id,
    );
    delete user.refreshToken;
    const options = {
      httpOnly: true,
      secure: true,
    };
    delete verifyemails[email];
    return res.cookie("refershToken", refreshToken, options).json({
      message: "User logged in successfully",
      data: user,
      accessToken,
      refreshToken,
    });
  } else {
    return res.status(400).json({ message: "Invalid OTP" });
  }
};

const logoutUser = async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: undefined,
      },
    },
    {
      new: true,
    },
  );
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json({ message: "User logged out successfully" });
};

const refreshAccessToken = async (req, res) => {
  const incomingRefreshToken =
    req.cookies.refreshToken || req.body.refreshToken;
  if (!incomingRefreshToken) {
    return res.status(401).json({ message: "Unauthorized access" });
  }
  try {
    const decodedToken = jwt.verify(incomingRefreshToken, REFRESH_TOKEN_SECRET);
    const user = await User.findById(decodedToken?._id);
    if (!user) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }
    if (incomingRefreshToken !== user.refreshToken) {
      return res
        .status(401)
        .json({ message: "Refresh token is expired or used" });
    }
    const options = {
      httpOnly: true,
      secure: true,
    };
    const { accessToken, newRefreshToken } =
      await generateAccessAndRefereshTokens(user._id);
    return res.status(200).json({
      accessToken,
      refreshToken: newRefreshToken,
      message: "Access token refreshed",
    });
  } catch (error) {
    return res.status(401).json({ message: "Invalid refresh token", error });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("-refreshToken -__v");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ data: user });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};

function generateOTP() {
  const NUMBERS = "0123456789";
  let otp = "";
  for (let i = 0; i < 4; i++) {
    const randomNumberIdx = Math.round(Math.random() * NUMBERS.length);
    otp += NUMBERS[randomNumberIdx];
  }
  return otp;
}
const getAllUser = async (req, res) => {
  try {
    const users = await User.find().select("-refreshToken -__v");
    return res.json({ data: users });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  loginVerification,
  getUserById,
  getAllUser,
};

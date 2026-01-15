import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";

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
  // console.log(req);
  try {
    //get user details from frontend
    //validation -nor empty
    //check if user already exists :email
    //check images,doc
    //upload them cloudinary
    //Create user object -create entry in dbprofileImage
    //check for user creation
    //return res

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
    // file, Images access

    // Make sure multer middleware is properly configured and added to the route
    // Check if req.files exists and contains the expected file data
    // Common issues:
    // 1. Missing multer middleware in route
    // 2. Incorrect form field names
    // 3. Missing enctype="multipart/form-data" in frontend form
    const profileImgPath = req.files?.profileImage?.[0]?.path; // Access path only if file was uploaded
    const idDocPath = req.files?.idDoc?.[0]?.path; // Access path only if file was uploaded
    // console.log("Profile image path:", profileImgPath);
    // console.log("ID document path:", idDocPath);
    if (!profileImgPath) {
      return res.status(400).json({ message: "Profile image is required" });
    }
    if (!idDocPath) {
      return res.status(400).json({ message: "ID document is required" });
    }
    // cloudinary upload
    const profileImg = await uploadOnCloudinary(profileImgPath);
    const idDoc = await uploadOnCloudinary(idDocPath);
    if (!profileImg) {
      return res.status(400).json({ message: "Profile image upload failed" });
    }

    // User store
    const user = await User.create({
      fullname,
      email,
      number: countryCode + mobile,
      country,
      idType,
      idDoc: idDoc.url,
      bio,
      profileImg: profileImg.url,
      languages: languages.split(",").map((lang) => lang.trim()),
      travelFrequency,
    });
    const createdUser = await User.findById(user._id);
    if (!createdUser) {
      return res
        .status(500)
        .json({ message: "Something went wrong while registering the user" });
    }

    return res
      .status(201)
      .json({ message: "User registered successfully", data: createdUser });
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

    const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(
      user._id
    );
    const loggedInUser = await User.findById(user._id).select(
      "-idDoc,-refreshToken"
    );
    const options = {
      httpOnly: true,
      secure: true,
    };
    return res
      .cookie("accessToken", accessToken, options)
      .cookie("refershToken", refreshToken, options)
      .json({
        message: "User logged in successfully",
        data: loggedInUser,
        accessToken,
        refreshToken,
      });
  } catch (error) {
    console.log("Error in loginUser:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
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
    }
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
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );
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
    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json({
        accessToken,
        refreshToken: newRefreshToken,
        message: "Access token refreshed",
      });
  } catch (error) {
    return res.status(401).json({ message: "Invalid refresh token", error });
  }
};

export { registerUser, loginUser, logoutUser, refreshAccessToken };

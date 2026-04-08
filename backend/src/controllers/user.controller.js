import { User } from "../models/user.model.js";
import { UserRequest } from "../models/userRequest.model.js";
import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";
import { REFRESH_TOKEN_SECRET, FRONTEND_URL } from "../utils/constant.js";
import { sendEmail } from "../utils/nodemailer.js";
import { sendSMS } from "../utils/twilio.js";
import fs from "fs";

const verifynumberotp = {};
function generateOTP() {
  const NUMBERS = "0123456789";
  let otp = "";
  for (let i = 0; i < 4; i++) {
    const randomNumberIdx = Math.round(Math.random() * NUMBERS.length - 1);
    otp += NUMBERS[randomNumberIdx];
  }
  return otp;
}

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

export const registerUser = async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      password,
      mobile,
      countryCode,
      age,
      gender,
      country,
      idType,
      states,
      bio,
      languages,
      travelFrequency,
    } = req.body;

    if (
      !firstname ||
      !lastname ||
      !email ||
      !password ||
      !mobile ||
      !age ||
      !gender ||
      !country ||
      !countryCode ||
      !bio ||
      !languages ||
      !travelFrequency
    ) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    if (country === "India" && !idType) {
      return res.status(400).json({ message: "ID type is required for India" });
    }

    const existedUser = await User.findOne({ email });
    if (existedUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const profilephotoPath = req.files?.profilePhoto?.[0]?.path;

    if (!profilephotoPath) {
      return res.status(400).json({ message: "Profile photo is required" });
    }
    const passportpath = req.files?.passport?.[0]?.path;
    const idDocpath = req.files?.idDoc?.[0]?.path;
    const uploads = [uploadOnCloudinary(profilephotoPath, "UserProfileImages")];

    const [profilephoto] = await Promise.all(uploads);

    if (!profilephoto) {
      return res.status(400).json({ message: "Profile photo upload failed" });
    }

    const userData = {
      firstname,
      lastname,
      email,
      password,
      number: `${countryCode}${mobile}`,
      age: parseInt(age),
      gender,
      country,
      passport: passportpath,
      profilephoto: profilephoto.url,
      shortbio: bio,
      languages,
      travelFrequency,
    };

    if (country === "India") {
      userData.idType = idType;
      userData.idDoc = idDocpath;
      userData.states = states;
    }

    const user = new User(userData);
    await user.save();

    // const userResponse = user.toObject();
    // delete userResponse.password;
    // delete userResponse.refreshToken;
    if (user) {
      return res.status(201).json({
        message:
          "User registered successfully Your profile under verification..",
      });
    }
  } catch (error) {
    console.log("Error in registerUser:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password, mobile } = req.body;

    // Email and password login
    if (email && password) {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (!user.active) {
        return res.status(403).json({
          message: "Your account has been deactivated. Please contact support.",
        });
      }
      if (user.verified !== "verified") {
        return res.status(401).json({ message: "You are not verified user" });
      }
      const isPasswordValid = await user.isPasswordCorrect(password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { accessToken, refreshToken } =
        await generateAccessAndRefereshTokens(user._id);
      const userResponse = user.toObject();
      delete userResponse.password;
      delete userResponse.refreshToken;

      const options = { secure: true };
      return res
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .json({
          message: "User logged in successfully",
          data: userResponse,
          accessToken,
          refreshToken,
        });
    }

    // Mobile OTP login
    if (mobile) {
      const user = await User.findOne({
        number: { $regex: mobile, $options: "i" },
      });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (!user.active) {
        return res.status(403).json({
          message: "Your account has been deactivated. Please contact support.",
        });
      }
      verifynumberotp[mobile] = {
        otp,
        expiresAt: new Date() * 1000 * 60 * 15,
      };

      try {
        await sendSMS(
          user.number,
          `Your MatchMeDuo login OTP is ${otp}. Valid for 15 minutes.`,
        );
        return res.json({ message: "OTP sent to your mobile number" });
      } catch (error) {
        console.log("Something wrong:", error);
        return res.status(400).json({ message: error });
      }
    }
  } catch (error) {
    console.log("Error in loginUser:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
export const loginVerification = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!otp || !mobile) {
      return res
        .status(400)
        .json({ message: "OTP and mobile number are required" });
    }

    const user = await User.findOne({
      number: { $regex: mobile, $options: "i" },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const verifyData = verifynumberotp[mobile];
    console.log(verifyData);
    if (!verifyData) {
      return res.status(400).json({ message: "OTP expired or not found" });
    }

    if (verifyData.otp === otp && Date.now() < verifyData.expiresAt) {
      const { accessToken, refreshToken } =
        await generateAccessAndRefereshTokens(user._id);
      const userResponse = user.toObject();
      delete userResponse.password;
      delete userResponse.refreshToken;

      const options = { secure: true };
      delete verifynumberotp[mobile];

      return res
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .json({
          message: "User logged in successfully",
          data: userResponse,
          accessToken,
          refreshToken,
        });
    } else {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }
  } catch (error) {
    console.log("Error in loginVerification:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const logoutUser = async (req, res) => {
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

export const refreshAccessToken = async (req, res) => {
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

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id)
      .populate("followers", "firstname lastname profilephoto")
      .populate("following", "firstname lastname profilephoto")
      .select("-refreshToken -__v");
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

export const getAllUser = async (req, res) => {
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
export const getFollowingFollowers = async (req, res) => {
  try {
    const id = req.user._id;
    const user = await User.findById(id)
      .populate("followers", "firstname lastname profilephoto")
      .populate("following", "firstname lastname profilephoto");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      followers: user.followers,
      followings: user.following,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};

export const updateVerificationStatus = async (req, res) => {
  try {
    const { status, id } = req.body;

    if (!status || !["verified", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be 'verified' or 'rejected'" });
    }
    const exisitngUser = await User.findById(id);
    if (exisitngUser.passportVerified === "pending") {
      return res
        .status(400)
        .json({ message: "Document Verification is pending" });
    }
    if (exisitngUser.passportVerified === "rejected") {
      return res
        .status(400)
        .json({ message: "Document Verification is rejected" });
    }
    const user = await User.findByIdAndUpdate(
      id,
      { verified: status },
      { new: true },
    ).select("-refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.verified === "verified") {
      sendEmail(
        user.email,
        "MatchmeDuo KYC verfication Update",
        `Congrulation.. 
      You are verified now you can login in Matchmeduo 
      `,
      );
    } else {
      sendEmail(
        user.email,
        "MatchmeDuo KYC verfication Update",
        `Your appliaction in something wrong  
       Rejected your application 
      `,
      );
    }

    return res.status(200).json({
      message: `User ${status} successfully`,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateIdDocverificationStatus = async (req, res) => {
  try {
    const { status, id } = req.body;

    const isVerified = status === "verified";
    const user = await User.findByIdAndUpdate(
      id,
      { idDocVerified: isVerified ? "verified" : "rejected" },
      { new: true },
    ).select("-refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const emailSubject = "MatchmeDuo KYC ID-Document Verification Update";
    if (isVerified) {
      sendEmail(
        user.email,
        emailSubject,
        "Congratulations! Your ID document is verified in Matchmeduo.",
      );
    } else {
      const editLink = `${FRONTEND_URL}/edit-registration/${user._id}`;
      const html = `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
          <h2 style="color:#dc2626">KYC Rejected</h2>
          <p>Hi <strong>${user.firstname}</strong>,</p>
          <p>Unfortunately, your <strong>ID document</strong> verification has been rejected by our admin team.</p>
          <p>Please re-upload a clear, valid copy of your ID document using the link below:</p>
          <a href="${editLink}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#0f766e;color:#fff;border-radius:6px;text-decoration:none;font-weight:bold">Re-submit Registration Documents</a>
          <p style="color:#6b7280;font-size:13px">If the button doesn't work, copy and paste this link: <br/>${editLink}</p>
          <p>Regards,<br/>MatchMeDuo Team</p>
        </div>`;
      sendEmail(user.email, emailSubject, null, html);
    }

    return res.status(200).json({
      message: `ID document verification ${isVerified ? "verified" : "rejected"}`,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updatePassportVerificationStatus = async (req, res) => {
  try {
    const { status, id } = req.body;

    const isVerified = status === "verified";
    const user = await User.findByIdAndUpdate(
      id,
      { passportVerified: isVerified ? "verified" : "rejected" },
      { new: true },
    ).select("-refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const emailSubject = "MatchmeDuo KYC Passport Verification Update";
    if (isVerified) {
      sendEmail(
        user.email,
        emailSubject,
        "Congratulations! Your passport is verified in Matchmeduo.",
      );
    } else {
      const editLink = `${FRONTEND_URL}/edit-registration/${user._id}`;
      const html = `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:8px">
          <h2 style="color:#dc2626">KYC Rejected</h2>
          <p>Hi <strong>${user.firstname}</strong>,</p>
          <p>Unfortunately, your <strong>passport</strong> verification has been rejected by our admin team.</p>
          <p>Please re-upload a clear, valid copy of your passport using the link below:</p>
          <a href="${editLink}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#0f766e;color:#fff;border-radius:6px;text-decoration:none;font-weight:bold">Re-submit Registration Documents</a>
          <p style="color:#6b7280;font-size:13px">If the button doesn't work, copy and paste this link: <br/>${editLink}</p>
          <p>Regards,<br/>MatchMeDuo Team</p>
        </div>`;
      sendEmail(user.email, emailSubject, null, html);
    }

    return res.status(200).json({
      message: `Passport verification ${isVerified ? "verified" : "rejected"}`,
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const updateData = req.body;
    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    }).select("-password -refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const userId = req.user._id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current password and new password are required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isPasswordValid = await user.isPasswordCorrect(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      message: "Password updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateProfileImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const profilePhotoPath = req.file.path;
    const oldurl = await User.findOne(
      { _id: userId },
      {
        profilephoto: 1,
      },
    );

    const deleteurl = [deleteFromCloudinary(oldurl.profilephoto)];
    await Promise.all(deleteurl);
    if (!profilePhotoPath) {
      return res.status(400).json({ message: "Profile image is required" });
    }
    const upload = [uploadOnCloudinary(profilePhotoPath, "UserProfileImages")];
    const [profileImage] = await Promise.all(upload);
    if (!profileImage) {
      return res.status(400).json({ message: "Profile image upload failed" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { profilephoto: profileImage.url },
      { new: true },
    ).select("-password -refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile image updated successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateCoverImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const coverImagePath = req.file?.path;

    if (!coverImagePath) {
      return res.status(400).json({ message: "Cover image is required" });
    }

    const oldurl = await User.findOne({ _id: userId }, { coverImage: 1 });
    if (oldurl.coverImage && oldurl.coverImage !== "") {
      await deleteFromCloudinary(oldurl.coverImage);
    }

    const upload = [uploadOnCloudinary(coverImagePath, "UserProfileImages")];
    const [coverImage] = await Promise.all(upload);
    if (!coverImage) {
      return res.status(400).json({ message: "Cover image upload failed" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { coverImage: coverImage.url },
      { new: true },
    ).select("-password -refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Cover image updated successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateTravelPreferences = async (req, res) => {
  try {
    const userId = req.user._id;
    const { interests, languages } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { interests, languages },
      { new: true },
    ).select("-password -refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Travel preferences updated successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const toggleActiveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.active = !user.active;
    await user.save({ validateBeforeSave: false });

    sendEmail(
      user.email,
      "MatchMeDuo Account Status Update",
      `Hi ${user.firstname},\n\nYour MatchMeDuo account has been ${user.active ? "activated" : "deactivated"} by the admin.\n\n${user.active ? "You can now log in and use the app." : "You can no longer access the app. If you think this was a mistake, please contact our support team."}\n\nRegards,\nMatchMeDuo Team`,
    );

    return res.status(200).json({
      message: `Account ${user.active ? "activated" : "Deactivated"} successfully`,
      active: user.active,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete Cloudinary images
    if (user.profilephoto) await deleteFromCloudinary(user.profilephoto);
    if (user.coverImage) await deleteFromCloudinary(user.coverImage);

    // Delete local doc files from uploads folder
    for (const filePath of [user.passport, user.idDoc]) {
      if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    // Delete all user requests involving this user
    await UserRequest.deleteMany({
      $or: [{ senderId: userId }, { receiverId: userId }],
    });

    sendEmail(
      user.email,
      "MatchMeDuo Account Deleted",
      `Hi ${user.firstname},\n\nYour MatchMeDuo account has been permanently deleted by the admin.\n\nIf you think this was a mistake, please contact our support team.\n\nRegards,\nMatchMeDuo Team`,
    );
    await User.findByIdAndDelete(userId);

    return res.status(200).json({ message: "Account deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const followUnfollowUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user._id;

    if (id === currentUserId.toString()) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isFollowing = targetUser.followers.includes(currentUserId);

    if (isFollowing) {
      await User.findByIdAndUpdate(id, { $pull: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: id } });
      return res
        .status(200)
        .json({ message: "Unfollowed successfully", isFollowing: false });
    } else {
      await User.findByIdAndUpdate(id, { $push: { followers: currentUserId } });
      await User.findByIdAndUpdate(currentUserId, { $push: { following: id } });
      return res
        .status(200)
        .json({ message: "Followed successfully", isFollowing: true });
    }
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const deactivateAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findByIdAndUpdate(
      userId,
      { active: false },
      { new: true },
    ).select("-password -refreshToken -__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    sendEmail(
      user.email,
      "MatchMeDuo Account Deactivated",
      "Your account has been deactivated successfully.",
    );

    return res.status(200).json({
      message: "Account deactivated successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getFavouriteBuddy = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).populate(
      "favorites",
      "firstname lastname profilephoto country shortbio",
    );
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ data: user });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const updateFavouriteBuddy = async (req, res) => {
  try {
    const userId = req.user._id;
    const { buddyId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isFavorite = user.favorites.includes(buddyId);
    if (isFavorite) {
      user.favorites = user.favorites.filter(
        (favoriteId) => favoriteId.toString() !== buddyId,
      );
    } else {
      user.favorites.push(buddyId);
    }

    await user.save();

    return res.status(200).json({
      message: isFavorite ? "Removed from favorites" : "Added to favorites",
      user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const editRegistration = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("-password -refreshToken -__v");
    if (!user) return res.status(404).json({ message: "User not found" });

    const updateData = { ...req.body };

    // Handle passport re-upload
    if (req.files?.passport?.[0]?.path) {
      if (user.passport && fs.existsSync(user.passport))
        fs.unlinkSync(user.passport);
      updateData.passport = req.files.passport[0].path;
      updateData.passportVerified = "pending";
    }
    // Handle idDoc re-upload
    if (req.files?.idDoc?.[0]?.path) {
      if (user.idDoc && fs.existsSync(user.idDoc)) fs.unlinkSync(user.idDoc);
      updateData.idDoc = req.files.idDoc[0].path;
      updateData.idDocVerified = "pending";
    }

    // Reset overall verified status to pending so admin re-reviews
    updateData.verified = "pending";

    const updated = await User.findByIdAndUpdate(id, updateData, {
      new: true,
    }).select("-password -refreshToken -__v");

    return res.status(200).json({
      message: "Registration updated successfully. Awaiting admin review.",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

export const verifiedUser = async (req, res) => {
  try {
    const user = await User.find({
      verified: "verified",
    }).select("-refreshToken -__v");
    return res.status(200).json({ data: user });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

import { User } from "../models/user.model.js";
import { UserRequest } from "../models/userRequest.model.js";
import { logAdminActivity } from "../utils/activityLogger.js";
import { generateUniqueReferralCode, awardPoints, checkAndUnlockAchievements, triggerReferralActivation, generateUniqueUsername } from "../utils/gamificationHelper.js";
import SavedListing from "../models/savedListing.model.js";
import RecentlyViewed from "../models/recentlyViewed.model.js";
import Review from "../models/review.model.js";
import Lead from "../models/lead.model.js";
import Follow from "../models/follow.model.js";

import {
  deleteFromCloudinary,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";
import { FRONTEND_URL } from "../utils/constant.js";
import { sendEmail } from "../utils/nodemailer.js";
import { sendSMS } from "../utils/twilio.js";
import fs from "fs";

const verifynumberotp = {};
function generateOTP() {
  const NUMBERS = "0123456789";
  let otp = "";
  for (let i = 0; i < 4; i++) {
    const randomNumberIdx = Math.floor(Math.random() * NUMBERS.length);
    otp += NUMBERS[randomNumberIdx];
  }
  return otp;
}

const generateAccessTokenHelper = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }
  return user.generateAccessToken();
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
      ref,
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
    const passportpath = req.files?.passport?.[0]?.path;
    const idDocpath = req.files?.idDoc?.[0]?.path;

    if (!profilephotoPath) {
      return res.status(400).json({ message: "Profile photo is required" });
    }
    if (!passportpath) {
      return res.status(400).json({ message: "Passport is required" });
    }
    if (country === "India" && !idDocpath) {
      return res.status(400).json({ message: "ID document is required for India" });
    }
    const uploads = [uploadOnCloudinary(profilephotoPath, "UserProfileImages")];

    const [profilephoto] = await Promise.all(uploads);

    if (!profilephoto) {
      return res.status(400).json({ message: "Profile photo upload failed" });
    }

    const generatedRef = await generateUniqueReferralCode();
    const generatedUsername = await generateUniqueUsername(firstname, lastname);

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
      referralCode: generatedRef,
      username: generatedUsername
    };

    if (country === "India") {
      userData.idType = idType;
      userData.idDoc = idDocpath;
      userData.states = states;
    }

    const user = new User(userData);
    await user.save();

    // Award registration points
    await awardPoints(user._id, "REGISTRATION");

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

      const accessToken = await generateAccessTokenHelper(user._id);
      const userResponse = user.toObject();
      delete userResponse.password;

      const options = { secure: true };
      return res
        .cookie("accessToken", accessToken, options)
        .json({
          message: "User logged in successfully",
          data: userResponse,
          accessToken,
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
      const otp = generateOTP();
      verifynumberotp[mobile] = {
        otp,
        expiresAt: Date.now() + 15 * 60 * 1000,
      };

      try {
        await sendSMS(
          user.number,
          `Your MatchMeDuo login OTP is ${otp}. Valid for 15 minutes.`,
        );
        return res.json({ message: "OTP sent to your mobile number" });
      } catch (error) {
        console.log("Something wrong:", error);
        return res.status(400).json({ message: error.message || error });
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
      const accessToken = await generateAccessTokenHelper(user._id);
      const userResponse = user.toObject();
      delete userResponse.password;

      const options = { secure: true };
      delete verifynumberotp[mobile];

      return res
        .cookie("accessToken", accessToken, options)
        .json({
          message: "User logged in successfully",
          data: userResponse,
          accessToken,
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
  const options = {
    httpOnly: true,
    secure: true,
  };
  return res
    .status(200)
    .clearCookie("accessToken", options)
    .json({ message: "User logged out successfully" });
};



export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id)
      .populate("followers", "firstname lastname profilephoto")
      .populate("following", "firstname lastname profilephoto")
      .select("-__v");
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
    const users = await User.find().select("-__v");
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
    ).select("-__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await logAdminActivity({
      req,
      action: "update_kyc_status",
      module: "user",
      entityType: "user",
      entityId: id,
      previousValues: { verified: exisitngUser.verified },
      updatedValues: { verified: user.verified }
    });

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

    const existingUser = await User.findById(id);
    const isVerified = status === "verified";
    const user = await User.findByIdAndUpdate(
      id,
      { idDocVerified: isVerified ? "verified" : "rejected" },
      { new: true },
    ).select("-__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await logAdminActivity({
      req,
      action: "update_id_doc_status",
      module: "user",
      entityType: "user",
      entityId: id,
      previousValues: { idDocVerified: existingUser ? existingUser.idDocVerified : "unknown" },
      updatedValues: { idDocVerified: user.idDocVerified }
    });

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

    const existingUser = await User.findById(id);
    const isVerified = status === "verified";
    const user = await User.findByIdAndUpdate(
      id,
      { passportVerified: isVerified ? "verified" : "rejected" },
      { new: true },
    ).select("-__v");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await logAdminActivity({
      req,
      action: "update_passport_status",
      module: "user",
      entityType: "user",
      entityId: id,
      previousValues: { passportVerified: existingUser ? existingUser.passportVerified : "unknown" },
      updatedValues: { passportVerified: user.passportVerified }
    });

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
    }).select("-password -__v");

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
    ).select("-password -__v");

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
    ).select("-password -__v");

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
    ).select("-password -__v");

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

    const oldActive = user.active;
    user.active = !user.active;
    await user.save({ validateBeforeSave: false });

    await logAdminActivity({
      req,
      action: "update_active_status",
      module: "user",
      entityType: "user",
      entityId: id,
      previousValues: { active: oldActive },
      updatedValues: { active: user.active }
    });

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

    // BOLA validation: Standard users can only delete their own account
    if (req.user && req.user._id.toString() !== userId) {
      return res.status(403).json({ message: "Forbidden: You are only authorized to delete your own account" });
    }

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

    if (req.admin) {
      await logAdminActivity({
        req,
        action: "delete",
        module: "user",
        entityType: "user",
        entityId: userId,
        previousValues: user
      });
    }

    const isSelfDelete = req.user && req.user._id.toString() === userId;
    const emailBody = isSelfDelete
      ? `Hi ${user.firstname},\n\nYour MatchMeDuo account has been permanently deleted as per your request.\n\nWe are sorry to see you go!\n\nRegards,\nMatchMeDuo Team`
      : `Hi ${user.firstname},\n\nYour MatchMeDuo account has been permanently deleted by the admin.\n\nIf you think this was a mistake, please contact our support team.\n\nRegards,\nMatchMeDuo Team`;

    sendEmail(
      user.email,
      "MatchMeDuo Account Deleted",
      emailBody,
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
    ).select("-password -__v");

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
    const user = await User.findById(id).select("-password -__v");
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
    }).select("-password -__v");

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
    }).select("-__v");
    return res.status(200).json({ data: user });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

// ─── GAMIFICATION & REWARDS CONTROLLERS ──────────────────────────────────────

/**
 * Fetches data for the logged-in user's Rewards and Referral Dashboard.
 */
export const getUserRewardsDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select("firstname lastname email referralCode rewardPoints achievements");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Referral stats
    const referralStats = {
      pending: 0,
      registered: 0,
      active: 0,
      list: []
    };

    // Weekly activity summary (views in last 7 days)
    const weeklyViewsCount = 0;

    // Achievement Progress calculations
    const totalViews = 0;
    const totalSaves = 0;
    const totalReviews = 0;
    const totalLeads = 0;
    const activeReferralsCount = 0;

    const progress = [
      {
        name: "Explorer",
        description: "Viewed 10 listings",
        current: totalViews,
        target: 10,
        unlocked: user.achievements.includes("Explorer"),
        remaining: Math.max(0, 10 - totalViews)
      },
      {
        name: "Collector",
        description: "Saved 10 listings",
        current: totalSaves,
        target: 10,
        unlocked: user.achievements.includes("Collector"),
        remaining: Math.max(0, 10 - totalSaves)
      },
      {
        name: "Reviewer",
        description: "Published 5 reviews",
        current: totalReviews,
        target: 5,
        unlocked: user.achievements.includes("Reviewer"),
        remaining: Math.max(0, 5 - totalReviews)
      },
      {
        name: "Planner",
        description: "Submitted 5 inquiries",
        current: totalLeads,
        target: 5,
        unlocked: user.achievements.includes("Planner"),
        remaining: Math.max(0, 5 - totalLeads)
      },
      {
        name: "Ambassador",
        description: "Referred 3 active users",
        current: activeReferralsCount,
        target: 3,
        unlocked: user.achievements.includes("Ambassador"),
        remaining: Math.max(0, 3 - activeReferralsCount)
      }
    ];

    // Find progress to next locked achievement
    const nextAchievement = progress.find(p => !p.unlocked);

    return res.status(200).json({
      success: true,
      data: {
        rewardPoints: user.rewardPoints || 0,
        achievements: user.achievements || [],
        referralCode: user.referralCode,
        referralStats,
        weeklyViewsCount,
        achievementProgress: progress,
        nextAchievement: nextAchievement || null
      }
    });
  } catch (error) {
    console.error("Error in getUserRewardsDashboard:", error);
    return res.status(500).json({ message: "Failed to load rewards dashboard data" });
  }
};

/**
 * Fetches public leaderboards.
 */
export const getPublicLeaderboards = async (req, res) => {
  try {
    // 1. Top Reviewers (users with most approved reviews)
    const topReviewersAggregate = await Review.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    const topReviewers = await Promise.all(
      topReviewersAggregate.map(async (item) => {
        if (!item._id) return null;
        const user = await User.findById(item._id).select("firstname lastname profilephoto rewardPoints");
        if (!user) return null;
        return {
          userId: user._id,
          name: `${user.firstname} ${user.lastname}`,
          profilephoto: user.profilephoto,
          count: item.count,
          rewardPoints: user.rewardPoints
        };
      })
    ).then(results => results.filter(Boolean));

    // 2. Top Explorers (users with most viewed listings in RecentlyViewed)
    const topExplorersAggregate = await RecentlyViewed.aggregate([
      { $group: { _id: "$userId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    const topExplorers = await Promise.all(
      topExplorersAggregate.map(async (item) => {
        if (!item._id) return null;
        const user = await User.findById(item._id).select("firstname lastname profilephoto rewardPoints");
        if (!user) return null;
        return {
          userId: user._id,
          name: `${user.firstname} ${user.lastname}`,
          profilephoto: user.profilephoto,
          count: item.count,
          rewardPoints: user.rewardPoints
        };
      })
    ).then(results => results.filter(Boolean));

    // 3. Top Ambassadors (users with most active referrals)
    const topAmbassadors = [];

    return res.status(200).json({
      success: true,
      data: {
        topReviewers,
        topExplorers,
        topAmbassadors
      }
    });
  } catch (error) {
    console.error("Error in getPublicLeaderboards:", error);
    return res.status(500).json({ message: "Failed to load public leaderboards" });
  }
};



// ─── COMMUNITY PROFILE CONTROLLERS ───────────────────────────────────────────

/**
 * Fetches user profile by username. If username is not set, lazy generates one.
 */
export const getUserPublicProfile = async (req, res) => {
  try {
    const { username } = req.params;
    let user = await User.findOne({ username: username.toLowerCase() });
    
    // Fallback: If not found, try by ID in case ID is passed
    if (!user && mongoose.Types.ObjectId.isValid(username)) {
      user = await User.findById(username);
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Lazy initialization for username if missing
    if (!user.username) {
      user.username = await generateUniqueUsername(user.firstname, user.lastname);
      await user.save();
    }

    // Dynamic stats aggregation
    const reviewsCount = await Review.countDocuments({ userId: user._id, status: "approved" });
    const savedCount = await SavedListing.countDocuments({ userId: user._id });
    const leadsCount = await Lead.countDocuments({ userId: user._id });
    const followersCount = await Follow.countDocuments({ followingId: user._id });
    const followingCount = await Follow.countDocuments({ followerId: user._id });

    // Optional Follower check for current logged-in user
    let isFollowing = false;
    let loggedInUserId = null;
    
    // Parse JWT optionally if header exists
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || "matchmeduosecret");
        loggedInUserId = decoded._id;
        const followRecord = await Follow.findOne({ followerId: loggedInUserId, followingId: user._id });
        isFollowing = !!followRecord;
      } catch (err) {
        // Skip token check on failure
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        firstname: user.firstname,
        lastname: user.lastname,
        username: user.username,
        profilephoto: user.profilephoto,
        shortbio: user.shortbio,
        country: user.country,
        states: user.states,
        memberSince: user.createdAt,
        achievements: user.achievements || [],
        rewardPoints: user.rewardPoints || 0,
        reputationScore: user.reputationScore || 0,
        stats: {
          reviewsCount,
          savedCount,
          leadsCount,
          followersCount,
          followingCount
        },
        isFollowing
      }
    });
  } catch (error) {
    console.error("Error in getUserPublicProfile:", error);
    return res.status(500).json({ message: "Failed to load public profile" });
  }
};

/**
 * Updates customizable profile fields for a user profile.
 */
export const updateProfileCustomization = async (req, res) => {
  try {
    const userId = req.user._id;
    const { firstname, lastname, shortbio, country, states } = req.body;
    const updates = {};
    if (firstname !== undefined) updates.firstname = firstname;
    if (lastname !== undefined) updates.lastname = lastname;
    if (shortbio !== undefined) updates.shortbio = shortbio;
    if (country !== undefined) updates.country = country;
    if (states !== undefined) updates.states = states;

    const user = await User.findByIdAndUpdate(userId, updates, {
      new: true,
      runValidators: true
    }).select("-password -__v");

    return res.status(200).json({
      success: true,
      message: "Profile customized successfully.",
      data: user
    });
  } catch (error) {
    console.error("Error in updateProfileCustomization:", error);
    return res.status(500).json({ message: "Failed to update profile settings" });
  }
};

/**
 * Toggles follower status between followerId and followingId.
 */
export const toggleFollowUser = async (req, res) => {
  try {
    const followerId = req.user._id;
    const { followingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(followingId)) {
      return res.status(400).json({ message: "Invalid user ID to follow." });
    }

    if (followerId.toString() === followingId.toString()) {
      return res.status(400).json({ message: "You cannot follow yourself." });
    }

    const followingUser = await User.findById(followingId);
    if (!followingUser) {
      return res.status(404).json({ message: "User not found to follow." });
    }

    const existing = await Follow.findOne({ followerId, followingId });
    if (existing) {
      await Follow.findByIdAndDelete(existing._id);
      
      // Update reputations
      await calculateUserReputation(followingId);

      return res.status(200).json({
        success: true,
        isFollowing: false,
        message: "Unfollowed user successfully"
      });
    } else {
      await Follow.create({ followerId, followingId });
      
      // Update reputations
      await calculateUserReputation(followingId);

      // Create notification
      const follower = await User.findById(followerId);
      await Notification.create({
        userIds: [followingId],
        type: "new_follower",
        message: `👤 ${follower.firstname} ${follower.lastname} started following you!`,
        meta: { followerId }
      });

      return res.status(200).json({
        success: true,
        isFollowing: true,
        message: "Followed user successfully"
      });
    }
  } catch (error) {
    console.error("Error in toggleFollowUser:", error);
    return res.status(500).json({ message: "Failed to toggle follow status" });
  }
};

/**
 * Returns followers and following relationships list.
 */
export const getUserFollowersAndFollowing = async (req, res) => {
  try {
    const targetUserId = req.query.userId || req.user._id;

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({ message: "Invalid target user ID." });
    }

    const followers = await Follow.find({ followingId: targetUserId })
      .populate("followerId", "firstname lastname email username profilephoto shortbio reputationScore")
      .sort({ createdAt: -1 });

    const following = await Follow.find({ followerId: targetUserId })
      .populate("followingId", "firstname lastname email username profilephoto shortbio reputationScore")
      .sort({ createdAt: -1 });

    const formattedFollowers = followers.map(f => f.followerId).filter(Boolean);
    const formattedFollowing = following.map(f => f.followingId).filter(Boolean);

    return res.status(200).json({
      success: true,
      data: {
        followers: formattedFollowers,
        following: formattedFollowing
      }
    });
  } catch (error) {
    console.error("Error in getUserFollowersAndFollowing:", error);
    return res.status(500).json({ message: "Failed to fetch follower relationships" });
  }
};

/**
 * Fetches the user's activity feed.
 */
export const getUserActivityFeed = async (req, res) => {
  try {
    const userId = req.query.userId || req.user._id;
    const activities = await Activity.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      data: activities
    });
  } catch (error) {
    console.error("Error in getUserActivityFeed:", error);
    return res.status(500).json({ message: "Failed to fetch activity feed" });
  }
};

/**
 * Fetches dashboard and community gamified widgets.
 */
export const getCommunityWidgets = async (req, res) => {
  try {
    // 1. Trending Reviewers: Users with most approved reviews
    const topReviewersAggregate = await Review.aggregate([
      { $match: { status: "approved" } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    const trendingReviewers = await Promise.all(
      topReviewersAggregate.map(async (item) => {
        if (!item._id) return null;
        const user = await User.findById(item._id).select("firstname lastname username profilephoto reputationScore");
        if (!user) return null;
        return {
          userId: user._id,
          name: `${user.firstname} ${user.lastname}`,
          username: user.username || user._id,
          profilephoto: user.profilephoto,
          score: user.reputationScore,
          count: item.count
        };
      })
    ).then(results => results.filter(Boolean));

    // 2. Rising Explorers: Users with most recently viewed listings
    const topExplorersAggregate = await RecentlyViewed.aggregate([
      { $group: { _id: "$userId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    const risingExplorers = await Promise.all(
      topExplorersAggregate.map(async (item) => {
        if (!item._id) return null;
        const user = await User.findById(item._id).select("firstname lastname username profilephoto reputationScore");
        if (!user) return null;
        return {
          userId: user._id,
          name: `${user.firstname} ${user.lastname}`,
          username: user.username || user._id,
          profilephoto: user.profilephoto,
          score: user.reputationScore,
          count: item.count
        };
      })
    ).then(results => results.filter(Boolean));

    // 3. Top Ambassadors: Users with most active referrals (Disabled/deleted)
    const topAmbassadors = [];

    return res.status(200).json({
      success: true,
      data: {
        trendingReviewers,
        risingExplorers,
        topAmbassadors
      }
    });
  } catch (error) {
    console.error("Error in getCommunityWidgets:", error);
    return res.status(500).json({ message: "Failed to load community widgets" });
  }
};

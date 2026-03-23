import { Admin } from "../models/admin.model.js";

import jwt from "jsonwebtoken";
import { REFRESH_TOKEN_SECRET } from "../utils/constant.js";

const generateAccessAndRefreshTokens = async (adminId) => {
  const admin = await Admin.findById(adminId);
  const accessToken = admin.generateAccessToken();
  const refreshToken = admin.generateRefreshToken();
  admin.refreshToken = refreshToken;
  await admin.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

export const registerAdmin = async (req, res) => {
  try {
    const { adminname, email, password, role } = req.body;
    // console.log(adminname, email, password);
    if (!adminname || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(409).json({ message: "Admin already exists" });
    }

    const admin = await Admin.create({
      adminname,
      email,
      password,
      role: role || "admin",
    });

    const createdAdmin = await Admin.findById(admin._id).select(
      "-password -refreshToken",
    );

    return res
      .status(201)
      .json({ message: "Admin registered successfully", data: createdAdmin });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const isPasswordValid = await admin.isPasswordCorrect(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Password Wrong" });
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
      admin._id,
    );

    const loggedInAdmin = await Admin.findById(admin._id).select(
      "-password -refreshToken",
    );

    const options = { secure: true };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json({
        message: "Admin logged in successfully",
        data: loggedInAdmin,
        accessToken,
        refreshToken,
      });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const logoutAdmin = async (req, res) => {
  try {
    await Admin.findByIdAndUpdate(
      req.admin._id,
      { $unset: { refreshToken: 1 } },
      { new: true },
    );

    const options = { secure: true };

    return res
      .status(200)
      .clearCookie("accessToken", options)
      .clearCookie("refreshToken", options)
      .json({ message: "Admin logged out successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const incomingRefreshToken =
      req.cookies.refreshToken || req.body.refreshToken;

    if (!incomingRefreshToken) {
      return res.status(401).json({ message: "Unauthorized request" });
    }

    const decodedToken = jwt.verify(incomingRefreshToken, REFRESH_TOKEN_SECRET);

    const admin = await Admin.findById(decodedToken?._id);

    if (!admin) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    if (incomingRefreshToken !== admin?.refreshToken) {
      return res.status(401).json({ message: "Refresh token expired" });
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(admin._id);

    const options = { httpOnly: true, secure: true };

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json({
        message: "Access token refreshed",
        accessToken,
        refreshToken: newRefreshToken,
      });
  } catch (error) {
    return res.status(401).json({ message: error.message });
  }
};

export const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select("-password -refreshToken");
    return res.status(200).json({ data: admins });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAdminById = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = await Admin.findById(id).select("-password -refreshToken");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    return res.status(200).json({ data: admin });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminname, email, role } = req.body;

    const admin = await Admin.findByIdAndUpdate(
      id,
      { adminname, email, role },
      { new: true, runValidators: true },
    ).select("-password -refreshToken");

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    return res
      .status(200)
      .json({ message: "Admin updated successfully", data: admin });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const currentAdmin = req.admin._id;
    if (currentAdmin === id) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }
    const admin = await Admin.findByIdAndDelete(id);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    return res.status(200).json({ message: "Admin deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

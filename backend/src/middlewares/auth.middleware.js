import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ACCESS_TOKEN_SECRET } from "../utils/constant.js";
import { Admin } from "../models/admin.model.js";

export const verifyJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({ message: "Unauthorized request" });
    }
    const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);
    const user = await User.findById(decodedToken._id);
    if (!user) {
      return res.status(401).json({ message: "Invalid Access Token" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized access token" });
  }
};
export const verifyAdminJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({ message: "Unauthorized request" });
    }
    const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);
    const admin = await Admin.findById(decodedToken._id);
    if (!admin) {
      return res.status(401).json({ message: "Invalid Access Token" });
    }
    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized access token" });
  }
};
export const verifySuperAdmin = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({ message: "Unauthorized request" });
    }
    const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);
    const admin = await Admin.findById(decodedToken._id);
    if (!admin) {
      return res.status(401).json({ message: "Invalid Access Token" });
    }
    if (admin.role !== "super_admin") {
      return res.status(403).json({ message: "Forbidden: Super Admin access required" });
    }
    req.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized access token" });
  }
};
export const verifyUserOrAdmin = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({ message: "Unauthorized request" });
    }
    const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);

    const user = await User.findById(decodedToken._id);
    if (user) {
      req.user = user;
      return next();
    }

    const admin = await Admin.findById(decodedToken._id);
    if (admin) {
      req.admin = admin;
      return next();
    }

    return res.status(401).json({ message: "Invalid Access Token" });
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized access token" });
  }
};

export const optionalVerifyJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET);
      const user = await User.findById(decodedToken._id);
      if (user) {
        req.user = user;
      }
    }
  } catch (error) {
    // Ignore JWT errors and proceed as guest/anonymous
  }
  next();
};

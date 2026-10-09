import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ACCESS_TOKEN_SECRET } from "../utils/constant.js";
import { Admin } from "../models/admin.model.js";
import { UserSubscriptions } from "../models/userSubscriptions.model.js";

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

export const hasActiveSubscription = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!user.subscription) {
      return res.status(403).json({ message: "Forbidden: Premium subscription required" });
    }

    const sub = await UserSubscriptions.findById(user.subscription).populate("subscriptions");
    if (!sub || (sub.status !== "success" && sub.status !== "cancelled")) {
      return res.status(403).json({ message: "Forbidden: Active premium subscription required" });
    }

    const now = new Date();
    if (sub.endDate && sub.endDate < now) {
      return res.status(403).json({ message: "Forbidden: Your premium subscription has expired" });
    }

    req.activeSubscription = sub;
    next();
  } catch (error) {
    console.error("[hasActiveSubscription Error]:", error);
    return res.status(500).json({ message: "Internal server error during subscription check" });
  }
};

export const hasPlan = (planNames = []) => {
  return async (req, res, next) => {
    try {
      await hasActiveSubscription(req, res, async (err) => {
        if (err) return;
        if (res.headersSent) return;

        const sub = req.activeSubscription;
        const planName = sub.subscriptions?.planName;
        
        if (!planName || !planNames.includes(planName)) {
          return res.status(403).json({ message: `Forbidden: Requires one of these plans: ${planNames.join(", ")}` });
        }
        next();
      });
    } catch (error) {
      console.error("[hasPlan Error]:", error);
      return res.status(500).json({ message: "Internal server error checking subscription plans" });
    }
  };
};

export const hasFeature = (benefitKeyword) => {
  return async (req, res, next) => {
    try {
      await hasActiveSubscription(req, res, async (err) => {
        if (err) return;
        if (res.headersSent) return;

        const sub = req.activeSubscription;
        const benefits = sub.subscriptions?.benefits || [];
        
        const hasBenefit = benefits.some(b => b.toLowerCase().includes(benefitKeyword.toLowerCase()));
        if (!hasBenefit) {
          return res.status(403).json({ message: `Forbidden: Plan does not include the feature: ${benefitKeyword}` });
        }
        next();
      });
    } catch (error) {
      console.error("[hasFeature Error]:", error);
      return res.status(500).json({ message: "Internal server error checking plan benefits" });
    }
  };
};


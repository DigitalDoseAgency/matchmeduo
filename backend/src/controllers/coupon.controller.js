import Coupon from "../models/coupon.model.js";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { io, users } from "../socket.js";
import { logAdminActivity } from "../utils/activityLogger.js";

export const createCoupon = async (req, res) => {
  try {
    const coupon = new Coupon(req.body);
    await coupon.save();

    // Broadcast notification — single doc with all userIds
    const allUsers = await User.find({ active: true }, "_id");
    const allUserIds = allUsers.map((u) => u._id);
    const message = `🎉 New coupon "${coupon.couponCode}" is live! ${coupon.discountType === "percentage" ? `${coupon.discountValue}% off` : `Flat ₹${coupon.INRPrice} off`}. Use it on your next subscription!`;
    const meta = { couponId: coupon._id, couponCode: coupon.couponCode };

    const notification = await Notification.create({
      userIds: allUserIds,
      type: "coupon",
      message,
      meta,
    });

    // Emit real-time to online users
    const payload = {
      _id: notification._id,
      type: "coupon",
      message,
      meta,
      isRead: false,
      createdAt: notification.createdAt,
    };
    allUserIds.forEach((uid) => {
      const socketId = users.get(uid.toString());
      if (socketId) io.to(socketId).emit("notification:new", payload);
    });

    await logAdminActivity({
      req,
      action: "create",
      module: "coupon",
      entityType: "coupon",
      entityId: coupon._id,
      updatedValues: coupon
    });

    res
      .status(201)
      .json({ message: "Coupon created successfully", data: coupon });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find()
      .populate("selectedPlans", "planName")
      .sort({ createdAt: -1 });
    //
    res.status(200).json({ data: coupons });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    await logAdminActivity({
      req,
      action: "delete",
      module: "coupon",
      entityType: "coupon",
      entityId: id,
      previousValues: coupon
    });

    res.status(200).json({ message: "Coupon deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
export const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const existingCoupon = await Coupon.findById(id);
    if (!existingCoupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    const coupon = await Coupon.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    await logAdminActivity({
      req,
      action: "update",
      module: "coupon",
      entityType: "coupon",
      entityId: id,
      previousValues: existingCoupon,
      updatedValues: coupon
    });

    res
      .status(200)
      .json({ message: "Coupon updated successfully", data: coupon });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getCouponStats = async (req, res) => {
  try {
    const allCoupons = await Coupon.find().populate(
      "selectedPlans",
      "planName",
    );

    const totalCoupons = allCoupons.length;
    const totalDiscount = allCoupons.reduce(
      (sum, c) => sum + (c.INRPrice || 0) * (c.usageCount || 0),
      0,
    );

    // Plan-wise coupon distribution for pie chart
    const planMap = {};
    allCoupons.forEach((c) => {
      c.selectedPlans.forEach((p) => {
        planMap[p.planName] = (planMap[p.planName] || 0) + 1;
      });
    });
    const total = Object.values(planMap).reduce((s, v) => s + v, 0) || 1;

    const pieData = Object.entries(planMap).map(([name, count], i) => ({
      name,
      value: Math.round((count / total) * 100),
    }));

    // Monthly coupon creation for bar chart
    const currentYear = new Date().getFullYear();
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthlyCounts = await Coupon.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`),
          },
        },
      },
      { $group: { _id: { $month: "$createdAt" }, count: { $sum: 1 } } },
    ]);
    const barData = months.map((name, i) => {
      const found = monthlyCounts.find((m) => m._id === i + 1);
      return { name, value: found?.count || 0 };
    });

    res.status(200).json({
      success: true,
      data: { totalCoupons, totalDiscount, pieData, barData },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const validateCoupon = async (req, res) => {
  try {
    const { couponCode, planId } = req.body;
    const coupon = await Coupon.findOne({ couponCode, isActive: true });

    if (!coupon)
      return res.status(404).json({ message: "Invalid coupon code" });

    const now = new Date();
    if (!coupon.neverExpiry && coupon.expiryDate && coupon.expiryDate < now)
      return res.status(400).json({ message: "Coupon has expired" });

    if (coupon.startDate && coupon.startDate > now)
      return res.status(400).json({ message: "Coupon is not active yet" });

    if (coupon.totalUsageLimit && coupon.usageCount >= coupon.totalUsageLimit)
      return res.status(400).json({ message: "Coupon usage limit reached" });

    if (
      coupon.selectedPlans.length > 0 &&
      !coupon.selectedPlans.map((id) => id.toString()).includes(planId)
    )
      return res
        .status(400)
        .json({ message: "Coupon not valid for this plan" });

    res.status(200).json({
      message: "Coupon applied successfully",
      data: {
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        INRPrice: coupon.INRPrice,
        USDPrice: coupon.USDPrice,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

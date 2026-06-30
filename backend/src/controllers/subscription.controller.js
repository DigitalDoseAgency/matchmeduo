import { Subscription } from "../models/subscription.model.js";
import { UserSubscriptions } from "../models/userSubscriptions.model.js";
import { User } from "../models/user.model.js";
import { Notification } from "../models/notification.model.js";
import { io, users } from "../socket.js";
import { logAdminActivity } from "../utils/activityLogger.js";

export const createPlan = async (req, res) => {
  try {
    const { planName, duration, price, offerPrice, subText, benefits, addOns } =
      req.body;

    const subscription = new Subscription({
      planName,
      duration,
      price,
      offerPrice,
      subText,
      benefits,
      addOns,
    });
    await subscription.save();

    await logAdminActivity({
      req,
      action: "create",
      module: "subscription",
      entityType: "subscription_plan",
      entityId: subscription._id,
      updatedValues: subscription
    });

    // Broadcast notification — single doc with all userIds
    const allUsers = await User.find({ active: true }, "_id");
    const allUserIds = allUsers.map((u) => u._id);
    const inrOffer = offerPrice?.find((p) => p.currency === "INR")?.value;
    const inrOriginal = price?.find((p) => p.currency === "INR")?.value;
    const priceText = inrOffer
      ? `₹${inrOffer}`
      : inrOriginal
        ? `₹${inrOriginal}`
        : "";
    const message = `🌟 New Plan "${planName}" is now available${priceText ? ` for ${priceText}` : ""}! ${subText || "Upgrade your experience today."}`;
    const meta = { planId: subscription._id, planName };

    const notification = await Notification.create({
      userIds: allUserIds,
      type: "subscription",
      message,
      meta,
    });

    const payload = {
      _id: notification._id,
      type: "subscription",
      message,
      meta,
      isRead: false,
      createdAt: notification.createdAt,
    };
    allUserIds.forEach((uid) => {
      const socketId = users.get(uid.toString());
      if (socketId) io.to(socketId).emit("notification:new", payload);
    });

    res.status(201).json({
      message: "Subscription plan created successfully",
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error creating subscription plan",
      error: error.message,
    });
  }
};

export const getAllPlans = async (req, res) => {
  try {
    const plans = await Subscription.find();
    res.status(200).json({
      success: true,
      data: plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching subscription plans",
      error: error.message,
    });
  }
};

export const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const existingPlan = await Subscription.findById(id);
    if (!existingPlan) {
      return res.status(404).json({
        message: "Subscription plan not found",
      });
    }

    if (updateData.isBestseller === true) {
      await Subscription.updateMany(
        { _id: { $ne: id } },
        { isBestseller: false },
      );
    }

    const updatedPlan = await Subscription.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    await logAdminActivity({
      req,
      action: "update",
      module: "subscription",
      entityType: "subscription_plan",
      entityId: id,
      previousValues: existingPlan,
      updatedValues: updatedPlan
    });

    res.status(200).json({
      message: "Subscription plan updated successfully",
      data: updatedPlan,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating subscription plan",
      error: error.message,
    });
  }
};
export const deletePlan = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedPlan = await Subscription.findByIdAndDelete(id);

    if (!deletedPlan) {
      return res.status(404).json({
        message: "Subscription plan not found",
      });
    }

    await logAdminActivity({
      req,
      action: "delete",
      module: "subscription",
      entityType: "subscription_plan",
      entityId: id,
      previousValues: deletedPlan
    });

    res.status(200).json({
      message: "Subscription plan deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting subscription plan",
      error: error.message,
    });
  }
};

export const getActivePlan = async (req, res) => {
  try {
    const activePlans = await Subscription.find({ isActive: true });
    res.status(200).json({
      data: activePlans,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching subscription plans",
      error: error.message,
    });
  }
};

export const getSubscriptionStats = async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();

    // Monthly revenue from payments
    const monthlyRevenue = await UserSubscriptions.aggregate([
      {
        $match: {
          status: "success",
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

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
    const barData = months.map((name, i) => {
      const found = monthlyRevenue.find((m) => m._id === i + 1);
      return { name, value: found ? Math.round(found.total / 1000) : 0 };
    });

    // Plan distribution
    const planCounts = await UserSubscriptions.aggregate([
      { $match: { status: "success", subscription: { $ne: null } } },
      { $group: { _id: "$subscription", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "subscriptions",
          localField: "_id",
          foreignField: "_id",
          as: "plan",
        },
      },
      { $unwind: "$plan" },
      { $project: { name: "$plan.planName", count: 1 } },
    ]);

    const total = planCounts.reduce((sum, p) => sum + p.count, 0) || 1;
    const COLORS = ["#f59e0b", "#ef4444", "#10b981", "#6366f1", "#ec4899"];
    const pieData = planCounts.map((p, i) => ({
      name: p.name,
      value: Math.round((p.count / total) * 100),
      color: COLORS[i % COLORS.length],
    }));

    // Summary stats
    const totalUsers = await User.countDocuments();
    const premiumUsers = await UserSubscriptions.distinct("user", { status: "success" });
    const totalRevenue = await UserSubscriptions.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const popularPlan =
      planCounts.sort((a, b) => b.count - a.count)[0]?.name || "N/A";

    res.status(200).json({
      success: true,
      data: {
        barData,
        pieData,
        totalUsers,
        premiumUsers: premiumUsers.length,
        totalRevenue: totalRevenue[0]?.total || 0,
        popularPlan,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching stats",
      error: error.message,
    });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const existingPlan = await Subscription.findById(id);
    if (!existingPlan) {
      return res.status(404).json({ message: "Subscription plan not found" });
    }

    const updatedPlan = await Subscription.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true },
    );

    await logAdminActivity({
      req,
      action: "status_change",
      module: "subscription",
      entityType: "subscription_plan",
      entityId: id,
      previousValues: { isActive: existingPlan.isActive },
      updatedValues: { isActive: updatedPlan.isActive }
    });

    res.status(200).json({
      message: `Subscription plan ${isActive ? "activated" : "deactivated"} successfully`,
      data: updatedPlan,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating subscription status",
      error: error.message,
    });
  }
};

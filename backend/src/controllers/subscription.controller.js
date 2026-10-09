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
    const now = new Date();
    const currentYear = now.getFullYear();

    // Date range boundaries
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);

    const monthStart = new Date();
    monthStart.setDate(monthStart.getDate() - 30);

    const yearStart = new Date();
    yearStart.setDate(yearStart.getDate() - 365);

    // 1. Monthly revenue from payments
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
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const barData = months.map((name, i) => {
      const found = monthlyRevenue.find((m) => m._id === i + 1);
      return { name, value: found ? Math.round(found.total) : 0 };
    });

    // 2. Plan distribution
    const planCounts = await UserSubscriptions.aggregate([
      { $match: { status: "success", subscriptions: { $ne: null } } },
      { $group: { _id: "$subscriptions", count: { $sum: 1 } } },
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

    const totalPlanCount = planCounts.reduce((sum, p) => sum + p.count, 0) || 1;
    const COLORS = ["#14b8a6", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];
    const pieData = planCounts.map((p, i) => ({
      name: p.name,
      value: Math.round((p.count / totalPlanCount) * 100),
      color: COLORS[i % COLORS.length],
    }));

    // 3. Status Distributions
    const totalUsers = await User.countDocuments();
    const totalSubs = await UserSubscriptions.countDocuments();
    const activeSubs = await UserSubscriptions.countDocuments({ status: "success", endDate: { $gt: now } });
    const expiredSubs = await UserSubscriptions.countDocuments({ status: "expired" });
    const cancelledSubs = await UserSubscriptions.countDocuments({ status: "cancelled" });

    // 4. Currency Splits
    const revenueINR = await UserSubscriptions.aggregate([
      { $match: { status: "success", currency: "INR" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);
    const revenueUSD = await UserSubscriptions.aggregate([
      { $match: { status: "success", currency: "USD" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // 5. Periodic Sales
    const todaySales = await UserSubscriptions.aggregate([
      { $match: { status: "success", createdAt: { $gte: todayStart } } },
      { $group: { _id: "$currency", total: { $sum: "$amount" } } }
    ]);
    const weeklySales = await UserSubscriptions.aggregate([
      { $match: { status: "success", createdAt: { $gte: weekStart } } },
      { $group: { _id: "$currency", total: { $sum: "$amount" } } }
    ]);
    const monthlySales = await UserSubscriptions.aggregate([
      { $match: { status: "success", createdAt: { $gte: monthStart } } },
      { $group: { _id: "$currency", total: { $sum: "$amount" } } }
    ]);
    const yearlySales = await UserSubscriptions.aggregate([
      { $match: { status: "success", createdAt: { $gte: yearStart } } },
      { $group: { _id: "$currency", total: { $sum: "$amount" } } }
    ]);

    // 6. Conversions & Rates
    const conversionRate = totalUsers > 0 ? parseFloat(((activeSubs / totalUsers) * 100).toFixed(1)) : 0;
    const renewalRate = totalSubs > 0 
      ? parseFloat(((await UserSubscriptions.countDocuments({ lifecycleEvent: "renewed", status: "success" }) / totalSubs) * 100).toFixed(1))
      : 0;
    const cancellationRate = totalSubs > 0 ? parseFloat(((cancelledSubs / totalSubs) * 100).toFixed(1)) : 0;

    const popularPlan = planCounts.sort((a, b) => b.count - a.count)[0]?.name || "N/A";

    res.status(200).json({
      success: true,
      data: {
        barData,
        pieData,
        totalUsers,
        premiumUsers: activeSubs,
        totalSubs,
        expiredSubs,
        cancelledSubs,
        revenueINR: revenueINR[0]?.total || 0,
        revenueUSD: revenueUSD[0]?.total || 0,
        todaySales: {
          INR: todaySales.find(s => s._id === "INR")?.total || 0,
          USD: todaySales.find(s => s._id === "USD")?.total || 0,
        },
        weeklySales: {
          INR: weeklySales.find(s => s._id === "INR")?.total || 0,
          USD: weeklySales.find(s => s._id === "USD")?.total || 0,
        },
        monthlySales: {
          INR: monthlySales.find(s => s._id === "INR")?.total || 0,
          USD: monthlySales.find(s => s._id === "USD")?.total || 0,
        },
        yearlySales: {
          INR: yearlySales.find(s => s._id === "INR")?.total || 0,
          USD: yearlySales.find(s => s._id === "USD")?.total || 0,
        },
        conversionRate,
        renewalRate,
        cancellationRate,
        popularPlan,
      },
    });
  } catch (error) {
    console.error("[getSubscriptionStats Error]:", error);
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

import { User } from "../models/user.model.js";
import { Trip } from "../models/trip.model.js";

export const dashboardData = async (req, res) => {
  try {
    const [totalUsers, randomUsers, totalTrips] = await Promise.all([
      User.countDocuments(),
      User.aggregate([
        { $match: { verified: "verified" } },
        { $sample: { size: 4 } },
      ]),
      Trip.countDocuments({
        departureDate: { $lte: new Date() },
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        randomUsers,
        totalTrips,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
      error: error.message,
    });
  }
};
export const getAdminDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const pendingKYC = await User.countDocuments({ verified: "pending" });
    const verifiedKYC = await User.countDocuments({ verified: "verified" });
    const rejectedKYC = await User.countDocuments({ verified: "rejected" });

    return res.status(200).json({
      success: true,
      data: { totalUsers, pendingKYC, verifiedKYC, rejectedKYC },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

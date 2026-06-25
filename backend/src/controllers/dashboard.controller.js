import { User } from "../models/user.model.js";
import { Trip } from "../models/trip.model.js";
import Listing from "../models/listing.model.js";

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

    // Dynamic stats
    const totalB2BListings = await Listing.countDocuments();
    const totalMatches = await Trip.countDocuments({ travelbuddy: { $ne: null } });

    // Aggregate monthly B2B trends for the current year
    const currentYear = new Date().getFullYear();
    const startDate = new Date(`${currentYear}-01-01T00:00:00.000Z`);
    const endDate = new Date(`${currentYear}-12-31T23:59:59.999Z`);

    const b2bTrendsRaw = await Listing.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            category: "$category",
          },
          count: { $sum: 1 },
        },
      },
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

    const b2bTrends = months.map((name) => ({
      name,
      travel: 0,
      hotel: 0,
      food: 0,
      activity: 0,
    }));

    b2bTrendsRaw.forEach((item) => {
      const monthIdx = item._id.month - 1; // 1-indexed to 0-indexed
      if (monthIdx >= 0 && monthIdx < 12) {
        let category = item._id.category;
        if (category === "restaurant") {
          category = "food";
        }
        if (b2bTrends[monthIdx][category] !== undefined) {
          b2bTrends[monthIdx][category] = item.count;
        }
      }
    });

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        pendingKYC,
        verifiedKYC,
        rejectedKYC,
        totalB2BListings,
        totalMatches,
        b2bTrends,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

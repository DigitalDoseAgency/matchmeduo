import { User } from "../models/user.model.js";
import { Trip } from "../models/trip.model.js";

const dashboardData = async (req, res) => {
  try {
    const [totalUsers, randomUsers, totalTrips] = await Promise.all([
      User.countDocuments(),
      User.aggregate([{ $sample: { size: 4 } }]),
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

export { dashboardData };

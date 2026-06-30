import mongoose from "mongoose";

const cronLogSchema = new mongoose.Schema(
  {
    jobName: {
      type: String,
      required: true, // e.g. "daily_audit", "weekly_summary", "performance_recalc"
    },
    status: {
      type: String,
      enum: ["success", "failure"],
      required: true,
    },
    error: {
      type: String,
      default: null,
    },
    executedAt: {
      type: Date,
      default: Date.now,
    },
  }
);

cronLogSchema.index({ jobName: 1, executedAt: -1 });

const CronLog = mongoose.model("CronLog", cronLogSchema);
export default CronLog;

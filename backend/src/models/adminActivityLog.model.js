import mongoose from "mongoose";

const adminActivityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true
    },
    module: {
      type: String,
      required: true
    },
    entityType: {
      type: String,
      required: false
    },
    entityId: {
      type: String,
      required: false
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: false // Optional for failed logins or system actions
    },
    ipAddress: {
      type: String
    },
    userAgent: {
      type: String
    },
    metadata: {
      adminName: { type: String },
      adminEmail: { type: String },
      previousValues: { type: mongoose.Schema.Types.Mixed },
      updatedValues: { type: mongoose.Schema.Types.Mixed },
      customData: { type: mongoose.Schema.Types.Mixed }
    }
  },
  { timestamps: true }
);

export default mongoose.model("AdminActivityLog", adminActivityLogSchema);

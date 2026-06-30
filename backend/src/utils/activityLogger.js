import AdminActivityLog from "../models/adminActivityLog.model.js";

/**
 * Audit-log an administrative action in the command trail.
 * @param {Object} params
 * @param {Object} [params.req] - Express request object to automatically parse admin, IP, user-agent.
 * @param {string} params.action - Action string (e.g. "login", "logout", "create", "update", "delete", etc.)
 * @param {string} [params.module] - Domain classification (e.g. "auth", "user", "listing", "lead", "partner", "subscription", "coupon", "addOn", "cms", "settings")
 * @param {string} [params.entityType] - Type of target entity (e.g. "listing", "lead", "user", etc.)
 * @param {string} [params.entityId] - ID of target entity
 * @param {string|mongoose.Types.ObjectId} [params.adminId] - Fallback admin ID if req is not present
 * @param {Object} [params.previousValues] - Optional previous state for context
 * @param {Object} [params.updatedValues] - Optional updated state for context
 * @param {Object} [params.customData] - Optional additional custom metadata fields
 * @param {Object} [params.metadata] - Backward-compatible parameter for older caller styles
 */
export const logAdminActivity = async ({
  req,
  action,
  module = "listing",
  entityType,
  entityId,
  adminId,
  previousValues,
  updatedValues,
  customData = {},
  metadata = {}
}) => {
  try {
    if (!action) {
      console.warn("Skipping AdminActivityLog write: Missing required action");
      return;
    }

    // Resolve client IP address
    let ipAddress = "";
    if (req) {
      ipAddress = req.headers["x-forwarded-for"] || req.connection?.remoteAddress || req.ip || "";
      if (ipAddress.includes(",")) {
        ipAddress = ipAddress.split(",")[0].trim();
      }
    }

    // Resolve user agent
    const userAgent = req?.headers["user-agent"] || "";

    // Resolve Admin credentials
    const finalAdminId = req?.admin?._id || adminId || null;
    const adminName = req?.admin?.adminname || "";
    const adminEmail = req?.admin?.email || "";

    // Merge customData and legacy metadata parameter
    const mergedCustomData = {
      ...customData,
      ...metadata
    };

    await AdminActivityLog.create({
      action,
      module,
      entityType,
      entityId: entityId ? String(entityId) : undefined,
      adminId: finalAdminId,
      ipAddress,
      userAgent,
      metadata: {
        adminName,
        adminEmail,
        previousValues: previousValues ? JSON.parse(JSON.stringify(previousValues)) : undefined,
        updatedValues: updatedValues ? JSON.parse(JSON.stringify(updatedValues)) : undefined,
        customData: Object.keys(mergedCustomData).length > 0 ? mergedCustomData : undefined
      }
    });
  } catch (error) {
    console.error("Failed to write AdminActivityLog:", error);
  }
};

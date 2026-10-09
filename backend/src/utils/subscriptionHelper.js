import { Subscription } from "../models/subscription.model.js";
import { AddOns } from "../models/addOns.model.js";
import Coupon from "../models/coupon.model.js";
import { UserSubscriptions } from "../models/userSubscriptions.model.js";

/**
 * Calculates the final subscription pricing on the server side.
 * Throws an error with descriptive message if validation fails.
 * 
 * @param {Object} params
 * @param {string} params.planId - Mongoose ID of the subscription plan
 * @param {string[]} params.addOns - Array of Mongoose IDs of chosen add-ons
 * @param {string} [params.couponCode] - Optional coupon code string
 * @param {string} params.currency - Billing currency ("INR" or "USD")
 * @param {string} params.userId - User ID for coupon usage validations
 * @returns {Promise<Object>} pricing details: { subtotal, discount, total, couponDoc }
 */
export const calculateTotalAmount = async ({ planId, addOns, couponCode, currency, userId }) => {
  if (!planId) {
    throw new Error("Plan ID is required");
  }
  if (!currency || (currency !== "INR" && currency !== "USD")) {
    throw new Error("Invalid currency specified. Must be 'INR' or 'USD'");
  }

  // 1. Fetch and validate plan
  const plan = await Subscription.findById(planId);
  if (!plan) {
    throw new Error("Subscription plan not found");
  }
  if (!plan.isActive) {
    throw new Error("Subscription plan is currently inactive");
  }

  const basePriceObj = plan.price.find((p) => p.currency === currency);
  const offerPriceObj = plan.offerPrice.find((p) => p.currency === currency);

  if (!basePriceObj || !offerPriceObj) {
    throw new Error(`Plan pricing for currency ${currency} is not configured`);
  }

  // Base price defaults to offerPrice if defined, otherwise regular price
  const planBasePrice = offerPriceObj.value;

  // 2. Fetch and validate add-ons
  let addonsTotal = 0;
  const validAddonIds = [];
  if (addOns && addOns.length > 0) {
    for (const addonId of addOns) {
      if (!addonId) continue;
      const addon = await AddOns.findById(addonId);
      if (!addon) {
        throw new Error(`Add-On not found: ${addonId}`);
      }
      const addonPriceObj = addon.price.find((p) => p.currency === currency);
      if (!addonPriceObj) {
        throw new Error(`Add-On "${addon.name}" is not priced in ${currency}`);
      }
      addonsTotal += addonPriceObj.value;
      validAddonIds.push(addon._id);
    }
  }

  const subtotal = planBasePrice + addonsTotal;
  let discount = 0;
  let couponDoc = null;

  // 3. Validate coupon if provided
  if (couponCode && couponCode.trim()) {
    const coupon = await Coupon.findOne({ couponCode: couponCode.trim(), isActive: true });
    if (!coupon) {
      throw new Error("Invalid coupon code or coupon is inactive");
    }

    const now = new Date();
    // Expiry check
    if (!coupon.neverExpiry && coupon.expiryDate && coupon.expiryDate < now) {
      throw new Error("Coupon has expired");
    }
    // Start date check
    if (coupon.startDate && coupon.startDate > now) {
      throw new Error("Coupon is not active yet");
    }
    // Total usage limit check
    if (coupon.totalUsageLimit && coupon.usageCount >= coupon.totalUsageLimit) {
      throw new Error("Coupon overall usage limit reached");
    }
    // Selected plans check
    if (
      coupon.selectedPlans &&
      coupon.selectedPlans.length > 0 &&
      !coupon.selectedPlans.map((id) => id.toString()).includes(planId.toString())
    ) {
      throw new Error("Coupon is not applicable for this subscription plan");
    }

    // Per-user limit check
    if (coupon.perUserLimit && userId) {
      const userUsage = await UserSubscriptions.countDocuments({
        user: userId,
        coupon: coupon._id,
        status: "success",
      });
      if (userUsage >= coupon.perUserLimit) {
        throw new Error(`You have reached the limit for using this coupon (${coupon.perUserLimit} times)`);
      }
    }

    // New users only check
    if (coupon.newUsersOnly && userId) {
      const hasPriorSub = await UserSubscriptions.exists({
        user: userId,
        status: "success",
      });
      if (hasPriorSub) {
        throw new Error("This coupon is only valid for new subscribers");
      }
    }

    // Calculate discount
    if (coupon.discountType === "flat") {
      discount = currency === "USD" ? (coupon.USDPrice || 0) : (coupon.INRPrice || 0);
    } else if (coupon.discountType === "percentage") {
      discount = Math.round((planBasePrice * (coupon.discountValue || 0)) / 100);
    }

    // Discount cannot exceed subtotal
    if (discount > subtotal) {
      discount = subtotal;
    }
    couponDoc = coupon;
  }

  const total = subtotal - discount;

  return {
    subtotal,
    discount,
    total: Math.max(0, total),
    couponDoc,
  };
};

/**
 * Generates a unique invoice number.
 * @returns {string}
 */
export const generateInvoiceNumber = () => {
  return "INV-" + Date.now() + "-" + Math.floor(1000 + Math.random() * 9000);
};

/**
 * Calculates prorated upgrade pricing if a user upgrades to a higher plan.
 * @param {string} userId 
 * @param {string} newPlanId 
 * @param {string} currency 
 * @returns {Promise<{ credit: number, total: number, oldSubId: string|null }>}
 */
export const calculateProratedUpgrade = async (userId, newPlanId, currency) => {
  const activeSub = await UserSubscriptions.findOne({
    user: userId,
    status: { $in: ["success", "cancelled"] },
    endDate: { $gt: new Date() }
  }).populate("subscriptions");

  if (!activeSub) {
    return { credit: 0, oldSubId: null };
  }

  const newPlan = await Subscription.findById(newPlanId);
  if (!newPlan) {
    throw new Error("Target upgrade plan not found");
  }

  const newPriceObj = newPlan.price.find(p => p.currency === currency);
  const newOfferPriceObj = newPlan.offerPrice.find(p => p.currency === currency);
  const newPrice = newOfferPriceObj ? newOfferPriceObj.value : (newPriceObj ? newPriceObj.value : 0);

  const oldPlanPrice = activeSub.amount || 0;

  // Calculate proration
  const now = new Date();
  const totalDurationMs = activeSub.endDate.getTime() - activeSub.startDate.getTime();
  const remainingMs = activeSub.endDate.getTime() - now.getTime();

  if (totalDurationMs <= 0 || remainingMs <= 0) {
    return { credit: 0, oldSubId: activeSub._id };
  }

  // Calculate prorated credit
  const credit = parseFloat((oldPlanPrice * (remainingMs / totalDurationMs)).toFixed(2));
  
  // Upgrade price: new plan price minus credit
  const total = Math.max(0, parseFloat((newPrice - credit).toFixed(2)));

  return {
    credit,
    total,
    oldSubId: activeSub._id
  };
};

import crypto from "crypto";
import { UserSubscriptions } from "../models/userSubscriptions.model.js";
import { Subscription } from "../models/subscription.model.js";
import { User } from "../models/user.model.js";
import Coupon from "../models/coupon.model.js";
import { transitionPaymentState, PAYMENT_STATES } from "./paymentState.service.js";

/**
 * Verifies Razorpay Webhook Signature authenticity.
 * @param {Buffer|string} rawBody 
 * @param {string} signature 
 * @returns {boolean}
 */
export const verifyRazorpaySignature = (rawBody, signature) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[Razorpay Webhook Error] RAZORPAY_WEBHOOK_SECRET is not defined in env.");
    return false;
  }
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  return expectedSignature === signature;
};

/**
 * Asynchronously activates a subscription based on webhook payment metadata.
 */
export const activateSubscriptionAsync = async ({
  orderId,
  paymentId,
  amount,
  currency,
  userId,
  planId,
  addOns = [],
  couponCode = "",
  paymentMethod = "razorpay",
}) => {
  // Check if subscription record already exists
  let sub = await UserSubscriptions.findOne({
    $or: [{ order_id: orderId }, { payment_id: paymentId }],
  });

  if (sub) {
    // If it exists but is not captured/success, update it
    if (sub.status !== PAYMENT_STATES.COMPLETED) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.COMPLETED);
    }
    return sub;
  }

  // Calculate dates
  const startDate = new Date();
  const endDate = new Date();

  if (planId) {
    const plan = await Subscription.findById(planId).select("duration");
    if (plan) {
      const duration = plan.duration.toLowerCase();
      if (duration.includes("year")) {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        const monthMatch = duration.match(/(\d+)/);
        const months = monthMatch ? parseInt(monthMatch[1]) : 1;
        endDate.setMonth(endDate.getMonth() + months);
      }
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }
  } else {
    endDate.setMonth(endDate.getMonth() + 1);
  }

  // Redeem Coupon
  let couponId = undefined;
  if (couponCode) {
    const coupon = await Coupon.findOneAndUpdate(
      { couponCode: couponCode.trim() },
      { $inc: { usageCount: 1 } },
      { new: true }
    );
    if (coupon) {
      couponId = coupon._id;
    }
  }

  // Deactivate prior active subscriptions
  const oldUser = await User.findById(userId);
  if (oldUser && oldUser.subscription) {
    await UserSubscriptions.findByIdAndUpdate(oldUser.subscription, {
      status: PAYMENT_STATES.CANCELLED,
    });
  }

  // Parse add-ons safely
  let resolvedAddOns = [];
  if (typeof addOns === "string") {
    try {
      resolvedAddOns = JSON.parse(addOns);
    } catch {
      resolvedAddOns = [];
    }
  } else if (Array.isArray(addOns)) {
    resolvedAddOns = addOns;
  }

  // Create new active user subscription
  sub = await UserSubscriptions.create({
    order_id: orderId,
    payment_id: paymentId,
    amount,
    currency,
    status: PAYMENT_STATES.COMPLETED,
    paymentMethod,
    user: userId,
    subscriptions: planId || undefined,
    addOns: resolvedAddOns,
    coupon: couponId,
    startDate,
    endDate,
  });

  // Link to user profile
  await User.findByIdAndUpdate(userId, { subscription: sub._id });
  console.log(`[Webhook Activation Success] Activated subscription ID: ${sub._id} for user ID: ${userId}`);
  return sub;
};

/**
 * Main processor of Razorpay webhook events.
 * @param {object} payload 
 * @returns {Promise<{ status: string, result: string, metadata: object }>}
 */
export const processRazorpayWebhook = async (payload) => {
  const event = payload.event;
  const data = payload.payload;

  console.log(`[Razorpay Webhook Router] Processing event: ${event}`);

  if (event === "payment.captured" || event === "order.paid") {
    const paymentObj = data.payment?.entity;
    const orderObj = data.order?.entity || {};

    const orderId = paymentObj?.order_id || orderObj?.id;
    const paymentId = paymentObj?.id;
    const amount = paymentObj ? Number(paymentObj.amount) / 100 : 0; // Paise -> INR
    const currency = paymentObj?.currency || "INR";

    // Extract notes
    const notes = paymentObj?.notes || orderObj?.notes || {};
    const userId = notes.userId;
    const planId = notes.planId;
    const couponCode = notes.couponCode || "";
    const addOns = notes.addOns ? JSON.parse(notes.addOns) : [];

    if (!userId || !planId) {
      console.warn(`[Razorpay Webhook Warning] Webhook received without user/plan notes. Event ID: ${payload.created_at}`);
      return {
        status: "ignored",
        result: "Ignored: Missing metadata notes for user or plan details",
        metadata: { orderId, paymentId },
      };
    }

    const sub = await activateSubscriptionAsync({
      orderId,
      paymentId,
      amount,
      currency,
      userId,
      planId,
      addOns,
      couponCode,
      paymentMethod: paymentObj?.method || "razorpay",
    });

    return {
      status: "processed",
      result: "Success: Activated subscription",
      metadata: {
        userId,
        subscriptionId: sub._id,
        paymentId,
        orderId,
      },
    };
  }

  if (event === "payment.failed") {
    const paymentObj = data.payment?.entity;
    const orderId = paymentObj?.order_id;
    const paymentId = paymentObj?.id;

    const sub = await UserSubscriptions.findOne({
      $or: [{ order_id: orderId }, { payment_id: paymentId }],
    });

    if (sub) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.FAILED);
      return {
        status: "processed",
        result: "Success: State transitioned to failed",
        metadata: { subscriptionId: sub._id, userId: sub.user, orderId, paymentId },
      };
    }

    return {
      status: "ignored",
      result: "Ignored: No matching subscription record found to fail",
      metadata: { orderId, paymentId },
    };
  }

  if (event === "refund.processed") {
    const refundObj = data.refund?.entity;
    const paymentId = refundObj?.payment_id;

    const sub = await UserSubscriptions.findOne({ payment_id: paymentId });

    if (sub) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.REFUNDED);
      return {
        status: "processed",
        result: "Success: State transitioned to refunded",
        metadata: { subscriptionId: sub._id, userId: sub.user, paymentId },
      };
    }

    return {
      status: "ignored",
      result: "Ignored: No matching subscription record found to refund",
      metadata: { paymentId },
    };
  }

  return {
    status: "ignored",
    result: `Ignored: Event type '${event}' is not handled`,
    metadata: {},
  };
};

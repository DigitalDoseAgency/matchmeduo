import { UserSubscriptions } from "../models/userSubscriptions.model.js";
import { Subscription } from "../models/subscription.model.js";
import { User } from "../models/user.model.js";
import Coupon from "../models/coupon.model.js";
import Razorpay from "razorpay";
import crypto from "crypto";
import {
  Client,
  Environment,
  OrdersController,
  CheckoutPaymentIntent,
} from "@paypal/paypal-server-sdk";
import { calculateTotalAmount, generateInvoiceNumber, calculateProratedUpgrade } from "../utils/subscriptionHelper.js";
import { validateSubscriptionPurchase, releaseLock } from "../services/subscriptionValidation.service.js";
import { sendNotification } from "../utils/notify.js";
import { io, users } from "../socket.js";
import { logAdminActivity } from "../utils/activityLogger.js";
import { dispatchUserNotification } from "../services/notification.service.js";

const paypalClient = new Client({
  clientCredentialsAuthCredentials: {
    oAuthClientId: process.env.PAYPAL_CLIENT_ID,
    oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET,
  },
  environment:
    process.env.NODE_ENV === "production"
      ? Environment.Production
      : Environment.Sandbox,
});
const paypalOrders = new OrdersController(paypalClient);

const instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export const createOrder = async (req, res) => {
  const userId = req.user._id;
  const { planId, addOns, couponCode, currency } = req.body;
  try {
    console.log(`[Order Creation] Initiating order calculations for planId: ${planId}, user: ${userId}`);

    await validateSubscriptionPurchase(userId, planId);

    let total = 0;
    if (req.body.isUpgrade) {
      const upgradeCalc = await calculateProratedUpgrade(userId, planId, currency);
      total = upgradeCalc.total;
    } else {
      const calc = await calculateTotalAmount({
        planId,
        addOns,
        couponCode,
        currency,
        userId
      });
      total = calc.total;
    }

    if (total === 0 && !req.body.isUpgrade) {
      releaseLock(userId);
      return res.status(400).json({ message: "Order amount cannot be zero. Please use free subscription instead." });
    }

    if (currency === "USD") {
      const { body: paypalOrder } = await paypalOrders.createOrder({
        body: {
          intent: CheckoutPaymentIntent.Capture,
          purchaseUnits: [
            {
              description: "MatchMeDuo Subscription Payment",
              amount: {
                currencyCode: currency,
                value: String(Number(total).toFixed(2)),
              },
              customId: JSON.stringify({
                userId: String(userId),
                planId: String(planId),
                addOns: addOns || [],
                couponCode: couponCode || "",
              }),
            },
          ],
          applicationContext: {
            shippingPreference: "NO_SHIPPING",
          },
        },
      });

      console.log(`[Order Creation] Created PayPal Order ID: ${paypalOrder.id} for total: $${total}`);
      releaseLock(userId);
      return res.status(200).json({ Order: paypalOrder });
    }

    // Razorpay expectations: amount is in paise
    const options = { 
      amount: Math.round(Number(total) * 100), 
      currency,
      notes: {
        userId: String(userId),
        planId: String(planId),
        addOns: JSON.stringify(addOns || []),
        couponCode: couponCode || "",
      }
    };
    const Order = await instance.orders.create(options);
    console.log(`[Order Creation] Created Razorpay Order ID: ${Order.id} for total: Rs. ${total}`);
    releaseLock(userId);
    return res.status(200).json({ Order });
  } catch (error) {
    releaseLock(userId);
    console.error("[createOrder Error]:", error);
    try {
      await UserSubscriptions.create({
        order_id: null,
        payment_id: null,
        amount: 0,
        currency: currency || "INR",
        status: "failed",
        paymentMethod: currency === "USD" ? "paypal" : "razorpay",
        user: userId,
        subscriptions: planId || undefined,
        addOns: addOns || [],
        startDate: new Date(),
        endDate: new Date(),
        errorMessage: `Order creation failed: ${error.message || "Unknown error"}`,
        isDeveloperIssue: true
      });
    } catch (dbErr) {
      console.error("[Failed to log order error to DB]:", dbErr);
    }
    return res.status(error.status || 400).json({ message: error.message || "Failed to create order" });
  }
};

const createUserSubscription = async ({
  order_id,
  payment_id,
  signature,
  amount,
  currency,
  paymentMethod,
  userId,
  planId,
  addOns,
  couponCode,
  lifecycleEvent = "activated",
  previousSubscription = null,
}) => {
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

  let couponId = undefined;
  if (couponCode) {
    // Atomically increment the coupon usage count
    const coupon = await Coupon.findOneAndUpdate(
      { couponCode: couponCode.trim() },
      { $inc: { usageCount: 1 } },
      { new: true }
    );
    if (coupon) {
      couponId = coupon._id;
      console.log(`[Coupon Redeemed] Coupon ${couponCode} usageCount incremented to ${coupon.usageCount}`);
    }
  }

  const invoiceNumber = generateInvoiceNumber();

  const userSub = await UserSubscriptions.create({
    order_id,
    payment_id,
    signature,
    amount,
    currency,
    status: "success",
    paymentMethod,
    user: userId,
    subscriptions: planId || undefined,
    addOns: addOns || [],
    coupon: couponId,
    startDate,
    endDate,
    lifecycleEvent,
    previousSubscription,
    invoiceNumber,
  });

  await User.findByIdAndUpdate(userId, { subscription: userSub._id });
  console.log(`[Subscription Activated] User ${userId} successfully subscribed to plan ${planId}. UserSub ID: ${userSub._id}`);

  // Trigger post-payment notifications
  let notifyMsg = `🎉 Your premium travel buddy subscription is active!`;
  let notifyType = "subscription_confirmation";
  if (lifecycleEvent === "upgraded") {
    notifyMsg = `🚀 Subscription upgrade successful! Welcome to your new plan.`;
    notifyType = "welcome";
  } else if (lifecycleEvent === "renewed") {
    notifyMsg = `🔄 Subscription renewal successful! Access extended.`;
    notifyType = "welcome";
  }
  
  await dispatchUserNotification({
    userId,
    type: notifyType,
    message: notifyMsg,
    meta: { subscriptionId: userSub._id },
    referenceEntity: userSub._id,
    referenceModel: "UserSubscriptions"
  });

  return userSub;
};

export const freeSubscription = async (req, res) => {
  const userId = req.user._id;
  const { planId, addOns, couponCode, currency } = req.body;
  try {
    console.log(`[Free Subscription Request] Initiating activation check for planId: ${planId}, user: ${userId}`);

    await validateSubscriptionPurchase(userId, planId);

    // Recalculate server-side pricing to ensure final total is exactly 0
    const { total } = await calculateTotalAmount({
      planId,
      addOns,
      couponCode,
      currency,
      userId
    });

    if (total !== 0) {
      releaseLock(userId);
      console.warn(`[Free Subscription Rejected] Calculated total for plan ${planId} is ${total}, expected 0.`);
      return res.status(400).json({ message: "Subscription activation failed. Plan is not free." });
    }

    await createUserSubscription({
      amount: 0,
      currency,
      paymentMethod: "free",
      userId,
      planId,
      addOns,
      couponCode,
    });

    releaseLock(userId);
    return res
      .status(200)
      .json({ message: "Subscription activated successfully" });
  } catch (error) {
    releaseLock(userId);
    console.error("[freeSubscription Error]:", error);
    return res.status(error.status || 400).json({ message: error.message || "Something went wrong" });
  }
};

export const getUserSubscriptionsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const subscriptions = await UserSubscriptions.find({ user: userId })
      .populate("subscriptions", "planName duration benefits")
      .sort({ createdAt: -1 });
    return res.status(200).json({ data: subscriptions });
  } catch (error) {
    console.error("[getUserSubscriptionsByUserId Error]:", error);
    return res.status(500).json({ message: "Failed to fetch user subscriptions" });
  }
};

export const getAllUserSubscriptions = async (req, res) => {
  try {
    const subscriptions = await UserSubscriptions.find()
      .populate("user", "firstname lastname")
      .populate("subscriptions", "planName");
    return res.status(200).json({ subscriptions });
  } catch (error) {
    console.error("[getAllUserSubscriptions Error]:", error);
    return res.status(500).json({ message: "Failed to fetch all subscriptions" });
  }
};

export const verifyPayment = async (req, res) => {
  const userId = req.user._id;
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    paypal_order_id,
    amount,
    currency,
    planId,
    addOns,
    couponCode,
  } = req.body;

  try {
    await validateSubscriptionPurchase(userId, planId);

    console.log(`[Payment Verification] Verifying payment for user: ${userId}, plan: ${planId}`);

    // 1. Check for duplicate transaction (Idempotency)
    const transactionIdToCheck = currency === "USD" ? paypal_order_id : razorpay_order_id;
    if (transactionIdToCheck) {
      const duplicate = await UserSubscriptions.findOne({
        order_id: transactionIdToCheck,
        status: "success"
      });
      if (duplicate) {
        releaseLock(userId);
        console.warn(`[Payment Verification Warning] Duplicate capture attempted for transaction: ${transactionIdToCheck}`);
        return res.status(400).json({ message: "Payment has already been processed and verified." });
      }
    }

    // 2. Server-side expected amount calculation
    const { total: expectedTotal } = await calculateTotalAmount({
      planId,
      addOns,
      couponCode,
      currency,
      userId
    });

    let paymentMethod = null;
    let actualPaidAmount = 0;
    let paymentIdToSave = null;

    if (currency === "USD") {
      const { body: captureResultBody } = await paypalOrders.captureOrder({
        id: paypal_order_id,
        body: {},
      });
      
      console.log(`[PayPal Capture Details]:`, captureResultBody);
      
      if (captureResultBody.status !== "COMPLETED") {
        releaseLock(userId);
        try {
          await UserSubscriptions.create({
            order_id: paypal_order_id,
            payment_id: captureResultBody.id || null,
            amount: expectedTotal,
            currency,
            status: "failed",
            paymentMethod: "paypal",
            user: userId,
            subscriptions: planId || undefined,
            addOns: addOns || [],
            startDate: new Date(),
            endDate: new Date(),
            errorMessage: `PayPal capture status: ${captureResultBody.status || "not completed"}`,
            isDeveloperIssue: false
          });
        } catch (dbErr) {
          console.error("[Failed to log PayPal error to DB]:", dbErr);
        }
        return res.status(400).json({ message: "Payment verification failed: capture not completed" });
      }

      paymentMethod = "paypal";
      paymentIdToSave = captureResultBody.id;

      // Extract capture amount from response details
      const captureObj = captureResultBody.purchaseUnits?.[0]?.payments?.captures?.[0];
      if (captureObj) {
        actualPaidAmount = parseFloat(captureObj.amount?.value);
      } else {
        actualPaidAmount = expectedTotal; // fallback in case of SDK structure edge cases
      }

      // Check PayPal captured amount against server expected amount
      if (Math.abs(actualPaidAmount - expectedTotal) > 0.02) {
        releaseLock(userId);
        console.error(`[Payment Mismatch] Expected $${expectedTotal}, PayPal captured $${actualPaidAmount}`);
        try {
          await UserSubscriptions.create({
            order_id: paypal_order_id,
            payment_id: paymentIdToSave,
            amount: expectedTotal,
            currency,
            status: "failed",
            paymentMethod: "paypal",
            user: userId,
            subscriptions: planId || undefined,
            addOns: addOns || [],
            startDate: new Date(),
            endDate: new Date(),
            errorMessage: `PayPal amount mismatch. Expected $${expectedTotal}, got $${actualPaidAmount}`,
            isDeveloperIssue: true
          });
        } catch (dbErr) {
          console.error("[Failed to log PayPal mismatch to DB]:", dbErr);
        }
        return res.status(400).json({ message: "Payment verification failed: amount mismatch" });
      }

      await createUserSubscription({
        order_id: paypal_order_id,
        payment_id: paymentIdToSave,
        amount: expectedTotal,
        currency,
        paymentMethod,
        userId,
        planId,
        addOns,
        couponCode,
        lifecycleEvent: req.body.isUpgrade ? "upgraded" : (req.body.isRenewal ? "renewed" : "activated"),
        previousSubscription: req.body.previousSubscriptionId || null,
      });
    } else {
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        releaseLock(userId);
        try {
          await UserSubscriptions.create({
            order_id: razorpay_order_id,
            payment_id: razorpay_payment_id,
            signature: razorpay_signature,
            amount: expectedTotal,
            currency,
            status: "failed",
            paymentMethod: "razorpay",
            user: userId,
            subscriptions: planId || undefined,
            addOns: addOns || [],
            startDate: new Date(),
            endDate: new Date(),
            errorMessage: "Razorpay signature invalid",
            isDeveloperIssue: false
          });
        } catch (dbErr) {
          console.error("[Failed to log Razorpay signature invalid to DB]:", dbErr);
        }
        return res.status(400).json({ message: "Payment verification failed: signature invalid" });
      }

      const paymentDetails = await instance.payments.fetch(razorpay_payment_id);
      paymentMethod = paymentDetails.method || "razorpay";
      paymentIdToSave = razorpay_payment_id;
      actualPaidAmount = Number(paymentDetails.amount) / 100; // in INR

      // Check Razorpay captured amount against server expected amount
      if (Math.abs(actualPaidAmount - expectedTotal) > 0.02) {
        releaseLock(userId);
        console.error(`[Payment Mismatch] Expected Rs. ${expectedTotal}, Razorpay captured Rs. ${actualPaidAmount}`);
        try {
          await UserSubscriptions.create({
            order_id: razorpay_order_id,
            payment_id: razorpay_payment_id,
            signature: razorpay_signature,
            amount: expectedTotal,
            currency,
            status: "failed",
            paymentMethod: "razorpay",
            user: userId,
            subscriptions: planId || undefined,
            addOns: addOns || [],
            startDate: new Date(),
            endDate: new Date(),
            errorMessage: `Razorpay amount mismatch. Expected Rs. ${expectedTotal}, got Rs. ${actualPaidAmount}`,
            isDeveloperIssue: true
          });
        } catch (dbErr) {
          console.error("[Failed to log Razorpay mismatch to DB]:", dbErr);
        }
        return res.status(400).json({ message: "Payment verification failed: amount mismatch" });
      }

      await createUserSubscription({
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
        signature: razorpay_signature,
        amount: expectedTotal,
        currency,
        paymentMethod,
        userId,
        planId,
        addOns,
        couponCode,
        lifecycleEvent: req.body.isUpgrade ? "upgraded" : (req.body.isRenewal ? "renewed" : "activated"),
        previousSubscription: req.body.previousSubscriptionId || null,
      });
    }

    releaseLock(userId);
    return res.status(200).json({ message: "Payment verified successfully" });
  } catch (error) {
    releaseLock(userId);
    console.error("[verifyPayment Error]:", error);
    try {
      await UserSubscriptions.create({
        order_id: currency === "USD" ? paypal_order_id : razorpay_order_id,
        payment_id: razorpay_payment_id || null,
        amount: amount || 0,
        currency: currency || "INR",
        status: "failed",
        paymentMethod: currency === "USD" ? "paypal" : "razorpay",
        user: userId,
        subscriptions: planId || undefined,
        addOns: addOns || [],
        startDate: new Date(),
        endDate: new Date(),
        errorMessage: `verifyPayment exception: ${error.message || "Unknown error"}`,
        isDeveloperIssue: true
      });
    } catch (dbErr) {
      console.error("[Failed to log verifyPayment exception to DB]:", dbErr);
    }
    return res.status(error.status || 500).json({ message: error.message || "Something went wrong" });
  }
};

export const cancelSubscription = async (req, res) => {
  try {
    const userId = req.user._id;
    const { immediate } = req.body;

    console.log(`[Subscription Cancellation Request] User: ${userId}, Immediate: ${immediate}`);

    const user = await User.findById(userId);
    if (!user || !user.subscription) {
      return res.status(400).json({ message: "You do not have an active subscription." });
    }

    const subscription = await UserSubscriptions.findById(user.subscription);
    if (!subscription) {
      user.subscription = null;
      await user.save();
      return res.status(400).json({ message: "Subscription record not found. Profile references cleared." });
    }

    if (subscription.status === "cancelled") {
      return res.status(400).json({ message: "Subscription is already cancelled." });
    }

    // Set status to cancelled
    subscription.status = "cancelled";
    await subscription.save();

    if (immediate) {
      // Clear reference immediately
      user.subscription = null;
      await user.save();
      console.log(`[Subscription Cancellation] User ${userId} cancelled subscription ${subscription._id} immediately.`);
    } else {
      console.log(`[Subscription Cancellation] User ${userId} cancelled subscription ${subscription._id} (end of cycle).`);
    }

    return res.status(200).json({
      success: true,
      message: immediate
        ? "Subscription cancelled immediately."
        : "Subscription cancelled. You will continue to have access until the end of your billing cycle."
    });
  } catch (error) {
    console.error("[cancelSubscription Error]:", error);
    return res.status(500).json({ message: "Failed to cancel subscription." });
  }
};

export const calculateUpgrade = async (req, res) => {
  const userId = req.user._id;
  const { planId, currency } = req.body;
  try {
    const calc = await calculateProratedUpgrade(userId, planId, currency);
    return res.status(200).json({ success: true, data: calc });
  } catch (error) {
    console.error("[calculateUpgrade Error]:", error);
    return res.status(400).json({ message: error.message || "Failed to calculate upgrade price" });
  }
};

export const downgradeSubscription = async (req, res) => {
  const userId = req.user._id;
  const { planId, currency } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user || !user.subscription) {
      return res.status(400).json({ message: "You do not have an active subscription to downgrade." });
    }

    const activeSub = await UserSubscriptions.findById(user.subscription).populate("subscriptions");
    if (!activeSub) {
      return res.status(400).json({ message: "Active subscription record not found." });
    }

    const targetPlan = await Subscription.findById(planId);
    if (!targetPlan) {
      return res.status(400).json({ message: "Target downgrade plan not found." });
    }

    // Schedule downgrade at end of cycle: mark current as cancelled, create pending scheduled record
    activeSub.status = "cancelled"; // user maintains access until endDate
    await activeSub.save();

    const scheduledPriceObj = targetPlan.price.find(p => p.currency === currency) || { value: 0 };
    const scheduledOfferObj = targetPlan.offerPrice.find(p => p.currency === currency);
    const amount = scheduledOfferObj ? scheduledOfferObj.value : scheduledPriceObj.value;

    const startDate = activeSub.endDate;
    const endDate = new Date(startDate);
    const duration = targetPlan.duration.toLowerCase();
    if (duration.includes("year")) {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      const monthMatch = duration.match(/(\d+)/);
      const months = monthMatch ? parseInt(monthMatch[1]) : 1;
      endDate.setMonth(endDate.getMonth() + months);
    }

    const downgradeSub = await UserSubscriptions.create({
      amount,
      currency,
      status: "pending",
      paymentMethod: activeSub.paymentMethod,
      user: userId,
      subscriptions: planId,
      startDate,
      endDate,
      lifecycleEvent: "downgraded",
      previousSubscription: activeSub._id,
      invoiceNumber: generateInvoiceNumber(),
    });

    // Notify user of schedule
    await dispatchUserNotification({
      userId,
      type: "cancellation_confirmation",
      message: `📉 Your downgrade to "${targetPlan.planName}" is scheduled for ${activeSub.endDate.toLocaleDateString()}`,
      meta: { subscriptionId: downgradeSub._id },
      referenceEntity: downgradeSub._id,
      referenceModel: "UserSubscriptions"
    });

    return res.status(200).json({
      success: true,
      message: `Subscription downgrade to "${targetPlan.planName}" successfully scheduled at ${activeSub.endDate.toLocaleDateString()}`,
      data: downgradeSub
    });
  } catch (error) {
    console.error("[downgradeSubscription Error]:", error);
    return res.status(500).json({ message: "Failed to schedule downgrade." });
  }
};

export const downloadInvoice = async (req, res) => {
  const { subscriptionId } = req.params;
  try {
    const sub = await UserSubscriptions.findById(subscriptionId)
      .populate("user", "firstname lastname email")
      .populate("subscriptions", "planName");

    if (!sub) {
      return res.status(404).json({ message: "Invoice or subscription record not found" });
    }

    // Authorization check: User can only download their own invoice, unless admin
    if (req.user && String(sub.user._id) !== String(req.user._id) && !req.admin) {
      return res.status(403).json({ message: "Forbidden: You are not authorized to access this invoice" });
    }

    return res.status(200).json({
      success: true,
      invoice: {
        invoiceNumber: sub.invoiceNumber || `INV-${sub._id}`,
        paymentReceipt: sub.payment_id || sub.order_id || "N/A",
        userName: `${sub.user.firstname} ${sub.user.lastname}`,
        userEmail: sub.user.email,
        planName: sub.subscriptions?.planName || "Add-on Plan",
        amountPaid: sub.amount,
        currency: sub.currency,
        paymentMethod: sub.paymentMethod || "online",
        startDate: sub.startDate,
        endDate: sub.endDate,
        lifecycleEvent: sub.lifecycleEvent,
        status: sub.status,
      }
    });
  } catch (error) {
    console.error("[downloadInvoice Error]:", error);
    return res.status(500).json({ message: "Failed to fetch invoice details" });
  }
};

export const adminCancelSubscription = async (req, res) => {
  const { subscriptionId } = req.params;
  try {
    const sub = await UserSubscriptions.findById(subscriptionId);
    if (!sub) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    sub.status = "cancelled";
    sub.lifecycleEvent = "cancelled";
    await sub.save();

    // Notify user
    await dispatchUserNotification({
      userId: sub.user,
      type: "cancellation_confirmation",
      message: "❌ Your subscription has been cancelled immediately by an administrator.",
      meta: { subscriptionId: sub._id },
      referenceEntity: sub._id,
      referenceModel: "UserSubscriptions"
    });

    await logAdminActivity({
      req,
      action: "subscription_cancelled",
      module: "userSubscription",
      entityType: "UserSubscriptions",
      entityId: subscriptionId,
      previousValues: { status: "success" },
      updatedValues: { status: "cancelled" }
    });

    return res.status(200).json({ success: true, message: "Subscription cancelled immediately by Admin" });
  } catch (error) {
    console.error("[adminCancelSubscription Error]:", error);
    return res.status(500).json({ message: "Failed to cancel subscription by Admin" });
  }
};

export const adminExtendSubscription = async (req, res) => {
  const { subscriptionId } = req.params;
  const { days } = req.body;
  try {
    if (!days || days <= 0) {
      return res.status(400).json({ message: "Please specify a positive number of days to extend" });
    }

    const sub = await UserSubscriptions.findById(subscriptionId);
    if (!sub) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    const newEndDate = new Date(sub.endDate);
    newEndDate.setDate(newEndDate.getDate() + Number(days));
    sub.endDate = newEndDate;
    sub.lifecycleEvent = "renewed";
    await sub.save();

    await dispatchUserNotification({
      userId: sub.user,
      type: "subscription_confirmation",
      message: `📅 Your subscription has been extended by ${days} days by an administrator. New expiry: ${newEndDate.toLocaleDateString()}`,
      meta: { subscriptionId: sub._id },
      referenceEntity: sub._id,
      referenceModel: "UserSubscriptions"
    });

    await logAdminActivity({
      req,
      action: "subscription_extended",
      module: "userSubscription",
      entityType: "UserSubscriptions",
      entityId: subscriptionId,
      previousValues: { endDate: sub.endDate },
      updatedValues: { endDate: newEndDate }
    });

    return res.status(200).json({ success: true, message: `Subscription extended successfully by ${days} days.`, data: sub });
  } catch (error) {
    console.error("[adminExtendSubscription Error]:", error);
    return res.status(500).json({ message: "Failed to extend subscription." });
  }
};

export const adminActivateSubscription = async (req, res) => {
  const { targetUserId, planId, currency, paymentMethod } = req.body;
  try {
    const user = await User.findById(targetUserId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const plan = await Subscription.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: "Target plan not found" });
    }

    const priceObj = plan.price.find(p => p.currency === currency) || { value: 0 };
    const offerObj = plan.offerPrice.find(p => p.currency === currency);
    const amount = offerObj ? offerObj.value : priceObj.value;

    const startDate = new Date();
    const endDate = new Date();
    const duration = plan.duration.toLowerCase();
    if (duration.includes("year")) {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      const monthMatch = duration.match(/(\d+)/);
      const months = monthMatch ? parseInt(monthMatch[1]) : 1;
      endDate.setMonth(endDate.getMonth() + months);
    }

    // Cancel old
    if (user.subscription) {
      await UserSubscriptions.findByIdAndUpdate(user.subscription, { status: "cancelled" });
    }

    const sub = await UserSubscriptions.create({
      amount,
      currency,
      status: "success",
      paymentMethod: paymentMethod || "admin_manual",
      user: targetUserId,
      subscriptions: planId,
      startDate,
      endDate,
      lifecycleEvent: "activated",
      invoiceNumber: generateInvoiceNumber(),
    });

    user.subscription = sub._id;
    await user.save();

    await dispatchUserNotification({
      userId: targetUserId,
      type: "subscription_confirmation",
      message: `🎉 Admin manually activated plan "${plan.planName}" for your profile.`,
      meta: { subscriptionId: sub._id },
      referenceEntity: sub._id,
      referenceModel: "UserSubscriptions"
    });

    await logAdminActivity({
      req,
      action: "subscription_manually_activated",
      module: "userSubscription",
      entityType: "UserSubscriptions",
      entityId: sub._id,
      previousValues: { subscription: user.subscription },
      updatedValues: { subscription: sub._id }
    });

    return res.status(200).json({ success: true, message: "Subscription manually activated by Admin", data: sub });
  } catch (error) {
    console.error("[adminActivateSubscription Error]:", error);
    return res.status(500).json({ message: "Failed to manually activate subscription by Admin" });
  }
};

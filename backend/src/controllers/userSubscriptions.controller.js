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
  try {
    const { amount, currency } = req.body;

    if (currency === "USD") {
      const { body: paypalOrder } = await paypalOrders.createOrder({
        body: {
          intent: CheckoutPaymentIntent.Capture,
          purchaseUnits: [
            {
              description: "MatchMeDuo Subscription Payment",
              amount: {
                currencyCode: currency,
                value: String(Number(amount).toFixed(2)),
              },
            },
          ],
          applicationContext: {
            shippingPreference: "NO_SHIPPING",
          },
        },
      });

      return res.status(200).json({ Order: paypalOrder });
    }

    const options = { amount: Number(amount) * 100, currency };
    const Order = await instance.orders.create(options);
    return res.status(200).json({ Order });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Failed to create order" });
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
    const coupon = await Coupon.findOne({ couponCode });
    if (coupon) couponId = coupon._id;
  }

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
  });

  await User.findByIdAndUpdate(userId, { subscription: userSub._id });

  return userSub;
};

export const freeSubscription = async (req, res) => {
  try {
    const { planId, addOns, couponCode, currency } = req.body;
    await createUserSubscription({
      amount: 0,
      currency,
      paymentMethod: "free",
      userId: req.user._id,
      planId,
      addOns,
      couponCode,
    });
    return res
      .status(200)
      .json({ message: "Subscription activated successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getUserSubscriptionsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const subscriptions = await UserSubscriptions.find({ user: userId })
      .populate("subscriptions", "planName")
      .sort({ createdAt: -1 });
    return res.status(200).json({ data: subscriptions });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error });
  }
};

export const getAllUserSubscriptions = async (req, res) => {
  try {
    const subscriptions = await UserSubscriptions.find()
      .populate("user", "firstname lastname")
      .populate("subscriptions", "planName");
    return res.status(200).json({ subscriptions });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error });
  }
};

export const verifyPayment = async (req, res) => {
  try {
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

    let paymentMethod = null;

    if (currency === "USD") {
      const { body: captureResultBody } = await paypalOrders.captureOrder({
        id: paypal_order_id,
        body: {},
      });
      console.log(captureResultBody);
      if (captureResultBody.status !== "COMPLETED") {
        return res.status(400).json({ message: "Payment verification failed" });
      }
      paymentMethod = "paypal";

      await createUserSubscription({
        order_id: paypal_order_id,
        payment_id: captureResultBody.id,
        amount,
        currency,
        paymentMethod,
        userId: req.user._id,
        planId,
        addOns,
        couponCode,
      });
    } else {
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ message: "Payment verification failed" });
      }

      const paymentDetails = await instance.payments.fetch(razorpay_payment_id);
      paymentMethod = paymentDetails.method || null;

      await createUserSubscription({
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id,
        signature: razorpay_signature,
        amount,
        currency,
        paymentMethod,
        userId: req.user._id,
        planId,
        addOns,
        couponCode,
      });
    }

    return res.status(200).json({ message: "Payment verified successfully" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

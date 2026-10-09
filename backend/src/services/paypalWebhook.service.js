import axios from "axios";
import { UserSubscriptions } from "../models/userSubscriptions.model.js";
import { transitionPaymentState, PAYMENT_STATES } from "./paymentState.service.js";
import { activateSubscriptionAsync } from "./razorpayWebhook.service.js";

const getPaypalApiBase = () => {
  return process.env.NODE_ENV === "production"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
};

/**
 * Retrieves an access token from PayPal OAuth2 API.
 * @returns {Promise<string>}
 */
export const getPaypalAccessToken = async () => {
  const base = getPaypalApiBase();
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials missing in environment variables.");
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await axios.post(
    `${base}/v1/oauth2/token`,
    "grant_type=client_credentials",
    {
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );

  return response.data.access_token;
};

/**
 * Verifies PayPal webhook signature authenticity by calling the PayPal API.
 */
export const verifyPaypalSignature = async (headers, payload) => {
  try {
    const base = getPaypalApiBase();
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;

    if (!webhookId) {
      console.error("[PayPal Webhook Verification Warning] PAYPAL_WEBHOOK_ID is not configured.");
      return false;
    }

    const token = await getPaypalAccessToken();

    const response = await axios.post(
      `${base}/v1/notifications/verify-webhook-signature`,
      {
        transmission_id: headers["paypal-transmission-id"],
        transmission_time: headers["paypal-transmission-time"],
        transmission_sig: headers["paypal-transmission-sig"],
        cert_url: headers["paypal-cert-url"],
        auth_algo: headers["paypal-auth-algo"],
        webhook_id: webhookId,
        webhook_event: payload,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data.verification_status === "SUCCESS";
  } catch (error) {
    console.error("[PayPal Webhook Verification Error]:", error.response?.data || error.message);
    return false;
  }
};

/**
 * Main processor of PayPal webhook events.
 * @param {object} payload 
 * @returns {Promise<{ status: string, result: string, metadata: object }>}
 */
export const processPaypalWebhook = async (payload) => {
  const eventType = payload.event_type;
  const resource = payload.resource;

  console.log(`[PayPal Webhook Router] Processing event: ${eventType}`);

  if (eventType === "PAYMENT.SALE.COMPLETED") {
    const saleId = resource.id;
    // PayPal orders/checkout details usually provide custom_id or custom
    const customIdStr = resource.custom_id || resource.custom || null;
    const parentPayment = resource.parent_payment || null;
    const amount = Number(resource.amount?.total || 0);
    const currency = resource.amount?.currency || "USD";

    if (!customIdStr) {
      console.warn(`[PayPal Webhook Warning] SALE.COMPLETED received without custom_id metadata notes.`);
      return {
        status: "ignored",
        result: "Ignored: Missing custom_id metadata notes",
        metadata: { saleId, parentPayment },
      };
    }

    let metadata = {};
    try {
      metadata = JSON.parse(customIdStr);
    } catch {
      console.error("[PayPal Webhook Error] Failed to parse custom_id JSON string:", customIdStr);
      return {
        status: "failed",
        result: "Failed: Malformed custom_id metadata JSON",
        metadata: { saleId },
      };
    }

    const { userId, planId, addOns, couponCode } = metadata;

    const sub = await activateSubscriptionAsync({
      orderId: parentPayment || saleId, // Use checkout order or payment ID
      paymentId: saleId,
      amount,
      currency,
      userId,
      planId,
      addOns,
      couponCode,
      paymentMethod: "paypal",
    });

    return {
      status: "processed",
      result: "Success: Activated PayPal subscription",
      metadata: {
        userId,
        subscriptionId: sub._id,
        paymentId: saleId,
        orderId: parentPayment || saleId,
      },
    };
  }

  if (eventType === "PAYMENT.SALE.DENIED") {
    const saleId = resource.id;
    const parentPayment = resource.parent_payment;

    const sub = await UserSubscriptions.findOne({
      $or: [{ order_id: parentPayment }, { payment_id: saleId }],
    });

    if (sub) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.FAILED);
      return {
        status: "processed",
        result: "Success: Transitioned state to failed",
        metadata: { subscriptionId: sub._id, userId: sub.user, paymentId: saleId },
      };
    }

    return {
      status: "ignored",
      result: "Ignored: No matching subscription found to fail",
      metadata: { saleId },
    };
  }

  if (eventType === "PAYMENT.SALE.REFUNDED") {
    const saleId = resource.sale_id || resource.id;

    const sub = await UserSubscriptions.findOne({ payment_id: saleId });

    if (sub) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.REFUNDED);
      return {
        status: "processed",
        result: "Success: Transitioned state to refunded",
        metadata: { subscriptionId: sub._id, userId: sub.user, paymentId: saleId },
      };
    }

    return {
      status: "ignored",
      result: "Ignored: No matching subscription found to refund",
      metadata: { saleId },
    };
  }

  if (eventType === "BILLING.SUBSCRIPTION.ACTIVATED") {
    const subscriptionId = resource.id;
    // For recurring subscription flows
    const sub = await UserSubscriptions.findOne({ order_id: subscriptionId });
    if (sub) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.COMPLETED);
      return {
        status: "processed",
        result: "Success: Subscription state set to completed",
        metadata: { subscriptionId: sub._id, userId: sub.user, orderId: subscriptionId },
      };
    }
  }

  if (eventType === "BILLING.SUBSCRIPTION.CANCELLED") {
    const subscriptionId = resource.id;
    const sub = await UserSubscriptions.findOne({ order_id: subscriptionId });
    if (sub) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.CANCELLED);
      return {
        status: "processed",
        result: "Success: Subscription state set to cancelled",
        metadata: { subscriptionId: sub._id, userId: sub.user, orderId: subscriptionId },
      };
    }
  }

  if (eventType === "BILLING.SUBSCRIPTION.EXPIRED") {
    const subscriptionId = resource.id;
    const sub = await UserSubscriptions.findOne({ order_id: subscriptionId });
    if (sub) {
      await transitionPaymentState(sub._id, PAYMENT_STATES.EXPIRED);
      return {
        status: "processed",
        result: "Success: Subscription state set to expired",
        metadata: { subscriptionId: sub._id, userId: sub.user, orderId: subscriptionId },
      };
    }
  }

  return {
    status: "ignored",
    result: `Ignored: Event type '${eventType}' is not handled`,
    metadata: {},
  };
};

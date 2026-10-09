import { verifyRazorpaySignature, processRazorpayWebhook } from "../services/razorpayWebhook.service.js";
import { verifyPaypalSignature, processPaypalWebhook } from "../services/paypalWebhook.service.js";
import { validateIdempotency, updateWebhookStatus } from "../services/webhook.service.js";
import { dispatchAdminAlert } from "../services/notification.service.js";

/**
 * Handle incoming webhooks from Razorpay.
 */
export const handleRazorpayWebhook = async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];
  const payload = req.body;

  console.log("[Razorpay Webhook Received] Incoming request body:", payload);

  // 1. Signature Verification
  if (!signature || !verifyRazorpaySignature(req.rawBody, signature)) {
    console.error("[Razorpay Webhook Error] Signature verification failed.");
    await dispatchAdminAlert({
      type: "webhook_signature_failure",
      message: "Razorpay webhook received with an invalid or missing cryptographic signature."
    });
    return res.status(400).json({ message: "Invalid webhook signature" });
  }

  const eventId = payload.account_id ? `${payload.event}_${payload.created_at}` : payload.id;

  try {
    // 2. Idempotency Check
    const { isDuplicate, log } = await validateIdempotency("razorpay", eventId, payload);
    if (isDuplicate) {
      return res.status(200).json({ status: "success", message: "Duplicate event ignored" });
    }

    // 3. Process the event payload
    const { status, result, metadata } = await processRazorpayWebhook(payload);

    // 4. Update webhook logs with processing results
    await updateWebhookStatus("razorpay", eventId, status, result, metadata);

    return res.status(200).json({ status, message: result });
  } catch (error) {
    console.error("[Razorpay Webhook Processing Error]:", error);
    await updateWebhookStatus("razorpay", eventId, "failed", error.message);
    await dispatchAdminAlert({
      type: "failed_webhook_processing",
      message: `Razorpay webhook event processing failed. Event: ${payload.event || 'unknown'}. Error: ${error.message}`
    });
    return res.status(500).json({ message: "Internal server error handling webhook" });
  }
};

/**
 * Handle incoming webhooks from PayPal.
 */
export const handlePaypalWebhook = async (req, res) => {
  const payload = req.body;
  const eventId = payload.id;

  console.log("[PayPal Webhook Received] Incoming event ID:", eventId);

  // 1. Signature Verification
  const isValid = await verifyPaypalSignature(req.headers, payload);
  if (!isValid) {
    console.error("[PayPal Webhook Error] Webhook signature verification failed.");
    await dispatchAdminAlert({
      type: "webhook_signature_failure",
      message: `PayPal webhook signature validation failed for event ID: ${eventId}`
    });
    return res.status(400).json({ message: "Invalid webhook signature" });
  }

  try {
    // 2. Idempotency Check
    const { isDuplicate, log } = await validateIdempotency("paypal", eventId, payload);
    if (isDuplicate) {
      return res.status(200).json({ status: "success", message: "Duplicate event ignored" });
    }

    // 3. Process the event payload
    const { status, result, metadata } = await processPaypalWebhook(payload);

    // 4. Update webhook logs
    await updateWebhookStatus("paypal", eventId, status, result, metadata);

    return res.status(200).json({ status, message: result });
  } catch (error) {
    console.error("[PayPal Webhook Processing Error]:", error);
    await updateWebhookStatus("paypal", eventId, "failed", error.message);
    await dispatchAdminAlert({
      type: "failed_webhook_processing",
      message: `PayPal webhook event processing failed. Event: ${payload.event_type || 'unknown'}. Error: ${error.message}`
    });
    return res.status(500).json({ message: "Internal server error handling webhook" });
  }
};

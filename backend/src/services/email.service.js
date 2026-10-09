import nodemailer from "nodemailer";
import { getHtmlTemplate } from "./template.service.js";
import { NotificationPreference } from "../models/notificationPreference.model.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.APP_EMAIL,
    pass: process.env.APP_EMAIL_PASS,
  },
});

export const sendEmail = async ({ to, subject, templateType, templateData, userId = null }) => {
  try {
    // 1. Verify User Notification Preferences
    if (userId) {
      const preferences = await NotificationPreference.findOne({ userId });
      if (preferences && preferences.marketingUpdates === false && templateType === "marketing") {
        console.log(`[Email Preferences] User ${userId} has disabled marketing emails.`);
        return { success: false, reason: "marketing_disabled" };
      }
    }

    // 2. Generate HTML Template
    const htmlContent = getHtmlTemplate(templateType, templateData);

    // 3. Fallback check for missing SMTP config
    if (!process.env.APP_EMAIL || !process.env.APP_EMAIL_PASS) {
      console.warn("[Email Service Fallback] Credentials not set in env. Printing to log:");
      console.log(`--- EMAIL OUTBOX ---`);
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body excerpt: ${templateData.message || templateType}`);
      console.log(`-------------------`);
      return { success: true, method: "fallback_console" };
    }

    // 4. Send Email via Transport
    const mailOptions = {
      from: `"MatchMeDuo" <${process.env.APP_EMAIL}>`,
      to,
      subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Dispatched] Message ID: ${info.messageId} to ${to}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("[Email Dispatch Error]:", error);
    throw error;
  }
};

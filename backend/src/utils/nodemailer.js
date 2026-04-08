import nodemailer from "nodemailer";
import { APP_EMAIL, APP_EMAIL_PASS } from "./constant.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: APP_EMAIL,
    pass: APP_EMAIL_PASS,
  },
});

const sendEmail = async (to, subject, text, html = null) => {
  try {
    const mailOptions = {
      from: APP_EMAIL,
      to,
      subject,
      ...(html ? { html } : { text }),
      secure: true,
    };

    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email sending failed:", error);
    return { success: false, error: error.message };
  }
};

export { sendEmail };

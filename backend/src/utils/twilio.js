import twilio from "twilio";

import { TWILIO_SID, TWILIO_TOKEN, TWILIO_PHONE_NUMBER } from "./constant.js";

const client = new twilio(TWILIO_SID, TWILIO_TOKEN);

export const sendSMS = async (to, message) => {
  try {
    const result = await client.messages.create({
      body: message,
      from: TWILIO_PHONE_NUMBER,
      to: to,
    });
    // console.log("SMS sent successfully:", result.sid);
    return result;
  } catch (error) {
    console.error("Error sending SMS:", error);
    throw error;
  }
};

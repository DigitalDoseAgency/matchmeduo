import { config } from "dotenv";

config();
export const DB_NAME = "test";
export const APP_EMAIL = process.env.APP_EMAIL;
export const APP_EMAIL_PASS = process.env.APP_EMAIL_PASS;
export const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
export const ACCESS_TOKEN_EXPIRY = process.env.ACCESS_TOKEN_EXPIRY;
export const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
export const REFRESH_TOKEN_EXPIRY = process.env.REFRESH_TOKEN_EXPIRY;
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;
export const APP_OAUTH_ID = process.env.APP_OAUTH_ID;
export const APP_OAUTH_SECRET = process.env.APP_OAUTH_SECRET;
export const TWILIO_SID = process.env.TWILIO_SID;
export const TWILIO_TOKEN = process.env.TWILIO_TOKEN;
export const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

import mongoose from "mongoose";
import { config } from "dotenv";
import { DB_NAME } from "../utils/constant.js";
import Partner from "../models/partner.model.js";

config({ path: "./.env" });

const dummyPartners = [
  {
    name: "Grand Plaza Hotels",
    email: "hotel.grandplaza@gmail.com",
    phone: "9876543211",
    website: "https://grandplaza.com",
    status: "Verified",
    listings: 0,
  },
  {
    name: "Alpine Adventures Co.",
    email: "alpine.adventures@gmail.com",
    phone: "9876543212",
    website: "https://alpineadventures.com",
    status: "Verified",
    listings: 0,
  },
  {
    name: "Saffron Bistro Group",
    email: "saffron.bistro@gmail.com",
    phone: "9876543213",
    website: "https://saffronbistro.com",
    status: "Verified",
    listings: 0,
  },
  {
    name: "Oceanic Diving & Watersports",
    email: "oceanic.diving@gmail.com",
    phone: "9876543214",
    website: "https://oceanicdiving.com",
    status: "Pending",
    listings: 0,
  },
  {
    name: "Zen Retreats & Spa",
    email: "zen.retreats@gmail.com",
    phone: "9876543215",
    website: "https://zenretreats.io",
    status: "Verified",
    listings: 0,
  },
  {
    name: "StreetFood Safari Tours",
    email: "streetfood.safari@gmail.com",
    phone: "9876543216",
    website: "https://streetfoodsafari.org",
    status: "Pending",
    listings: 0,
  },
];

const seedPartners = async () => {
  try {
    const mongoUri = `${process.env.MONGODB_URI}/${DB_NAME}`;
    console.log("Connecting to Database...");
    await mongoose.connect(mongoUri);
    console.log("Connected successfully!");

    console.log("Checking and seeding dummy partners...");
    let addedCount = 0;

    for (const partnerData of dummyPartners) {
      const existing = await Partner.findOne({ email: partnerData.email.toLowerCase().trim() });
      if (!existing) {
        // Using Partner.create() triggers the pre-save hook for auto-generating partnerId (e.g. PT-1002, PT-1003...)
        const newPartner = await Partner.create(partnerData);
        console.log(`Created Partner: ${newPartner.name} with ID: ${newPartner.partnerId}`);
        addedCount++;
      } else {
        console.log(`Partner with email ${partnerData.email} already exists.`);
      }
    }

    console.log(`Seeding completed. Added ${addedCount} new partners.`);
  } catch (error) {
    console.error("Error seeding partners:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from database.");
  }
};

seedPartners();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import * as fs from "node:fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//routes
import userRouter from "./routes/user.route.js";
import tripRouter from "./routes/trip.route.js";
import dashboardRouter from "./routes/dashboard.route.js";
import tripRequestRouter from "./routes/tripRequest.route.js";
import messageRouter from "./routes/messages.route.js";
import adminRouter from "./routes/admin.route.js";
import communityPostRouter from "./routes/communitypost.route.js";
import blogRouter from "./routes/blog.route.js";
import ticketRouter from "./routes/ticket.route.js";
import ticketChatRouter from "./routes/ticketChat.route.js";
import subscriptionRouter from "./routes/subscription.route.js";
import addOnsRouter from "./routes/addOns.route.js";
import couponRouter from "./routes/coupon.route.js";
import userRequestRouter from "./routes/userRequest.route.js";
import notificationRouter from "./routes/notification.route.js";
import galleryRouter from "./routes/gallery.route.js";
import userSubscriptionsRouter from "./routes/userSubscriptions.route.js";
import webhookRouter from "./routes/webhook.route.js";
import heroCMSRouter from "./routes/heroCMS.route.js";
import featuredDestinationRouter from "./routes/featuredDestination.route.js";
import partnerRouter from "./routes/partner.route.js";
import listingRouter from "./routes/listing.route.js";
import leadRouter from "./routes/lead.route.js";
import personalizationRouter from "./routes/personalization.route.js";
import reviewRouter from "./routes/review.route.js";
import consumerHealthRouter from "./routes/consumerHealth.route.js";
import listingRequestRouter from "./routes/listingRequest.route.js";

const app = express();

const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const wellKnownDir = path.join(__dirname, "..", ".well-known");
const acmeChallengeDir = path.join(wellKnownDir, "acme-challenge");
if (!fs.existsSync(acmeChallengeDir)) {
  fs.mkdirSync(acmeChallengeDir, { recursive: true });
}

app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// app.get("/", function (_, res) {
//   res.send({ checkHealth: "done" });
// });
//route declaration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/trips", tripRouter);
app.use("/api/v1/dashboard", dashboardRouter);
app.use("/api/v1/tripRequests", tripRequestRouter);
app.use("/api/v1/messages", messageRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/communityPosts", communityPostRouter);
app.use("/api/v1/blog", blogRouter);
app.use("/api/v1/ticket", ticketRouter);
app.use("/api/v1/ticketChat", ticketChatRouter);
app.use("/api/v1/subscription", subscriptionRouter);
app.use("/api/v1/addOns", addOnsRouter);
app.use("/api/v1/coupon", couponRouter);
app.use("/api/v1/userRequest", userRequestRouter);
app.use("/api/v1/notification", notificationRouter);
app.use("/api/v1/gallery", galleryRouter);
app.use("/api/v1/userSubscriptions", userSubscriptionsRouter);
app.use("/api/v1/payments", webhookRouter);
app.use("/api/v1/heroCMS", heroCMSRouter);
app.use("/api/v1/featuredDestination", featuredDestinationRouter);
app.use("/api/v1/partners", partnerRouter);
app.use("/api/v1/listings", listingRouter);
app.use("/api/v1/listingRequests", listingRequestRouter);
app.use("/api/v1/leads", leadRouter);
app.use("/api/v1/personalization", personalizationRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/admin/consumer-health", consumerHealthRouter);

// app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// app.use("/", express.static("client"));

// app.get(/.*/, (req, res) => {
//   res.sendFile(path.resolve("client", "index.html"));
// });
// SSL Certificate (Let's Encrypt / ACME challenge) static file serving
const wellKnownStaticOptions = {
  dotfiles: "allow",
  setHeaders: (res, filePath) => {
    if (filePath.includes("acme-challenge")) {
      res.setHeader("Content-Type", "text/plain");
    }
  },
};

// Serve /.well-known from backend/.well-known (standard) and backend/src/.well-known
app.use("/.well-known", express.static(wellKnownDir, wellKnownStaticOptions));
app.use("/.well-known", express.static(path.join(__dirname, ".well-known"), wellKnownStaticOptions));

// Explicit 404 for missing .well-known challenges instead of falling through to SPA HTML
app.use("/.well-known", (req, res) => {
  res.status(404).type("text/plain").send("Not Found");
});

app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));
app.use("/", express.static(path.join(__dirname, "..", "client")));

app.get(/^(?!\/uploads|\/api|\/\.well-known).*$/, (req, res) => {
  res.sendFile(path.resolve(__dirname, "..", "client", "index.html"));
});

// Global error handler for Multer validation errors & other middleware failures
app.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File size exceeds the limit of 5MB per image."
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || "An unexpected error occurred during file upload."
    });
  }
  next();
});

export { app };


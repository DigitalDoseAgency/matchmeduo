import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
//routes
import userRouter from "./routes/user.route.js";
import tripRouter from "./routes/trip.route.js";
import userDashboardRouter from "./routes/userDashboard.route.js";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));

//route declaration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/trips", tripRouter);
app.use("/api/v1/userDashboard", userDashboardRouter);

//http://localhost:8000/api/v1/users/register

export { app };

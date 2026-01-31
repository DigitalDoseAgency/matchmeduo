import { Router } from "express";
import { dashboardData } from "../controllers/userDashboard.controller.js";

const router = Router();

router.route("/").get(dashboardData);

export default router;

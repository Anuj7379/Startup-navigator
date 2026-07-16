import express from "express";
import { adminDashboard, userDashboard } from "../controllers/dashboardController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", protect, userDashboard);
router.get("/admin", protect, authorize("admin"), adminDashboard);

export default router;

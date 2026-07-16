import express from "express";
import { contactRules, createContactMessage, listContactMessages, updateContactStatus } from "../controllers/contactController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.post("/", protect, authorize("user"), contactRules, validateRequest, createContactMessage);
router.get("/", protect, authorize("admin"), listContactMessages);
router.patch("/:id/status", protect, authorize("admin"), updateContactStatus);

export default router;

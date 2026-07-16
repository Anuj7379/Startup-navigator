import express from "express";
import { aiRules, askAI, listAIHistory } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.post("/ask", protect, aiRules, validateRequest, askAI);
router.get("/history", protect, listAIHistory);

export default router;

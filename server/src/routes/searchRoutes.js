import express from "express";
import { clearSearchHistory, listSearchHistory } from "../controllers/searchController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, listSearchHistory);
router.delete("/", protect, clearSearchHistory);

export default router;

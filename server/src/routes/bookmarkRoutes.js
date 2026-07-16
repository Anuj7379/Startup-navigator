import express from "express";
import { listBookmarks, toggleBookmark } from "../controllers/bookmarkController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, listBookmarks);
router.post("/toggle", protect, toggleBookmark);

export default router;

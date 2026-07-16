import express from "express";
import {
  articleRules,
  createArticle,
  deleteArticle,
  getArticle,
  listArticles,
  updateArticle
} from "../controllers/articleController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.get("/", listArticles);
router.get("/:slug", getArticle);
router.post("/", protect, authorize("admin"), articleRules, validateRequest, createArticle);
router.patch("/:id", protect, authorize("admin"), updateArticle);
router.delete("/:id", protect, authorize("admin"), deleteArticle);

export default router;

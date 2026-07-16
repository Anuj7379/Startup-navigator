import express from "express";
import { categoryRules, createCategory, deleteCategory, listCategories, updateCategory } from "../controllers/categoryController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.get("/", listCategories);
router.post("/", protect, authorize("admin"), categoryRules, validateRequest, createCategory);
router.patch("/:id", protect, authorize("admin"), updateCategory);
router.delete("/:id", protect, authorize("admin"), deleteCategory);

export default router;

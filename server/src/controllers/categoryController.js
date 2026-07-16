import { body } from "express-validator";
import Article from "../models/Article.js";
import Category from "../models/Category.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const categoryRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("description").trim().notEmpty().withMessage("Description is required")
];

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort("name").lean();
  const counts = await Article.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]);
  const countMap = new Map(counts.map((item) => [String(item._id), item.count]));
  res.json({ data: categories.map((category) => ({ ...category, articleCount: countMap.get(String(category._id)) || 0 })) });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw new ApiError("Category not found", 404);
  res.json({ data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Article.exists({ category: req.params.id });
  if (inUse) throw new ApiError("Move articles before deleting this category", 409);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError("Category not found", 404);
  res.json({ message: "Category deleted" });
});

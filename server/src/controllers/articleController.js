import { body } from "express-validator";
import Article from "../models/Article.js";
import Category from "../models/Category.js";
import SearchHistory from "../models/SearchHistory.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export const articleRules = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("excerpt").trim().notEmpty().withMessage("Excerpt is required"),
  body("content").trim().notEmpty().withMessage("Content is required"),
  body("category").notEmpty().withMessage("Category is required")
];

const buildQuery = (req) => {
  const { q, category, tag, status = "published" } = req.query;
  const query = {};
  if (status !== "all") query.status = status;
  if (category) query.category = category;
  if (tag) query.tags = tag;
  if (q) query.$text = { $search: q };
  return query;
};

export const listArticles = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = buildQuery(req);
  const sort = req.query.sort || (req.query.q ? { score: { $meta: "textScore" } } : "-updatedAt");
  const projection = req.query.q ? { score: { $meta: "textScore" } } : {};

  const [data, total] = await Promise.all([
    Article.find(query, projection).populate("category", "name slug color").sort(sort).skip(skip).limit(limit),
    Article.countDocuments(query)
  ]);

  if (req.query.q) {
    await SearchHistory.create({
      user: req.user?._id,
      query: req.query.q,
      filters: req.query,
      resultCount: total,
      searchType: "article"
    });
  }

  res.json(paginatedResponse({ data, total, page, limit }));
});

export const getArticle = asyncHandler(async (req, res) => {
  const article = await Article.findOne({ slug: req.params.slug }).populate("category", "name slug color");
  if (!article) throw new ApiError("Article not found", 404);
  article.views += 1;
  await article.save({ validateBeforeSave: false });
  res.json({ data: article });
});

export const createArticle = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.body.category);
  if (!category) throw new ApiError("Category not found", 404);
  const article = await Article.create({ ...req.body, author: req.user._id });
  res.status(201).json({ data: article });
});

export const updateArticle = asyncHandler(async (req, res) => {
  const article = await Article.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!article) throw new ApiError("Article not found", 404);
  res.json({ data: article });
});

export const deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findByIdAndDelete(req.params.id);
  if (!article) throw new ApiError("Article not found", 404);
  res.json({ message: "Article deleted" });
});

import { body } from "express-validator";
import Resource from "../models/Resource.js";
import SearchHistory from "../models/SearchHistory.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export const resourceRules = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("type").isIn(["guide", "template", "tool", "checklist", "case-study"]).withMessage("Invalid resource type"),
  body("url").isURL().withMessage("Valid URL is required"),
  body("category").notEmpty().withMessage("Category is required")
];

export const listResources = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = {};
  if (req.query.q) query.$text = { $search: req.query.q };
  if (req.query.type) query.type = req.query.type;
  if (req.query.category) query.category = req.query.category;
  if (req.query.featured) query.isFeatured = req.query.featured === "true";

  const [data, total] = await Promise.all([
    Resource.find(query).populate("category", "name slug color").sort(req.query.sort || "-updatedAt").skip(skip).limit(limit),
    Resource.countDocuments(query)
  ]);

  if (req.query.q) {
    await SearchHistory.create({
      user: req.user?._id,
      query: req.query.q,
      filters: req.query,
      resultCount: total,
      searchType: "resource"
    });
  }

  res.json(paginatedResponse({ data, total, page, limit }));
});

export const createResource = asyncHandler(async (req, res) => {
  const resource = await Resource.create(req.body);
  res.status(201).json({ data: resource });
});

export const updateResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!resource) throw new ApiError("Resource not found", 404);
  res.json({ data: resource });
});

export const deleteResource = asyncHandler(async (req, res) => {
  const resource = await Resource.findByIdAndDelete(req.params.id);
  if (!resource) throw new ApiError("Resource not found", 404);
  res.json({ message: "Resource deleted" });
});

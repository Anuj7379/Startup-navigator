import { body } from "express-validator";
import AIHistory from "../models/AIHistory.js";
import SearchHistory from "../models/SearchHistory.js";
import { askStartupAI } from "../services/aiService.js";
import asyncHandler from "../utils/asyncHandler.js";

export const aiRules = [body("question").trim().isLength({ min: 4 }).withMessage("Question must be at least 4 characters")];

export const askAI = asyncHandler(async (req, res) => {
  const result = await askStartupAI(req.body.question);
  const history = await AIHistory.create({
    user: req.user._id,
    question: req.body.question,
    answer: result.answer,
    sources: result.sources.map(({ title, slug, excerpt }) => ({ title, slug, excerpt })),
    model: result.model,
    latencyMs: result.latencyMs
  });

  await SearchHistory.create({
    user: req.user._id,
    query: req.body.question,
    resultCount: result.sources.length,
    searchType: "ai"
  });

  res.json({ data: history });
});

export const listAIHistory = asyncHandler(async (req, res) => {
  const history = await AIHistory.find({ user: req.user._id }).sort("-createdAt").limit(50);
  res.json({ data: history });
});

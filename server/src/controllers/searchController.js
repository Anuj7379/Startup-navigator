import SearchHistory from "../models/SearchHistory.js";
import asyncHandler from "../utils/asyncHandler.js";

export const listSearchHistory = asyncHandler(async (req, res) => {
  const history = await SearchHistory.find({ user: req.user._id }).sort("-createdAt").limit(50);
  res.json({ data: history });
});

export const clearSearchHistory = asyncHandler(async (req, res) => {
  await SearchHistory.deleteMany({ user: req.user._id });
  res.json({ message: "Search history cleared" });
});

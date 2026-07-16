import Bookmark from "../models/Bookmark.js";
import asyncHandler from "../utils/asyncHandler.js";

export const listBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate({ path: "article", populate: { path: "category", select: "name slug color" } })
    .populate({ path: "resource", populate: { path: "category", select: "name slug color" } })
    .sort("-createdAt");
  res.json({ data: bookmarks });
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const { itemType, itemId } = req.body;
  const query = { user: req.user._id, itemType, [itemType]: itemId };
  const existing = await Bookmark.findOne(query);
  if (existing) {
    await existing.deleteOne();
    return res.json({ bookmarked: false });
  }
  const bookmark = await Bookmark.create(query);
  res.status(201).json({ bookmarked: true, data: bookmark });
});

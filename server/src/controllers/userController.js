import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = req.query.q ? { $or: [{ name: new RegExp(req.query.q, "i") }, { email: new RegExp(req.query.q, "i") }] } : {};
  const [data, total] = await Promise.all([
    User.find(query).select("-password").sort("-createdAt").skip(skip).limit(limit),
    User.countDocuments(query)
  ]);
  res.json(paginatedResponse({ data, total, page, limit }));
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true }).select("-password");
  if (!user) throw new ApiError("User not found", 404);
  res.json({ data: user });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) throw new ApiError("You cannot delete your own account", 409);
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError("User not found", 404);
  res.json({ message: "User deleted" });
});

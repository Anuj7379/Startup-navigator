import { body } from "express-validator";
import ContactMessage from "../models/ContactMessage.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

export const contactRules = [
  body("subject").trim().notEmpty().withMessage("Subject is required").isLength({ max: 140 }).withMessage("Subject is too long"),
  body("message").trim().notEmpty().withMessage("Message is required").isLength({ max: 2000 }).withMessage("Message is too long")
];

export const createContactMessage = asyncHandler(async (req, res) => {
  if (req.user.role !== "user") {
    throw new ApiError("Only user accounts can send contact messages", 403);
  }

  const contact = await ContactMessage.create({
    user: req.user._id,
    name: req.user.name,
    email: req.user.email,
    subject: req.body.subject,
    message: req.body.message
  });

  res.status(201).json({ data: contact });
});

export const listContactMessages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = req.query.status ? { status: req.query.status } : {};
  const [data, total] = await Promise.all([
    ContactMessage.find(query)
      .populate("user", "name email company")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit),
    ContactMessage.countDocuments(query)
  ]);

  res.json(paginatedResponse({ data, total, page, limit }));
});

export const updateContactStatus = asyncHandler(async (req, res) => {
  const allowedStatuses = ["new", "read", "resolved"];
  if (!allowedStatuses.includes(req.body.status)) {
    throw new ApiError("Invalid contact status", 422);
  }

  const contact = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  ).populate("user", "name email company");

  if (!contact) throw new ApiError("Contact message not found", 404);
  res.json({ data: contact });
});

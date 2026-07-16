import crypto from "crypto";
import { body } from "express-validator";
import User from "../models/User.js";
import { sendEmail } from "../services/emailService.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const sendToken = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();
  const safeUser = user.toObject();
  delete safeUser.password;
  res.status(statusCode).json({ token, user: safeUser });
};

const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex");

const createVerificationOtp = (user) => {
  const otp = String(crypto.randomInt(100000, 1000000));
  user.emailVerificationOtp = hashOtp(otp);
  user.emailVerificationExpire = Date.now() + 10 * 60 * 1000;
  return otp;
};

const sendVerificationOtp = async (user, otp) => {
  const emailText = [
    "Welcome to Startup Navigator.",
    `Your account verification code is: ${otp}`,
    "This code expires in 10 minutes.",
    "If you did not create this account, you can ignore this email."
  ].join("\n\n");

  return sendEmail({
    to: user.email,
    subject: "Verify your Startup Navigator account",
    text: emailText,
    html: `
      <p>Welcome to Startup Navigator.</p>
      <p>Your account verification code is:</p>
      <p style="font-size: 24px; font-weight: 700; letter-spacing: 4px;">${otp}</p>
      <p>This code expires in 10 minutes.</p>
      <p>If you did not create this account, you can ignore this email.</p>
    `
  });
};

export const registerRules = [
  body("name").trim().isLength({ min: 2 }).withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
];

export const loginRules = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required")
];

export const forgotPasswordRules = [
  body("email").isEmail().withMessage("Valid email is required")
];

export const verifyEmailRules = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("otp").trim().isLength({ min: 6, max: 6 }).withMessage("Enter the 6 digit verification code")
];

export const resendVerificationRules = [
  body("email").isEmail().withMessage("Valid email is required")
];

export const resetPasswordRules = [
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
];

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError("Email is already registered", 409);

  const user = new User({ name, email, password, role: "user", emailVerified: false });
  const otp = createVerificationOtp(user);

  try {
    const result = await sendVerificationOtp(user, otp);
    await user.save();
    res.status(201).json({
      message: "Account created. Check your email for the verification code.",
      email: user.email,
      otp: result.skipped ? otp : undefined
    });
  } catch (error) {
    throw new ApiError("Verification email could not be sent", 500);
  }
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError("Invalid email or password", 401);
  }
  if (user.role === "user" && user.emailVerified === false) {
    throw new ApiError("Please verify your email before logging in", 403);
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  sendToken(user, 200, res);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    email: req.body.email,
    role: "user",
    emailVerificationOtp: hashOtp(req.body.otp),
    emailVerificationExpire: { $gt: Date.now() }
  }).select("+emailVerificationOtp +emailVerificationExpire");

  if (!user) {
    throw new ApiError("Verification code is invalid or has expired", 400);
  }

  user.emailVerified = true;
  user.emailVerificationOtp = undefined;
  user.emailVerificationExpire = undefined;
  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  sendToken(user, 200, res);
});

export const resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email, role: "user" }).select("+emailVerificationOtp +emailVerificationExpire");
  const message = "If that user account needs verification, a new code has been sent.";

  if (!user || user.emailVerified) {
    return res.json({ message });
  }

  const otp = createVerificationOtp(user);
  try {
    const result = await sendVerificationOtp(user, otp);
    await user.save({ validateBeforeSave: false });
    res.json({
      message,
      otp: result.skipped ? otp : undefined
    });
  } catch (error) {
    throw new ApiError("Verification email could not be sent", 500);
  }
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["name", "bio", "company", "location", "avatar"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).select("-password");
  res.json({ user });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email, role: "user" });
  const message = "If an account exists for that email, a password reset link has been sent.";

  if (!user || user.emailVerified === false) {
    return res.json({ message });
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${resetToken}`;
  const emailText = [
    "You requested a Startup Navigator password reset.",
    `Open this link to create a new password: ${resetUrl}`,
    "This link expires in 10 minutes.",
    "If you did not request this, you can ignore this email."
  ].join("\n\n");

  try {
    const result = await sendEmail({
      to: user.email,
      subject: "Reset your Startup Navigator password",
      text: emailText,
      html: `
        <p>You requested a Startup Navigator password reset.</p>
        <p><a href="${resetUrl}">Reset your password</a></p>
        <p>This link expires in 10 minutes.</p>
        <p>If you did not request this, you can ignore this email.</p>
      `
    });

    res.json({
      message,
      resetUrl: result.skipped ? resetUrl : undefined
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError("Password reset email could not be sent", 500);
  }
});

export const resetPassword = asyncHandler(async (req, res) => {
  const resetPasswordToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
    role: "user"
  }).select("+password +resetPasswordToken +resetPasswordExpire");

  if (!user) {
    throw new ApiError("Password reset link is invalid or has expired", 400);
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendToken(user, 200, res);
});

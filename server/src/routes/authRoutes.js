import express from "express";
import {
  forgotPassword,
  forgotPasswordRules,
  login,
  loginRules,
  me,
  register,
  registerRules,
  resendVerification,
  resendVerificationRules,
  resetPassword,
  resetPasswordRules,
  updateProfile,
  verifyEmail,
  verifyEmailRules
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.post("/register", registerRules, validateRequest, register);
router.post("/login", loginRules, validateRequest, login);
router.post("/verify-email", verifyEmailRules, validateRequest, verifyEmail);
router.post("/resend-verification", resendVerificationRules, validateRequest, resendVerification);
router.post("/forgot-password", forgotPasswordRules, validateRequest, forgotPassword);
router.patch("/reset-password/:token", resetPasswordRules, validateRequest, resetPassword);
router.get("/me", protect, me);
router.patch("/profile", protect, updateProfile);

export default router;

import express from "express";
import { login, loginRules, me, register, registerRules, updateProfile } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = express.Router();

router.post("/register", registerRules, validateRequest, register);
router.post("/login", loginRules, validateRequest, login);
router.get("/me", protect, me);
router.patch("/profile", protect, updateProfile);

export default router;

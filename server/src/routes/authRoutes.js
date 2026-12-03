
import express from "express";

import {
  registerUser,
  loginUser
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// ============================================
// PUBLIC AUTHENTICATION ROUTES
// ============================================

// Register a new user
router.post("/register", registerUser);

// Login an existing user
router.post("/login", loginUser);

// ============================================
// PROTECTED AUTHENTICATION ROUTES
// ============================================

// Get authenticated user profile
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You are authenticated!",
    userId: req.userId
  });
});

// ============================================
// EXPORT ROUTER
// ============================================

export default router;

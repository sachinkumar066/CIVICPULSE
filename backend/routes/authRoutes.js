import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rateLimit } from "express-rate-limit";
import { body, validationResult } from "express-validator";

import User from "../models/User.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();


// ==================================
// RATE LIMITING
// ==================================

// Login Rate Limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes."
  }
});

// Registration Rate Limiter
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again after 15 minutes."
  }
});


// ==================================
// VALIDATION ERROR HANDLER
// ==================================

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
};


// ==================================
// REGISTER USER
// ==================================

router.post(
  "/register",
  registerLimiter,

  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required"),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address")
      .normalizeEmail(),

    body("password")
      .isString()
      .isLength({ min: 6, max: 128 })
      .withMessage("Password must be between 6 and 128 characters")
  ],

  validateRequest,

  async (req, res) => {
    try {
      const { name, email, password, phone } = req.body;

      // Check Existing User
      const existingUser = await User.findOne({ email });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already registered"
        });
      }

      // Hash Password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create User
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        phone
      });

      res.status(201).json({
        success: true,
        message: "Registration successful",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role
        }
      });

    } catch (error) {
      console.error("Register Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Registration failed"
      });
    }
  }
);


// ==================================
// LOGIN USER
// ==================================

router.post(
  "/login",
  loginLimiter,

  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please provide a valid email address")
      .normalizeEmail(),

    body("password")
      .isString()
      .notEmpty()
      .withMessage("Password is required")
  ],

  validateRequest,

  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find User
      const user = await User.findOne({ email });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      // Compare Password
      const isMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      // Generate JWT Token
      const token = jwt.sign(
        {
          id: user._id,
          role: user.role
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "7d"
        }
      );

      res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role
        }
      });

    } catch (error) {
      console.error("Login Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Login failed"
      });
    }
  }
);


// ==================================
// GET USER PROFILE (PROTECTED)
// ==================================

router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      user
    });

  } catch (error) {
    console.error("Profile Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch profile"
    });
  }
});


export default router;

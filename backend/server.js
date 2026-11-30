import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import dns from "node:dns";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";

import {
  notFound,
  errorHandler
} from "./middleware/errorMiddleware.js";

dotenv.config();

// ==================================
// GOOGLE DNS WORKAROUND
// ==================================

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();

// ==================================
// RENDER PROXY CONFIGURATION
// ==================================

app.set("trust proxy", 1);

// ==================================
// SECURITY MIDDLEWARE
// ==================================

app.use(helmet());

// ==================================
// ALLOWED FRONTEND ORIGINS
// ==================================

const allowedOrigins = [
  "http://localhost:5173",
  "https://civicpulse-frontend-five.vercel.app",
  process.env.CLIENT_URL?.replace(/\/+$/, "")
].filter(Boolean);

// ==================================
// CORS CONFIGURATION
// ==================================

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS"
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization"
  ],

  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

app.options(/.*/, cors(corsOptions));

// ==================================
// BODY PARSER
// ==================================

app.use(express.json({ limit: "10kb" }));

// ==================================
// HOME API
// ==================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to CivicPulse Backend API"
  });
});

// ==================================
// AUTHENTICATION ROUTES
// ==================================

app.use("/api/auth", authRoutes);

// ==================================
// COMPLAINT ROUTES
// ==================================

app.use("/api/complaints", complaintRoutes);

// ==================================
// 404 MIDDLEWARE
// ==================================

app.use(notFound);

// ==================================
// GLOBAL ERROR HANDLER
// ==================================

app.use(errorHandler);

// ==================================
// START SERVER
// ==================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `CivicPulse Server running on port ${PORT}`
      );
    });

  } catch (error) {
    console.error(
      "Server startup failed:",
      error.message
    );

    process.exit(1);
  }
};

startServer();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

import songRoutes from "./routes/songRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import youtubeRoutes from "./routes/youtubeRoutes.js";
import libraryRoutes from "./routes/libraryRoutes.js";

// ============================================
// LOAD ENVIRONMENT VARIABLES
// ============================================

dotenv.config();

const app = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

app.use(helmet());

// ============================================
// CORS CONFIGURATION
// ============================================

const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.CLIENT_URLS || process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean)
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // and requests from configured frontend URLs.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
);

// ============================================
// BODY PARSER
// ============================================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ============================================
// LOGGER
// ============================================

app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// ============================================
// API ROUTES
// ============================================

app.use("/api/songs", songRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/youtube", youtubeRoutes);
app.use("/api/library", libraryRoutes);

// ============================================
// HOME ROUTE
// ============================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to VibeWave API 🎵",
    version: "1.0.0",
    features: [
      "User Authentication",
      "Music Library",
      "YouTube Music Search",
      "Trending YouTube Music",
      "YouTube Playlist Discovery",
      "Saved Songs"
    ]
  });
});

// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "Server is running"
  });
});

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

app.use((error, req, res, next) => {
  console.error("Server Error:", error);

  res.status(error.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error."
        : error.message || "Something went wrong."
  });
});

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log("-----------------------------------");
      console.log("VibeWave Backend Started");
      console.log("-----------------------------------");
      console.log(`Server listening on port ${PORT}`);
      console.log(`API: /api`);
      console.log(`Health: /api/health`);
      console.log("-----------------------------------");
    });
  } catch (error) {
    console.error("Failed to start VibeWave:", error.message);
    process.exit(1);
  }
};

startServer();

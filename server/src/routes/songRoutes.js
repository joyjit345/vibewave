
import express from "express";
import { getSongs } from "../controllers/songController.js";

const router = express.Router();

// GET /api/songs
router.get("/", getSongs);

export default router;

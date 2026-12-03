
import express from "express";

import SavedSong from "../models/SavedSong.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All Library routes require login.
router.use(protect);

// GET /api/library
// Get the logged-in user's saved songs.
router.get("/", async (req, res) => {
  try {
    const songs = await SavedSong.find({
      user: req.userId,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: songs.length,
      songs
    });
  } catch (error) {
    console.error("Library fetch error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your music library."
    });
  }
});

// POST /api/library
// Save a YouTube song to the user's Library.
router.post("/", async (req, res) => {
  try {
    const {
      videoId,
      title,
      channelTitle,
      thumbnail
    } = req.body;

    if (
      typeof videoId !== "string" ||
      !/^[a-zA-Z0-9_-]{11}$/.test(videoId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid YouTube video ID is required."
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid song title is required."
      });
    }

    if (
      typeof channelTitle !== "string" ||
      !channelTitle.trim() ||
      channelTitle.length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid channel name is required."
      });
    }

    let safeThumbnail = "";

    if (thumbnail) {
      try {
        const parsedUrl = new URL(thumbnail);

        if (
          parsedUrl.protocol === "https:" &&
          (
            parsedUrl.hostname === "i.ytimg.com" ||
            parsedUrl.hostname.endsWith(".ytimg.com")
          )
        ) {
          safeThumbnail = parsedUrl.toString();
        }
      } catch {
        safeThumbnail = "";
      }
    }

    const song = await SavedSong.create({
      user: req.userId,
      videoId,
      title: title.trim(),
      channelTitle: channelTitle.trim(),
      thumbnail: safeThumbnail
    });

    return res.status(201).json({
      success: true,
      message: "Song saved to your Library.",
      song
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This song is already in your Library."
      });
    }

    console.error("Save song error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save this song."
    });
  }
});

// DELETE /api/library/:videoId
// Remove a saved song belonging to the logged-in user.
router.delete("/:videoId", async (req, res) => {
  try {
    const { videoId } = req.params;

    const deletedSong = await SavedSong.findOneAndDelete({
      user: req.userId,
      videoId
    });

    if (!deletedSong) {
      return res.status(404).json({
        success: false,
        message: "Song not found in your Library."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Song removed from your Library."
    });

  } catch (error) {
    console.error("Remove song error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove this song."
    });
  }
});

export default router;

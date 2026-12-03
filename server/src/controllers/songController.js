
import Song from "../models/Song.js";

// Get all songs
export const getSongs = async (req, res) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: songs.length,
      songs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch songs",
      error: error.message
    });
  }
};

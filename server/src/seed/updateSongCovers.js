
import dotenv from "dotenv";
import mongoose from "mongoose";
import Song from "../models/Song.js";

dotenv.config();

const updateSongCovers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const covers = [
      {
        title: "Midnight Dreams",
        coverImage: "/images/midnight-dreams.jpg"
      },
      {
        title: "Electric Heart",
        coverImage: "/images/electric-heart.jpg"
      },
      {
        title: "Golden Hour",
        coverImage: "/images/golden-hour.jpg"
      },
      {
        title: "Lost in Space",
        coverImage: "/images/lost-in-space.jpg"
      },
      {
        title: "Runaway",
        coverImage: "/images/runaway.jpg"
      },
      {
        title: "Blue Horizon",
        coverImage: "/images/blue-horizon.jpg"
      }
    ];

    for (const cover of covers) {
      await Song.updateOne(
        { title: cover.title },
        { $set: { coverImage: cover.coverImage } }
      );
    }

    console.log("Album artwork updated successfully!");
  } catch (error) {
    console.error("Update failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

updateSongCovers();

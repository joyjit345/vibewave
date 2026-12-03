
import dotenv from "dotenv";
import mongoose from "mongoose";
import Song from "../models/Song.js";

dotenv.config();

const songs = [
  {
    title: "Midnight Dreams",
    artist: "Luna Waves",
    genre: "Dream Pop",
    mood: "Relaxed",
    duration: 225,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    isFeatured: true
  },
  {
    title: "Electric Heart",
    artist: "Neon Sky",
    genre: "Electronic",
    mood: "Energetic",
    duration: 208,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    isFeatured: true
  },
  {
    title: "Golden Hour",
    artist: "The Sunset",
    genre: "Indie",
    mood: "Happy",
    duration: 242,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    title: "Lost in Space",
    artist: "Astral",
    genre: "Ambient",
    mood: "Relaxed",
    duration: 312,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  },
  {
    title: "Runaway",
    artist: "Nova",
    genre: "Pop",
    mood: "Energetic",
    duration: 216,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"
  },
  {
    title: "Blue Horizon",
    artist: "Echo",
    genre: "Chill",
    mood: "Calm",
    duration: 255,
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"
  }
];

const seedSongs = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Song.deleteMany({});
    await Song.insertMany(songs);

    console.log("Successfully added 6 songs to MongoDB!");

    await mongoose.disconnect();
  } catch (error) {
    console.error("Seeding failed:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
};

seedSongs();

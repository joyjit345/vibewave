
import mongoose from "mongoose";

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    artist: {
      type: String,
      required: true,
      trim: true
    },

    album: {
      type: String,
      default: "Single"
    },

    genre: {
      type: String,
      required: true
    },

    mood: {
      type: String,
      enum: [
        "Happy",
        "Sad",
        "Energetic",
        "Relaxed",
        "Calm",
        "Romantic",
        "Focused"
      ],
      default: "Relaxed"
    },

    duration: {
      type: Number,
      required: true
    },

    coverImage: {
      type: String,
      default: ""
    },

    audioUrl: {
      type: String,
      required: true
    },

    releaseDate: {
      type: Date
    },

    playCount: {
      type: Number,
      default: 0
    },

    isFeatured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const Song = mongoose.model("Song", songSchema);

export default Song;

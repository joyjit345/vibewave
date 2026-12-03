
import mongoose from "mongoose";

const savedSongSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    videoId: {
      type: String,
      required: true,
      trim: true
    },

    title: {
      type: String,
      required: true,
      maxlength: 500
    },

    channelTitle: {
      type: String,
      required: true,
      maxlength: 200
    },

    thumbnail: {
      type: String,
      default: ""
    },

    // Temporary YouTube API metadata expires after 30 days.
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }
  },
  {
    timestamps: true
  }
);

// A user cannot save the same video twice.
savedSongSchema.index(
  { user: 1, videoId: 1 },
  { unique: true }
);

// Automatically remove expired records.
savedSongSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const SavedSong = mongoose.model("SavedSong", savedSongSchema);

export default SavedSong;

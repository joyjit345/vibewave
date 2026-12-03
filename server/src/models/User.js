
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// ============================================
// USER SCHEMA
// ============================================

const userSchema = new mongoose.Schema(
  {
    // Username
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must contain at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"]
    },

    // Email
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address"
      ]
    },

    // Password
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must contain at least 8 characters"],
      select: false
    },

    // Profile picture
    profilePicture: {
      type: String,
      default: ""
    },

    // User biography
    bio: {
      type: String,
      maxlength: [160, "Bio cannot exceed 160 characters"],
      default: ""
    },

    // Favorite music genres
    favoriteGenres: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// ============================================
// HASH PASSWORD BEFORE SAVING
// ============================================

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

// ============================================
// COMPARE PASSWORD
// ============================================

userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// ============================================
// EXPORT USER MODEL
// ============================================

const User = mongoose.model("User", userSchema);

export default User;

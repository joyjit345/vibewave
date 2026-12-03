
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    // Check whether MongoDB URI exists
    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing from environment variables.");
    }

    // Connect to MongoDB Atlas
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log("-----------------------------------");
    console.log("MongoDB Connected Successfully");
    console.log(`Database Host: ${conn.connection.host}`);
    console.log(`Database Name: ${conn.connection.name}`);
    console.log("-----------------------------------");

  } catch (error) {
    console.error("-----------------------------------");
    console.error("MongoDB Connection Failed");
    console.error(error.message);
    console.error("-----------------------------------");

    throw error;
  }
};

export default connectDB;

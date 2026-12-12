const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn(
      "MongoDB is not configured. Running with temporary enquiry storage."
    );
    return false;
  }

  try {
    await mongoose.connect(mongoUri);

    console.log("MongoDB connected successfully");
    return true;

  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    return false;
  }
};

module.exports = connectDB;


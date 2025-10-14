require("dotenv").config();
const mongoose = require("mongoose");

const DEFAULT_MONGO_URI = "mongodb://127.0.0.1:27017/hrms";

function resolveMongoUri() {
  const envUri = (process.env.MONGO_URI || "").trim();
  if (/^(mongodb(\+srv)?:\/\/)/.test(envUri)) return envUri;
  if (envUri) {
    console.warn("Invalid MONGO_URI provided. Falling back to default localhost URI.");
  }
  return DEFAULT_MONGO_URI;
}

async function connectDB() {
  const uri = resolveMongoUri();
  try {
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

module.exports = { connectDB };




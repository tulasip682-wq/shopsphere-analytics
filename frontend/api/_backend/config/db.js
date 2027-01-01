const mongoose = require("mongoose");
const { ensureDemoAdmin } = require("../routes/auth");
const { enableInMemoryStore } = require("./memoryStore");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.warn("MONGO_URI is not set. Starting with in-memory demo store.");
      enableInMemoryStore();
      await ensureDemoAdmin();
      return;
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");
    await ensureDemoAdmin();
  } catch (error) {
    console.error("MongoDB Connection Failed");
    console.error(error);
    process.exit(1);
  }
};

module.exports = connectDB;

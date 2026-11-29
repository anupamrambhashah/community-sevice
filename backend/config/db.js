
const mongoose = require("mongoose");

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        const error = new Error("MONGO_URI is not configured");
        error.code = "MONGO_URI_MISSING";
        throw error;
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected Successfully!");
};

module.exports = connectDB;

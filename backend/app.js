const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const studentRoutes = require("./routes/studentRoutes");

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const corsOptions = {
    origin(origin, callback) {
        const isLocalDevelopmentOrigin =
            process.env.NODE_ENV !== "production" &&
            /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

        if (!origin || allowedOrigins.includes(origin) || isLocalDevelopmentOrigin) {
            return callback(null, true);
        }

        return callback(new Error("Origin is not allowed by CORS"));
    }
};

app.use(cors(corsOptions));
app.use(express.json());

app.get("/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    return res.status(databaseConnected ? 200 : 503).json({
        success: databaseConnected,
        status: databaseConnected ? "ok" : "database unavailable"
    });
});

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Digital Learning Backend is Running!"
    });
});

app.use("/api/students", studentRoutes);

app.use((error, req, res, next) => {
    if (error.message === "Origin is not allowed by CORS") {
        return res.status(403).json({
            success: false,
            message: "This origin is not allowed to access the API"
        });
    }

    return next(error);
});

module.exports = app;

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const app = require("./app");

const DEFAULT_PORT = 5000;

const getPort = () => {
    const port = Number(process.env.PORT || DEFAULT_PORT);

    if (!Number.isInteger(port) || port < 0 || port > 65535) {
        const error = new Error("PORT must be an integer between 0 and 65535");
        error.code = "INVALID_PORT";
        throw error;
    }

    return port;
};

const listen = (port) => new Promise((resolve, reject) => {
    const server = app.listen(port, "0.0.0.0");
    server.once("error", reject);
    server.once("listening", () => resolve(server));
});

const startServer = async () => {
    const port = getPort();
    await connectDB();

    let server;
    try {
        server = await listen(port);
    } catch (error) {
        try {
            await mongoose.disconnect();
        } catch {
            console.error("Failed to close MongoDB after the HTTP server failed to start.");
        }
        throw error;
    }

    const address = server.address();
    const listeningPort = address && typeof address === "object" ? address.port : port;
    console.log(`Server running on port ${listeningPort}`);
    return server;
};

const shutdown = (server, signal) => {
    console.log(`Received ${signal}; shutting down backend.`);
    server.close(async (error) => {
        if (error) {
            process.exitCode = 1;
            console.error("Failed to close the HTTP server cleanly.");
        }

        try {
            await mongoose.disconnect();
        } catch {
            process.exitCode = 1;
            console.error("Failed to close the MongoDB connection cleanly.");
        }
    });
};

if (require.main === module) {
    startServer()
        .then((server) => {
            process.once("SIGINT", () => shutdown(server, "SIGINT"));
            process.once("SIGTERM", () => shutdown(server, "SIGTERM"));
        })
        .catch((error) => {
            if (error.code === "MONGO_URI_MISSING") {
                console.error("Backend startup failed: MONGO_URI is not configured.");
            } else if (error.code === "INVALID_PORT") {
                console.error(error.message);
            } else if (error.code === "EADDRINUSE") {
                console.error("Backend startup failed: the configured port is already in use.");
            } else {
                console.error(`Backend startup failed (${error.name || "Error"}). Check MongoDB availability and server configuration.`);
            }
            process.exitCode = 1;
        });
}

module.exports = { getPort, startServer };

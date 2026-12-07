const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const http = require("http");
const axios = require("axios");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

require("dotenv").config();

const connectDB = require("./config/db");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"],
  },
});

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
  }),
);

app.use(express.json());


app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI CyberShield Backend is running!",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    service: "Backend",
    status: "Healthy",
    database:
      mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
  });
});

// Test Node.js to Python communication
app.get("/api/ai/health", async (req, res) => {
  try {
    const response = await axios.get(
      `${process.env.AI_ENGINE_URL}/api/health`,
      { timeout: 5000 },
    );

    res.json({
      success: true,
      message: "AI Engine connected successfully",
      aiEngine: response.data,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "AI Engine is unavailable",
      error: error.message,
    });
  }
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  server.listen(PORT, () => {
    console.log(`Backend running on port ${PORT}`);
  });
};

startServer();

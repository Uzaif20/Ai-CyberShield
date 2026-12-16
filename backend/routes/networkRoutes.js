const express = require("express");
const axios = require("axios");

const router = express.Router();

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || "http://127.0.0.1:8000";

async function forwardToAI(request, res) {
  try {
    const response = await request;
    return res.status(response.status).json(response.data);
  } catch (error) {
    const status = error.response?.status || 503;

    return res.status(status).json({
      success: false,
      message:
        error.response?.data?.detail || "Python AI Engine is unavailable.",
    });
  }
}

// Get available network interfaces
router.get("/interfaces", (req, res) => {
  return forwardToAI(
    axios.get(`${AI_ENGINE_URL}/api/network/interfaces`, {
      timeout: 10000,
    }),
    res,
  );
});

// Start packet capture
router.post("/start", (req, res) => {
  const { interface: interfaceName } = req.body;

  if (typeof interfaceName !== "string" || !interfaceName.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please select a valid network interface.",
    });
  }

  return forwardToAI(
    axios.post(
      `${AI_ENGINE_URL}/api/network/start`,
      { interface: interfaceName },
      { timeout: 10000 },
    ),
    res,
  );
});

// Stop packet capture
router.post("/stop", (req, res) => {
  return forwardToAI(
    axios.post(`${AI_ENGINE_URL}/api/network/stop`, {}, { timeout: 10000 }),
    res,
  );
});

// Get live packet statistics
router.get("/stats", (req, res) => {
  return forwardToAI(
    axios.get(`${AI_ENGINE_URL}/api/network/stats`, {
      timeout: 10000,
    }),
    res,
  );
});

module.exports = router;

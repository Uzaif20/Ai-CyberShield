const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");

const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const router = express.Router();

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || "http://127.0.0.1:8000";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

const UPLOAD_DIRECTORY = path.resolve(__dirname, "../../uploads/pcaps");

fs.mkdirSync(UPLOAD_DIRECTORY, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, UPLOAD_DIRECTORY);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    callback(null, `${randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (![".pcap", ".pcapng"].includes(extension)) {
      return callback(new Error("Only PCAP and PCAPNG files are allowed."));
    }

    callback(null, true);
  },
});

// Handle Multer errors
function handlePcapUpload(req, res, next) {
  upload.single("file")(req, res, (error) => {
    if (error) {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

      return res.status(status).json({
        success: false,
        message: error.message,
      });
    }

    next();
  });
}

// Forward uploaded PCAP to FastAPI
router.post("/analyze", handlePcapUpload, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select a PCAP file.",
    });
  }

  try {
    const form = new FormData();

    const originalName = path.basename(
      req.file.originalname.replace(/\\/g, "/"),
    );

    form.append("file", fs.createReadStream(req.file.path), {
      filename: originalName,
      contentType: "application/octet-stream",
      knownLength: req.file.size,
    });

    const response = await axios.post(
      `${AI_ENGINE_URL}/api/pcap/analyze`,
      form,
      {
        headers: form.getHeaders(),
        timeout: 120000,
        maxBodyLength: MAX_FILE_SIZE + 1024,
        maxContentLength: 1024 * 1024 * 10,
      },
    );

    return res.status(200).json(response.data);
  } catch (error) {
    const status = error.response?.status || 503;

    return res.status(status).json({
      success: false,
      message:
        error.response?.data?.detail ||
        error.message ||
        "Unable to analyze PCAP file.",
    });
  } finally {
    await fs.promises.unlink(req.file.path).catch((error) => {
      console.error("Temporary upload cleanup failed:", error.message);
    });
  }
});

module.exports = router;

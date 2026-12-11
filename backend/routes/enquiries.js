const express = require("express");
const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");

const router = express.Router();

// Fallback in-memory enquiries if MongoDB is not configured yet
const fallbackEnquiries = [
  {
    id: 1,
    name: "Arun",
    phone: "9876543210",
    message: "Interested in CleanWave products",
  },
];

// GET - View all enquiries (preserves existing array response format)
router.get("/", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json(fallbackEnquiries);
    }
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).lean();
    const formatted = enquiries.map((item) => ({
      id: item._id,
      name: item.name,
      phone: item.phone,
      message: item.message,
      createdAt: item.createdAt,
    }));
    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch enquiries" });
  }
});

// POST - Add a new enquiry
router.post("/", async (req, res) => {
  const { name, phone, message } = req.body;

  if (!name || !phone || !message) {
    return res.status(400).json({
      success: false,
      message: "Please provide name, phone and message",
    });
  }

  try {
    if (mongoose.connection.readyState !== 1) {
      const newEnquiry = {
        id: Date.now(),
        name: String(name).trim(),
        phone: String(phone).trim(),
        message: String(message).trim(),
      };
      fallbackEnquiries.unshift(newEnquiry);
      return res.status(201).json({
        success: true,
        message: "Enquiry submitted successfully",
        data: newEnquiry,
      });
    }

    const created = await Enquiry.create({
      name: String(name).trim(),
      phone: String(phone).trim(),
      message: String(message).trim(),
    });

    res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully",
      data: {
        id: created._id,
        name: created.name,
        phone: created.phone,
        message: created.message,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to submit enquiry" });
  }
});

module.exports = router;

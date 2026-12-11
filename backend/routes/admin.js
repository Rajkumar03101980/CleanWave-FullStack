const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AdminUser = require("../models/AdminUser");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");
const Enquiry = require("../models/Enquiry");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// POST /api/admin/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "Server JWT_SECRET is not configured" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    let admin = await AdminUser.findOne({ email: normalizedEmail });

    // Bootstrap initial admin from environment variables if no admin exists yet
    if (!admin && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      if (normalizedEmail === process.env.ADMIN_EMAIL.trim().toLowerCase()) {
        const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
        admin = await AdminUser.create({
          email: normalizedEmail,
          passwordHash,
          name: "CleanWave Admin",
          role: "admin",
        });
      }
    }

    if (!admin) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role, name: admin.name },
      secret,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      token,
      admin: { id: admin._id, email: admin.email, name: admin.name, role: admin.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Login failed" });
  }
});

// GET /api/admin/me
router.get("/me", requireAdmin, (req, res) => {
  res.status(200).json({ success: true, admin: req.admin });
});

// GET /api/admin/stats
router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const [totalProducts, totalCategories, totalOrders, totalEnquiries, revenueAgg] =
      await Promise.all([
        Product.countDocuments(),
        Category.countDocuments(),
        Order.countDocuments(),
        Enquiry.countDocuments(),
        Order.aggregate([
          { $match: { status: { $ne: "cancelled" } } },
          { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
        ]),
      ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalCategories,
        totalOrders,
        totalEnquiries,
        totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch dashboard stats" });
  }
});

module.exports = router;

const express = require("express");
const Category = require("../models/Category");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

const toSlug = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// GET /api/categories - Public
router.get("/", async (req, res) => {
  try {
    const filter = req.query.all === "true" ? {} : { status: "active" };
    const categories = await Category.find(filter).sort({ name: 1 }).lean();
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch categories" });
  }
});

// POST /api/categories - Admin
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { name, description, image, status } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }

    const slug = toSlug(name);
    const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (existing) {
      return res.status(409).json({ success: false, message: "Category already exists" });
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description ? String(description).trim() : "",
      image: image ? String(image).trim() : "",
      status: status === "inactive" ? "inactive" : "active",
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to create category" });
  }
});

// PUT /api/categories/:id - Admin
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const { name, description, image, status } = req.body;
    const updates = {};
    if (name !== undefined) {
      updates.name = String(name).trim();
      updates.slug = toSlug(name);
    }
    if (description !== undefined) updates.description = String(description).trim();
    if (image !== undefined) updates.image = String(image).trim();
    if (status !== undefined) updates.status = status === "inactive" ? "inactive" : "active";

    const updated = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update category" });
  }
});

// DELETE /api/categories/:id - Admin
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    res.status(200).json({ success: true, message: "Category deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete category" });
  }
});

module.exports = router;

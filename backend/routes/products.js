const express = require("express");
const Product = require("../models/Product");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/products - Public (supports ?category=, ?search=, ?all=true)
router.get("/", async (req, res) => {
  try {
    const { category, search, all } = req.query;
    const filter = {};

    if (all !== "true") {
      filter.status = { $ne: "draft" };
    }
    if (category) {
      filter.category = category;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), "i");
      filter.$or = [{ name: regex }, { sku: regex }, { description: regex }];
    }

    const products = await Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch products" });
  }
});

// GET /api/products/:id - Public
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name slug")
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch product" });
  }
});

// POST /api/products - Admin
router.post("/", requireAdmin, async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      description,
      images,
      regularPrice,
      discountedPrice,
      variants,
      stockQuantity,
      status,
    } = req.body;

    if (!name || !sku || !category || !description || regularPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, SKU, category, description, and regularPrice are required",
      });
    }

    const existingSku = await Product.findOne({ sku: String(sku).trim().toUpperCase() });
    if (existingSku) {
      return res.status(409).json({ success: false, message: "A product with this SKU already exists" });
    }

    const product = await Product.create({
      name: String(name).trim(),
      sku: String(sku).trim().toUpperCase(),
      category,
      description: String(description).trim(),
      images: Array.isArray(images) ? images.filter(Boolean) : [],
      regularPrice: Number(regularPrice),
      discountedPrice:
        discountedPrice !== undefined && discountedPrice !== null && discountedPrice !== ""
          ? Number(discountedPrice)
          : null,
      variants: Array.isArray(variants) ? variants.filter(Boolean) : [],
      stockQuantity: Number(stockQuantity ?? 0),
      status: status || "active",
    });

    const populated = await product.populate("category", "name slug");
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Failed to create product" });
  }
});

// PUT /api/products/:id - Admin
router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.sku) updates.sku = String(updates.sku).trim().toUpperCase();
    if (updates.regularPrice !== undefined) updates.regularPrice = Number(updates.regularPrice);
    if (updates.discountedPrice !== undefined) {
      updates.discountedPrice =
        updates.discountedPrice === null || updates.discountedPrice === ""
          ? null
          : Number(updates.discountedPrice);
    }
    if (updates.stockQuantity !== undefined) updates.stockQuantity = Number(updates.stockQuantity);

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate("category", "name slug");

    if (!updated) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Failed to update product" });
  }
});

// DELETE /api/products/:id - Admin
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.status(200).json({ success: true, message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to delete product" });
  }
});

module.exports = router;

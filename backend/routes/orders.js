const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

// POST /api/orders - Public customer checkout
router.post("/", async (req, res) => {
  try {
    const { customerName, mobile, email, address, city, state, pinCode, items } = req.body;

    if (!customerName || !mobile || !email || !address || !city || !state || !pinCode) {
      return res.status(400).json({
        success: false,
        message: "All customer and delivery address fields are required",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Order must contain at least one item" });
    }

    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      if (product.stockQuantity < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
        });
      }

      const unitPrice =
        product.discountedPrice !== null && product.discountedPrice !== undefined
          ? product.discountedPrice
          : product.regularPrice;

      verifiedItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        variant: item.variant || "",
        price: unitPrice,
        quantity: qty,
        image: product.images?.[0] || "",
      });

      totalAmount += unitPrice * qty;
    }

    // Deduct stock
    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stockQuantity: -item.quantity },
      });
    }

    const orderNumber = `CW-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const order = await Order.create({
      orderNumber,
      customerName: String(customerName).trim(),
      mobile: String(mobile).trim(),
      email: String(email).trim().toLowerCase(),
      address: String(address).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      pinCode: String(pinCode).trim(),
      items: verifiedItems,
      totalAmount,
      status: "pending",
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Failed to place order" });
  }
});

// GET /api/orders - Admin
router.get("/", requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
});

// PUT /api/orders/:id/status - Admin
router.put("/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid order status" });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update order status" });
  }
});

module.exports = router;

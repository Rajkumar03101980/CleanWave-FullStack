require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const enquiriesRouter = require("./routes/enquiries");
const categoriesRouter = require("./routes/categories");
const productsRouter = require("./routes/products");
const ordersRouter = require("./routes/orders");
const adminRouter = require("./routes/admin");

const app = express();

// Connect to MongoDB
connectDB();

const allowedOrigins = [
    "http://localhost:5173",
    "https://clean-wave-full-stack.vercel.app",
    "https://cleanwave-website.vercel.app",
    process.env.FRONTEND_URL,
].filter(Boolean);

// Middleware
app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);
app.use(express.json());

// Home API
app.get("/", (req, res) => {
    res.send("Welcome to CleanWave Backend!");
});

// Health-check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CleanWave Backend is healthy!",
        status: "OK",
    });
});

// API Routes
app.use("/api/enquiries", enquiriesRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/admin", adminRouter);

// Global error handler
app.use((err, req, res, next) => {
    console.error("Unhandled server error:", err);
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`CleanWave Backend running on port ${PORT}`);
});

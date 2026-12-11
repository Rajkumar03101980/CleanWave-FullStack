
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors({
    origin: [
        
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://cleanwave-website.vercel.app",
        "https://clean-wave-full-stack.vercel.app"
    ]
}));

    ]
}));
app.use(express.json());

// Temporary customer enquiry data
let enquiries = [
    {
        id: 1,
        name: "Arun",
        phone: "9876543210",
        message: "Interested in CleanWave products"
    }
];

// Home API
app.get("/", (req, res) => {
    res.send("Welcome to CleanWave Backend!");
});

// Health-check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CleanWave Backend is healthy!",
        status: "OK"
    });
});

// GET - View all enquiries
app.get("/api/enquiries", (req, res) => {
    res.status(200).json(enquiries);
});

// POST - Add a new enquiry
app.post("/api/enquiries", (req, res) => {
    const { name, phone, message } = req.body;

    if (!name || !phone || !message) {
        return res.status(400).json({
            success: false,
            message: "Please provide name, phone and message"
        });
    }

    const newEnquiry = {
        id: Date.now(),
        name,
        phone,
        message
    };

    enquiries.push(newEnquiry);

    res.status(201).json({
        success: true,
        message: "Enquiry added successfully!",
        data: newEnquiry
    });
});

// PUT - Update an existing enquiry
app.put("/api/enquiries/:id", (req, res) => {
    const id = Number(req.params.id);

    const enquiry = enquiries.find(item => item.id === id);

    if (!enquiry) {
        return res.status(404).json({
            success: false,
            message: "Enquiry not found"
        });
    }

    const { name, phone, message } = req.body;

    if (name !== undefined) enquiry.name = name;
    if (phone !== undefined) enquiry.phone = phone;
    if (message !== undefined) enquiry.message = message;

    res.status(200).json({
        success: true,
        message: "Enquiry updated successfully!",
        data: enquiry
    });
});

// DELETE - Remove an enquiry
app.delete("/api/enquiries/:id", (req, res) => {
    const id = Number(req.params.id);

    const existingEnquiry = enquiries.find(item => item.id === id);

    if (!existingEnquiry) {
        return res.status(404).json({
            success: false,
            message: "Enquiry not found"
        });
    }

    enquiries = enquiries.filter(item => item.id !== id);

    res.status(200).json({
        success: true,
        message: "Enquiry deleted successfully!"
    });
});

// Start backend server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`CleanWave Backend running on port ${PORT}`);
});



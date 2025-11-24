// src/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");
const eventRoutes = require("./routes/eventRoutes");
const path = require("path");

const app = express();

// Connect to MongoDB
connectDB();

// Middlewares
app.use(express.json());
app.use(cors());            // allow any websites to access this API
app.use(morgan("dev"));

app.use(express.static(path.join(__dirname, "..", "public")));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "College Events API is running" });
});

// Event routes
app.use("/api/events", eventRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

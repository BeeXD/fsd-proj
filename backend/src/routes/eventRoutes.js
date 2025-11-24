// src/routes/eventRoutes.js
const express = require("express");
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} = require("../controllers/eventController");

// Public routes (can be consumed by any website)
router.get("/", getEvents);
router.get("/:id", getEventById);

// Admin routes (you can later protect with auth/middleware)
router.post("/", createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

module.exports = router;

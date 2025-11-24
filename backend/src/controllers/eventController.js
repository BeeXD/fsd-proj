// src/controllers/eventController.js
const Event = require("../models/Event");

// GET /api/events?from=ISO&to=ISO&category=technical&published=true
exports.getEvents = async (req, res) => {
  try {
    const { from, to, category, published, upcoming } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (published === "true") {
      filter.isPublished = true;
    }

    if (from || to) {
      filter.startTime = {};
      if (from) filter.startTime.$gte = new Date(from);
      if (to) filter.startTime.$lte = new Date(to);
    }

    if (upcoming === "true") {
      filter.startTime = filter.startTime || {};
      filter.startTime.$gte = new Date();
    }

    const events = await Event.find(filter).sort({ startTime: 1 });
    res.json(events);
  } catch (err) {
    console.error("Error getting events:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/events/:id
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (err) {
    console.error("Error getting event by ID:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/events
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      startTime,
      endTime,
      venue,
      category,
      organizer,
      department,
      registrationLink,
      bannerImageUrl,
      tags,
      isOnline,
      isPublished
    } = req.body;

    if (!title || !startTime || !endTime) {
      return res
        .status(400)
        .json({ message: "title, startTime and endTime are required" });
    }

    const event = await Event.create({
      title,
      description,
      startTime,
      endTime,
      venue,
      category,
      organizer,
      department,
      registrationLink,
      bannerImageUrl,
      tags,
      isOnline,
      isPublished
    });

    res.status(201).json(event);
  } catch (err) {
    console.error("Error creating event:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedEvent) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(updatedEvent);
  } catch (err) {
    console.error("Error updating event:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("Error deleting event:", err);
    res.status(500).json({ message: "Server error" });
  }
};

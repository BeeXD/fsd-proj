// src/models/Event.js
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    venue: {
      type: String,
      trim: true
    },
    category: {
      type: String,
      enum: ["technical", "cultural", "sports", "workshop", "seminar", "other"],
      default: "other"
    },
    organizer: {
      type: String,
      trim: true
    },
    department: {
      type: String,
      trim: true
    },
    registrationLink: {
      type: String,
      trim: true
    },
    bannerImageUrl: {
      type: String,
      trim: true
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    isOnline: {
      type: Boolean,
      default: false
    },
    isPublished: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Event", eventSchema);

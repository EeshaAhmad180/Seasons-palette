const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    videoUrl: { type: String },
    thumbnail: { type: String },
    type: { type: String, enum: ["Movie", "Series"], required: true },
    year: { type: String, required: true },
    requiresPayment: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
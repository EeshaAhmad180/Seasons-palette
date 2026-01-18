const mongoose = require("mongoose");

const americanSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  videoUrl: String,
  thumbnail: String,
  type: { type: String, required: true },
  year: { type: String },
  category: { type: String, required: true },
  requiresPayment: { type: Boolean, default: false },
  episodes: [{
    number: { type: String, required: true },
    title: String,
    videoUrl: String
  }]
});

module.exports = mongoose.model("american", americanSchema);
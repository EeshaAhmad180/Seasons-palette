const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({
  jazzcashQR: { type: String, required: true },
});

module.exports = mongoose.model("Settings", settingsSchema);
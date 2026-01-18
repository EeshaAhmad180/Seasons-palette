const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  contentType: { type: String, required: true, enum: ["Anime", "Chinese", "Japanese", "Korean", "American" , "Movie"] },
  animeId: { type: mongoose.Schema.Types.ObjectId, ref: "Anime",required: function () {  return this.contentType === "Anime"; },},
  movieId: {type: mongoose.Schema.Types.ObjectId,ref: "Movie",required: function () { return this.contentType === "Movie";},},
  qrCodeUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});
paymentSchema.index({ contentType: 1 });
module.exports = mongoose.model("Payment", paymentSchema);


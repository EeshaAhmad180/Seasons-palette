// adminController.js
const Movie = require("../models/Movie");
const Payment = require("../models/Payment");
const { MulterError } = require("multer");
const Settings = require("../models/Settings");
const BASE_URL = "http://localhost:5000"; 

exports.uploadMovieQRCode = async (req, res) => {
  console.log('Received movie QR code upload request:', {
    files: req.files,
    body: req.body,
  });

  try {
    // Validate inputs
    if (!req.files || !req.files.qrCode || !req.files.qrCode[0]) {
      console.error('No QR code file uploaded or invalid upload');
      return res.status(400).json({ error: "QR code image is required" });
    }
    if (!req.body.movieId) {
      console.error('Movie ID is required');
      return res.status(400).json({ error: "Movie ID is required" });
    }

    // Verify movie exists
    const movie = await Movie.findById(req.body.movieId);
    if (!movie) {
      console.error('Movie not found for ID:', req.body.movieId);
      return res.status(404).json({ error: "Movie not found" });
    }

    const qrCode = `${BASE_URL}/Uploads/${req.files.qrCode[0].filename}`;
    console.log('QR code uploaded successfully:', qrCode);

    // Create new Payment record
    const payment = await Payment.create({
      contentType: "Movie",
      movieId: req.body.movieId,
      qrCodeUrl: qrCode,
    });
    console.log('Payment created:', payment._id);

    // Update the specific movie's requiresPayment
    movie.requiresPayment = true;
    const updatedMovie = await movie.save();
    console.log(`Updated Movie ${req.body.movieId} to requiresPayment: true`, updatedMovie.requiresPayment);

    // Verify update
    const verifiedMovie = await Movie.findById(req.body.movieId);
    if (!verifiedMovie.requiresPayment) {
      console.error('Failed to update requiresPayment for Movie:', req.body.movieId);
      return res.status(500).json({ error: "Failed to update payment status" });
    }

    res.status(200).json({ message: "QR code uploaded and payment status updated" });
  } catch (error) {
    if (error instanceof MulterError) {
      console.error("Multer error uploading QR code:", error);
      return res.status(400).json({ error: error.message });
    }
    console.error("Error uploading QR code:", error);
    res.status(500).json({ error: error.message || "Failed to process QR code upload" });
  }
};

exports.addMovie = async (req, res) => {
  const { title, description, type, year, category } = req.body;

  const thumbnail = req.files?.thumbnail?.[0]
    ? `${BASE_URL}/uploads/${req.files.thumbnail[0].filename}`
    : req.body.thumbnail;

  const videoUrl = req.files?.video?.[0]
    ? `${BASE_URL}/uploads/${req.files.video[0].filename}`
    : req.body.videoUrl;

  try {
    const movie = await Movie.create({
      title,
      description,
      videoUrl,
      thumbnail,
      type,
      year,
      category,
    });

    res.status(201).json(movie); // ✅ Return created movie
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


exports.updateMovie = async (req, res) => {
  const { id } = req.params;
  const { title, description, type, year, category } = req.body;
  const thumbnail = req.files?.thumbnail ?
  //  `/uploads/${req.files.thumbnail[0].filename}`
  `${BASE_URL}/uploads/${req.files.thumbnail[0].filename}`
    : req.body.thumbnail;
  const videoUrl = req.files?.video ?
  //  `/uploads/${req.files.video[0].filename}`
   `${BASE_URL}/uploads/${req.files.video[0].filename}`
    : req.body.videoUrl;

  try {
    const movie = await Movie.findByIdAndUpdate(
      id,
      { title, description, videoUrl, thumbnail, type, year, category },
      { new: true }
    );
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteMovie = async (req, res) => {
  const { id } = req.params;
  try {
    const movie = await Movie.findByIdAndDelete(id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateQR = async (req, res) => {
  const { qr } = req.body;
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings({ jazzcashQR: qr });
    else settings.jazzcashQR = qr;
    await settings.save();
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.uploadFiles = async (req, res) => {
  try {
    const files = {};
    if (req.files.thumbnail) files.thumbnail = `/uploads/${req.files.thumbnail[0].filename}`;
    if (req.files.video) files.video = `/uploads/${req.files.video[0].filename}`;
    res.json(files);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


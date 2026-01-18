


const Movie = require("../models/Movie");
const User = require("../models/User");
const Payment = require("../models/Payment");
const Settings = require("../models/Settings");

exports.getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMoviesByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const movies = await Movie.find({ category });
    res.json(movies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ error: "Movie not found" });
    res.json(movie);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.toggleFavorite = async (req, res) => {
  const user = req.user;
  const movieId = req.params.id;

  try {
    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    if (user.favorites.includes(movieId)) {
      user.favorites.pull(movieId);
    } else {
      user.favorites.push(movieId);
    }
    await user.save();
    res.json(user.favorites);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.purchaseMovie = async (req, res) => {
  const user = req.user;
  const movieId = req.params.id;

  try {
    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    if (!user.purchases.includes(movieId)) {
      user.purchases.push(movieId);
      await user.save();
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.removePurchase = async (req, res) => {
  const user = req.user;
  const movieId = req.params.id;

  try {
    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) return res.status(404).json({ error: "Movie not found" });

    if (user.purchases.includes(movieId)) {
      user.purchases.pull(movieId);
      await user.save();
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getQR = async (req, res) => {
  try {
    const settings = await Settings.findOne();
    res.json({ qr: settings?.jazzcashQR || "" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMovieQRCode = async (req, res) => {
  try {
    const { movieId } = req.query;
    if (!movieId) {
      return res.status(400).json({ error: "Movie ID is required" });
    }
    const payment = await Payment.findOne({ contentType: "Movie", movieId });
    if (!payment) return res.status(404).json({ error: "QR code not found for this movie" });
    res.json(payment);
  } catch (error) {
    console.error("Error fetching movie QR code:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.searchMovies = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: "Search query is required" });

  try {
    const results = await Movie.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Search error" });
  }
};

exports.getPaymentHistory = async (req, res) => {
  const user = req.user;

  try {
    // Find payments for movies the user has purchased
    const payments = await Payment.find({
      contentType: "Movie",
      movieId: { $in: user.purchases },
    }).populate("movieId", "title thumbnail");

    res.json(payments);
  } catch (error) {
    console.error("Error fetching payment history:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getFavorites = async (req, res) => {
  const user = req.user;

  try {
    // Fetch movies in the user's favorites
    const favorites = await Movie.find({
      _id: { $in: user.favorites },
    });

    res.json(favorites);
  } catch (error) {
    console.error("Error fetching favorites:", error);
    res.status(500).json({ error: error.message });
  }
};



// Get movies by IDs (for favorites and purchases)
exports.getMoviesByIds = async (req, res) => {
  try {
    const { ids } = req.body; // Expect an array of movie IDs
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).send("No movie IDs provided");
    }
    const movies = await Movie.find({ _id: { $in: ids } }).select("title thumbnail");
    res.json(movies);
  } catch (err) {
    console.error("Error fetching movies:", err);
    res.status(500).send("Server error");
  }
};
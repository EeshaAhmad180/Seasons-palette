

const express = require("express");
const {
  getAllMovies,
  getMoviesByCategory,
  getMovie,
  getMoviesByIds,
  toggleFavorite,
  purchaseMovie,
  removePurchase,
  getQR,
  getMovieQRCode,
  searchMovies,
  getPaymentHistory,
  getFavorites
} = require("../controllers/movieController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/", getAllMovies);
router.get("/category/:category", getMoviesByCategory);
router.get("/search", searchMovies);
router.get("/:id", getMovie);
router.post("/by-ids", protect, getMoviesByIds);
router.post("/:id/favorite", protect, toggleFavorite);
router.post("/:id/purchase", protect, purchaseMovie);
router.delete("/:id/purchase", protect, removePurchase);
router.get("/purchase/qr/view", getQR);
router.get("/movie/qr", getMovieQRCode);
router.get("/payments/history", protect, getPaymentHistory);
router.get("/favorites", protect, getFavorites);

module.exports = router;
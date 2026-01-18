const express = require("express");
const {
  getAllAnime,
  getAnimeByCategory,
  getAnime,
  searchAnime,
  getQRCode,
} = require("../controllers/adminanimecontroller");
const upload = require('../middleware/upload');

const router = express.Router();

router.get("/", getAllAnime);
router.get("/category/:category", getAnimeByCategory);
router.get("/search", searchAnime);
router.get("/:id", getAnime);
router.get("/admin/anime/qr", getQRCode); // Removed authMiddleware

module.exports = router;
const express = require("express");
const { addMovie, updateMovie, updateQR, deleteMovie, uploadFiles, uploadMovieQRCode } = require("../controllers/adminController");
const { addKorean, updateKorean, deleteKorean, uploadKorean } = require("../controllers/koreanadmincontroller");
const { addJapanese, updateJapanese, deleteJapanese, uploadJapanese } = require("../controllers/japneseadmincontroller");
const { addAnime, updateAnime, deleteAnime, uploadAnime, uploadQRCode } = require("../controllers/adminanimecontroller");
const { addChinese, updateChinese, deleteChinese, uploadChinese } = require("../controllers/adminchineseController");
const { addAmerican, updateAmerican, deleteAmerican, uploadAmerican } = require("../controllers/adminamericancontroller");
const { adminSignup, adminLogin } = require("../controllers/adminauthController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const router = express.Router();

// Debug logging for all routes
router.use((req, res, next) => {
  console.log(`Admin route hit: ${req.method} ${req.originalUrl}`);
  next();
});

// Auth routes
router.post("/signup", adminSignup);
router.post("/login", adminLogin);

// Movie routes
router.post("/movie", upload, addMovie);
router.delete("/movie/:id", deleteMovie);
router.put("/movie/:id", upload, updateMovie);
router.post("/movie/qr",  upload, uploadMovieQRCode);

// Korean routes
router.post("/korean", upload, addKorean);
router.delete("/korean/:id", deleteKorean);
router.put("/korean/:id", upload, updateKorean);

// Japanese routes
router.post("/japanese", upload, addJapanese);
router.delete("/japanese/:id", deleteJapanese);
router.put("/japanese/:id", upload, updateJapanese);

// Anime routes
router.post("/anime", upload, addAnime);
router.delete("/anime/:id", deleteAnime);
router.put("/anime/:id", upload, updateAnime);
router.post("/anime/qr", upload, uploadQRCode); // New QR code route

// Chinese routes
router.post("/chinese", upload, addChinese);
router.delete("/chinese/:id", deleteChinese);
router.put("/chinese/:id", upload, updateChinese);

// American routes
router.post("/american", upload, addAmerican);
router.delete("/american/:id", deleteAmerican);
router.put("/american/:id", upload, updateAmerican);

// Upload routes
router.post("/qr", updateQR);
router.post("/upload", upload, uploadFiles);
router.post("/upload korean", upload, uploadKorean);
router.post("/upload japanese", upload, uploadJapanese);
router.post("/upload anime", upload, uploadAnime);
router.post("/upload chinese", upload, uploadChinese);
router.post("/upload american", upload, uploadAmerican);

module.exports = router;
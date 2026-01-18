const express = require("express");
const {
  getAllKorean,
  getKoreanByCategory,
  getKorean,
  searchKorean,
} = require("../controllers/koreanadmincontroller");

const router = express.Router();

router.get("/", getAllKorean);
router.get("/category/:category", getKoreanByCategory);
router.get("/search", searchKorean);
router.get("/:id", getKorean);

module.exports = router;
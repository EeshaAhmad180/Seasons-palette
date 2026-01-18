const express = require("express");
const {
  getAllJapanese,
  getJapaneseByCategory,
  getJapanese,
  searchJapanese,
} = require("../controllers/japneseadmincontroller");

const router = express.Router();

router.get("/", getAllJapanese);
router.get("/category/:category", getJapaneseByCategory);
router.get("/search", searchJapanese);
router.get("/:id", getJapanese);

module.exports = router;
const express = require("express");
const {
  getAllChinese,
  getChineseByCategory,
  getChinese,
  searchChinese,
} = require("../controllers/adminchineseController");

const router = express.Router();

router.get("/", getAllChinese);
router.get("/category/:category", getChineseByCategory);
router.get("/search", searchChinese);
router.get("/:id", getChinese);

module.exports = router;
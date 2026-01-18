const express = require("express");
const {
  getAllAmerican,
  getAmericanByCategory,
  getAmerican,
  searchAmerican,
} = require("../controllers/adminamericancontroller");

const router = express.Router();

router.get("/", getAllAmerican);
router.get("/category/:category", getAmericanByCategory);
router.get("/search", searchAmerican);
router.get("/:id", getAmerican);

module.exports = router;
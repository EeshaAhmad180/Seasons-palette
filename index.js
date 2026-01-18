// index.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const movieRoutes = require("./routes/movieRoutes");
const adminRoutes = require("./routes/adminRoutes");
const koreanRoutes = require("./routes/koreanRoutes");
const japaneseRoutes = require("./routes/japneseRoutes");
const animeRoutes = require("./routes/animeRoutes")
const chineseRoutes = require("./routes/chineseRoutes");
const americanRoutes = require("./routes/americanRoutes");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")))
app.use(express.static(path.join(__dirname, "public")));


app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/korean", koreanRoutes);
app.use("/api/japanese", japaneseRoutes);
app.use("/api/anime", animeRoutes);
app.use("/api/chinese", chineseRoutes);
app.use("/api/american", americanRoutes);


// app.use((req, res, next) => {
//   console.log(`Unmatched route: ${req.method} ${req.originalUrl}`);
//   res.status(404).json({ error: "Route not found" });
// });




mongoose.connect(process.env.MONGODB_URI)
  .then(() => app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`)))
  .catch(err => console.error("MongoDB connection failed:", err));

// .env
// PORT=5000
// MONGODB_URI=mongodb://localhost:27017/movie-site
// JWT_SECRET=yourSuperSecretKey


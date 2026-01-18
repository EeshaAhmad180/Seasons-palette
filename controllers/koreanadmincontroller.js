

const korean = require("../models/Korean");
const BASE_URL = "http://localhost:5000"; 

exports.addKorean = async (req, res) => {
  const { title, description, type, year, category, episodes } = req.body;
  if (!title || !type || !year || !category) {
    return res.status(400).json({ error: "Title, type, year, and category are required" });
  }

  try {
    const thumbnail = req.files?.thumbnail?.[0]
      ? `${BASE_URL}/uploads/${req.files.thumbnail[0].filename}`
      : req.body.thumbnail;

    const videoUrl = req.files?.video?.[0]
      ? `${BASE_URL}/uploads/${req.files.video[0].filename}`
      : req.body.videoUrl;

    const parsedEpisodes = episodes ? JSON.parse(episodes) : [];

    // Validate episodes uniqueness
    const episodeNumbers = new Set();
    for (const ep of parsedEpisodes) {
      if (!ep.number || episodeNumbers.has(ep.number)) {
        return res.status(400).json({ error: "Each episode must have a unique number" });
      }
      episodeNumbers.add(ep.number);
    }

    // Map episodes and update videoUrl if uploaded file exists
    const episodesWithFiles = parsedEpisodes.map((ep, index) => ({
      ...ep,
      videoUrl: ep.videoUrl || (req.files?.[`episode-video-${index}`]?.[0]
        ? `${BASE_URL}/uploads/${req.files[`episode-video-${index}`][0].filename}`
        : undefined)
    }));

    const movie = await korean.create({
      title,
      description,
      videoUrl,
      thumbnail,
      type,
      year,
      category,
      episodes: episodesWithFiles,
    });

    res.status(201).json(movie);
  } catch (error) {
    console.error("Error adding kdrama:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.updateKorean = async (req, res) => {
  const { title, description, type, year, category, episodes } = req.body;
  if (!title || !type || !year || !category) {
    return res.status(400).json({ error: "Title, type, year, and category are required" });
  }

  try {
    const thumbnail = req.files?.thumbnail?.[0]
      ? `${BASE_URL}/uploads/${req.files.thumbnail[0].filename}`
      : req.body.thumbnail;

    const videoUrl = req.files?.video?.[0]
      ? `${BASE_URL}/uploads/${req.files.video[0].filename}`
      : req.body.videoUrl;

    const parsedEpisodes = episodes ? JSON.parse(episodes) : [];

    // Validate episodes uniqueness
    const episodeNumbers = new Set();
    for (const ep of parsedEpisodes) {
      if (!ep.number || episodeNumbers.has(ep.number)) {
        return res.status(400).json({ error: "Each episode must have a unique number" });
      }
      episodeNumbers.add(ep.number);
    }

    // Map episodes and update videoUrl if uploaded file exists
    const episodesWithFiles = parsedEpisodes.map((ep, index) => ({
      ...ep,
      videoUrl: ep.videoUrl || (req.files?.[`episode-video-${index}`]?.[0]
        ? `${BASE_URL}/uploads/${req.files[`episode-video-${index}`][0].filename}`
        : undefined)
    }));

    const movie = await korean.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        videoUrl,
        thumbnail,
        type,
        year,
        category,
        episodes: episodesWithFiles,
      },
      { new: true }
    );

    if (!movie) return res.status(404).json({ error: "Kdrama not found" });

    res.json(movie);
  } catch (error) {
    console.error("Error updating kdrama:", error);
    res.status(400).json({ error: error.message });
  }
};



exports.deleteKorean = async (req, res) => {
  try {
    const movie = await korean.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ error: "Kdrama not found" });
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting kdrama:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.uploadKorean = async (req, res) => {
  try {
    const files = {};
    if (req.files.thumbnail) files.thumbnail = `/uploads/${req.files.thumbnail[0].filename}`;
    if (req.files.video) files.video = `/uploads/${req.files.video[0].filename}`;
    for (let i = 0; req.files[`episode-video-${i}`]; i++) {
      files[`episode-video-${i}`] = `/uploads/${req.files[`episode-video-${i}`][0].filename}`;
    }
    res.json(files);
  } catch (error) {
    console.error("Error uploading files:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.getAllKorean = async (req, res) => {
  try {
    const movies = await korean.find();
    res.json(movies);
  } catch (error) {
    console.error("Error fetching kdramas:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getKoreanByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const movies = await korean.find({ category });
    res.json(movies);
  } catch (error) {
    console.error("Error fetching kdramas by category:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getKorean = async (req, res) => {
  try {
    const movie = await korean.findById(req.params.id);
    if (!movie) return res.status(404).json({ error: "Kdrama not found" });
    res.json(movie);
  } catch (error) {
    console.error("Error fetching kdrama:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.searchKorean = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: "Search query is required" });

  try {
    const results = await korean.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    });
    res.json(results);
  } catch (error) {
    console.error("Error searching kdramas:", error);
    res.status(500).json({ error: "Search error" });
  }
};












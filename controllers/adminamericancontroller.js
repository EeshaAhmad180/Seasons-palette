const American = require("../models/American");
const BASE_URL = "http://localhost:5000";

exports.addAmerican = async (req, res) => {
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

    const american = await American.create({
      title,
      description,
      videoUrl,
      thumbnail,
      type,
      year,
      category,
      episodes: episodesWithFiles,
    });

    res.status(201).json(american);
  } catch (error) {
    console.error("Error adding American content:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.updateAmerican = async (req, res) => {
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

    const american = await American.findByIdAndUpdate(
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

    if (!american) return res.status(404).json({ error: "American content not found" });

    res.json(american);
  } catch (error) {
    console.error("Error updating American content:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.deleteAmerican = async (req, res) => {
  try {
    const american = await American.findByIdAndDelete(req.params.id);
    if (!american) return res.status(404).json({ error: "American content not found" });
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting American content:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.uploadAmerican = async (req, res) => {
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

exports.getAllAmerican = async (req, res) => {
  try {
    const american = await American.find();
    res.json(american);
  } catch (error) {
    console.error("Error fetching American content:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAmericanByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const american = await American.find({ category });
    res.json(american);
  } catch (error) {
    console.error("Error fetching American content by category:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAmerican = async (req, res) => {
  try {
    const american = await American.findById(req.params.id);
    if (!american) return res.status(404).json({ error: "American content not found" });
    res.json(american);
  } catch (error) {
    console.error("Error fetching American content:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.searchAmerican = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: "Search query is required" });

  try {
    const results = await American.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    });
    res.json(results);
  } catch (error) {
    console.error("Error searching American content:", error);
    res.status(500).json({ error: "Search error" });
  }
};
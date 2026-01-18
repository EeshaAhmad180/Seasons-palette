const Japanese = require("../models/Japnese");
const BASE_URL = "http://localhost:5000"; 

exports.addJapanese = async (req, res) => {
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

    const japanese = await Japanese.create({
      title,
      description,
      videoUrl,
      thumbnail,
      type,
      year,
      category,
      episodes: episodesWithFiles,
    });

    res.status(201).json(japanese);
  } catch (error) {
    console.error("Error adding Japanese content:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.updateJapanese = async (req, res) => {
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

    const japanese = await Japanese.findByIdAndUpdate(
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

    if (!japanese) return res.status(404).json({ error: "Japanese content not found" });

    res.json(japanese);
  } catch (error) {
    console.error("Error updating Japanese content:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.deleteJapanese = async (req, res) => {
  try {
    const japanese = await Japanese.findByIdAndDelete(req.params.id);
    if (!japanese) return res.status(404).json({ error: "Japanese content not found" });
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting Japanese content:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.uploadJapanese = async (req, res) => {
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

exports.getAllJapanese = async (req, res) => {
  try {
    const japanese = await Japanese.find();
    res.json(japanese);
  } catch (error) {
    console.error("Error fetching Japanese content:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getJapaneseByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const japanese = await Japanese.find({ category });
    res.json(japanese);
  } catch (error) {
    console.error("Error fetching Japanese content by category:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getJapanese = async (req, res) => {
  try {
    const japanese = await Japanese.findById (req.params.id);
    if (!japanese) return res.status(404).json({ error: "Japanese content not found" });
    res.json(japanese);
  } catch (error) {
    console.error("Error fetching Japanese content:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.searchJapanese = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: "Search query is required" });

  try {
    const results = await Japanese.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    });
    res.json(results);
  } catch (error) {
    console.error("Error searching Japanese content:", error);
    res.status(500).json({ error: "Search error" });
  }
};
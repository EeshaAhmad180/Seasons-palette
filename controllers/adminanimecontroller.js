const Anime = require("../models/Anime");
const Payment = require("../models/Payment");
const BASE_URL = "http://localhost:5000";

exports.uploadQRCode = async (req, res) => {
  console.log('Received QR code upload request:', {
    files: req.files,
    body: req.body,
  });

  try {
    // Validate inputs
    if (!req.files || !req.files.qrCode || !req.files.qrCode[0]) {
      console.error('No QR code file uploaded or invalid upload');
      return res.status(400).json({ error: "QR code image is required" });
    }
    if (!req.body.animeId) {
      console.error('Anime ID is required');
      return res.status(400).json({ error: "Anime ID is required" });
    }

    // Verify anime exists
    const anime = await Anime.findById(req.body.animeId);
    if (!anime) {
      console.error('Anime not found for ID:', req.body.animeId);
      return res.status(404).json({ error: "Anime not found" });
    }

    const qrCode = `${BASE_URL}/Uploads/${req.files.qrCode[0].filename}`;
    console.log('QR code uploaded successfully:', qrCode);

    // Create new Payment record
    const payment = await Payment.create({
      contentType: "Anime",
      animeId: req.body.animeId,
      qrCodeUrl: qrCode,
    });
    console.log('Payment created:', payment._id);

    // Update the specific anime's requiresPayment
    anime.requiresPayment = true;
    const updatedAnime = await anime.save();
    console.log(`Updated Anime ${req.body.animeId} to requiresPayment: true`, updatedAnime.requiresPayment);

    // Verify update
    const verifiedAnime = await Anime.findById(req.body.animeId);
    if (!verifiedAnime.requiresPayment) {
      console.error('Failed to update requiresPayment for Anime:', req.body.animeId);
      return res.status(500).json({ error: "Failed to update payment status" });
    }

    res.status(200).json({ message: "QR code uploaded and payment status updated" });
  } catch (error) {
    if (error instanceof MulterError) {
      console.error("Multer error uploading QR code:", error);
      return res.status(400).json({ error: error.message });
    }
    console.error("Error uploading QR code:", error);
    res.status(500).json({ error: error.message || "Failed to process QR code upload" });
  }
};

exports.getQRCode = async (req, res) => {
  try {
    const { animeId } = req.query;
    if (!animeId) {
      return res.status(400).json({ error: "Anime ID is required" });
    }
    const payment = await Payment.findOne({ contentType: "Anime", animeId });
    if (!payment) return res.status(404).json({ error: "QR code not found for this anime" });
    res.json(payment);
  } catch (error) {
    console.error("Error fetching QR code:", error);
    res.status(500).json({ error: error.message });
  }
};


exports.addAnime = async (req, res) => {
  const { title, description, type, year, category, episodes } = req.body;
  if (!title || !type || !year || !category) {
    return res.status(400).json({ error: "Title, type, year, and category are required" });
  }

  try {
    const thumbnail = req.files?.thumbnail?.[0]
      ? `${BASE_URL}/Uploads/${req.files.thumbnail[0].filename}`
      : req.body.thumbnail;

    const videoUrl = req.files?.video?.[0]
      ? `${BASE_URL}/Uploads/${req.files.video[0].filename}`
      : req.body.videoUrl;

    const parsedEpisodes = episodes ? JSON.parse(episodes) : [];

    const episodeNumbers = new Set();
    for (const ep of parsedEpisodes) {
      if (!ep.number || episodeNumbers.has(ep.number)) {
        return res.status(400).json({ error: "Each episode must have a unique number" });
      }
      episodeNumbers.add(ep.number);
    }

    const episodesWithFiles = parsedEpisodes.map((ep, index) => ({
      ...ep,
      videoUrl: ep.videoUrl || (req.files?.[`episode-video-${index}`]?.[0]
        ? `${BASE_URL}/Uploads/${req.files[`episode-video-${index}`][0].filename}`
        : undefined)
    }));

    const anime = await Anime.create({
      title,
      description,
      videoUrl,
      thumbnail,
      type,
      year,
      category,
      episodes: episodesWithFiles,
    });

    res.status(201).json(anime);
  } catch (error) {
    console.error("Error adding anime:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.updateAnime = async (req, res) => {
  const { title, description, type, year, category, episodes } = req.body;
  if (!title || !type || !year || !category) {
    return res.status(400).json({ error: "Title, type, year, and category are required" });
  }

  try {
    const thumbnail = req.files?.thumbnail?.[0]
      ? `${BASE_URL}/Uploads/${req.files.thumbnail[0].filename}`
      : req.body.thumbnail;

    const videoUrl = req.files?.video?.[0]
      ? `${BASE_URL}/Uploads/${req.files.video[0].filename}`
      : req.body.videoUrl;

    const parsedEpisodes = episodes ? JSON.parse(episodes) : [];

    const episodeNumbers = new Set();
    for (const ep of parsedEpisodes) {
      if (!ep.number || episodeNumbers.has(ep.number)) {
        return res.status(400).json({ error: "Each episode must have a unique number" });
      }
      episodeNumbers.add(ep.number);
    }

    const episodesWithFiles = parsedEpisodes.map((ep, index) => ({
      ...ep,
      videoUrl: ep.videoUrl || (req.files?.[`episode-video-${index}`]?.[0]
        ? `${BASE_URL}/Uploads/${req.files[`episode-video-${index}`][0].filename}`
        : undefined)
    }));

    const anime = await Anime.findByIdAndUpdate(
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

    if (!anime) return res.status(404).json({ error: "Anime not found" });

    res.json(anime);
  } catch (error) {
    console.error("Error updating anime:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.deleteAnime = async (req, res) => {
  try {
    const anime = await Anime.findByIdAndDelete(req.params.id);
    if (!anime) return res.status(404).json({ error: "Anime not found" });
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting anime:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.uploadAnime = async (req, res) => {
  try {
    const files = {};
    if (req.files.thumbnail) files.thumbnail = `/Uploads/${req.files.thumbnail[0].filename}`;
    if (req.files.video) files.video = `/Uploads/${req.files.video[0].filename}`;
    for (let i = 0; req.files[`episode-video-${i}`]; i++) {
      files[`episode-video-${i}`] = `/Uploads/${req.files[`episode-video-${i}`][0].filename}`;
    }
    res.json(files);
  } catch (error) {
    console.error("Error uploading files:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.getAllAnime = async (req, res) => {
  try {
    const anime = await Anime.find();
    res.json(anime);
  } catch (error) {
    console.error("Error fetching anime:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAnimeByCategory = async (req, res) => {
  const { category } = req.params;
  try {
    const anime = await Anime.find({ category });
    res.json(anime);
  } catch (error) {
    console.error("Error fetching anime by category:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.getAnime = async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.id);
    if (!anime) return res.status(404).json({ error: "Anime not found" });

    if (anime.requiresPayment) {
      const hasPaid = req.query.hasPaid === "true";
      if (!hasPaid) {
        const payment = await Payment.findOne({ contentType: "Anime" });
        return res.status(403).json({
          error: "Payment required",
          qrCodeUrl: payment ? payment.qrCodeUrl : null,
        });
      }
    }

    res.json(anime);
  } catch (error) {
    console.error("Error fetching anime:", error);
    res.status(500).json({ error: error.message });
  }
};

exports.searchAnime = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: "Search query is required" });

  try {
    const results = await Anime.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    });
    res.json(results);
  } catch (error) {
    console.error("Error searching anime:", error);
    res.status(500).json({ error: "Search error" });
  }
};

// module.exports = {
//   uploadQRCode,
//   getQRCode,
//   addAnime,
//   updateAnime,
//   deleteAnime,
//   uploadAnime,
//   getAllAnime,
//   getAnimeByCategory,
//   getAnime,
//   searchAnime
// };
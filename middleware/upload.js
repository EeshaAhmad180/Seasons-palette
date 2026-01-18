// const multer = require("multer");
// const path = require("path");

// // Set storage engine
// const storage = multer.diskStorage({
//   destination: "./uploads/",
//   filename: (req, file, cb) => {
//     cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
//   },
// });

// // Check file type
// const checkFileType = (file, cb) => {
//   const filetypes = /jpeg|jpg|png|mp4|mov|avi/;
//   const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
//   const mimetype = filetypes.test(file.mimetype);
//   if (extname && mimetype) {
//     return cb(null, true);
//   } else {
//     cb("Error: Images (jpeg, jpg, png) or videos (mp4, mov, avi) only!");
//   }
// };

// // Initialize upload
// const upload = multer({
//   storage,
//   limits: { fileSize: 2 * 1024 * 1024 * 1024 }, 
//   fileFilter: (req, file, cb) => {
//     checkFileType(file, cb);
//   },
// }).fields([
//   { name: "thumbnail", maxCount: 1 },
//   { name: "video", maxCount: 1 },
// ]);

// module.exports = upload;


// const multer = require("multer");
// const path = require("path");

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, "uploads/"),
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
//     cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
//   },
// });

// const fileFilter = (req, file, cb) => {
//   const filetypes = /jpeg|jpg|png|mp4|mov|avi/;
//   const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
//   const mimetype = filetypes.test(file.mimetype);
//   if (extname && mimetype) {
//     cb(null, true);
//   } else {
//     cb(new Error("Invalid file type! Only images and videos are allowed."));
//   }
// };

// const upload = multer({
//   storage,
//   limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2GB limit
//   fileFilter,
// });

// const episodeFields = Array.from({ length: 50 }, (_, i) => ({
//   name: `episode-video-${i}`,
//   maxCount: 1,
// }));

// module.exports = upload.fields([
//   { name: "thumbnail", maxCount: 1 },
//   { name: "video", maxCount: 1 },
//   ...episodeFields,
// ]);

const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure Uploads directory exists
const uploadDir = "Uploads/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const imageTypes = /jpeg|jpg|png/;
  const videoTypes = /mp4|mov|avi/;
  const isImage = imageTypes.test(path.extname(file.originalname).toLowerCase()) && imageTypes.test(file.mimetype);
  const isVideo = videoTypes.test(path.extname(file.originalname).toLowerCase()) && videoTypes.test(file.mimetype);

  console.log(`File upload attempt: fieldname=${file.fieldname}, originalname=${file.originalname}, mimetype=${file.mimetype}`);

  if (file.fieldname === "qrCode") {
    if (isImage) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type! Only images (jpeg, jpg, png) are allowed for QR codes."));
    }
  } else if (file.fieldname === "thumbnail" || file.fieldname === "video" || file.fieldname.startsWith("episode-video-")) {
    if (isImage || isVideo) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type! Only images (jpeg, jpg, png) or videos (mp4, mov, avi) are allowed."));
    }
  } else {
    cb(new Error("Unknown field name."));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2GB limit
  fileFilter,
});

const episodeFields = Array.from({ length: 50 }, (_, i) => ({
  name: `episode-video-${i}`,
  maxCount: 1,
}));

module.exports = upload.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "video", maxCount: 1 },
  { name: "qrCode", maxCount: 1 },
  ...episodeFields,
]);
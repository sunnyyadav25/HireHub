
const express = require("express");

const { uploadFile } = require("../controllers/uploadController");
const upload = require("../middleware/uploadMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Upload profile image
router.post(
    "/profile-image",
    authMiddleware,
    upload.single("file"),
    uploadFile
);

// Upload resume
router.post(
    "/resume",
    authMiddleware,
    upload.single("file"),
    uploadFile
);

module.exports = router;

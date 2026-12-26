
const multer = require("multer");
const path = require("path");

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {

    const allowedImages = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const allowedResumes = [
        "application/pdf"
    ];

    const extension = path
        .extname(file.originalname)
        .toLowerCase();

    const isImage =
        allowedImages.includes(file.mimetype) &&
        [".jpg", ".jpeg", ".png", ".webp"].includes(extension);

    const isResume =
        allowedResumes.includes(file.mimetype) &&
        extension === ".pdf";

    if (isImage || isResume) {
        return cb(null, true);
    }

    return cb(
        new Error(
            "Only JPG, PNG, WEBP images and PDF resumes are allowed."
        )
    );
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

module.exports = upload;

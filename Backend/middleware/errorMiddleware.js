
const multer = require("multer");

const errorMiddleware = (err, req, res, next) => {
    console.error("Error:", err.message);

    let statusCode = err.statusCode || 500;
    let message = "Internal Server Error";

    // Multer upload errors
    if (err instanceof multer.MulterError) {
        statusCode = 400;

        if (err.code === "LIMIT_FILE_SIZE") {
            statusCode = 413;
            message = "File size must not exceed 5 MB.";
        } else if (err.code === "LIMIT_FILE_COUNT") {
            message = "Only one file can be uploaded at a time.";
        } else {
            message = "File upload failed.";
        }
    }

    // Invalid file type from upload middleware
    else if (err.message === "Only JPG, PNG, WEBP images and PDF resumes are allowed.") {
        statusCode = 400;
        message = err.message;
    }

    // Invalid MongoDB ObjectId
    else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID.";
    }

    // Duplicate MongoDB value
    else if (err.code === 11000) {
        statusCode = 409;
        message = "This record already exists.";
    }

    // Mongoose validation error
    else if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(", ");
    }

    // Other known client errors
    else if (statusCode >= 400 && statusCode < 500) {
        message = err.message || "Request failed.";
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorMiddleware;

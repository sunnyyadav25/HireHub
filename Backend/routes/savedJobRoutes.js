
const express = require("express");

const {
    saveJob,
    getSavedJobs,
    removeSavedJob
} = require("../controllers/savedJobController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Get all saved jobs
router.get(
    "/",
    authMiddleware,
    roleMiddleware("jobseeker"),
    getSavedJobs
);

// Save a job
router.post(
    "/:jobId",
    authMiddleware,
    roleMiddleware("jobseeker"),
    saveJob
);

// Remove a saved job
router.delete(
    "/:jobId",
    authMiddleware,
    roleMiddleware("jobseeker"),
    removeSavedJob
);

module.exports = router;

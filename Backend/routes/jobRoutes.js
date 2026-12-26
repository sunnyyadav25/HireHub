
const express = require("express");

const {
    createJob,
    getAllJobs,
    getSingleJob,
    getMyJobs,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Get all active jobs
router.get("/", getAllJobs);

// Get employer's own jobs
router.get(
    "/my-jobs",
    authMiddleware,
    roleMiddleware("employer"),
    getMyJobs
);

// Get single job
router.get("/:id", getSingleJob);

// Create job (Employer only)
router.post(
    "/",
    authMiddleware,
    roleMiddleware("employer"),
    createJob
);

// Update job (Employer only)
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("employer"),
    updateJob
);

// Close job (Employer only)
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("employer"),
    deleteJob
);

module.exports = router;

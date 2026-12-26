
const express = require("express");

const {
    applyForJob,
    checkApplicationStatus,
    getMyApplications,
    getJobApplications,
    updateApplicationStatus
} = require("../controllers/applicationController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// Job seeker applies for a job
router.post(
    "/apply/:jobId",
    authMiddleware,
    roleMiddleware("jobseeker"),
    applyForJob
);

// Check whether jobseeker has already applied
router.get(
    "/check/:jobId",
    authMiddleware,
    roleMiddleware("jobseeker"),
    checkApplicationStatus
);

// Job seeker views their applications
router.get(
    "/my-applications",
    authMiddleware,
    roleMiddleware("jobseeker"),
    getMyApplications
);

// Employer views applications for a particular job
router.get(
    "/job/:jobId",
    authMiddleware,
    roleMiddleware("employer"),
    getJobApplications
);

// Employer updates application status
router.put(
    "/:applicationId/status",
    authMiddleware,
    roleMiddleware("employer"),
    updateApplicationStatus
);

module.exports = router;

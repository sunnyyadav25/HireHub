
const express = require("express");

const {
    getDashboardStats,
    getAdminAnalytics,
    getAllUsers,
    getUserDetails,
    updateUserBlockStatus,
    getAllJobsAdmin,
    getJobDetailsAdmin,
    updateJobStatusAdmin
} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware, roleMiddleware("admin"));

// Dashboard
router.get("/dashboard", getDashboardStats);

// Analytics
router.get("/analytics", getAdminAnalytics);

// Users
router.get("/users", getAllUsers);
router.get("/users/:userId", getUserDetails);
router.patch("/users/:userId/block", updateUserBlockStatus);

// Jobs
router.get("/jobs", getAllJobsAdmin);
router.get("/jobs/:jobId", getJobDetailsAdmin);
router.patch("/jobs/:jobId/status", updateJobStatusAdmin);

module.exports = router;

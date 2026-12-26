
const mongoose = require("mongoose");

const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");

const validRoles = ["jobseeker", "employer", "admin"];
const validJobStatuses = ["Active", "Closed", "Draft"];

// Reusable pagination helper
const getPagination = (query) => {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(
        50,
        Math.max(1, parseInt(query.limit, 10) || 10)
    );

    return { page, limit };
};

// Get Admin Dashboard Statistics
const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalJobSeekers,
            totalEmployers,
            totalJobs,
            activeJobs,
            totalApplications
        ] = await Promise.all([
            User.countDocuments({ role: { $ne: "admin" } }),
            User.countDocuments({ role: "jobseeker" }),
            User.countDocuments({ role: "employer" }),
            Job.countDocuments(),
            Job.countDocuments({ status: "Active" }),
            Application.countDocuments()
        ]);

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalJobSeekers,
                totalEmployers,
                totalJobs,
                activeJobs,
                totalApplications
            }
        });
    } catch (error) {
        console.error("Dashboard stats error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics."
        });
    }
};

// Get All Users
const getAllUsers = async (req, res) => {
    try {
        const { page, limit } = getPagination(req.query);
        const filter = {};

        if (req.query.role) {
            if (!validRoles.includes(req.query.role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user role."
                });
            }
            filter.role = req.query.role;
        }

        if (req.query.search) {
            const search = String(req.query.search).trim();

            if (search.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Search text cannot exceed 100 characters."
                });
            }

            if (search) {
                const safeSearch = search.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    "\\$&"
                );

                filter.$or = [
                    { name: { $regex: safeSearch, $options: "i" } },
                    { email: { $regex: safeSearch, $options: "i" } }
                ];
            }
        }

        const totalUsers = await User.countDocuments(filter);

        const users = await User.find(filter)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            success: true,
            totalUsers,
            currentPage: page,
            totalPages: Math.ceil(totalUsers / limit),
            users
        });
    } catch (error) {
        console.error("Get users error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch users."
        });
    }
};

// Get Single User Details (Admin)
const getUserDetails = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const [totalJobs, totalApplications] = await Promise.all([
            user.role === "employer"
                ? Job.countDocuments({ employer: user._id })
                : Promise.resolve(0),

            user.role === "jobseeker"
                ? Application.countDocuments({ applicant: user._id })
                : Promise.resolve(0)
        ]);

        return res.status(200).json({
            success: true,
            user,
            activity: {
                totalJobs,
                totalApplications
            }
        });
    } catch (error) {
        console.error("Get user details error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch user details."
        });
    }
};

// Block or Unblock User
const updateUserBlockStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isBlocked } = req.body;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        if (typeof isBlocked !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isBlocked must be true or false."
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (
            user._id.toString() === req.user._id.toString() ||
            user.role === "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot change this account's block status."
            });
        }

        user.isBlocked = isBlocked;
        await user.save();

        return res.status(200).json({
            success: true,
            message: isBlocked
                ? "User blocked successfully."
                : "User unblocked successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isBlocked: user.isBlocked
            }
        });
    } catch (error) {
        console.error("Update user status error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to update user status."
        });
    }
};

// Get All Jobs (Admin)
const getAllJobsAdmin = async (req, res) => {
    try {
        const { page, limit } = getPagination(req.query);
        const filter = {};

        if (req.query.status) {
            if (!validJobStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job status."
                });
            }
            filter.status = req.query.status;
        }

        const totalJobs = await Job.countDocuments(filter);

        const jobs = await Job.find(filter)
            .populate("employer", "name email companyName")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            success: true,
            totalJobs,
            currentPage: page,
            totalPages: Math.ceil(totalJobs / limit),
            jobs
        });
    } catch (error) {
        console.error("Get admin jobs error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch jobs."
        });
    }
};

// Get Single Job Details (Admin)
const getJobDetailsAdmin = async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        const job = await Job.findById(jobId).populate(
            "employer",
            "name email companyName profileImage"
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found."
            });
        }

        const totalApplications = await Application.countDocuments({
            job: job._id
        });

        return res.status(200).json({
            success: true,
            job,
            totalApplications
        });
    } catch (error) {
        console.error("Get admin job details error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch job details."
        });
    }
};

// Update Job Status (Admin Moderation)
const updateJobStatusAdmin = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        if (!validJobStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job status."
            });
        }

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found."
            });
        }

        job.status = status;
        await job.save();

        return res.status(200).json({
            success: true,
            message: "Job status updated successfully.",
            job
        });
    } catch (error) {
        console.error("Admin job update error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to update job status."
        });
    }
};

// Get Admin Analytics
const getAdminAnalytics = async (req, res) => {
    try {
        const [
            totalUsers,
            totalJobSeekers,
            totalEmployers,
            blockedUsers,
            totalJobs,
            activeJobs,
            closedJobs,
            draftJobs,
            totalApplications,
            monthlyApplicationData,
            recentUsers,
            recentJobs,
            recentApplications
        ] = await Promise.all([
            User.countDocuments({ role: { $ne: "admin" } }),
            User.countDocuments({ role: "jobseeker" }),
            User.countDocuments({ role: "employer" }),
            User.countDocuments({ isBlocked: true, role: { $ne: "admin" } }),

            Job.countDocuments(),
            Job.countDocuments({ status: "Active" }),
            Job.countDocuments({ status: "Closed" }),
            Job.countDocuments({ status: "Draft" }),

            Application.countDocuments(),

            // Monthly application statistics
            Application.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: new Date(
                                new Date().getFullYear(),
                                new Date().getMonth() - 5,
                                1
                            )
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            year: { $year: "$createdAt" },
                            month: { $month: "$createdAt" }
                        },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { "_id.year": 1, "_id.month": 1 } }
            ]),

            // Latest registered users
            User.find({ role: { $ne: "admin" } })
                .select("name email role createdAt")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            // Latest jobs
            Job.find()
                .select("title company createdAt status")
                .populate("employer", "name")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean(),

            // Latest applications
            Application.find()
                .populate("applicant", "name")
                .populate("job", "title")
                .sort({ createdAt: -1 })
                .limit(5)
                .lean()
        ]);

        // Prepare the last six months for the chart
        const monthlyApplications = [];

        const now = new Date();

        for (let i = 5; i >= 0; i--) {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - i,
                1
            );

            const year = date.getFullYear();
            const month = date.getMonth() + 1;

            const existingData = monthlyApplicationData.find(
                item =>
                    item._id.year === year &&
                    item._id.month === month
            );

            monthlyApplications.push({
                month: date.toLocaleString("en-US", {
                    month: "short",
                    year: "numeric"
                }),
                applications: existingData ? existingData.count : 0
            });
        }

        // Recent activity from all three collections
        const recentActivity = [
            ...recentUsers.map(user => ({
                id: user._id,
                type: "user",
                title: "New user registered",
                description: `${user.name} registered as ${user.role}.`,
                date: user.createdAt
            })),

            ...recentJobs.map(job => ({
                id: job._id,
                type: "job",
                title: "New job posted",
                description: `${job.title} at ${job.company}.`,
                date: job.createdAt
            })),

            ...recentApplications.map(application => ({
                id: application._id,
                type: "application",
                title: "New application received",
                description:
                    `${application.applicant?.name || "A user"} applied for ` +
                    `${application.job?.title || "a job"}.`,
                date: application.createdAt
            }))
        ]
            .sort(
                (a, b) =>
                    new Date(b.date) - new Date(a.date)
            )
            .slice(0, 10);

        return res.status(200).json({
            success: true,

            analytics: {
                users: {
                    total: totalUsers,
                    jobseekers: totalJobSeekers,
                    employers: totalEmployers,
                    blocked: blockedUsers
                },

                jobs: {
                    total: totalJobs,
                    active: activeJobs,
                    closed: closedJobs,
                    draft: draftJobs
                },

                applications: {
                    total: totalApplications,
                    monthly: monthlyApplications
                },

                recentActivity
            }
        });

    } catch (error) {
        console.error("Admin analytics error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch admin analytics."
        });
    }
};


module.exports = {
    getDashboardStats,
    getAdminAnalytics,
    getAllUsers,
    getUserDetails,
    updateUserBlockStatus,
    getAllJobsAdmin,
    getJobDetailsAdmin,
    updateJobStatusAdmin
};

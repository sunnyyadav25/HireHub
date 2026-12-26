
const User = require("../models/User");
const Job = require("../models/Job");

// Save a job
const saveJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        const job = await Job.findOne({
            _id: jobId,
            status: "Active"
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or no longer active."
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.role !== "jobseeker") {
            return res.status(403).json({
                success: false,
                message: "Only jobseekers can save jobs."
            });
        }

        const alreadySaved = user.savedJobs.some(
            (id) => id.toString() === jobId
        );

        if (alreadySaved) {
            return res.status(409).json({
                success: false,
                message: "Job is already saved."
            });
        }

        user.savedJobs.push(job._id);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Job saved successfully."
        });
    } catch (error) {
        console.error("Save job error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save job."
        });
    }
};

// Get saved jobs
const getSavedJobs = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: "savedJobs",
                match: { status: "Active" },
                populate: {
                    path: "employer",
                    select: "name companyName profileImage"
                }
            });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            savedJobs: user.savedJobs
        });
    } catch (error) {
        console.error("Get saved jobs error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch saved jobs."
        });
    }
};

// Remove a saved job
const removeSavedJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        if (user.role !== "jobseeker") {
            return res.status(403).json({
                success: false,
                message: "Only jobseekers can remove saved jobs."
            });
        }

        user.savedJobs = user.savedJobs.filter(
            (id) => id.toString() !== jobId
        );

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Saved job removed successfully."
        });
    } catch (error) {
        console.error("Remove saved job error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove saved job."
        });
    }
};

module.exports = {
    saveJob,
    getSavedJobs,
    removeSavedJob
};

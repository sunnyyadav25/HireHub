
const mongoose = require("mongoose");
const Job = require("../models/Job");

const validJobTypes = [
    "Full-time",
    "Part-time",
    "Internship",
    "Contract",
    "Remote"
];

const validExperienceLevels = [
    "Fresher",
    "Entry-level",
    "Mid-level",
    "Senior-level"
];

const validStatuses = ["Active", "Closed", "Draft"];

const isValidText = (value) => {
    return typeof value === "string" && value.trim().length > 0;
};

const validateSalary = (salary) => {
    if (salary === undefined) return true;

    if (!salary || typeof salary !== "object" || Array.isArray(salary)) {
        return false;
    }

    const min = Number(salary.min ?? 0);
    const max = Number(salary.max ?? 0);

    return (
        Number.isFinite(min) &&
        Number.isFinite(max) &&
        min >= 0 &&
        max >= min
    );
};

const validateSkills = (skills) => {
    return (
        Array.isArray(skills) &&
        skills.length > 0 &&
        skills.length <= 30 &&
        skills.every(
            skill =>
                typeof skill === "string" &&
                skill.trim().length > 0 &&
                skill.trim().length <= 40
        )
    );
};


// CREATE JOB
const createJob = async (req, res) => {
    try {
        const {
            title,
            description,
            company,
            location,
            jobType,
            experienceLevel,
            salary,
            skills,
            openings,
            applicationDeadline
        } = req.body;

        if (
            !isValidText(title) ||
            !isValidText(description) ||
            !isValidText(company) ||
            !isValidText(location) ||
            !jobType ||
            !experienceLevel ||
            !validateSkills(skills)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required job details."
            });
        }

        if (!validJobTypes.includes(jobType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job type."
            });
        }

        if (!validExperienceLevels.includes(experienceLevel)) {
            return res.status(400).json({
                success: false,
                message: "Invalid experience level."
            });
        }

        if (!validateSalary(salary)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid salary range."
            });
        }

        const jobOpenings = openings === undefined ? 1 : Number(openings);

        if (
            !Number.isInteger(jobOpenings) ||
            jobOpenings < 1 ||
            jobOpenings > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Openings must be between 1 and 1000."
            });
        }

        let deadline;

        if (applicationDeadline) {
            deadline = new Date(applicationDeadline);

            if (
                Number.isNaN(deadline.getTime()) ||
                deadline <= new Date()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid future application deadline."
                });
            }
        }

        const job = await Job.create({
            title: title.trim(),
            description: description.trim(),
            company: company.trim(),
            location: location.trim(),
            jobType,
            experienceLevel,
            salary: salary
                ? {
                    min: Number(salary.min ?? 0),
                    max: Number(salary.max ?? 0)
                }
                : { min: 0, max: 0 },
            skills: skills.map(skill => skill.trim()),
            openings: jobOpenings,
            applicationDeadline: deadline,
            employer: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Job created successfully.",
            job
        });

    } catch (error) {
        console.error("Create job error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create job."
        });
    }
};


// GET ALL ACTIVE JOBS
const getAllJobs = async (req, res) => {
    try {
        const {
            search,
            location,
            jobType,
            experienceLevel,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

        const filter = { status: "Active" };

        if (search) {
            const safeSearch = String(search).replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                { title: { $regex: safeSearch, $options: "i" } },
                { company: { $regex: safeSearch, $options: "i" } },
                { skills: { $regex: safeSearch, $options: "i" } }
            ];
        }

        if (location) {
            const safeLocation = String(location).replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.location = {
                $regex: safeLocation,
                $options: "i"
            };
        }

        if (jobType) {
            if (!validJobTypes.includes(jobType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job type filter."
                });
            }

            filter.jobType = jobType;
        }

        if (experienceLevel) {
            if (!validExperienceLevels.includes(experienceLevel)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid experience level filter."
                });
            }

            filter.experienceLevel = experienceLevel;
        }

        const totalJobs = await Job.countDocuments(filter);

        const jobs = await Job.find(filter)
            .populate("employer", "name companyName profileImage")
            .sort({ createdAt: -1 })
            .skip((currentPage - 1) * pageLimit)
            .limit(pageLimit);

        return res.status(200).json({
            success: true,
            totalJobs,
            currentPage,
            totalPages: Math.ceil(totalJobs / pageLimit),
            jobs
        });

    } catch (error) {
        console.error("Get jobs error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch jobs."
        });
    }
};


// GET SINGLE JOB
const getSingleJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        const job = await Job.findOne({
            _id: id,
            status: "Active"
        }).populate("employer", "name companyName profileImage");

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found."
            });
        }

        return res.status(200).json({
            success: true,
            job
        });

    } catch (error) {
        console.error("Get single job error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch job."
        });
    }
};


// GET EMPLOYER'S OWN JOBS
const getMyJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            employer: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalJobs: jobs.length,
            jobs
        });

    } catch (error) {
        console.error("Get employer jobs error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your jobs."
        });
    }
};


// UPDATE JOB
const updateJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found."
            });
        }

        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own job posts."
            });
        }

        const updates = req.body;

        const allowedFields = [
            "title",
            "description",
            "company",
            "location",
            "jobType",
            "experienceLevel",
            "salary",
            "skills",
            "openings",
            "status",
            "applicationDeadline"
        ];

        const invalidFields = Object.keys(updates).filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Invalid fields: ${invalidFields.join(", ")}`
            });
        }

        const textFields = ["title", "description", "company", "location"];

        for (const field of textFields) {
            if (updates[field] !== undefined) {
                if (!isValidText(updates[field])) {
                    return res.status(400).json({
                        success: false,
                        message: `Please provide a valid ${field}.`
                    });
                }

                updates[field] = updates[field].trim();
            }
        }

        if (
            updates.jobType !== undefined &&
            !validJobTypes.includes(updates.jobType)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid job type."
            });
        }

        if (
            updates.experienceLevel !== undefined &&
            !validExperienceLevels.includes(updates.experienceLevel)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid experience level."
            });
        }

        if (
            updates.salary !== undefined &&
            !validateSalary(updates.salary)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid salary range."
            });
        }

        if (
            updates.skills !== undefined &&
            !validateSkills(updates.skills)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid skills."
            });
        }

        if (updates.openings !== undefined) {
            const openings = Number(updates.openings);

            if (
                !Number.isInteger(openings) ||
                openings < 1 ||
                openings > 1000
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Openings must be between 1 and 1000."
                });
            }

            job.openings = openings;
        }

        if (
            updates.status !== undefined &&
            !validStatuses.includes(updates.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid job status."
            });
        }

        if (updates.applicationDeadline !== undefined) {
            if (
                updates.applicationDeadline === null ||
                updates.applicationDeadline === ""
            ) {
                job.applicationDeadline = undefined;
            } else {
                const deadline = new Date(updates.applicationDeadline);

                if (
                    Number.isNaN(deadline.getTime()) ||
                    deadline <= new Date()
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Please provide a valid future application deadline."
                    });
                }

                job.applicationDeadline = deadline;
            }
        }

        allowedFields.forEach(field => {
            if (
                updates[field] !== undefined &&
                field !== "openings" &&
                field !== "applicationDeadline"
            ) {
                job[field] = updates[field];
            }
        });

        await job.save();

        return res.status(200).json({
            success: true,
            message: "Job updated successfully.",
            job
        });

    } catch (error) {
        console.error("Update job error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update job."
        });
    }
};


// CLOSE JOB (SOFT DELETE)
const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found."
            });
        }

        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You can only close your own job posts."
            });
        }

        job.status = "Closed";

        await job.save();

        return res.status(200).json({
            success: true,
            message: "Job closed successfully."
        });

    } catch (error) {
        console.error("Close job error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to close job."
        });
    }
};


module.exports = {
    createJob,
    getAllJobs,
    getSingleJob,
    getMyJobs,
    updateJob,
    deleteJob
};


const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");
const sendEmail = require("../utils/sendEmail");

// Escape dynamic content before inserting it into HTML emails
const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
};

// Send email without interrupting the main application process
const sendNotification = async (options) => {
    if (!options.to) {
        console.log("Email skipped: recipient email not available.");
        return;
    }

    try {
        await sendEmail(options);
    } catch (error) {
        console.error("Notification email error:", error.message);
    }
};


// Apply For Job
const applyForJob = async (req, res) => {
    try {
        const { coverLetter = "" } = req.body || {};
        const jobId = req.params.jobId;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        if (
            typeof coverLetter !== "string" ||
            coverLetter.length > 3000
        ) {
            return res.status(400).json({
                success: false,
                message: "Cover letter must be text and cannot exceed 3000 characters."
            });
        }

        const job = await Job.findOne({
            _id: jobId,
            status: "Active"
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or no longer available."
            });
        }

        if (
            job.applicationDeadline &&
            job.applicationDeadline < new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Application deadline has passed."
            });
        }

        if (!req.user.resume) {
            return res.status(400).json({
                success: false,
                message: "Please upload your resume before applying."
            });
        }

        const existingApplication = await Application.findOne({
            job: jobId,
            applicant: req.user._id
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job."
            });
        }

        const application = await Application.create({
            job: jobId,
            applicant: req.user._id,
            employer: job.employer,
            resume: req.user.resume,
            coverLetter: coverLetter.trim()
        });

        // Fetch applicant, employer and job information for emails
        const applicationDetails = await Application.findById(application._id)
            .populate("applicant", "name email")
            .populate("employer", "name email companyName")
            .populate("job", "title company");

        if (applicationDetails) {
            const applicant = applicationDetails.applicant;
            const employer = applicationDetails.employer;
            const jobDetails = applicationDetails.job;

            const applicantName = escapeHtml(
                applicant?.name || "Jobseeker"
            );

            const employerName = escapeHtml(
                employer?.name || "Employer"
            );

            const jobTitle = escapeHtml(
                jobDetails?.title || "Job"
            );

            const companyName = escapeHtml(
                jobDetails?.company ||
                employer?.companyName ||
                "Company"
            );

            // 1. Confirmation email to jobseeker
            await sendNotification({
                to: applicant?.email,
                subject: `Application Submitted - ${jobTitle}`,
                text: `Hello ${applicantName},

Your application for ${jobTitle} at ${companyName} has been submitted successfully.

Your current application status is Pending.

Thank you for using HireHub.`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #172033;">
                        <h2 style="color: #d96e43;">HireHub</h2>

                        <h3>Application Submitted Successfully!</h3>

                        <p>Hello ${applicantName},</p>

                        <p>
                            Your application has been successfully submitted.
                        </p>

                        <div style="background: #f8fafc; padding: 18px; border-radius: 8px;">
                            <p><strong>Position:</strong> ${jobTitle}</p>
                            <p><strong>Company:</strong> ${companyName}</p>
                            <p><strong>Status:</strong> Pending</p>
                        </div>

                        <p>
                            You can track your application status through your
                            HireHub account.
                        </p>

                        <p>Thank you for using HireHub!</p>
                    </div>
                `
            });

            // 2. New application notification to employer
            await sendNotification({
                to: employer?.email,
                subject: `New Applicant - ${jobTitle}`,
                text: `Hello ${employerName},

A new candidate, ${applicantName}, has applied for your job posting: ${jobTitle}.

Please log in to HireHub to review the application.`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #172033;">
                        <h2 style="color: #d96e43;">HireHub</h2>

                        <h3>New Job Application Received</h3>

                        <p>Hello ${employerName},</p>

                        <p>
                            A new candidate has applied for your job posting.
                        </p>

                        <div style="background: #f8fafc; padding: 18px; border-radius: 8px;">
                            <p><strong>Applicant:</strong> ${applicantName}</p>
                            <p><strong>Position:</strong> ${jobTitle}</p>
                            <p><strong>Company:</strong> ${companyName}</p>
                        </div>

                        <p>
                            Please log in to your HireHub employer dashboard
                            to review the applicant's details and resume.
                        </p>
                    </div>
                `
            });
        }

        return res.status(201).json({
            success: true,
            message: "Application submitted successfully.",
            application
        });

    } catch (error) {
        console.error("Apply for job error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit application."
        });
    }
};


// Check Application Status
const checkApplicationStatus = async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        const application = await Application.findOne({
            job: jobId,
            applicant: req.user._id
        }).select("status appliedAt");

        return res.status(200).json({
            success: true,
            applied: Boolean(application),
            application
        });

    } catch (error) {
        console.error("Check application status error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to check application status."
        });
    }
};


// Get My Applications (Job Seeker)
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            applicant: req.user._id
        })
            .populate("job", "title company location jobType status")
            .populate("employer", "name companyName")
            .sort({ appliedAt: -1 });

        return res.status(200).json({
            success: true,
            totalApplications: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get my applications error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your applications."
        });
    }
};


// Get Applications For Employer's Job
const getJobApplications = async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found."
            });
        }

        if (job.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view these applications."
            });
        }

        const applications = await Application.find({
            job: job._id
        })
            .populate(
                "applicant",
                "name email phone location skills experience education profileImage"
            )
            .sort({ appliedAt: -1 });

        return res.status(200).json({
            success: true,
            totalApplications: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get job applications error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch applications."
        });
    }
};


// Update Application Status (Employer)
const updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const status = req.body?.status;

        const allowedStatuses = [
            "Pending",
            "Reviewed",
            "Shortlisted",
            "Rejected",
            "Accepted"
        ];

        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status."
            });
        }

        const application = await Application.findById(applicationId);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        if (application.employer.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this application."
            });
        }

        const previousStatus = application.status;

        application.status = status;
        await application.save();

        // 3. Notify jobseeker when application status changes
        if (previousStatus !== status) {
            const applicationDetails = await Application.findById(application._id)
                .populate("applicant", "name email")
                .populate("job", "title company");

            if (applicationDetails) {
                const applicant = applicationDetails.applicant;
                const jobDetails = applicationDetails.job;

                const applicantName = escapeHtml(
                    applicant?.name || "Jobseeker"
                );

                const jobTitle = escapeHtml(
                    jobDetails?.title || "Job"
                );

                const companyName = escapeHtml(
                    jobDetails?.company || "Company"
                );

                const safeStatus = escapeHtml(status);

                await sendNotification({
                    to: applicant?.email,
                    subject: `Application Status Updated - ${jobTitle}`,
                    text: `Hello ${applicantName},

Your application status for ${jobTitle} at ${companyName} has been updated.

New status: ${status}

Log in to HireHub to view your application.`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; color: #172033;">
                            <h2 style="color: #d96e43;">HireHub</h2>

                            <h3>Application Status Updated</h3>

                            <p>Hello ${applicantName},</p>

                            <p>
                                Your application status has been updated by the employer.
                            </p>

                            <div style="background: #f8fafc; padding: 18px; border-radius: 8px;">
                                <p><strong>Position:</strong> ${jobTitle}</p>
                                <p><strong>Company:</strong> ${companyName}</p>
                                <p><strong>Previous Status:</strong> ${escapeHtml(previousStatus)}</p>
                                <p><strong>New Status:</strong> ${safeStatus}</p>
                            </div>

                            <p>
                                Log in to your HireHub account to view your application.
                            </p>

                            <p>Thank you for using HireHub!</p>
                        </div>
                    `
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "Application status updated successfully.",
            application
        });

    } catch (error) {
        console.error("Update application status error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update application status."
        });
    }
};


module.exports = {
    applyForJob,
    checkApplicationStatus,
    getMyApplications,
    getJobApplications,
    updateApplicationStatus
};

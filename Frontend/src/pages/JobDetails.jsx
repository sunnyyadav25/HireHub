
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    MapPin,
    BriefcaseBusiness,
    Clock,
    Building2,
    CalendarDays,
    IndianRupee,
    Bookmark,
    ArrowLeft,
    CheckCircle,
    FileText,
    Send,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

import "../styles/JobDetails.css";

function JobDetails() {
    const { id } = useParams();
    const { user, isAuthenticated } = useAuth();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [coverLetter, setCoverLetter] = useState("");
    const [applied, setApplied] = useState(false);
    const [applicationStatus, setApplicationStatus] = useState("");
    const [checkingApplication, setCheckingApplication] = useState(false);
    const [applying, setApplying] = useState(false);

    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    // Fetch job details
    useEffect(() => {
        const fetchJob = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get(`/api/jobs/${id}`);

                setJob(response.data.job || response.data);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load job details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    // Check application status
    useEffect(() => {
        const checkApplication = async () => {
            if (!isAuthenticated || user?.role !== "jobseeker") {
                setApplied(false);
                setApplicationStatus("");
                return;
            }

            try {
                setCheckingApplication(true);

                const response = await API.get(
                    `/api/applications/check/${id}`
                );

                setApplied(response.data.applied);

                setApplicationStatus(
                    response.data.application?.status || ""
                );
            } catch (error) {
                console.error(
                    "Application status check failed:",
                    error.response?.data || error.message
                );
            } finally {
                setCheckingApplication(false);
            }
        };

        checkApplication();
    }, [id, isAuthenticated, user?.role]);

    // Check saved job status
    useEffect(() => {
        const checkSavedJob = async () => {
            if (!isAuthenticated || user?.role !== "jobseeker") {
                setSaved(false);
                return;
            }

            try {
                const response = await API.get("/api/saved-jobs");

                const savedJobs = response.data.savedJobs || [];

                const isSaved = savedJobs.some((item) => {
                    const jobId = item.job?._id || item.job || item._id;

                    return jobId?.toString() === id;
                });

                setSaved(isSaved);
            } catch (error) {
                console.error(
                    "Saved job check failed:",
                    error.response?.data || error.message
                );
            }
        };

        checkSavedJob();
    }, [id, isAuthenticated, user?.role]);

    // Apply for job
    const handleApply = async (e) => {
        e.preventDefault();

        if (!isAuthenticated) {
            setMessage("Please login to apply for this job.");
            setMessageType("error");
            return;
        }

        if (user?.role !== "jobseeker") {
            setMessage("Only jobseekers can apply for jobs.");
            setMessageType("error");
            return;
        }

        if (applied) {
            setMessage("You have already applied for this job.");
            setMessageType("error");
            return;
        }

        if (!isJobActive || isDeadlinePassed) {
            setMessage("Applications for this job are closed.");
            setMessageType("error");
            return;
        }

        try {
            setApplying(true);
            setMessage("");

            const response = await API.post(
                `/api/applications/apply/${id}`,
                { coverLetter }
            );

            setApplied(true);

            setApplicationStatus(
                response.data.application?.status || "Pending"
            );

            setCoverLetter("");

            setMessage(
                response.data.message ||
                "Application submitted successfully."
            );

            setMessageType("success");
        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                "Unable to submit your application.";

            setMessage(errorMessage);
            setMessageType("error");

            // Refresh status if application already exists
            if (
                error.response?.status === 409 ||
                errorMessage.toLowerCase().includes("already")
            ) {
                try {
                    const statusResponse = await API.get(
                        `/api/applications/check/${id}`
                    );

                    setApplied(statusResponse.data.applied);

                    setApplicationStatus(
                        statusResponse.data.application?.status || ""
                    );
                } catch (statusError) {
                    console.error(statusError);
                }
            }
        } finally {
            setApplying(false);
        }
    };

    // Save or unsave job
    const handleSaveJob = async () => {
        if (!isAuthenticated) {
            setMessage("Please login to save this job.");
            setMessageType("error");
            return;
        }

        if (user?.role !== "jobseeker") {
            setMessage("Only jobseekers can save jobs.");
            setMessageType("error");
            return;
        }

        try {
            setSaving(true);
            setMessage("");

            if (saved) {
                await API.delete(`/api/saved-jobs/${id}`);
                setSaved(false);

                setMessage("Job removed from saved jobs.");
            } else {
                await API.post(`/api/saved-jobs/${id}`);
                setSaved(true);

                setMessage("Job saved successfully.");
            }

            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to update saved job."
            );

            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="job-details-page">
                <div className="container">
                    <p className="job-details-loading">
                        Loading job details...
                    </p>
                </div>
            </div>
        );
    }

    // Error state
    if (error || !job) {
        return (
            <div className="job-details-page">
                <div className="container">
                    <div className="job-details-error">
                        {error || "Job not found."}
                    </div>

                    <Link to="/jobs" className="back-to-jobs">
                        <ArrowLeft size={18} />
                        Back to Jobs
                    </Link>
                </div>
            </div>
        );
    }

    // Salary formatting
    const formatSalary = () => {
        const min = job.salary?.min ?? job.salaryMin;
        const max = job.salary?.max ?? job.salaryMax;

        if (!min && !max) return "Not disclosed";

        const formatAmount = (amount) =>
            Number(amount).toLocaleString("en-IN");

        if (min && max) {
            return `₹${formatAmount(min)} - ₹${formatAmount(max)}`;
        }

        return `₹${formatAmount(min || max)}`;
    };

    // Date formatting
    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const isJobActive = job.status === "Active";

    const isDeadlinePassed =
        job.deadline && new Date(job.deadline) < new Date();

    return (
        <div className="job-details-page">
            <div className="container">

                <Link to="/jobs" className="back-to-jobs">
                    <ArrowLeft size={18} />
                    Back to Jobs
                </Link>

                {message && (
                    <div
                        className={`job-details-message ${messageType}`}
                        role="alert"
                    >
                        {message}
                    </div>
                )}

                <div className="job-details-layout">

                    {/* Main Job Information */}
                    <div className="job-details-main">

                        <div className="job-details-header">

                            <div className="job-details-company-icon">
                                <Building2 size={30} />
                            </div>

                            <div className="job-details-title-section">
                                <h1>{job.title}</h1>

                                <p className="job-details-company">
                                    {job.company || "Company not specified"}
                                </p>
                            </div>

                            {isAuthenticated &&
                                user?.role === "jobseeker" && (
                                    <button
                                        type="button"
                                        className={`save-job-button ${
                                            saved ? "saved" : ""
                                        }`}
                                        onClick={handleSaveJob}
                                        disabled={saving}
                                    >
                                        <Bookmark size={18} />

                                        {saving
                                            ? "Saving..."
                                            : saved
                                            ? "Saved"
                                            : "Save Job"}
                                    </button>
                                )}
                        </div>

                        <div className="job-details-meta">

                            <span>
                                <MapPin size={17} />
                                {job.location || "Location not specified"}
                            </span>

                            <span>
                                <BriefcaseBusiness size={17} />
                                {job.jobType || "Not specified"}
                            </span>

                            <span>
                                <IndianRupee size={17} />
                                {formatSalary()}
                            </span>

                            <span>
                                <Clock size={17} />
                                {job.experienceLevel || "Not specified"}
                            </span>

                        </div>

                        <div className="job-details-section">
                            <h2>Job Description</h2>

                            <p className="job-description-text">
                                {job.description || "No description provided."}
                            </p>
                        </div>

                        {job.requirements && (
                            <div className="job-details-section">
                                <h2>Requirements</h2>

                                <p className="job-description-text">
                                    {job.requirements}
                                </p>
                            </div>
                        )}

                        {job.skills?.length > 0 && (
                            <div className="job-details-section">
                                <h2>Required Skills</h2>

                                <div className="job-skills-list">
                                    {job.skills.map((skill, index) => (
                                        <span key={index}>
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="job-details-section">
                            <h2>Job Information</h2>

                            <div className="job-information-grid">

                                <div>
                                    <span>Experience Level</span>
                                    <strong>
                                        {job.experienceLevel || "Not specified"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Job Type</span>
                                    <strong>
                                        {job.jobType || "Not specified"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Openings</span>
                                    <strong>
                                        {job.openings || "Not specified"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Application Deadline</span>
                                    <strong>
                                        {formatDate(job.deadline)}
                                    </strong>
                                </div>

                            </div>
                        </div>

                    </div>

                    {/* Application Sidebar */}
                    <aside className="job-details-sidebar">

                        <div className="job-apply-card">

                            <h2>Apply for this Job</h2>

                            <div className="job-apply-salary">
                                <span>Salary</span>
                                <strong>{formatSalary()}</strong>
                            </div>

                            <div className="job-apply-deadline">
                                <CalendarDays size={18} />

                                <span>
                                    Deadline: {formatDate(job.deadline)}
                                </span>
                            </div>

                            {!isJobActive || isDeadlinePassed ? (
                                <div className="application-closed-message">
                                    Applications Closed
                                </div>
                            ) : !isAuthenticated ? (
                                <div className="job-login-message">
                                    <p>Login to apply for this job.</p>

                                    <Link
                                        to="/login"
                                        className="apply-job-button"
                                    >
                                        Login to Apply
                                    </Link>
                                </div>
                            ) : user?.role !== "jobseeker" ? (
                                <p className="job-login-message">
                                    Only jobseekers can apply for jobs.
                                </p>
                            ) : checkingApplication ? (
                                <button
                                    type="button"
                                    className="apply-job-button"
                                    disabled
                                >
                                    Checking Application...
                                </button>
                            ) : applied ? (
                                <div className="application-submitted">

                                    <CheckCircle size={22} />

                                    <strong>Application Submitted</strong>

                                    <p>
                                        You have already applied for this job.
                                    </p>

                                    {applicationStatus && (
                                        <div className="application-status">
                                            Status: {applicationStatus}
                                        </div>
                                    )}

                                    <Link
                                        to="/my-applications"
                                        className="view-application-link"
                                    >
                                        View My Applications
                                    </Link>

                                </div>
                            ) : (
                                <form onSubmit={handleApply}>

                                    {!user?.resume && (
                                        <div className="resume-warning">
                                            <FileText size={18} />

                                            <p>
                                                Upload your resume in your
                                                profile before applying.
                                            </p>
                                        </div>
                                    )}

                                    <label htmlFor="coverLetter">
                                        Cover Letter
                                    </label>

                                    <textarea
                                        id="coverLetter"
                                        name="coverLetter"
                                        rows="6"
                                        maxLength="3000"
                                        placeholder="Write a short introduction about yourself..."
                                        value={coverLetter}
                                        onChange={(e) =>
                                            setCoverLetter(e.target.value)
                                        }
                                    />

                                    <span className="cover-letter-count">
                                        {coverLetter.length}/3000 characters
                                    </span>

                                    <button
                                        type="submit"
                                        className="apply-job-button"
                                        disabled={applying}
                                    >
                                        <Send size={17} />

                                        {applying
                                            ? "Submitting..."
                                            : "Submit Application"}
                                    </button>

                                </form>
                            )}

                        </div>

                    </aside>

                </div>
            </div>
        </div>
    );
}

export default JobDetails;

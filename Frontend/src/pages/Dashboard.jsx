
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Briefcase,
    FileText,
    User,
    Clock,
    CheckCircle,
    Plus,
    Users,
    TrendingUp,
    XCircle,
    MapPin,
    Building2
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

import "../styles/Dashboard.css";

function Dashboard() {
    const { user, loading } = useAuth();

    const [postedJobs, setPostedJobs] = useState([]);
    const [jobsLoading, setJobsLoading] = useState(false);
    const [jobsError, setJobsError] = useState("");
    const [closingJobId, setClosingJobId] = useState(null);
    const [actionMessage, setActionMessage] = useState("");

    // Jobseeker states
    const [applications, setApplications] = useState([]);
    const [applicationsLoading, setApplicationsLoading] = useState(false);
    const [applicationsError, setApplicationsError] = useState("");

    const [recommendedJobs, setRecommendedJobs] = useState([]);
    const [recommendedJobsLoading, setRecommendedJobsLoading] = useState(false);
    const [recommendedJobsError, setRecommendedJobsError] = useState("");

    // Fetch employer's posted jobs
    const fetchMyJobs = async () => {
        try {
            setJobsLoading(true);
            setJobsError("");

            const response = await API.get("/api/jobs/my-jobs");
            setPostedJobs(response.data.jobs || []);
        } catch (error) {
            setJobsError(
                error.response?.data?.message ||
                "Unable to load your job listings."
            );
        } finally {
            setJobsLoading(false);
        }
    };

    // Fetch jobseeker's real applications
    const fetchMyApplications = async () => {
        try {
            setApplicationsLoading(true);
            setApplicationsError("");

            const response = await API.get(
                "/api/applications/my-applications"
            );

            setApplications(response.data.applications || []);
        } catch (error) {
            setApplicationsError(
                error.response?.data?.message ||
                "Unable to load your applications."
            );
        } finally {
            setApplicationsLoading(false);
        }
    };

    // Fetch real active jobs and exclude jobs already applied for
    const fetchRecommendedJobs = async () => {
        try {
            setRecommendedJobsLoading(true);
            setRecommendedJobsError("");

            const response = await API.get("/api/jobs", {
                params: {
                    page: 1,
                    limit: 50
                }
            });

            const activeJobs = response.data.jobs || [];

            const appliedJobIds = new Set(
                applications
                    .map((application) => {
                        const job = application.job;

                        return typeof job === "object"
                            ? job?._id
                            : job;
                    })
                    .filter(Boolean)
                    .map((id) => id.toString())
            );

            const availableJobs = activeJobs.filter(
                (job) => !appliedJobIds.has(job._id.toString())
            );

            setRecommendedJobs(availableJobs.slice(0, 4));
        } catch (error) {
            setRecommendedJobsError(
                error.response?.data?.message ||
                "Unable to load recommended jobs."
            );
        } finally {
            setRecommendedJobsLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === "employer") {
            fetchMyJobs();
        }

        if (user?.role === "jobseeker") {
            fetchMyApplications();
        }
    }, [user]);

    // Fetch recommendations after applications have loaded
    useEffect(() => {
        if (
            user?.role === "jobseeker" &&
            !applicationsLoading &&
            !applicationsError
        ) {
            fetchRecommendedJobs();
        }
    }, [user, applications, applicationsLoading, applicationsError]);

    // Close job
    const handleCloseJob = async (jobId) => {
        const confirmed = window.confirm(
            "Are you sure you want to close this job listing?"
        );

        if (!confirmed) return;

        try {
            setClosingJobId(jobId);
            setActionMessage("");

            await API.delete(`/api/jobs/${jobId}`);

            setActionMessage("Job closed successfully!");
            await fetchMyJobs();
        } catch (error) {
            setActionMessage(
                error.response?.data?.message ||
                "Unable to close this job. Please try again."
            );
        } finally {
            setClosingJobId(null);
        }
    };

    // Wait until authentication is verified
    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-container">
                    <p>Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="dashboard-page">
                <div className="dashboard-container">
                    <h2>Please login to access your dashboard.</h2>

                    <Link to="/login" className="dashboard-primary-button">
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    const userRole = user.role;

    // Get status CSS class
    const getStatusClass = (status) => {
        switch (status) {
            case "Shortlisted":
                return "status-shortlisted";

            case "Rejected":
                return "status-rejected";

            case "Pending":
            case "Reviewed":
                return "status-review";

            case "Accepted":
            case "Active":
                return "status-active";

            case "Closed":
                return "status-closed";

            default:
                return "";
        }
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Employer statistics
    const totalJobs = postedJobs.length;

    const activeJobs = postedJobs.filter(
        (job) => job.status === "Active"
    ).length;

    const closedJobs = postedJobs.filter(
        (job) => job.status === "Closed"
    ).length;

    const totalOpenings = postedJobs.reduce(
        (total, job) => total + (Number(job.openings) || 0),
        0
    );

    // Jobseeker statistics
    const totalApplications = applications.length;

    const shortlistedApplications = applications.filter(
        (application) => application.status === "Shortlisted"
    ).length;

    const pendingApplications = applications.filter(
        (application) =>
            application.status === "Pending" ||
            application.status === "Reviewed"
    ).length;

    const acceptedApplications = applications.filter(
        (application) => application.status === "Accepted"
    ).length;

    // Job Seeker Dashboard
    if (userRole === "jobseeker") {
        return (
            <div className="dashboard-page">
                <div className="dashboard-container">

                    <div className="dashboard-welcome">
                        <div>
                            <span className="dashboard-greeting">
                                Welcome back, {user.name}!
                            </span>

                            <h1>Your Dashboard</h1>

                            <p>
                                Track your job applications and manage your
                                career opportunities.
                            </p>
                        </div>

                        <Link to="/jobs" className="dashboard-primary-button">
                            <Briefcase size={17} />
                            Find Jobs
                        </Link>
                    </div>

                    {/* Jobseeker Statistics */}
                    <div className="dashboard-stats">

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon blue">
                                <FileText size={22} />
                            </div>

                            <div>
                                <h3>{totalApplications}</h3>
                                <p>Applications</p>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon green">
                                <CheckCircle size={22} />
                            </div>

                            <div>
                                <h3>{shortlistedApplications}</h3>
                                <p>Shortlisted</p>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon orange">
                                <Clock size={22} />
                            </div>

                            <div>
                                <h3>{pendingApplications}</h3>
                                <p>Under Review</p>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon purple">
                                <Briefcase size={22} />
                            </div>

                            <div>
                                <h3>{acceptedApplications}</h3>
                                <p>Accepted</p>
                            </div>
                        </div>

                    </div>

                    <div className="dashboard-content-grid">

                        <div className="dashboard-main-content">

                            {/* Recent Applications */}
                            <div className="dashboard-section-card">

                                <div className="dashboard-section-header">
                                    <div>
                                        <h2>Recent Applications</h2>
                                        <p>
                                            Track the status of your applications.
                                        </p>
                                    </div>

                                    <Link
                                        to="/jobs"
                                        className="dashboard-text-link"
                                    >
                                        Browse Jobs
                                    </Link>
                                </div>

                                {applicationsLoading ? (
                                    <p>Loading your applications...</p>
                                ) : applicationsError ? (
                                    <p>{applicationsError}</p>
                                ) : applications.length === 0 ? (
                                    <div>
                                        <p>
                                            You haven't applied for any jobs yet.
                                        </p>

                                        <Link
                                            to="/jobs"
                                            className="dashboard-primary-button"
                                        >
                                            <Briefcase size={17} />
                                            Explore Jobs
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="dashboard-table-wrapper">
                                        <table className="dashboard-table">
                                            <thead>
                                                <tr>
                                                    <th>Job Details</th>
                                                    <th>Applied Date</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {applications.map((application) => {
                                                    const job = application.job;

                                                    return (
                                                        <tr key={application._id}>
                                                            <td>
                                                                <strong>
                                                                    {job?.title || "Job no longer available"}
                                                                </strong>

                                                                <span>
                                                                    {job?.company || "N/A"}
                                                                </span>

                                                                <small>
                                                                    {job?.location || "N/A"}
                                                                </small>
                                                            </td>

                                                            <td>
                                                                {formatDate(
                                                                    application.appliedAt ||
                                                                    application.createdAt
                                                                )}
                                                            </td>

                                                            <td>
                                                                <span
                                                                    className={`dashboard-status ${getStatusClass(application.status)}`}
                                                                >
                                                                    {application.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                            </div>

                            {/* Recommended Jobs */}
                            <div className="dashboard-section-card">
                                <div className="dashboard-section-header">
                                    <div>
                                        <h2>Recommended Jobs</h2>
                                        <p>
                                            Explore active jobs you haven't applied for.
                                        </p>
                                    </div>

                                    <Link
                                        to="/jobs"
                                        className="dashboard-text-link"
                                    >
                                        View All Jobs
                                    </Link>
                                </div>

                                {applicationsLoading || recommendedJobsLoading ? (
                                    <p>Loading recommended jobs...</p>
                                ) : applicationsError ? (
                                    <p>{applicationsError}</p>
                                ) : recommendedJobsError ? (
                                    <p>{recommendedJobsError}</p>
                                ) : recommendedJobs.length === 0 ? (
                                    <div>
                                        <p>
                                            No new job recommendations are available right now.
                                        </p>

                                        <Link
                                            to="/jobs"
                                            className="dashboard-text-link"
                                        >
                                            Browse all active jobs
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="dashboard-recommended-jobs">
                                        {recommendedJobs.map((job) => (
                                            <div
                                                className="dashboard-recommended-job"
                                                key={job._id}
                                            >
                                                <div>
                                                    <h3>{job.title}</h3>

                                                    <p>
                                                        <Building2 size={15} />
                                                        {job.company}
                                                    </p>

                                                    <p>
                                                        <MapPin size={15} />
                                                        {job.location}
                                                    </p>

                                                    <div className="dashboard-job-meta">
                                                        <span>{job.jobType}</span>
                                                        <span>{job.experienceLevel}</span>
                                                    </div>
                                                </div>

                                                <Link
                                                    to={`/jobs/${job._id}`}
                                                    className="dashboard-view-button"
                                                >
                                                    View Job
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </div>

                        {/* Jobseeker Sidebar */}
                        <aside className="dashboard-sidebar">

                            <div className="dashboard-profile-card">
                                <div className="dashboard-profile-icon">
                                    <User size={28} />
                                </div>

                                <h3>Manage Your Profile</h3>

                                <p>
                                    Keep your profile, skills, and resume
                                    updated so employers can understand
                                    your experience.
                                </p>

                                <Link
                                    to="/profile"
                                    className="dashboard-outline-button"
                                >
                                    Edit Profile
                                </Link>
                            </div>

                            <div className="dashboard-tips-card">
                                <h3>Career Tip</h3>

                                <p>
                                    Keep your resume updated and tailor it
                                    according to the job requirements before
                                    applying.
                                </p>
                            </div>

                        </aside>

                    </div>

                </div>
            </div>
        );
    }

    // Employer Dashboard
    if (userRole === "employer") {
        return (
            <div className="dashboard-page">
                <div className="dashboard-container">

                    <div className="dashboard-welcome">
                        <div>
                            <span className="dashboard-greeting">
                                Welcome back, {user.name}!
                            </span>

                            <h1>Manage Your Hiring</h1>

                            <p>
                                Track your job postings and manage candidate applications.
                            </p>
                        </div>

                        <Link
                            to="/jobs/create"
                            className="dashboard-primary-button"
                        >
                            <Plus size={18} />
                            Post a Job
                        </Link>
                    </div>

                    {/* Employer Statistics */}
                    <div className="dashboard-stats">

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon blue">
                                <Briefcase size={22} />
                            </div>

                            <div>
                                <h3>{totalJobs}</h3>
                                <p>Total Jobs</p>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon green">
                                <TrendingUp size={22} />
                            </div>

                            <div>
                                <h3>{activeJobs}</h3>
                                <p>Active Jobs</p>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon orange">
                                <Clock size={22} />
                            </div>

                            <div>
                                <h3>{closedJobs}</h3>
                                <p>Closed Jobs</p>
                            </div>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="dashboard-stat-icon purple">
                                <Users size={22} />
                            </div>

                            <div>
                                <h3>{totalOpenings}</h3>
                                <p>Total Openings</p>
                            </div>
                        </div>

                    </div>

                    {/* Employer Job Listings */}
                    <div className="dashboard-section-card employer-jobs-card">

                        <div className="dashboard-section-header">
                            <div>
                                <h2>Your Job Listings</h2>
                                <p>
                                    Manage your posted jobs and applications.
                                </p>
                            </div>
                        </div>

                        {actionMessage && (
                            <p
                                className="dashboard-action-message"
                                role="status"
                            >
                                {actionMessage}
                            </p>
                        )}

                        {jobsLoading ? (
                            <p>Loading your job listings...</p>
                        ) : jobsError ? (
                            <p>{jobsError}</p>
                        ) : postedJobs.length === 0 ? (
                            <div>
                                <p>You haven't posted any jobs yet.</p>

                                <Link
                                    to="/jobs/create"
                                    className="dashboard-primary-button"
                                >
                                    <Plus size={17} />
                                    Post Your First Job
                                </Link>
                            </div>
                        ) : (
                            <div className="dashboard-table-wrapper">
                                <table className="dashboard-table">
                                    <thead>
                                        <tr>
                                            <th>Job Title</th>
                                            <th>Location</th>
                                            <th>Posted Date</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {postedJobs.map((job) => (
                                            <tr key={job._id}>
                                                <td>
                                                    <strong>{job.title}</strong>
                                                    <span>{job.company}</span>
                                                </td>

                                                <td>{job.location}</td>

                                                <td>{formatDate(job.createdAt)}</td>

                                                <td>
                                                    <span
                                                        className={`dashboard-status ${getStatusClass(job.status)}`}
                                                    >
                                                        {job.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="dashboard-job-actions">
                                                        <Link
                                                            to={`/jobs/${job._id}`}
                                                            className="dashboard-view-button"
                                                        >
                                                            View
                                                        </Link>

                                                        <Link
                                                            to={`/jobs/${job._id}/applicants`}
                                                            className="dashboard-applicants-button"
                                                        >
                                                            <Users size={14} />
                                                            Applicants
                                                        </Link>

                                                        {job.status === "Active" && (
                                                            <>
                                                                <Link
                                                                    to={`/jobs/edit/${job._id}`}
                                                                    className="dashboard-edit-button"
                                                                >
                                                                    Edit
                                                                </Link>

                                                                <button
                                                                    type="button"
                                                                    className="dashboard-close-button"
                                                                    onClick={() =>
                                                                        handleCloseJob(job._id)
                                                                    }
                                                                    disabled={
                                                                        closingJobId === job._id
                                                                    }
                                                                >
                                                                    <XCircle size={14} />

                                                                    {closingJobId === job._id
                                                                        ? "Closing..."
                                                                        : "Close Job"}
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                    </div>

                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <div className="dashboard-container">
                <h2>Your account role is not recognized.</h2>
                <p>Please contact support.</p>
            </div>
        </div>
    );
}

export default Dashboard;

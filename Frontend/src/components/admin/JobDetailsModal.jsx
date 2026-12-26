
import { useEffect, useState } from "react";
import {
    X,
    BriefcaseBusiness,
    MapPin,
    Building2,
    IndianRupee,
    CalendarDays,
    Users,
    Clock,
    UserRound,
    Mail,
    GraduationCap,
    FileText,
    AlertCircle,
    RefreshCw
} from "lucide-react";

import API from "../../services/api";
import "./JobDetailsModal.css";

function JobDetailsModal({ jobId, onClose }) {
    const [job, setJob] = useState(null);
    const [totalApplications, setTotalApplications] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchJobDetails = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await API.get(
                    `/api/admin/jobs/${jobId}`
                );

                setJob(response.data.job);
                setTotalApplications(
                    response.data.totalApplications || 0
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load job details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchJobDetails();
    }, [jobId]);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("keydown", handleEscape);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatSalary = (salary) => {
        if (!salary) return "Not specified";

        const min = Number(salary.min || 0);
        const max = Number(salary.max || 0);

        if (!min && !max) return "Not specified";

        const formatAmount = (amount) =>
            `₹${amount.toLocaleString("en-IN")}`;

        if (min && max) {
            return `${formatAmount(min)} - ${formatAmount(max)}`;
        }

        if (min) return `${formatAmount(min)} onwards`;

        return `Up to ${formatAmount(max)}`;
    };

    const handleBackdropClick = (event) => {
        if (event.target === event.currentTarget) {
            onClose();
        }
    };

    return (
        <div
            className="job-details-overlay"
            onMouseDown={handleBackdropClick}
        >
            <div
                className="job-details-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="job-details-title"
            >
                <div className="job-details-header">
                    <div>
                        <span className="job-details-eyebrow">
                            Administration
                        </span>
                        <h2 id="job-details-title">Job Details</h2>
                    </div>

                    <button
                        type="button"
                        className="job-details-close"
                        onClick={onClose}
                        aria-label="Close job details"
                    >
                        <X size={21} />
                    </button>
                </div>

                {loading ? (
                    <div className="job-details-loading">
                        <RefreshCw className="job-details-spinner" size={25} />
                        <p>Loading job details...</p>
                    </div>
                ) : error ? (
                    <div className="job-details-error">
                        <AlertCircle size={28} />
                        <p>{error}</p>
                        <button type="button" onClick={onClose}>
                            Close
                        </button>
                    </div>
                ) : job ? (
                    <div className="job-details-content">
                        <div className="job-details-title-section">
                            <div className="job-details-main-icon">
                                <BriefcaseBusiness size={27} />
                            </div>

                            <div className="job-details-main-info">
                                <h3>{job.title}</h3>
                                <p>
                                    <Building2 size={15} />
                                    {job.company || "Company not specified"}
                                </p>
                            </div>

                            <span
                                className={`job-details-status status-${String(
                                    job.status || ""
                                ).toLowerCase()}`}
                            >
                                {job.status}
                            </span>
                        </div>

                        <div className="job-details-summary">
                            <div>
                                <MapPin size={17} />
                                <span>{job.location || "Not specified"}</span>
                            </div>

                            <div>
                                <BriefcaseBusiness size={17} />
                                <span>{job.jobType || "Not specified"}</span>
                            </div>

                            <div>
                                <GraduationCap size={18} />
                                <span>
                                    {job.experienceLevel || "Not specified"}
                                </span>
                            </div>

                            <div>
                                <IndianRupee size={17} />
                                <span>{formatSalary(job.salary)}</span>
                            </div>
                        </div>

                        <div className="job-details-stats">
                            <div className="job-details-stat">
                                <Users size={19} />
                                <div>
                                    <strong>{totalApplications}</strong>
                                    <span>Applications</span>
                                </div>
                            </div>

                            <div className="job-details-stat">
                                <UserRound size={19} />
                                <div>
                                    <strong>{job.openings ?? 1}</strong>
                                    <span>Openings</span>
                                </div>
                            </div>
                        </div>

                        <div className="job-details-section">
                            <h4>
                                <FileText size={17} />
                                Job Description
                            </h4>

                            <p className="job-details-description">
                                {job.description || "No description provided."}
                            </p>
                        </div>

                        <div className="job-details-section">
                            <h4>Required Skills</h4>

                            {job.skills?.length > 0 ? (
                                <div className="job-details-skills">
                                    {job.skills.map((skill, index) => (
                                        <span key={`${skill}-${index}`}>
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="job-details-muted">
                                    No skills specified.
                                </p>
                            )}
                        </div>

                        <div className="job-details-section">
                            <h4>
                                <UserRound size={17} />
                                Employer Information
                            </h4>

                            <div className="job-details-employer">
                                <div className="job-details-employer-avatar">
                                    {job.employer?.name
                                        ?.charAt(0)
                                        .toUpperCase() || "E"}
                                </div>

                                <div>
                                    <strong>
                                        {job.employer?.name || "Unknown employer"}
                                    </strong>

                                    <span>
                                        {job.employer?.companyName ||
                                            job.company ||
                                            "Company not specified"}
                                    </span>

                                    <span className="job-details-employer-email">
                                        <Mail size={14} />
                                        {job.employer?.email || "Email unavailable"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="job-details-dates">
                            <div>
                                <CalendarDays size={17} />
                                <div>
                                    <span>Posted on</span>
                                    <strong>{formatDate(job.createdAt)}</strong>
                                </div>
                            </div>

                            <div>
                                <Clock size={17} />
                                <div>
                                    <span>Application deadline</span>
                                    <strong>
                                        {formatDate(job.applicationDeadline)}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}

                <div className="job-details-footer">
                    <button
                        type="button"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

export default JobDetailsModal;


import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Users,
    FileText,
    Mail,
    MapPin,
    Clock
} from "lucide-react";

import API from "../services/api";
import "../styles/Applicants.css";

function Applicants() {
    const { jobId } = useParams();

    const [applications, setApplications] = useState([]);
    const [totalApplications, setTotalApplications] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [message, setMessage] = useState("");

    // Fetch real applicants from backend
    const fetchApplicants = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get(
                `/api/applications/job/${jobId}`
            );

            setApplications(response.data.applications || []);
            setTotalApplications(response.data.totalApplications || 0);

        } catch (err) {
            setApplications([]);
            setTotalApplications(0);

            setError(
                err.response?.data?.message ||
                "Unable to load applicants."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicants();
    }, [jobId]);

    // Update application status
    const handleStatusChange = async (applicationId, status) => {
        try {
            setUpdatingId(applicationId);
            setMessage("");
            setError("");

            const response = await API.put(
                `/api/applications/${applicationId}/status`,
                { status }
            );

            if (response.data.success) {
                setApplications((prev) =>
                    prev.map((application) =>
                        application._id === applicationId
                            ? {
                                ...application,
                                status: response.data.application.status
                            }
                            : application
                    )
                );

                setMessage("Application status updated successfully.");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update application status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    if (loading) {
        return (
            <main className="applicants-page">
                <div className="applicants-container">
                    <p>Loading applicants...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="applicants-page">
            <div className="applicants-container">

                <Link
                    to="/dashboard"
                    className="applicants-back-link"
                >
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </Link>

                <div className="applicants-heading">
                    <div>
                        <span>Employer Dashboard</span>
                        <h1>Job Applicants</h1>
                        <p>
                            Review candidates and manage their applications.
                        </p>
                    </div>

                    <div className="applicants-count">
                        <Users size={22} />
                        <strong>{totalApplications}</strong>
                        <span>Applicants</span>
                    </div>
                </div>

                {message && (
                    <p className="applicants-success" role="status">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="applicants-error" role="alert">
                        {error}
                    </p>
                )}

                {!error && applications.length === 0 && (
                    <div className="applicants-empty">
                        <Users size={35} />
                        <h2>No applicants yet</h2>
                        <p>
                            Applications for this job will appear here.
                        </p>
                    </div>
                )}

                {!error && applications.length > 0 && (
                    <div className="applicants-list">

                        {applications.map((application) => {
                            const applicant = application.applicant;

                            return (
                                <article
                                    className="applicant-card"
                                    key={application._id}
                                >
                                    <div className="applicant-header">

                                        <div className="applicant-avatar">
                                            {applicant?.profileImage ? (
                                                <img
                                                    src={applicant.profileImage}
                                                    alt={applicant.name || "Applicant"}
                                                />
                                            ) : (
                                                <Users size={23} />
                                            )}
                                        </div>

                                        <div className="applicant-info">
                                            <h2>
                                                {applicant?.name || "Unknown Applicant"}
                                            </h2>

                                            <p>
                                                <Mail size={15} />
                                                {applicant?.email || "No email"}
                                            </p>

                                            {applicant?.location && (
                                                <p>
                                                    <MapPin size={15} />
                                                    {applicant.location}
                                                </p>
                                            )}
                                        </div>

                                        <span
                                            className={`applicant-status status-${application.status.toLowerCase()}`}
                                        >
                                            {application.status}
                                        </span>

                                    </div>

                                    {applicant?.skills?.length > 0 && (
                                        <div className="applicant-skills">
                                            <strong>Skills</strong>

                                            <div>
                                                {applicant.skills.map((skill) => (
                                                    <span key={skill}>
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {application.coverLetter && (
                                        <div className="applicant-cover-letter">
                                            <strong>Cover Letter</strong>
                                            <p>{application.coverLetter}</p>
                                        </div>
                                    )}

                                    <div className="applicant-footer">

                                        <span>
                                            <Clock size={15} />
                                            Applied:{" "}
                                            {new Date(
                                                application.appliedAt
                                            ).toLocaleDateString("en-IN")}
                                        </span>

                                        <div className="applicant-actions">

                                            {application.resume && (
                                                <a
                                                    href={application.resume}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="applicant-resume-button"
                                                >
                                                    <FileText size={16} />
                                                    View Resume
                                                </a>
                                            )}

                                            <select
                                                value={application.status}
                                                onChange={(e) =>
                                                    handleStatusChange(
                                                        application._id,
                                                        e.target.value
                                                    )
                                                }
                                                disabled={
                                                    updatingId === application._id
                                                }
                                            >
                                                <option value="Pending">
                                                    Pending
                                                </option>

                                                <option value="Reviewed">
                                                    Reviewed
                                                </option>

                                                <option value="Shortlisted">
                                                    Shortlisted
                                                </option>

                                                <option value="Rejected">
                                                    Rejected
                                                </option>

                                                <option value="Accepted">
                                                    Accepted
                                                </option>
                                            </select>

                                        </div>
                                    </div>

                                    {updatingId === application._id && (
                                        <p>Updating status...</p>
                                    )}

                                </article>
                            );
                        })}

                    </div>
                )}

            </div>
        </main>
    );
}

export default Applicants;


import { useEffect, useState } from "react";
import {
    X,
    UserRound,
    Mail,
    ShieldCheck,
    CalendarDays,
    BriefcaseBusiness,
    FileText,
    MapPin,
    Phone,
    Building2,
    ExternalLink,
    RefreshCw
} from "lucide-react";

import API from "../../services/api";
import "./UserDetailsModal.css";

function UserDetailsModal({ userId, onClose }) {
    const [user, setUser] = useState(null);
    const [activity, setActivity] = useState({
        totalJobs: 0,
        totalApplications: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get(
                    `/api/admin/users/${userId}`
                );

                setUser(response.data.user);
                setActivity(response.data.activity || {});
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load user details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [userId]);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [onClose]);

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    const formatValue = (value) => {
        if (Array.isArray(value)) {
            return value.length ? value.join(", ") : "N/A";
        }

        if (typeof value === "boolean") {
            return value ? "Yes" : "No";
        }

        if (value && typeof value === "object") {
            return JSON.stringify(value);
        }

        return value || "N/A";
    };

    const profileFields = user
        ? [
            { label: "Phone", value: user.phone, icon: Phone },
            { label: "Location", value: user.location, icon: MapPin },
            { label: "Company", value: user.companyName, icon: Building2 },
            { label: "Website", value: user.website },
            { label: "Bio", value: user.bio },
            { label: "Skills", value: user.skills },
            { label: "Experience", value: user.experience },
            { label: "Education", value: user.education }
        ].filter((field) =>
            field.value !== undefined &&
            field.value !== null &&
            field.value !== ""
        )
        : [];

    return (
        <div
            className="user-details-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                className="user-details-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="user-details-title"
            >
                <div className="user-details-header">
                    <div>
                        <span className="user-details-eyebrow">
                            USER MANAGEMENT
                        </span>
                        <h2 id="user-details-title">User Details</h2>
                    </div>

                    <button
                        className="user-details-close"
                        onClick={onClose}
                        aria-label="Close user details"
                    >
                        <X size={21} />
                    </button>
                </div>

                {loading ? (
                    <div className="user-details-loading">
                        <RefreshCw className="admin-spinner" size={25} />
                        <p>Loading user details...</p>
                    </div>
                ) : error ? (
                    <div className="user-details-error">
                        {error}
                    </div>
                ) : user ? (
                    <div className="user-details-content">
                        <div className="user-details-profile">
                            <div className="user-details-avatar">
                                {user.profileImage ? (
                                    <img
                                        src={user.profileImage}
                                        alt={user.name}
                                    />
                                ) : (
                                    user.name?.charAt(0).toUpperCase() || "U"
                                )}
                            </div>

                            <div className="user-details-identity">
                                <h3>{user.name || "Unnamed User"}</h3>
                                <p>{user.email}</p>

                                <div className="user-details-badges">
                                    <span className={`admin-role role-${user.role}`}>
                                        {user.role}
                                    </span>

                                    <span className={`admin-status ${
                                        user.isBlocked
                                            ? "status-blocked"
                                            : "status-active"
                                    }`}>
                                        {user.isBlocked ? "Blocked" : "Active"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="user-details-section">
                            <h3>Account Information</h3>

                            <div className="user-details-grid">
                                <div className="user-details-item">
                                    <Mail size={17} />
                                    <div>
                                        <span>Email Address</span>
                                        <strong>{user.email || "N/A"}</strong>
                                    </div>
                                </div>

                                <div className="user-details-item">
                                    <ShieldCheck size={17} />
                                    <div>
                                        <span>Account Role</span>
                                        <strong>{user.role || "N/A"}</strong>
                                    </div>
                                </div>

                                <div className="user-details-item">
                                    <CalendarDays size={17} />
                                    <div>
                                        <span>Registration Date</span>
                                        <strong>{formatDate(user.createdAt)}</strong>
                                    </div>
                                </div>

                                <div className="user-details-item">
                                    <UserRound size={17} />
                                    <div>
                                        <span>Account Status</span>
                                        <strong>
                                            {user.isBlocked ? "Blocked" : "Active"}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {profileFields.length > 0 && (
                            <div className="user-details-section">
                                <h3>Profile Information</h3>

                                <div className="user-details-grid">
                                    {profileFields.map((field) => {
                                        const Icon = field.icon || UserRound;

                                        return (
                                            <div
                                                className="user-details-item"
                                                key={field.label}
                                            >
                                                <Icon size={17} />
                                                <div>
                                                    <span>{field.label}</span>
                                                    <strong>
                                                        {formatValue(field.value)}
                                                    </strong>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="user-details-section">
                            <h3>Platform Activity</h3>

                            <div className="user-details-activity">
                                {user.role === "employer" && (
                                    <div>
                                        <BriefcaseBusiness size={22} />
                                        <strong>
                                            {activity.totalJobs || 0}
                                        </strong>
                                        <span>Jobs Posted</span>
                                    </div>
                                )}

                                {user.role === "jobseeker" && (
                                    <div>
                                        <FileText size={22} />
                                        <strong>
                                            {activity.totalApplications || 0}
                                        </strong>
                                        <span>Applications Submitted</span>
                                    </div>
                                )}

                                {user.role === "admin" && (
                                    <p>Administrator account</p>
                                )}
                            </div>
                        </div>

                        {user.resume && (
                            <a
                                href={user.resume}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="user-details-resume"
                            >
                                View Resume
                                <ExternalLink size={16} />
                            </a>
                        )}
                    </div>
                ) : null}

                <div className="user-details-footer">
                    <button onClick={onClose}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

export default UserDetailsModal;


import { useCallback, useEffect, useState } from "react";
import {
    LayoutDashboard,
    Users,
    BriefcaseBusiness,
    FileText,
    UserCheck,
    Search,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    ShieldCheck,
    Ban,
    CheckCircle,
    AlertCircle,
    Building2,
    TrendingUp,
    Eye,
    Activity,
    BarChart3,
    CalendarDays
} from "lucide-react";

import API from "../services/api";

import UserDetailsModal from "../components/admin/UserDetailsModal";
import JobDetailsModal from "../components/admin/JobDetailsModal";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("overview");

    // Dashboard statistics
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalJobSeekers: 0,
        totalEmployers: 0,
        totalJobs: 0,
        activeJobs: 0,
        totalApplications: 0
    });

    // Analytics data
    const [analytics, setAnalytics] = useState({
        users: {
            total: 0,
            jobseekers: 0,
            employers: 0,
            blocked: 0
        },
        jobs: {
            total: 0,
            active: 0,
            closed: 0,
            draft: 0
        },
        applications: {
            total: 0,
            monthly: []
        },
        recentActivity: []
    });

    const [users, setUsers] = useState([]);
    const [jobs, setJobs] = useState([]);

    // Filters
    const [userSearch, setUserSearch] = useState("");
    const [userRole, setUserRole] = useState("");
    const [jobStatus, setJobStatus] = useState("");

    // Pagination
    const [userPage, setUserPage] = useState(1);
    const [jobPage, setJobPage] = useState(1);

    const [userPages, setUserPages] = useState(1);
    const [jobPages, setJobPages] = useState(1);

    // Loading states
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(false);
    const [jobsLoading, setJobsLoading] = useState(false);
    const [analyticsLoading, setAnalyticsLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState("");

    // Notifications
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    // Detail modals
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [selectedJobId, setSelectedJobId] = useState(null);

    // =========================================
    // FETCH DASHBOARD STATISTICS
    // =========================================

    const fetchStats = useCallback(async () => {
        try {
            const response = await API.get("/api/admin/dashboard");

            setStats(response.data.stats);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard statistics."
            );
        }
    }, []);

    // =========================================
    // FETCH ADMIN ANALYTICS
    // =========================================

    const fetchAnalytics = useCallback(async () => {
        setAnalyticsLoading(true);

        try {
            const response = await API.get("/api/admin/analytics");

            setAnalytics(response.data.analytics);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load analytics."
            );
        } finally {
            setAnalyticsLoading(false);
        }
    }, []);

    // =========================================
    // FETCH USERS
    // =========================================

    const fetchUsers = useCallback(async () => {
        setUsersLoading(true);
        setError("");

        try {
            const response = await API.get("/api/admin/users", {
                params: {
                    page: userPage,
                    limit: 10,
                    search: userSearch.trim(),
                    role: userRole
                }
            });

            setUsers(response.data.users || []);
            setUserPages(Math.max(response.data.totalPages || 1, 1));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load users."
            );
        } finally {
            setUsersLoading(false);
        }
    }, [userPage, userSearch, userRole]);

    // =========================================
    // FETCH JOBS
    // =========================================

    const fetchJobs = useCallback(async () => {
        setJobsLoading(true);
        setError("");

        try {
            const response = await API.get("/api/admin/jobs", {
                params: {
                    page: jobPage,
                    limit: 10,
                    status: jobStatus
                }
            });

            setJobs(response.data.jobs || []);
            setJobPages(Math.max(response.data.totalPages || 1, 1));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load jobs."
            );
        } finally {
            setJobsLoading(false);
        }
    }, [jobPage, jobStatus]);

    // =========================================
    // INITIAL DASHBOARD LOAD
    // =========================================

    useEffect(() => {
        const loadDashboard = async () => {
            setLoading(true);

            await Promise.all([
                fetchStats(),
                fetchAnalytics()
            ]);

            setLoading(false);
        };

        loadDashboard();
    }, [fetchStats, fetchAnalytics]);

    // =========================================
    // LOAD USERS WHEN USERS TAB IS ACTIVE
    // =========================================

    useEffect(() => {
        if (activeTab === "users") {
            fetchUsers();
        }
    }, [activeTab, fetchUsers]);

    // =========================================
    // LOAD JOBS WHEN JOBS TAB IS ACTIVE
    // =========================================

    useEffect(() => {
        if (activeTab === "jobs") {
            fetchJobs();
        }
    }, [activeTab, fetchJobs]);

    // =========================================
    // BLOCK OR UNBLOCK USER
    // =========================================

    const handleUserBlock = async (user) => {
        const nextStatus = !user.isBlocked;

        const confirmed = window.confirm(
            `Are you sure you want to ${
                nextStatus ? "block" : "unblock"
            } ${user.name}?`
        );

        if (!confirmed) return;

        setActionLoading(user._id);
        setError("");
        setNotice("");

        try {
            const response = await API.patch(
                `/api/admin/users/${user._id}/block`,
                { isBlocked: nextStatus }
            );

            setNotice(response.data.message);

            await Promise.all([
                fetchUsers(),
                fetchStats(),
                fetchAnalytics()
            ]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update user status."
            );
        } finally {
            setActionLoading("");
        }
    };

    // =========================================
    // UPDATE JOB STATUS
    // =========================================

    const handleJobStatus = async (jobId, status) => {
        setActionLoading(jobId);
        setError("");
        setNotice("");

        try {
            const response = await API.patch(
                `/api/admin/jobs/${jobId}/status`,
                { status }
            );

            setNotice(response.data.message);

            await Promise.all([
                fetchJobs(),
                fetchStats(),
                fetchAnalytics()
            ]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update job status."
            );

            await fetchJobs();
        } finally {
            setActionLoading("");
        }
    };

    // =========================================
    // SEARCH USERS
    // =========================================

    const handleUserSearch = (event) => {
        event.preventDefault();
        setUserPage(1);
        fetchUsers();
    };

    // =========================================
    // REFRESH DASHBOARD
    // =========================================

    const refreshDashboard = async () => {
        setNotice("");
        setError("");

        if (activeTab === "users") {
            await Promise.all([
                fetchStats(),
                fetchUsers(),
                fetchAnalytics()
            ]);
        } else if (activeTab === "jobs") {
            await Promise.all([
                fetchStats(),
                fetchJobs(),
                fetchAnalytics()
            ]);
        } else {
            await Promise.all([
                fetchStats(),
                fetchAnalytics()
            ]);
        }
    };

    // =========================================
    // FORMAT DATES
    // =========================================

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatActivityDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // =========================================
    // RECENT ACTIVITY ICON
    // =========================================

    const getActivityIcon = (type) => {
        switch (type) {
            case "user":
                return Users;

            case "job":
                return BriefcaseBusiness;

            case "application":
                return FileText;

            default:
                return Activity;
        }
    };

    // =========================================
    // DASHBOARD STATISTICS CARDS
    // =========================================

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            description: "Registered platform users"
        },
        {
            title: "Job Seekers",
            value: stats.totalJobSeekers,
            icon: UserCheck,
            description: "Looking for opportunities"
        },
        {
            title: "Employers",
            value: stats.totalEmployers,
            icon: Building2,
            description: "Registered companies"
        },
        {
            title: "Total Jobs",
            value: stats.totalJobs,
            icon: BriefcaseBusiness,
            description: "All job listings"
        },
        {
            title: "Active Jobs",
            value: stats.activeJobs,
            icon: TrendingUp,
            description: "Currently active listings"
        },
        {
            title: "Applications",
            value: stats.totalApplications,
            icon: FileText,
            description: "Total submitted applications"
        }
    ];

    // =========================================
    // RENDER
    // =========================================

    return (
        <div className="admin-page">
            <div className="admin-container">

                {/* Header */}

                <div className="admin-header">
                    <div>
                        <div className="admin-eyebrow">
                            <ShieldCheck size={16} />
                            Administration
                        </div>

                        <h1>Admin Dashboard</h1>

                        <p>
                            Manage users, monitor job listings and
                            oversee your HireHub platform.
                        </p>
                    </div>

                    <button
                        className="admin-refresh-btn"
                        onClick={refreshDashboard}
                        disabled={
                            loading ||
                            usersLoading ||
                            jobsLoading ||
                            analyticsLoading
                        }
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {/* Notifications */}

                {error && (
                    <div className="admin-alert admin-alert-error">
                        <AlertCircle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {notice && (
                    <div className="admin-alert admin-alert-success">
                        <CheckCircle size={18} />
                        <span>{notice}</span>
                    </div>
                )}

                {/* Navigation */}

                <div className="admin-tabs">

                    <button
                        className={activeTab === "overview" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("overview");
                            setError("");
                            setNotice("");
                        }}
                    >
                        <LayoutDashboard size={18} />
                        Overview
                    </button>

                    <button
                        className={activeTab === "users" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("users");
                            setError("");
                            setNotice("");
                        }}
                    >
                        <Users size={18} />
                        Users
                    </button>

                    <button
                        className={activeTab === "jobs" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("jobs");
                            setError("");
                            setNotice("");
                        }}
                    >
                        <BriefcaseBusiness size={18} />
                        Jobs
                    </button>

                </div>

                {/* =====================================
                    OVERVIEW
                ===================================== */}

                {activeTab === "overview" && (
                    <section className="admin-section">

                        <div className="admin-section-heading">
                            <div>
                                <h2>Platform Overview</h2>
                                <p>
                                    A summary of your HireHub activity.
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <div className="admin-loading">
                                <RefreshCw className="admin-spinner" />
                                Loading dashboard...
                            </div>
                        ) : (
                            <>
                                {/* Main Statistics */}

                                <div className="admin-stats-grid">
                                    {statCards.map((card) => {
                                        const Icon = card.icon;

                                        return (
                                            <div
                                                className="admin-stat-card"
                                                key={card.title}
                                            >
                                                <div className="admin-stat-top">
                                                    <div className="admin-stat-icon">
                                                        <Icon size={21} />
                                                    </div>
                                                </div>

                                                <h3>
                                                    {Number(
                                                        card.value || 0
                                                    ).toLocaleString("en-IN")}
                                                </h3>

                                                <h4>{card.title}</h4>

                                                <p>{card.description}</p>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* ANALYTICS */}

                                <div className="admin-analytics-section">

                                    <div className="admin-section-heading">
                                        <div>
                                            <h2>Platform Analytics</h2>
                                            <p>
                                                Monitor platform growth and recent activity.
                                            </p>
                                        </div>
                                    </div>

                                    {analyticsLoading ? (
                                        <div className="admin-loading">
                                            <RefreshCw className="admin-spinner" />
                                            Loading analytics...
                                        </div>
                                    ) : (
                                        <>
                                            {/* Analytics Summary */}

                                            <div className="admin-analytics-grid">

                                                <div className="admin-analytics-card">
                                                    <div className="admin-analytics-card-header">
                                                        <span>Total Applications</span>
                                                        <FileText size={20} />
                                                    </div>

                                                    <h3>
                                                        {Number(
                                                            analytics.applications.total || 0
                                                        ).toLocaleString("en-IN")}
                                                    </h3>

                                                    <p>Applications received</p>
                                                </div>

                                                <div className="admin-analytics-card">
                                                    <div className="admin-analytics-card-header">
                                                        <span>Blocked Users</span>
                                                        <Ban size={20} />
                                                    </div>

                                                    <h3>
                                                        {Number(
                                                            analytics.users.blocked || 0
                                                        ).toLocaleString("en-IN")}
                                                    </h3>

                                                    <p>Currently blocked accounts</p>
                                                </div>

                                                <div className="admin-analytics-card">
                                                    <div className="admin-analytics-card-header">
                                                        <span>Closed Jobs</span>
                                                        <BriefcaseBusiness size={20} />
                                                    </div>

                                                    <h3>
                                                        {Number(
                                                            analytics.jobs.closed || 0
                                                        ).toLocaleString("en-IN")}
                                                    </h3>

                                                    <p>Closed job listings</p>
                                                </div>

                                                <div className="admin-analytics-card">
                                                    <div className="admin-analytics-card-header">
                                                        <span>Draft Jobs</span>
                                                        <CalendarDays size={20} />
                                                    </div>

                                                    <h3>
                                                        {Number(
                                                            analytics.jobs.draft || 0
                                                        ).toLocaleString("en-IN")}
                                                    </h3>

                                                    <p>Unpublished job listings</p>
                                                </div>

                                            </div>

                                            {/* Monthly Applications Chart */}

                                            <div className="admin-analytics-chart-card">

                                                <div className="admin-chart-heading">
                                                    <div>
                                                        <h3>Application Trends</h3>
                                                        <p>
                                                            Applications received over the last 6 months
                                                        </p>
                                                    </div>

                                                    <div className="admin-chart-icon">
                                                        <BarChart3 size={21} />
                                                    </div>
                                                </div>

                                                {analytics.applications.monthly.length === 0 ? (
                                                    <div className="admin-empty">
                                                        No application data available.
                                                    </div>
                                                ) : (
                                                    <div className="admin-monthly-chart">

                                                        {(() => {
                                                            const monthlyData =
                                                                analytics.applications.monthly;

                                                            const maxApplications = Math.max(
                                                                ...monthlyData.map(
                                                                    item => item.applications
                                                                ),
                                                                1
                                                            );

                                                            return monthlyData.map((item) => (
                                                                <div
                                                                    className="admin-chart-column"
                                                                    key={item.month}
                                                                >
                                                                    <span className="admin-chart-value">
                                                                        {item.applications}
                                                                    </span>

                                                                    <div className="admin-chart-bar-area">
                                                                        <div
                                                                            className="admin-chart-bar"
                                                                            style={{
                                                                                height: `${
                                                                                    item.applications === 0
                                                                                        ? 3
                                                                                        : Math.max(
                                                                                            (item.applications / maxApplications) * 100,
                                                                                            8
                                                                                        )
                                                                                }%`
                                                                            }}
                                                                        />
                                                                    </div>

                                                                    <span className="admin-chart-month">
                                                                        {item.month.split(" ")[0]}
                                                                    </span>
                                                                </div>
                                                            ));
                                                        })()}

                                                    </div>
                                                )}
                                            </div>

                                            {/* Recent Activity */}

                                            <div className="admin-activity-card">

                                                <div className="admin-chart-heading">
                                                    <div>
                                                        <h3>Recent Activity</h3>
                                                        <p>
                                                            Latest activity across HireHub
                                                        </p>
                                                    </div>

                                                    <div className="admin-chart-icon">
                                                        <Activity size={21} />
                                                    </div>
                                                </div>

                                                {analytics.recentActivity.length === 0 ? (
                                                    <div className="admin-empty">
                                                        No recent activity available.
                                                    </div>
                                                ) : (
                                                    <div className="admin-activity-list">

                                                        {analytics.recentActivity.map((activity) => {
                                                            const Icon = getActivityIcon(
                                                                activity.type
                                                            );

                                                            return (
                                                                <div
                                                                    className="admin-activity-item"
                                                                    key={`${activity.type}-${activity.id}`}
                                                                >
                                                                    <div
                                                                        className={`admin-activity-icon activity-${activity.type}`}
                                                                    >
                                                                        <Icon size={18} />
                                                                    </div>

                                                                    <div className="admin-activity-content">
                                                                        <h4>
                                                                            {activity.title}
                                                                        </h4>

                                                                        <p>
                                                                            {activity.description}
                                                                        </p>

                                                                        <span>
                                                                            {formatActivityDate(
                                                                                activity.date
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}

                                                    </div>
                                                )}

                                            </div>

                                        </>
                                    )}

                                </div>

                                {/* Welcome and Quick Actions */}

                                <div className="admin-overview-bottom">

                                    <div className="admin-welcome-card">
                                        <div className="admin-welcome-icon">
                                            <ShieldCheck size={25} />
                                        </div>

                                        <div>
                                            <h3>Welcome to HireHub Admin</h3>
                                            <p>
                                                Your administration panel gives
                                                you control over platform users
                                                and job listings.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="admin-quick-actions">
                                        <h3>Quick Actions</h3>

                                        <button
                                            onClick={() => {
                                                setActiveTab("users");
                                                setError("");
                                                setNotice("");
                                            }}
                                        >
                                            <Users size={18} />
                                            Manage Users
                                            <ChevronRight size={17} />
                                        </button>

                                        <button
                                            onClick={() => {
                                                setActiveTab("jobs");
                                                setError("");
                                                setNotice("");
                                            }}
                                        >
                                            <BriefcaseBusiness size={18} />
                                            Manage Jobs
                                            <ChevronRight size={17} />
                                        </button>
                                    </div>

                                </div>
                            </>
                        )}

                    </section>
                )}

                {/* =====================================
                    USERS MANAGEMENT
                ===================================== */}

                {activeTab === "users" && (
                    <section className="admin-section">

                        <div className="admin-section-heading">
                            <div>
                                <h2>User Management</h2>
                                <p>
                                    Search, filter and manage registered users.
                                </p>
                            </div>
                        </div>

                        {/* User Filters */}

                        <form
                            className="admin-filters"
                            onSubmit={handleUserSearch}
                        >
                            <div className="admin-search">
                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search by name or email..."
                                    value={userSearch}
                                    onChange={(event) => {
                                        setUserSearch(event.target.value);
                                        setUserPage(1);
                                    }}
                                />
                            </div>

                            <select
                                value={userRole}
                                onChange={(event) => {
                                    setUserRole(event.target.value);
                                    setUserPage(1);
                                }}
                            >
                                <option value="">All Roles</option>
                                <option value="jobseeker">Job Seekers</option>
                                <option value="employer">Employers</option>
                                <option value="admin">Admins</option>
                            </select>

                            <button
                                type="submit"
                                className="admin-filter-btn"
                            >
                                Search
                            </button>
                        </form>

                        {/* Users Table */}

                        <div className="admin-table-wrapper">

                            {usersLoading ? (
                                <div className="admin-loading">
                                    <RefreshCw className="admin-spinner" />
                                    Loading users...
                                </div>
                            ) : users.length === 0 ? (
                                <div className="admin-empty">
                                    <Users size={35} />
                                    <h3>No users found</h3>
                                    <p>
                                        Try changing your search or filters.
                                    </p>
                                </div>
                            ) : (
                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>User</th>
                                            <th>Role</th>
                                            <th>Joined</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {users.map((user) => (
                                            <tr key={user._id}>

                                                <td>
                                                    <div className="admin-user-cell">
                                                        <div className="admin-avatar">
                                                            {user.name?.charAt(0).toUpperCase() || "U"}
                                                        </div>

                                                        <div>
                                                            <strong>{user.name}</strong>
                                                            <span>{user.email}</span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`admin-role role-${user.role}`}
                                                    >
                                                        {user.role}
                                                    </span>
                                                </td>

                                                <td>
                                                    {formatDate(user.createdAt)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`admin-status ${
                                                            user.isBlocked
                                                                ? "status-blocked"
                                                                : "status-active"
                                                        }`}
                                                    >
                                                        {user.isBlocked ? "Blocked" : "Active"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="admin-user-actions">

                                                        <button
                                                            type="button"
                                                            className="admin-view-details-btn"
                                                            onClick={() => setSelectedUserId(user._id)}
                                                        >
                                                            <Eye size={15} />
                                                            View Details
                                                        </button>

                                                        {user.role === "admin" ? (
                                                            <span className="admin-protected">
                                                                <ShieldCheck size={15} />
                                                                Protected
                                                            </span>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                className={`admin-action-btn ${
                                                                    user.isBlocked
                                                                        ? "unblock-btn"
                                                                        : "block-btn"
                                                                }`}
                                                                disabled={actionLoading === user._id}
                                                                onClick={() => handleUserBlock(user)}
                                                            >
                                                                {actionLoading === user._id ? (
                                                                    "Please wait..."
                                                                ) : user.isBlocked ? (
                                                                    <>
                                                                        <CheckCircle size={15} />
                                                                        Unblock
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Ban size={15} />
                                                                        Block
                                                                    </>
                                                                )}
                                                            </button>
                                                        )}

                                                    </div>
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>

                                </table>
                            )}

                        </div>

                        {/* User Pagination */}

                        {!usersLoading && users.length > 0 && (
                            <div className="admin-pagination">

                                <span>
                                    Page {userPage} of {userPages}
                                </span>

                                <div>
                                    <button
                                        disabled={userPage <= 1}
                                        onClick={() => setUserPage(prev => prev - 1)}
                                    >
                                        <ChevronLeft size={18} />
                                        Previous
                                    </button>

                                    <button
                                        disabled={userPage >= userPages}
                                        onClick={() => setUserPage(prev => prev + 1)}
                                    >
                                        Next
                                        <ChevronRight size={18} />
                                    </button>
                                </div>

                            </div>
                        )}

                    </section>
                )}

                {/* =====================================
                    JOBS MANAGEMENT
                ===================================== */}

                {activeTab === "jobs" && (
                    <section className="admin-section">

                        <div className="admin-section-heading">
                            <div>
                                <h2>Job Management</h2>
                                <p>
                                    Review listings and manage job statuses.
                                </p>
                            </div>
                        </div>

                        {/* Job Filters */}

                        <div className="admin-filters">

                            <div className="admin-job-filter-label">
                                Filter by status
                            </div>

                            <select
                                value={jobStatus}
                                onChange={(event) => {
                                    setJobStatus(event.target.value);
                                    setJobPage(1);
                                }}
                            >
                                <option value="">All Jobs</option>
                                <option value="Active">Active</option>
                                <option value="Closed">Closed</option>
                                <option value="Draft">Draft</option>
                            </select>

                        </div>

                        {/* Jobs Table */}

                        <div className="admin-table-wrapper">

                            {jobsLoading ? (
                                <div className="admin-loading">
                                    <RefreshCw className="admin-spinner" />
                                    Loading jobs...
                                </div>
                            ) : jobs.length === 0 ? (
                                <div className="admin-empty">
                                    <BriefcaseBusiness size={35} />
                                    <h3>No jobs found</h3>
                                    <p>
                                        There are no listings matching this filter.
                                    </p>
                                </div>
                            ) : (
                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>Job</th>
                                            <th>Employer</th>
                                            <th>Location</th>
                                            <th>Posted</th>
                                            <th>Status</th>
                                            <th>Manage</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {jobs.map((job) => (
                                            <tr key={job._id}>

                                                <td>
                                                    <div className="admin-job-cell">
                                                        <strong>
                                                            {job.title || "Untitled Job"}
                                                        </strong>

                                                        <span>
                                                            {job.jobType || "N/A"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="admin-employer-cell">
                                                        <strong>
                                                            {job.company ||
                                                                job.employer?.companyName ||
                                                                job.employer?.name ||
                                                                "N/A"}
                                                        </strong>

                                                        <span>
                                                            {job.employer?.email || ""}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    {job.location || "N/A"}
                                                </td>

                                                <td>
                                                    {formatDate(job.createdAt)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`admin-status status-${String(
                                                            job.status || ""
                                                        ).toLowerCase()}`}
                                                    >
                                                        {job.status || "N/A"}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="admin-job-actions">

                                                        <button
                                                            type="button"
                                                            className="admin-view-details-btn"
                                                            onClick={() => setSelectedJobId(job._id)}
                                                        >
                                                            <Eye size={15} />
                                                            View Details
                                                        </button>

                                                        <select
                                                            className="admin-job-status-select"
                                                            value={job.status}
                                                            disabled={actionLoading === job._id}
                                                            onChange={(event) =>
                                                                handleJobStatus(
                                                                    job._id,
                                                                    event.target.value
                                                                )
                                                            }
                                                        >
                                                            <option value="Active">Active</option>
                                                            <option value="Closed">Closed</option>
                                                            <option value="Draft">Draft</option>
                                                        </select>

                                                    </div>
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>

                                </table>
                            )}

                        </div>

                        {/* Job Pagination */}

                        {!jobsLoading && jobs.length > 0 && (
                            <div className="admin-pagination">

                                <span>
                                    Page {jobPage} of {jobPages}
                                </span>

                                <div>
                                    <button
                                        disabled={jobPage <= 1}
                                        onClick={() => setJobPage(prev => prev - 1)}
                                    >
                                        <ChevronLeft size={18} />
                                        Previous
                                    </button>

                                    <button
                                        disabled={jobPage >= jobPages}
                                        onClick={() => setJobPage(prev => prev + 1)}
                                    >
                                        Next
                                        <ChevronRight size={18} />
                                    </button>
                                </div>

                            </div>
                        )}

                    </section>
                )}

            </div>

            {/* User Details Modal */}

            {selectedUserId && (
                <UserDetailsModal
                    userId={selectedUserId}
                    onClose={() => setSelectedUserId(null)}
                />
            )}

            {/* Job Details Modal */}

            {selectedJobId && (
                <JobDetailsModal
                    jobId={selectedJobId}
                    onClose={() => setSelectedJobId(null)}
                />
            )}

        </div>
    );
}

export default AdminDashboard;


import { useEffect, useState } from "react";
import {
    Link,
    useSearchParams,
    useNavigate
} from "react-router-dom";

import {
    Search,
    MapPin,
    BriefcaseBusiness,
    Clock,
    SlidersHorizontal,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    X,
    Bookmark
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

import "../styles/Jobs.css";

function Jobs() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const { user } = useAuth();

    const [search, setSearch] = useState(
        searchParams.get("search") || ""
    );

    const [location, setLocation] = useState(
        searchParams.get("location") || ""
    );

    const [jobType, setJobType] = useState("All");
    const [experience, setExperience] = useState("All");

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [savedJobIds, setSavedJobIds] = useState([]);
    const [bookmarkLoading, setBookmarkLoading] = useState("");
    const [bookmarkError, setBookmarkError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalJobs, setTotalJobs] = useState(0);

    const jobsPerPage = 10;

    // Fetch active jobs
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                setError("");

                const params = {
                    page: currentPage,
                    limit: jobsPerPage
                };

                if (search.trim()) params.search = search.trim();
                if (location.trim()) params.location = location.trim();
                if (jobType !== "All") params.jobType = jobType;
                if (experience !== "All") {
                    params.experienceLevel = experience;
                }

                const response = await API.get("/api/jobs", { params });

                setJobs(response.data.jobs || []);
                setTotalJobs(response.data.totalJobs || 0);
                setTotalPages(response.data.totalPages || 1);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load jobs. Please try again."
                );

                setJobs([]);
                setTotalJobs(0);
                setTotalPages(1);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, [currentPage, searchParams, jobType, experience]);

    // Fetch saved jobs for the logged-in jobseeker
    useEffect(() => {
        const fetchSavedJobs = async () => {
            if (user?.role !== "jobseeker") {
                setSavedJobIds([]);
                return;
            }

            try {
                const response = await API.get("/api/saved-jobs");

                const savedIds = (response.data.savedJobs || [])
                    .filter(Boolean)
                    .map((job) => job._id);

                setSavedJobIds(savedIds);
            } catch (err) {
                console.error("Fetch saved jobs error:", err);

                setBookmarkError(
                    err.response?.data?.message ||
                    "Unable to load your saved jobs."
                );
            }
        };

        fetchSavedJobs();
    }, [user]);

    // Save or remove a bookmark
    const handleBookmark = async (jobId) => {
        setBookmarkError("");

        if (!user) {
            navigate("/login");
            return;
        }

        if (user.role !== "jobseeker") {
            setBookmarkError("Only jobseekers can save jobs.");
            return;
        }

        if (bookmarkLoading) return;

        const alreadySaved = savedJobIds.includes(jobId);

        try {
            setBookmarkLoading(jobId);

            if (alreadySaved) {
                await API.delete(`/api/saved-jobs/${jobId}`);

                setSavedJobIds((prev) =>
                    prev.filter((id) => id !== jobId)
                );
            } else {
                await API.post(`/api/saved-jobs/${jobId}`);

                setSavedJobIds((prev) => [...prev, jobId]);
            }
        } catch (err) {
            setBookmarkError(
                err.response?.data?.message ||
                "Unable to update saved jobs. Please try again."
            );
        } finally {
            setBookmarkLoading("");
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();

        const params = {};

        if (search.trim()) params.search = search.trim();
        if (location.trim()) params.location = location.trim();

        setCurrentPage(1);
        setSearchParams(params);
    };

    const clearFilters = () => {
        setSearch("");
        setLocation("");
        setJobType("All");
        setExperience("All");
        setCurrentPage(1);
        setSearchParams({});
    };

    const formatSalary = (minSalary, maxSalary) => {
        if (!minSalary && !maxSalary) {
            return "Salary not disclosed";
        }

        const formatAmount = (amount) => {
            if (!amount) return null;

            return amount >= 100000
                ? `${(amount / 100000).toFixed(1)} LPA`
                : amount.toLocaleString("en-IN");
        };

        if (minSalary && maxSalary) {
            return `${formatAmount(minSalary)} - ${formatAmount(maxSalary)}`;
        }

        return formatAmount(minSalary || maxSalary);
    };

    const formatPostedDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <main className="jobs-page">

            {/* Page Header */}
            <section className="jobs-header">
                <div className="container">
                    <span className="jobs-header-tag">
                        Explore opportunities
                    </span>

                    <h1>Find Your Next Job</h1>

                    <p>
                        Discover opportunities that match your skills,
                        experience and career goals.
                    </p>

                    <form
                        className="jobs-search-form"
                        onSubmit={handleSearch}
                    >
                        <div className="jobs-search-field">
                            <Search size={20} />

                            <input
                                type="text"
                                placeholder="Job title, company or keyword"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="jobs-search-divider"></div>

                        <div className="jobs-search-field">
                            <MapPin size={20} />

                            <input
                                type="text"
                                placeholder="City or remote"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>

                        <button type="submit">
                            Search Jobs
                        </button>
                    </form>
                </div>
            </section>

            {/* Job Listings */}
            <section className="jobs-content-section">
                <div className="container jobs-layout">

                    {/* Filters */}
                    <aside className="jobs-filter-panel">
                        <div className="filter-heading">
                            <h2>
                                <SlidersHorizontal size={18} />
                                Filters
                            </h2>

                            <button onClick={clearFilters}>
                                Clear All
                            </button>
                        </div>

                        <div className="filter-group">
                            <label htmlFor="job-type">Job Type</label>

                            <select
                                id="job-type"
                                value={jobType}
                                onChange={(e) => {
                                    setJobType(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="All">All Types</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Part-time">Part-time</option>
                                <option value="Internship">Internship</option>
                                <option value="Contract">Contract</option>
                                <option value="Remote">Remote</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <label htmlFor="experience">
                                Experience Level
                            </label>

                            <select
                                id="experience"
                                value={experience}
                                onChange={(e) => {
                                    setExperience(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="All">All Experience</option>
                                <option value="Fresher">Fresher</option>
                                <option value="Entry-level">Entry-level</option>
                                <option value="Mid-level">Mid-level</option>
                                <option value="Senior-level">Senior-level</option>
                            </select>
                        </div>
                    </aside>

                    {/* Results */}
                    <div className="jobs-results">

                        <div className="jobs-results-heading">
                            <div>
                                <h2>Available Jobs</h2>

                                <p>
                                    Showing {totalJobs === 0
                                        ? 0
                                        : (currentPage - 1) * jobsPerPage + 1}
                                    {" "} - {Math.min(
                                        currentPage * jobsPerPage,
                                        totalJobs
                                    )}
                                    {" "}of {totalJobs} jobs
                                </p>
                            </div>
                        </div>

                        {bookmarkError && (
                            <p className="job-bookmark-error">
                                {bookmarkError}
                            </p>
                        )}

                        {loading ? (
                            <div className="jobs-empty-state">
                                <p>Loading jobs...</p>
                            </div>
                        ) : error ? (
                            <div className="jobs-empty-state">
                                <h3>Something went wrong</h3>
                                <p>{error}</p>
                            </div>
                        ) : jobs.length > 0 ? (
                            <div className="jobs-list">
                                {jobs.map((job) => {
                                    const isSaved = savedJobIds.includes(job._id);

                                    return (
                                        <article
                                            className="job-list-card"
                                            key={job._id}
                                        >
                                            <div className="job-list-top">
                                                <div className="job-list-company-icon">
                                                    <BriefcaseBusiness size={25} />
                                                </div>

                                                <div className="job-list-actions">
                                                    <span className="job-list-posted">
                                                        <Clock size={14} />
                                                        {formatPostedDate(job.createdAt)}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        className={`job-list-save-button ${
                                                            isSaved ? "saved" : ""
                                                        }`}
                                                        onClick={() =>
                                                            handleBookmark(job._id)
                                                        }
                                                        disabled={
                                                            bookmarkLoading === job._id
                                                        }
                                                        aria-label={
                                                            isSaved
                                                                ? "Remove saved job"
                                                                : "Save job"
                                                        }
                                                        title={
                                                            isSaved
                                                                ? "Remove saved job"
                                                                : "Save job"
                                                        }
                                                    >
                                                        <Bookmark
                                                            size={19}
                                                            fill={
                                                                isSaved
                                                                    ? "currentColor"
                                                                    : "none"
                                                            }
                                                        />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="job-list-details">
                                                <h3>{job.title}</h3>

                                                <p className="job-list-company">
                                                    {job.company}
                                                </p>

                                                <div className="job-list-meta">
                                                    <span>
                                                        <MapPin size={15} />
                                                        {job.location}
                                                    </span>

                                                    <span>
                                                        <BriefcaseBusiness size={15} />
                                                        {job.jobType}
                                                    </span>
                                                </div>

                                                <p className="job-list-description">
                                                    {job.description}
                                                </p>

                                                <div className="job-list-bottom">
                                                    <div className="job-list-tags">
                                                        <span>
                                                            {job.experienceLevel}
                                                        </span>

                                                        <strong>
                                                            {formatSalary(
                                                                job.salaryMin,
                                                                job.salaryMax
                                                            )}
                                                        </strong>
                                                    </div>

                                                    <Link
                                                        to={`/jobs/${job._id}`}
                                                        className="job-view-button"
                                                    >
                                                        View Details
                                                        <ArrowRight size={16} />
                                                    </Link>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="jobs-empty-state">
                                <div className="empty-state-icon">
                                    <Search size={30} />
                                </div>

                                <h3>No jobs found</h3>

                                <p>
                                    Try changing your search or removing
                                    some filters.
                                </p>

                                <button onClick={clearFilters}>
                                    Clear Filters
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        {/* Pagination */}
                        {!loading && !error && totalPages > 1 && (
                            <div className="jobs-pagination">
                                <button
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((prev) => prev - 1)
                                    }
                                    aria-label="Previous page"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                {Array.from(
                                    { length: totalPages },
                                    (_, index) => index + 1
                                ).map((page) => (
                                    <button
                                        key={page}
                                        className={
                                            currentPage === page ? "active" : ""
                                        }
                                        onClick={() => setCurrentPage(page)}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    disabled={currentPage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((prev) => prev + 1)
                                    }
                                    aria-label="Next page"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Jobs;

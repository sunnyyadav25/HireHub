
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Bookmark,
    MapPin,
    BriefcaseBusiness,
    Clock,
    IndianRupee,
    ArrowRight,
    Trash2
} from "lucide-react";

import API from "../services/api";

import "../styles/SavedJobs.css";

function SavedJobs() {
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState(null);
    const [error, setError] = useState("");

    // Fetch saved jobs from MongoDB
    const fetchSavedJobs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/api/saved-jobs");

            if (response.data.success) {
                setSavedJobs(response.data.savedJobs || []);
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to fetch saved jobs."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSavedJobs();
    }, []);

    // Remove a saved job
    const handleRemove = async (jobId) => {
        try {
            setRemovingId(jobId);
            setError("");

            await API.delete(`/api/saved-jobs/${jobId}`);

            setSavedJobs((prev) =>
                prev.filter((job) => job._id !== jobId)
            );
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to remove saved job."
            );
        } finally {
            setRemovingId(null);
        }
    };

    if (loading) {
        return (
            <main className="saved-jobs-page">
                <div className="container">
                    <p className="saved-jobs-loading">Loading saved jobs...</p>
                </div>
            </main>
        );
    }

    return (
        <main className="saved-jobs-page">
            <div className="container">

                <div className="saved-jobs-header">
                    <div>
                        <span className="saved-jobs-eyebrow">
                            YOUR COLLECTION
                        </span>

                        <h1>Saved Jobs</h1>

                        <p>
                            Keep track of the opportunities you're interested in.
                        </p>
                    </div>

                    <div className="saved-jobs-count">
                        <Bookmark size={20} />
                        <span>{savedJobs.length} Saved</span>
                    </div>
                </div>

                {error && (
                    <p className="saved-jobs-error">{error}</p>
                )}

                {savedJobs.length === 0 ? (
                    <div className="saved-jobs-empty">
                        <div className="saved-jobs-empty-icon">
                            <Bookmark size={30} />
                        </div>

                        <h2>No saved jobs yet</h2>

                        <p>
                            Jobs you bookmark will appear here.
                            Start exploring opportunities.
                        </p>

                        <Link to="/jobs" className="saved-jobs-browse-button">
                            Browse Jobs
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                ) : (
                    <div className="saved-jobs-list">
                        {savedJobs.map((job) => {
                            const company =
                                job.employer?.companyName || job.company;

                            const salary =
                                job.salary?.min || job.salary?.max
                                    ? `${(job.salary.min / 100000).toFixed(1)} - ${(job.salary.max / 100000).toFixed(1)} LPA`
                                    : "Not disclosed";

                            const posted = job.createdAt
                                ? new Date(job.createdAt).toLocaleDateString()
                                : "Recently";

                            return (
                                <article
                                    className="saved-job-card"
                                    key={job._id}
                                >
                                    <div className="saved-job-main">
                                        <div className="saved-job-company-icon">
                                            <BriefcaseBusiness size={24} />
                                        </div>

                                        <div className="saved-job-info">
                                            <h2>{job.title}</h2>

                                            <p className="saved-job-company">
                                                {company}
                                            </p>

                                            <div className="saved-job-meta">
                                                <span>
                                                    <MapPin size={15} />
                                                    {job.location}
                                                </span>

                                                <span>
                                                    <BriefcaseBusiness size={15} />
                                                    {job.experienceLevel || "Not specified"}
                                                </span>

                                                <span>
                                                    <Clock size={15} />
                                                    {posted}
                                                </span>

                                                <span>
                                                    <IndianRupee size={15} />
                                                    {salary}
                                                </span>
                                            </div>

                                            <span className="saved-job-type">
                                                {job.jobType}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="saved-job-actions">
                                        <button
                                            className="saved-job-remove-button"
                                            onClick={() => handleRemove(job._id)}
                                            disabled={removingId === job._id}
                                        >
                                            <Trash2 size={16} />
                                            {removingId === job._id
                                                ? "Removing..."
                                                : "Remove"}
                                        </button>

                                        <Link
                                            to={`/jobs/${job._id}`}
                                            className="saved-job-view-button"
                                        >
                                            View Job
                                            <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

            </div>
        </main>
    );
}

export default SavedJobs;

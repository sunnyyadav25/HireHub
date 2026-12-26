
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Briefcase, Plus, X } from "lucide-react";

import API from "../services/api";
import "../styles/PostJob.css";

function PostJob() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        company: "",
        location: "",
        jobType: "Full-time",
        experienceLevel: "Fresher",
        salaryMin: "",
        salaryMax: "",
        skills: [],
        skillInput: "",
        openings: 1,
        applicationDeadline: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Add a skill
    const handleAddSkill = () => {
        const skill = formData.skillInput.trim();

        if (!skill) return;

        if (
            formData.skills.some(
                (item) => item.toLowerCase() === skill.toLowerCase()
            )
        ) {
            setError("This skill has already been added.");
            return;
        }

        setFormData((prev) => ({
            ...prev,
            skills: [...prev.skills, skill],
            skillInput: "",
        }));

        setError("");
    };

    // Remove a skill
    const handleRemoveSkill = (skillToRemove) => {
        setFormData((prev) => ({
            ...prev,
            skills: prev.skills.filter(
                (skill) => skill !== skillToRemove
            ),
        }));
    };

    // Handle Enter key in skills input
    const handleSkillKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddSkill();
        }
    };

    // Submit job
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.skills.length === 0) {
            setError("Please add at least one required skill.");
            return;
        }

        if (
            Number(formData.salaryMin) < 0 ||
            Number(formData.salaryMax) < 0
        ) {
            setError("Salary cannot be negative.");
            return;
        }

        if (
            Number(formData.salaryMax) < Number(formData.salaryMin)
        ) {
            setError("Maximum salary cannot be less than minimum salary.");
            return;
        }

        if (Number(formData.openings) < 1) {
            setError("There must be at least one opening.");
            return;
        }

        try {
            setLoading(true);

            const jobData = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                company: formData.company.trim(),
                location: formData.location.trim(),
                jobType: formData.jobType,
                experienceLevel: formData.experienceLevel,
                salary: {
                    min: Number(formData.salaryMin) || 0,
                    max: Number(formData.salaryMax) || 0,
                },
                skills: formData.skills,
                openings: Number(formData.openings),
                ...(formData.applicationDeadline && {
                    applicationDeadline: formData.applicationDeadline,
                }),
            };

            await API.post("/api/jobs", jobData);

            navigate("/dashboard", {
                state: {
                    message: "Job posted successfully!",
                },
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to post job. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="post-job-page">
            <div className="post-job-container">

                <Link to="/dashboard" className="post-job-back">
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </Link>

                <div className="post-job-header">
                    <div className="post-job-header-icon">
                        <Briefcase size={26} />
                    </div>

                    <h1>Post a New Job</h1>

                    <p>
                        Fill in the details below to publish your job
                        opportunity on HireHub.
                    </p>
                </div>

                <form className="post-job-form" onSubmit={handleSubmit}>

                    {/* Basic Information */}
                    <div className="post-job-section">
                        <h2>Basic Information</h2>
                        <p>Provide the main details about the position.</p>

                        <div className="post-job-field">
                            <label htmlFor="title">Job Title *</label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                placeholder="e.g. MERN Stack Developer"
                                value={formData.title}
                                onChange={handleChange}
                                minLength={3}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="post-job-field">
                            <label htmlFor="company">Company Name *</label>
                            <input
                                type="text"
                                id="company"
                                name="company"
                                placeholder="Enter company name"
                                value={formData.company}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="post-job-field">
                            <label htmlFor="description">Job Description *</label>
                            <textarea
                                id="description"
                                name="description"
                                placeholder="Describe the role, responsibilities and requirements..."
                                value={formData.description}
                                onChange={handleChange}
                                rows={6}
                                required
                            />
                        </div>
                    </div>

                    {/* Job Details */}
                    <div className="post-job-section">
                        <h2>Job Details</h2>
                        <p>Specify the location and type of employment.</p>

                        <div className="post-job-grid">

                            <div className="post-job-field">
                                <label htmlFor="location">Location *</label>
                                <input
                                    type="text"
                                    id="location"
                                    name="location"
                                    placeholder="e.g. Chandigarh or Remote"
                                    value={formData.location}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="post-job-field">
                                <label htmlFor="jobType">Job Type *</label>
                                <select
                                    id="jobType"
                                    name="jobType"
                                    value={formData.jobType}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                    <option value="Internship">Internship</option>
                                    <option value="Contract">Contract</option>
                                    <option value="Remote">Remote</option>
                                </select>
                            </div>

                            <div className="post-job-field">
                                <label htmlFor="experienceLevel">
                                    Experience Level *
                                </label>
                                <select
                                    id="experienceLevel"
                                    name="experienceLevel"
                                    value={formData.experienceLevel}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Fresher">Fresher</option>
                                    <option value="Entry-level">Entry-level</option>
                                    <option value="Mid-level">Mid-level</option>
                                    <option value="Senior-level">Senior-level</option>
                                </select>
                            </div>

                            <div className="post-job-field">
                                <label htmlFor="openings">Number of Openings *</label>
                                <input
                                    type="number"
                                    id="openings"
                                    name="openings"
                                    min="1"
                                    value={formData.openings}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                        </div>
                    </div>

                    {/* Salary */}
                    <div className="post-job-section">
                        <h2>Salary Information</h2>
                        <p>Enter the annual salary range in Indian Rupees.</p>

                        <div className="post-job-grid">

                            <div className="post-job-field">
                                <label htmlFor="salaryMin">
                                    Minimum Salary (₹ / year)
                                </label>
                                <input
                                    type="number"
                                    id="salaryMin"
                                    name="salaryMin"
                                    placeholder="e.g. 300000"
                                    min="0"
                                    value={formData.salaryMin}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="post-job-field">
                                <label htmlFor="salaryMax">
                                    Maximum Salary (₹ / year)
                                </label>
                                <input
                                    type="number"
                                    id="salaryMax"
                                    name="salaryMax"
                                    placeholder="e.g. 500000"
                                    min="0"
                                    value={formData.salaryMax}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>
                    </div>

                    {/* Skills */}
                    <div className="post-job-section">
                        <h2>Required Skills</h2>
                        <p>Add the skills candidates should have.</p>

                        <div className="post-job-skill-input">
                            <input
                                type="text"
                                name="skillInput"
                                placeholder="e.g. React, Node.js"
                                value={formData.skillInput}
                                onChange={handleChange}
                                onKeyDown={handleSkillKeyDown}
                            />

                            <button
                                type="button"
                                onClick={handleAddSkill}
                                className="post-job-add-skill"
                            >
                                <Plus size={17} />
                                Add
                            </button>
                        </div>

                        <div className="post-job-skills">
                            {formData.skills.map((skill) => (
                                <span key={skill} className="post-job-skill">
                                    {skill}

                                    <button
                                        type="button"
                                        onClick={() => handleRemoveSkill(skill)}
                                        aria-label={`Remove ${skill}`}
                                    >
                                        <X size={14} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Application Deadline */}
                    <div className="post-job-section">
                        <h2>Application Deadline</h2>
                        <p>Choose the last date for receiving applications.</p>

                        <div className="post-job-field">
                            <label htmlFor="applicationDeadline">
                                Last Date to Apply
                            </label>

                            <input
                                type="date"
                                id="applicationDeadline"
                                name="applicationDeadline"
                                min={new Date().toLocaleDateString("en-CA")}
                                value={formData.applicationDeadline}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="post-job-error">
                            {error}
                        </div>
                    )}

                    <div className="post-job-actions">
                        <Link
                            to="/dashboard"
                            className="post-job-cancel"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            className="post-job-submit"
                            disabled={loading}
                        >
                            {loading ? "Publishing..." : "Publish Job"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default PostJob;

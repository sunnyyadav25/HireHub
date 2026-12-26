
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Save, Plus, X } from "lucide-react";
import API from "../services/api";
import "../styles/EditJob.css";

function EditJob() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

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

    // Fetch existing job details
    useEffect(() => {
        const fetchJob = async () => {
            try {
                setLoading(true);

                const response = await API.get(`/api/jobs/${id}`);
                const job = response.data.job;

                if (!job) {
                    setError("Job not found.");
                    return;
                }

                setFormData({
                    title: job.title || "",
                    description: job.description || "",
                    company: job.company || "",
                    location: job.location || "",
                    jobType: job.jobType || "Full-time",
                    experienceLevel: job.experienceLevel || "Fresher",
                    salaryMin: job.salary?.min ?? "",
                    salaryMax: job.salary?.max ?? "",
                    skills: job.skills || [],
                    skillInput: "",
                    openings: job.openings || 1,
                    applicationDeadline: job.applicationDeadline
                        ? new Date(job.applicationDeadline)
                              .toISOString()
                              .split("T")[0]
                        : "",
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load job details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Add skill
    const addSkill = () => {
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

    // Remove skill
    const removeSkill = (skillToRemove) => {
        setFormData((prev) => ({
            ...prev,
            skills: prev.skills.filter((skill) => skill !== skillToRemove),
        }));
    };

    const handleSkillKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addSkill();
        }
    };

    // Update job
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
            setError("Maximum salary must be greater than minimum salary.");
            return;
        }

        if (Number(formData.openings) < 1) {
            setError("At least one opening is required.");
            return;
        }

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
            applicationDeadline: formData.applicationDeadline || null,
        };

        try {
            setSaving(true);

            await API.put(`/api/jobs/${id}`, jobData);

            navigate("/dashboard", {
                state: {
                    message: "Job updated successfully!",
                },
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update job. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="edit-job-loading">
                Loading job details...
            </div>
        );
    }

    return (
        <div className="edit-job-page">
            <div className="edit-job-container">

                <Link to="/dashboard" className="edit-job-back">
                    <ArrowLeft size={18} />
                    Back to Dashboard
                </Link>

                <div className="edit-job-header">
                    <h1>Edit Job</h1>
                    <p>Update the details of your job listing.</p>
                </div>

                <form onSubmit={handleSubmit} className="edit-job-form">

                    {/* Basic Information */}
                    <section className="edit-job-section">
                        <h2>Basic Information</h2>

                        <div className="edit-job-field">
                            <label>Job Title</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="edit-job-grid">
                            <div className="edit-job-field">
                                <label>Company Name</label>
                                <input
                                    type="text"
                                    name="company"
                                    value={formData.company}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="edit-job-field">
                                <label>Location</label>
                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="edit-job-field">
                            <label>Job Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="7"
                                required
                            />
                        </div>
                    </section>

                    {/* Job Details */}
                    <section className="edit-job-section">
                        <h2>Job Details</h2>

                        <div className="edit-job-grid">
                            <div className="edit-job-field">
                                <label>Job Type</label>
                                <select
                                    name="jobType"
                                    value={formData.jobType}
                                    onChange={handleChange}
                                >
                                    <option>Full-time</option>
                                    <option>Part-time</option>
                                    <option>Internship</option>
                                    <option>Contract</option>
                                    <option>Remote</option>
                                </select>
                            </div>

                            <div className="edit-job-field">
                                <label>Experience Level</label>
                                <select
                                    name="experienceLevel"
                                    value={formData.experienceLevel}
                                    onChange={handleChange}
                                >
                                    <option>Fresher</option>
                                    <option>Entry-level</option>
                                    <option>Mid-level</option>
                                    <option>Senior-level</option>
                                </select>
                            </div>
                        </div>

                        <div className="edit-job-grid">
                            <div className="edit-job-field">
                                <label>Minimum Salary (INR)</label>
                                <input
                                    type="number"
                                    name="salaryMin"
                                    min="0"
                                    value={formData.salaryMin}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="edit-job-field">
                                <label>Maximum Salary (INR)</label>
                                <input
                                    type="number"
                                    name="salaryMax"
                                    min="0"
                                    value={formData.salaryMax}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="edit-job-field">
                            <label>Number of Openings</label>
                            <input
                                type="number"
                                name="openings"
                                min="1"
                                value={formData.openings}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </section>

                    {/* Skills */}
                    <section className="edit-job-section">
                        <h2>Required Skills</h2>

                        <div className="edit-job-skill-input">
                            <input
                                type="text"
                                name="skillInput"
                                placeholder="Enter a skill"
                                value={formData.skillInput}
                                onChange={handleChange}
                                onKeyDown={handleSkillKeyDown}
                            />

                            <button
                                type="button"
                                className="edit-job-add-skill"
                                onClick={addSkill}
                            >
                                <Plus size={16} />
                                Add
                            </button>
                        </div>

                        <div className="edit-job-skills">
                            {formData.skills.map((skill) => (
                                <span key={skill} className="edit-job-skill">
                                    {skill}

                                    <button
                                        type="button"
                                        onClick={() => removeSkill(skill)}
                                        aria-label={`Remove ${skill}`}
                                    >
                                        <X size={14} />
                                    </button>
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Deadline */}
                    <section className="edit-job-section">
                        <h2>Application Deadline</h2>

                        <div className="edit-job-field">
                            <label>Last Date to Apply</label>
                            <input
                                type="date"
                                name="applicationDeadline"
                                min={new Date().toLocaleDateString("en-CA")}
                                value={formData.applicationDeadline}
                                onChange={handleChange}
                            />
                        </div>
                    </section>

                    {error && (
                        <div className="edit-job-error">
                            {error}
                        </div>
                    )}

                    <div className="edit-job-actions">
                        <Link
                            to="/dashboard"
                            className="edit-job-cancel"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            className="edit-job-submit"
                            disabled={saving}
                        >
                            <Save size={17} />
                            {saving ? "Saving Changes..." : "Save Changes"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditJob;

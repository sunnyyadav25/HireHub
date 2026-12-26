
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    User,
    Briefcase,
    GraduationCap,
    Code,
    FileText,
    Upload,
    Plus,
    Trash2,
    Save,
    ArrowLeft,
    Camera,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "../styles/Profile.css";

function Profile() {
    const { user, setUser } = useAuth();

    const [profile, setProfile] = useState({
        fullName: "",
        email: "",
        phone: "",
        location: "",
        headline: "",
        about: "",
        education: "",
        college: "",
        graduationYear: "",
        experience: "",
    });

    const [skills, setSkills] = useState([]);
    const [newSkill, setNewSkill] = useState("");

    const [profileImage, setProfileImage] = useState("");
    const [resumeUrl, setResumeUrl] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [uploadingResume, setUploadingResume] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch profile from backend
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);

                const response = await API.get("/profile");

                const data = response.data.profile;

                setProfile({
                    fullName: data.name || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    location: data.location || "",
                    headline: data.headline || "",
                    about: data.about || "",
                    education: data.education || "",
                    college: data.college || "",
                    graduationYear: data.graduationYear || "",
                    experience: data.experience || "",
                });

                setSkills(data.skills || []);
                setProfileImage(data.profileImage || "");
                setResumeUrl(data.resume || "");

            } catch (err) {
                console.error("Profile fetch error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load profile information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Synchronize updated profile with AuthContext and localStorage
    const syncUserData = (updatedProfile) => {
        if (setUser) {
            setUser(updatedProfile);
        }

        localStorage.setItem(
            "user",
            JSON.stringify(updatedProfile)
        );
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleAddSkill = (e) => {
        e.preventDefault();

        const skill = newSkill.trim();

        if (!skill) return;

        const alreadyExists = skills.some(
            (item) => item.toLowerCase() === skill.toLowerCase()
        );

        if (alreadyExists) return;

        setSkills((prev) => [...prev, skill]);
        setNewSkill("");
    };

    const handleRemoveSkill = (skillToRemove) => {
        setSkills((prev) =>
            prev.filter((skill) => skill !== skillToRemove)
        );
    };

    // Upload profile image to Cloudinary
    const handleProfileImageChange = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please upload a JPG, PNG or WEBP image.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        try {
            setUploadingImage(true);
            setError("");
            setSuccess("");

            const formData = new FormData();
            formData.append("file", file);

            const response = await API.post(
                "/uploads/profile-image",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            const updatedProfile = response.data.profile;

            setProfileImage(updatedProfile.profileImage || "");
            syncUserData(updatedProfile);

            setSuccess("Profile picture uploaded successfully!");

        } catch (err) {
            console.error("Profile image upload error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to upload profile picture."
            );
        } finally {
            setUploadingImage(false);
            e.target.value = "";
        }
    };

    // Upload resume to Cloudinary
    const handleResumeChange = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (file.type !== "application/pdf") {
            setError("Please upload a PDF resume.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Resume size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        try {
            setUploadingResume(true);
            setError("");
            setSuccess("");

            const formData = new FormData();
            formData.append("file", file);

            const response = await API.post(
                "/uploads/resume",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            const updatedProfile = response.data.profile;

            setResumeUrl(updatedProfile.resume || "");
            syncUserData(updatedProfile);

            setSuccess("Resume uploaded successfully!");

        } catch (err) {
            console.error("Resume upload error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to upload resume."
            );
        } finally {
            setUploadingResume(false);
            e.target.value = "";
        }
    };

    // Save profile to MongoDB
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await API.put("/profile/update", {
                name: profile.fullName.trim(),
                phone: profile.phone.trim(),
                location: profile.location.trim(),
                headline: profile.headline.trim(),
                about: profile.about.trim(),
                experience: profile.experience,
                skills,
                education: profile.education.trim(),
                college: profile.college.trim(),
                graduationYear: profile.graduationYear.trim(),
            });

            const updatedProfile = response.data.profile;

            syncUserData(updatedProfile);

            setSuccess("Profile updated successfully!");

        } catch (err) {
            console.error("Profile update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const fieldsToComplete = [
        profile.fullName,
        profile.email,
        profile.phone,
        profile.location,
        profile.headline,
        profile.about,
        profile.education,
        profile.college,
        profile.graduationYear,
    ];

    const completedFields = fieldsToComplete.filter(
        (field) => field.trim() !== ""
    ).length;

    const profileCompletion = Math.min(
        100,
        Math.round(
            (
                completedFields +
                (skills.length > 0 ? 1 : 0) +
                (resumeUrl ? 1 : 0) +
                (profileImage ? 1 : 0)
            ) / 12 * 100
        )
    );

    if (loading) {
        return (
            <div className="profile-page">
                <div className="profile-container">
                    <p>Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="profile-container">

                <Link to="/dashboard" className="profile-back-link">
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </Link>

                <div className="profile-page-header">
                    <div>
                        <span className="profile-eyebrow">
                            ACCOUNT SETTINGS
                        </span>

                        <h1>My Profile</h1>

                        <p>
                            Manage your professional information and help
                            employers discover you.
                        </p>
                    </div>
                </div>

                <div className="profile-completion-card">
                    <div className="profile-completion-top">
                        <div>
                            <h3>Profile Completion</h3>
                            <p>
                                Complete your profile to improve your
                                chances of getting noticed.
                            </p>
                        </div>

                        <strong>{profileCompletion}%</strong>
                    </div>

                    <div className="profile-completion-track">
                        <div
                            className="profile-completion-fill"
                            style={{ width: `${profileCompletion}%` }}
                        ></div>
                    </div>
                </div>

                {error && <p role="alert">{error}</p>}
                {success && <p role="status">{success}</p>}

                <form onSubmit={handleSubmit} className="profile-form">

                    {/* Personal Information */}
                    <section className="profile-section">
                        <div className="profile-section-heading">
                            <div className="profile-section-icon">
                                <User size={21} />
                            </div>

                            <div>
                                <h2>Personal Information</h2>
                                <p>Your basic contact information.</p>
                            </div>
                        </div>

                        {/* Profile Picture */}
                        <div className="profile-field">
                            <label>Profile Picture</label>

                            <div style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "20px",
                                flexWrap: "wrap",
                                marginTop: "10px",
                            }}>
                                {profileImage ? (
                                    <img
                                        src={profileImage}
                                        alt="Profile"
                                        style={{
                                            width: "100px",
                                            height: "100px",
                                            borderRadius: "50%",
                                            objectFit: "cover",
                                            border: "2px solid #e5e7eb",
                                        }}
                                    />
                                ) : (
                                    <div style={{
                                        width: "100px",
                                        height: "100px",
                                        borderRadius: "50%",
                                        background: "#f1f5f9",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}>
                                        <User size={40} />
                                    </div>
                                )}

                                <div>
                                    <label
                                        className="profile-resume-upload"
                                        style={{
                                            display: "inline-block",
                                            cursor: "pointer",
                                        }}
                                    >
                                        <input
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.webp"
                                            onChange={handleProfileImageChange}
                                            disabled={uploadingImage}
                                            hidden
                                        />

                                        <span>
                                            <Camera size={16} />
                                            {uploadingImage
                                                ? "Uploading..."
                                                : "Choose Picture"}
                                        </span>
                                    </label>

                                    <p>
                                        JPG, PNG or WEBP. Maximum size 5 MB.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="profile-fields-grid">
                            <div className="profile-field">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={profile.fullName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    value={profile.email}
                                    readOnly
                                />
                            </div>

                            <div className="profile-field">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={profile.phone}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                />
                            </div>

                            <div className="profile-field">
                                <label>Location</label>
                                <input
                                    type="text"
                                    name="location"
                                    value={profile.location}
                                    onChange={handleChange}
                                    placeholder="City, Country"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Professional Information */}
                    <section className="profile-section">
                        <div className="profile-section-heading">
                            <div className="profile-section-icon">
                                <Briefcase size={21} />
                            </div>

                            <div>
                                <h2>Professional Information</h2>
                                <p>Introduce yourself to potential employers.</p>
                            </div>
                        </div>

                        <div className="profile-field">
                            <label>Professional Headline</label>
                            <input
                                type="text"
                                name="headline"
                                value={profile.headline}
                                onChange={handleChange}
                                placeholder="e.g. MERN Stack Developer"
                            />
                        </div>

                        <div className="profile-field">
                            <label>About Me</label>
                            <textarea
                                name="about"
                                value={profile.about}
                                onChange={handleChange}
                                rows="5"
                                placeholder="Write something about yourself..."
                            />
                        </div>

                        <div className="profile-field">
                            <label>Experience Level</label>
                            <select
                                name="experience"
                                value={profile.experience}
                                onChange={handleChange}
                            >
                                <option value="">Select experience</option>
                                <option value="Fresher">Fresher</option>
                                <option value="0-1 Years">0-1 Years</option>
                                <option value="1-3 Years">1-3 Years</option>
                                <option value="3-5 Years">3-5 Years</option>
                                <option value="5+ Years">5+ Years</option>
                            </select>
                        </div>
                    </section>

                    {/* Skills */}
                    <section className="profile-section">
                        <div className="profile-section-heading">
                            <div className="profile-section-icon">
                                <Code size={21} />
                            </div>

                            <div>
                                <h2>Skills</h2>
                                <p>Add the technologies and skills you know.</p>
                            </div>
                        </div>

                        <div className="profile-skills-list">
                            {skills.map((skill) => (
                                <div className="profile-skill-tag" key={skill}>
                                    <span>{skill}</span>

                                    <button
                                        type="button"
                                        onClick={() => handleRemoveSkill(skill)}
                                        aria-label={`Remove ${skill}`}
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="profile-add-skill">
                            <input
                                type="text"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                placeholder="Enter a skill"
                            />

                            <button type="button" onClick={handleAddSkill}>
                                <Plus size={17} />
                                Add Skill
                            </button>
                        </div>
                    </section>

                    {/* Education */}
                    <section className="profile-section">
                        <div className="profile-section-heading">
                            <div className="profile-section-icon">
                                <GraduationCap size={21} />
                            </div>

                            <div>
                                <h2>Education</h2>
                                <p>Add your academic qualifications.</p>
                            </div>
                        </div>

                        <div className="profile-fields-grid">
                            <div className="profile-field">
                                <label>Degree</label>
                                <input
                                    type="text"
                                    name="education"
                                    value={profile.education}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>College / University</label>
                                <input
                                    type="text"
                                    name="college"
                                    value={profile.college}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Graduation Year</label>
                                <input
                                    type="text"
                                    name="graduationYear"
                                    value={profile.graduationYear}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Resume */}
                    <section className="profile-section">
                        <div className="profile-section-heading">
                            <div className="profile-section-icon">
                                <FileText size={21} />
                            </div>

                            <div>
                                <h2>Resume</h2>
                                <p>Upload your latest resume.</p>
                            </div>
                        </div>

                        <label className="profile-resume-upload">
                            <input
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handleResumeChange}
                                disabled={uploadingResume}
                            />

                            <div className="profile-upload-icon">
                                <Upload size={25} />
                            </div>

                            <h3>
                                {uploadingResume
                                    ? "Uploading resume..."
                                    : resumeUrl
                                        ? "Resume uploaded successfully"
                                        : "Upload your resume"}
                            </h3>

                            <p>
                                PDF document · Maximum size 5 MB
                            </p>

                            <span>
                                {uploadingResume
                                    ? "Please wait..."
                                    : "Choose File"}
                            </span>
                        </label>

                        {resumeUrl && (
                            <p style={{ marginTop: "12px" }}>
                                <a
                                    href={resumeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View Uploaded Resume
                                </a>
                            </p>
                        )}
                    </section>

                    {/* Save Changes */}
                    <div className="profile-save-area">
                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={saving || uploadingImage || uploadingResume}
                        >
                            <Save size={17} />
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default Profile;

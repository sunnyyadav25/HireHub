
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    BriefcaseBusiness,
    Eye,
    EyeOff,
    UserRound,
    Building2,
    ArrowRight
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import "../styles/Register.css";

function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "jobseeker"
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/api/auth/register", {
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
                role: formData.role
            });

            const { token, user } = response.data;

            if (!token || !user) {
                throw new Error("Invalid response from server.");
            }

            // Save the registered user in AuthContext
            login(user, token);

            navigate("/dashboard");

        } catch (err) {
            console.error("Registration error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="register-page">
            <div className="register-container">

                <div className="register-heading">
                    <div className="register-brand-icon">
                        <BriefcaseBusiness size={30} />
                    </div>

                    <h1>Create your account</h1>

                    <p>
                        Join HireHub and take the next step in your
                        professional journey.
                    </p>
                </div>

                <div className="register-card">
                    <div className="register-card-heading">
                        <h2>Get started with HireHub</h2>
                        <p>Choose your account type and enter your details.</p>
                    </div>

                    {error && (
                        <div className="register-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="form-group">
                            <label>Register as</label>

                            <div className="role-selection">
                                <button
                                    type="button"
                                    className={
                                        formData.role === "jobseeker"
                                            ? "role-option selected"
                                            : "role-option"
                                    }
                                    onClick={() =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            role: "jobseeker"
                                        }))
                                    }
                                >
                                    <UserRound size={22} />
                                    <span>Job Seeker</span>
                                    <small>Find and apply for jobs</small>
                                </button>

                                <button
                                    type="button"
                                    className={
                                        formData.role === "employer"
                                            ? "role-option selected"
                                            : "role-option"
                                    }
                                    onClick={() =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            role: "employer"
                                        }))
                                    }
                                >
                                    <Building2 size={22} />
                                    <span>Employer</span>
                                    <small>Post jobs and hire talent</small>
                                </button>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>

                            <input
                                id="name"
                                type="text"
                                name="name"
                                className="form-control"
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={handleChange}
                                autoComplete="name"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="register-email">Email Address</label>

                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                className="form-control"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="register-password">Password</label>

                            <div className="register-password-wrapper">
                                <input
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    className="form-control"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    className="register-password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>

                            <small className="password-hint">
                                Use at least 8 characters.
                            </small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirm-password">
                                Confirm Password
                            </label>

                            <div className="register-password-wrapper">
                                <input
                                    id="confirm-password"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    className="form-control"
                                    placeholder="Confirm your password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                />

                                <button
                                    type="button"
                                    className="register-password-toggle"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showConfirmPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="register-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>

                    <div className="register-login-link">
                        Already have an account?
                        <Link to="/login"> Sign In</Link>
                    </div>
                </div>

                <p className="register-footer">
                    By creating an account, you agree to HireHub's
                    Terms of Service and Privacy Policy.
                </p>
            </div>
        </main>
    );
}

export default Register;


import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, LockKeyhole } from "lucide-react";

import API from "../services/api";
import "../styles/ForgotPassword.css";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/api/auth/forgot-password", {
                email: email.trim()
            });

            setMessage(response.data.message);
            setEmail("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to process your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-password-page">
            <div className="forgot-password-card">

                <div className="forgot-password-icon">
                    <LockKeyhole size={28} />
                </div>

                <div className="forgot-password-heading">
                    <span className="forgot-password-eyebrow">
                        ACCOUNT RECOVERY
                    </span>

                    <h1>Forgot your password?</h1>

                    <p>
                        Don't worry. Enter your registered email address
                        and we'll send you a link to reset your password.
                    </p>
                </div>

                {message && (
                    <div className="forgot-password-success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="forgot-password-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="forgot-password-field">
                        <label htmlFor="forgot-email">
                            Email Address
                        </label>

                        <div className="forgot-password-input">
                            <Mail size={19} />

                            <input
                                id="forgot-email"
                                type="email"
                                placeholder="Enter your registered email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="forgot-password-button"
                        disabled={loading}
                    >
                        {loading ? "Sending reset link..." : "Send Reset Link"}
                    </button>
                </form>

                <Link to="/login" className="forgot-password-back">
                    <ArrowLeft size={17} />
                    Back to Login
                </Link>

            </div>
        </div>
    );
}

export default ForgotPassword;

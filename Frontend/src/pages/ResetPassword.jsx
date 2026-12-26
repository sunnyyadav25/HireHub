
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LockKeyhole, Eye, EyeOff, ArrowLeft, CheckCircle } from "lucide-react";

import API from "../services/api";
import "../styles/ResetPassword.css";

function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post(
                `/api/auth/reset-password/${encodeURIComponent(token)}`,
                { password }
            );

            setSuccess(response.data.message);

            setPassword("");
            setConfirmPassword("");

            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 2000);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="reset-password-page">
            <div className="reset-password-card">

                <div className="reset-password-icon">
                    <LockKeyhole size={28} />
                </div>

                <div className="reset-password-heading">
                    <span className="reset-password-eyebrow">
                        ACCOUNT RECOVERY
                    </span>

                    <h1>Create a new password</h1>

                    <p>
                        Choose a strong password for your HireHub account.
                        Make sure it is at least 8 characters long.
                    </p>
                </div>

                {success && (
                    <div className="reset-password-success">
                        <CheckCircle size={18} />
                        <span>{success} Redirecting to login...</span>
                    </div>
                )}

                {error && (
                    <div className="reset-password-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="reset-password-field">
                        <label htmlFor="new-password">
                            New Password
                        </label>

                        <div className="reset-password-input">
                            <LockKeyhole size={18} />

                            <input
                                id="new-password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter new password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={8}
                                required
                                autoComplete="new-password"
                            />

                            <button
                                type="button"
                                className="reset-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="reset-password-field">
                        <label htmlFor="confirm-password">
                            Confirm Password
                        </label>

                        <div className="reset-password-input">
                            <LockKeyhole size={18} />

                            <input
                                id="confirm-password"
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                minLength={8}
                                required
                                autoComplete="new-password"
                            />

                            <button
                                type="button"
                                className="reset-password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            >
                                {showConfirmPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="reset-password-button"
                        disabled={loading || Boolean(success)}
                    >
                        {loading ? "Resetting Password..." : "Reset Password"}
                    </button>
                </form>

                <Link to="/login" className="reset-password-back">
                    <ArrowLeft size={17} />
                    Back to Login
                </Link>

            </div>
        </div>
    );
}

export default ResetPassword;

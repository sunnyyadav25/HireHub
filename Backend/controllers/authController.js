
const PasswordReset = require("../models/PasswordReset");
const generateResetToken = require("../utils/generateResetToken");
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        if (typeof name !== "string" || name.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Name must contain at least 3 characters."
            });
        }

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid registration details."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        if (role && !["jobseeker", "employer"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration role."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: role || "jobseeker"
        });

        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
};


// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid login details."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (user.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "Your account has been blocked."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
};

// GET CURRENT LOGGED-IN USER
const getMe = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        });
    } catch (error) {
        console.error("Get user error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch user details."
        });
    }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== "string") {
            return res.status(400).json({
                success: false,
                message: "A valid email is required."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // Do not reveal whether an account exists
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists with this email, a reset link has been sent."
            });
        }

        await PasswordReset.deleteMany({
            user: user._id,
            used: false
        });

        const { resetToken, tokenHash } = generateResetToken();

        const expiresAt = new Date(
            Date.now() + 15 * 60 * 1000
        );

        await PasswordReset.create({
            user: user._id,
            tokenHash,
            expiresAt
        });

        const frontendURL = process.env.FRONTEND_URL;

        if (!frontendURL) {
            await PasswordReset.deleteOne({ tokenHash });
            throw new Error("FRONTEND_URL is missing.");
        }

        const resetLink =
            `${frontendURL.replace(/\/$/, "")}/reset-password/${resetToken}`;

        try {
            await sendEmail({
                to: user.email,
                subject: "HireHub - Password Reset",
                text: `Hello ${user.name},

We received a request to reset your HireHub password.

Click the link below to reset your password:

${resetLink}

This link expires in 15 minutes.

If you did not request this, please ignore this email.`
            });

        } catch (emailError) {
            await PasswordReset.deleteOne({ tokenHash });
            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: "If an account exists with this email, a reset link has been sent."
        });

    } catch (error) {
        console.error("Forgot password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to process your request. Please try again."
        });
    }
};


// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required."
            });
        }

        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const resetRecord = await PasswordReset.findOne({
            tokenHash,
            used: false,
            expiresAt: { $gt: new Date() }
        });

        if (!resetRecord) {
            return res.status(400).json({
                success: false,
                message: "Reset link is invalid or has expired."
            });
        }

        const user = await User.findById(resetRecord.user);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        user.password = hashedPassword;
        await user.save();

        resetRecord.used = true;
        await resetRecord.save();

        await PasswordReset.deleteMany({
            user: user._id,
            _id: { $ne: resetRecord._id }
        });

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please login."
        });

    } catch (error) {
        console.error("Reset password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Password reset failed. Please try again."
        });
    }
};


// EXPORT CONTROLLERS
module.exports = {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword,
    getMe
};

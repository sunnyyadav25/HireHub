
const User = require("../models/User");

// GET LOGGED-IN USER PROFILE
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            profile: user
        });

    } catch (error) {
        console.error("Get profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile."
        });
    }
};


// UPDATE LOGGED-IN USER PROFILE
const updateProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            location,
            headline,
            about,
            experience,
            skills,
            education,
            college,
            graduationYear
        } = req.body;

        // Validate name
        if (name !== undefined && (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 50
        )) {
            return res.status(400).json({
                success: false,
                message: "Name must contain 2 to 50 characters."
            });
        }

        // Validate skills
        if (skills !== undefined && (
            !Array.isArray(skills) ||
            skills.length > 30 ||
            !skills.every(
                (skill) =>
                    typeof skill === "string" &&
                    skill.trim().length > 0 &&
                    skill.trim().length <= 40
            )
        )) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid skills."
            });
        }

        // Validate experience
        const allowedExperience = [
            "",
            "Fresher",
            "0-1 Years",
            "1-3 Years",
            "3-5 Years",
            "5+ Years"
        ];

        if (
            experience !== undefined &&
            !allowedExperience.includes(experience)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid experience level."
            });
        }

        // Only allow approved profile fields
        const allowedFields = [
            "name",
            "phone",
            "location",
            "headline",
            "about",
            "experience",
            "skills",
            "education",
            "college",
            "graduationYear"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] =
                    field === "skills"
                        ? req.body[field].map((skill) => skill.trim())
                        : typeof req.body[field] === "string"
                            ? req.body[field].trim()
                            : req.body[field];
            }
        });

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateData },
            {
                returnDocument: "after",
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            profile: updatedUser
        });

    } catch (error) {
        console.error("Update profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
};


module.exports = {
    getProfile,
    updateProfile
};

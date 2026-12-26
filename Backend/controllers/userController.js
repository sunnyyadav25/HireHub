
const User = require("../models/User");

// GET MY PROFILE
const getMyProfile = async (req, res) => {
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
            user
        });

    } catch (error) {
        console.error("Get profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile."
        });
    }
};


// UPDATE MY PROFILE
const updateProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            location,
            skills,
            experience,
            education,
            companyName,
            companyDescription
        } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Validate and update name
        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                name.trim().length < 3 ||
                name.trim().length > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Name must contain between 3 and 50 characters."
                });
            }

            user.name = name.trim();
        }

        // Validate and update phone
        if (phone !== undefined) {
            if (typeof phone !== "string" || phone.length > 20) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid phone number."
                });
            }

            user.phone = phone.trim();
        }

        // Validate and update location
        if (location !== undefined) {
            if (typeof location !== "string" || location.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Location must be a valid text value."
                });
            }

            user.location = location.trim();
        }

        // Job seeker fields
        if (user.role === "jobseeker") {

            if (skills !== undefined) {
                if (
                    !Array.isArray(skills) ||
                    !skills.every(skill => typeof skill === "string")
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Skills must be an array of text values."
                    });
                }

                user.skills = skills
                    .map(skill => skill.trim())
                    .filter(Boolean);
            }

            if (experience !== undefined) {
                if (typeof experience !== "string") {
                    return res.status(400).json({
                        success: false,
                        message: "Experience must be text."
                    });
                }

                user.experience = experience.trim();
            }

            if (education !== undefined) {
                if (typeof education !== "string") {
                    return res.status(400).json({
                        success: false,
                        message: "Education must be text."
                    });
                }

                user.education = education.trim();
            }

            if (
                companyName !== undefined ||
                companyDescription !== undefined
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Job seekers cannot update employer details."
                });
            }
        }

        // Employer fields
        else if (user.role === "employer") {

            if (companyName !== undefined) {
                if (
                    typeof companyName !== "string" ||
                    companyName.trim().length > 100
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Please enter a valid company name."
                    });
                }

                user.companyName = companyName.trim();
            }

            if (companyDescription !== undefined) {
                if (
                    typeof companyDescription !== "string" ||
                    companyDescription.length > 1000
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Company description is too long."
                    });
                }

                user.companyDescription = companyDescription.trim();
            }

            if (
                skills !== undefined ||
                experience !== undefined ||
                education !== undefined
            ) {
                return res.status(403).json({
                    success: false,
                    message: "Employers cannot update job seeker details."
                });
            }
        }

        else {
            return res.status(403).json({
                success: false,
                message: "Profile updates are not allowed for this account."
            });
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                location: user.location,
                profileImage: user.profileImage,
                resume: user.resume,
                skills: user.skills,
                experience: user.experience,
                education: user.education,
                companyName: user.companyName,
                companyDescription: user.companyDescription
            }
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
    getMyProfile,
    updateProfile
};


const cloudinary = require("../config/cloudinary");
const User = require("../models/User");

const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file."
            });
        }

        const isImage = req.file.mimetype.startsWith("image/");

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: isImage
                        ? "hirehub/profile-images"
                        : "hirehub/resumes",
                    resource_type: "auto"
                },
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );

            stream.end(req.file.buffer);
        });

        const updateData = isImage
            ? {
                profileImage: uploadResult.secure_url,
                profileImagePublicId: uploadResult.public_id
            }
            : {
                resume: uploadResult.secure_url,
                resumePublicId: uploadResult.public_id
            };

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
            message: isImage
                ? "Profile image uploaded successfully."
                : "Resume uploaded successfully.",
            profile: updatedUser
        });

    } catch (error) {
        console.error("Upload error:", error);

        return res.status(500).json({
            success: false,
            message: "File upload failed."
        });
    }
};

module.exports = { uploadFile };

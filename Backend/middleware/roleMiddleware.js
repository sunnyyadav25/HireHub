
const validRoles = ["jobseeker", "employer", "admin"];

const roleMiddleware = (...allowedRoles) => {

    const invalidRoles = allowedRoles.filter(
        role => !validRoles.includes(role)
    );

    if (invalidRoles.length > 0) {
        throw new Error(`Invalid roles: ${invalidRoles.join(", ")}`);
    }

    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to perform this action."
            });
        }

        next();
    };
};

module.exports = roleMiddleware;

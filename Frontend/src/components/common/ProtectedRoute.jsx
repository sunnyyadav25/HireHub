
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
    const { user, loading } = useAuth();

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const userRole = user.role?.trim().toLowerCase();

   console.log("Current path:", window.location.pathname);
console.log("Logged-in user:", user);
console.log("User role:", userRole);
console.log("Allowed roles:", allowedRoles);
    if (
        allowedRoles &&
        !allowedRoles.map(role => role.toLowerCase()).includes(userRole)
    ) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;

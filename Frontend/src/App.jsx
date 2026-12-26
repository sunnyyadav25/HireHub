
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Layout
import Navbar from "./components/layout/Navbar";

// Components
import ProtectedRoute from "./components/common/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import PostJob from "./pages/PostJob";
import EditJob from "./pages/EditJob";
import Applicants from "./pages/Applicants";
import SavedJobs from "./pages/SavedJobs";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/jobs" element={<Jobs />} />
                <Route path="/jobs/:id" element={<JobDetails />} />

                {/* Password Reset Routes */}
                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />
                <Route
                    path="/reset-password/:token"
                    element={<ResetPassword />}
                />

                {/* General Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/profile" element={<Profile />} />
                </Route>

                {/* Jobseeker Only Routes */}
                <Route
                    element={<ProtectedRoute allowedRoles={["jobseeker"]} />}
                >
                    <Route path="/saved-jobs" element={<SavedJobs />} />
                </Route>

                {/* Employer Only Routes */}
                <Route
                    element={<ProtectedRoute allowedRoles={["employer"]} />}
                >
                    <Route path="/jobs/create" element={<PostJob />} />
                    <Route path="/jobs/edit/:id" element={<EditJob />} />
                    <Route
                        path="/jobs/:jobId/applicants"
                        element={<Applicants />}
                    />
                </Route>

                {/* Admin Only Routes */}
                <Route
                    element={<ProtectedRoute allowedRoles={["admin"]} />}
                >
                    <Route
                        path="/admin"
                        element={<AdminDashboard />}
                    />
                </Route>

                {/* Page Not Found */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;


import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    BriefcaseBusiness,
    Menu,
    X,
    Bookmark
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const { user, isAuthenticated, logout, loading } = useAuth();
    const navigate = useNavigate();

    const closeMenu = () => {
        setMenuOpen(false);
    };

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate("/");
    };

    const isJobseeker =
        isAuthenticated && user?.role === "jobseeker";

    return (
        <header className="navbar">
            <div className="navbar-container">

                {/* Logo */}
                <Link
                    to="/"
                    className="navbar-logo"
                    onClick={closeMenu}
                >
                    <span className="logo-icon">
                        <BriefcaseBusiness size={22} />
                    </span>

                    <span>
                        Hire<span>Hub</span>
                    </span>
                </Link>

                {/* Desktop and Mobile Navigation */}
                <nav
                    className={`navbar-links ${
                        menuOpen ? "active" : ""
                    }`}
                >
                    <NavLink
                        to="/"
                        end
                        onClick={closeMenu}
                        className={({ isActive }) =>
                            isActive
                                ? "nav-link active-link"
                                : "nav-link"
                        }
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/jobs"
                        onClick={closeMenu}
                        className={({ isActive }) =>
                            isActive
                                ? "nav-link active-link"
                                : "nav-link"
                        }
                    >
                        Find Jobs
                    </NavLink>

                    {isJobseeker && (
                        <NavLink
                            to="/saved-jobs"
                            onClick={closeMenu}
                            className={({ isActive }) =>
                                isActive
                                    ? "nav-link active-link"
                                    : "nav-link"
                            }
                        >
                            <Bookmark size={16} />
                            Saved Jobs
                        </NavLink>
                    )}

                    {/* Mobile Authentication Buttons */}
                    <div className="mobile-auth">
                        {!loading && (
                            isAuthenticated ? (
                                <>
                                    <Link
                                        to="/dashboard"
                                        className="nav-login"
                                        onClick={closeMenu}
                                    >
                                        Dashboard
                                    </Link>

                                    <button
                                        type="button"
                                        className="nav-register"
                                        onClick={handleLogout}
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className="nav-login"
                                        onClick={closeMenu}
                                    >
                                        Login
                                    </Link>

                                    <Link
                                        to="/register"
                                        className="nav-register"
                                        onClick={closeMenu}
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )
                        )}
                    </div>
                </nav>

                {/* Desktop Authentication Buttons */}
                <div className="navbar-actions">
                    {!loading && (
                        isAuthenticated ? (
                            <>
                                <Link
                                    to="/dashboard"
                                    className="nav-login"
                                >
                                    Dashboard
                                </Link>

                                <button
                                    type="button"
                                    className="nav-register"
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="nav-login"
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="nav-register"
                                >
                                    Get Started
                                </Link>
                            </>
                        )
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    className="menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={
                        menuOpen ? "Close menu" : "Open menu"
                    }
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? (
                        <X size={25} />
                    ) : (
                        <Menu size={25} />
                    )}
                </button>

            </div>
        </header>
    );
}

export default Navbar;

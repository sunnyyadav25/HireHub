
import { Link } from "react-router-dom";
import { SearchX, ArrowLeft, Home, Briefcase } from "lucide-react";

import "../styles/NotFound.css";

function NotFound() {
    return (
        <div className="not-found-page">
            <div className="not-found-container">

                <div className="not-found-icon">
                    <SearchX size={55} />
                </div>

                <span className="not-found-code">404 ERROR</span>

                <h1>Page Not Found</h1>

                <p>
                    Sorry, the page you're looking for doesn't exist
                    or may have been moved. Let's get you back on track.
                </p>

                <div className="not-found-actions">
                    <Link to="/" className="not-found-home-button">
                        <Home size={17} />
                        Back to Home
                    </Link>

                    <Link to="/jobs" className="not-found-jobs-button">
                        <Briefcase size={17} />
                        Explore Jobs
                    </Link>
                </div>

                <Link to="/" className="not-found-back-link">
                    <ArrowLeft size={15} />
                    Return to HireHub
                </Link>

            </div>
        </div>
    );
}

export default NotFound;

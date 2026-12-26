
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Search,
    MapPin,
    BriefcaseBusiness,
    Code,
    Palette,
    BarChart3,
    Megaphone,
    Headphones,
    ArrowRight,
    Clock3
} from "lucide-react";

import "../styles/Home.css";

const categories = [
    {
        name: "Development",
        jobs: "120+ Jobs",
        icon: Code
    },
    {
        name: "Design",
        jobs: "85+ Jobs",
        icon: Palette
    },
    {
        name: "Business",
        jobs: "90+ Jobs",
        icon: BarChart3
    },
    {
        name: "Marketing",
        jobs: "65+ Jobs",
        icon: Megaphone
    },
    {
        name: "Customer Support",
        jobs: "40+ Jobs",
        icon: Headphones
    }
];

const featuredJobs = [
    {
        id: 1,
        title: "Frontend Developer",
        company: "Tech Solutions",
        location: "Bangalore, India",
        type: "Full-time",
        salary: "4–6 LPA",
        initial: "T",
        color: "blue"
    },
    {
        id: 2,
        title: "React Developer",
        company: "Digital Works",
        location: "Remote",
        type: "Remote",
        salary: "5–8 LPA",
        initial: "D",
        color: "purple"
    },
    {
        id: 3,
        title: "Backend Developer",
        company: "Innovate Labs",
        location: "Gurgaon, India",
        type: "Full-time",
        salary: "6–9 LPA",
        initial: "I",
        color: "orange"
    }
];

function Home() {
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");

    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();

        const params = new URLSearchParams();

        if (search.trim()) {
            params.set("search", search.trim());
        }

        if (location.trim()) {
            params.set("location", location.trim());
        }

        navigate(`/jobs?${params.toString()}`);
    };

    return (
        <main className="home-page">

            {/* Hero Section */}
            <section className="hero-section">
                <div className="container hero-container">

                    <div className="hero-content">
                        <span className="hero-badge">
                            Your career journey starts here
                        </span>

                        <h1>
                            Find a job that
                            <span> matches your ambition.</span>
                        </h1>

                        <p className="hero-description">
                            Discover opportunities, connect with top employers,
                            and take the next step toward building the career
                            you deserve.
                        </p>

                        <form
                            className="hero-search"
                            onSubmit={handleSearch}
                        >
                            <div className="search-field">
                                <Search size={20} />
                                <input
                                    type="text"
                                    placeholder="Job title or keyword"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="search-divider"></div>

                            <div className="search-field">
                                <MapPin size={20} />
                                <input
                                    type="text"
                                    placeholder="Location"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                />
                            </div>

                            <button type="submit" className="search-button">
                                Search Jobs
                            </button>
                        </form>

                        <p className="popular-searches">
                            Popular: 
                            <Link to="/jobs?search=React"> React</Link>
                            <Link to="/jobs?search=Node"> Node.js</Link>
                            <Link to="/jobs?search=Frontend"> Frontend</Link>
                        </p>
                    </div>

                    <div className="hero-visual">
                        <div className="hero-visual-card">
                            <div className="visual-icon">
                                <BriefcaseBusiness size={42} />
                            </div>

                            <h3>Your next opportunity is waiting.</h3>

                            <p>
                                Explore opportunities from companies
                                looking for talent like yours.
                            </p>

                            <div className="visual-stats">
                                <div>
                                    <strong>1,200+</strong>
                                    <span>Open Jobs</span>
                                </div>

                                <div>
                                    <strong>500+</strong>
                                    <span>Companies</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* Categories Section */}
            <section className="categories-section section">
                <div className="container">

                    <div className="section-heading">
                        <div>
                            <span className="section-tag">
                                Explore opportunities
                            </span>

                            <h2 className="section-title">
                                Popular Job Categories
                            </h2>

                            <p className="section-description">
                                Find opportunities in the fields that interest you.
                            </p>
                        </div>

                        <Link to="/jobs" className="view-all-link">
                            Explore All Jobs <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="categories-grid">
                        {categories.map((category) => {
                            const Icon = category.icon;

                            return (
                                <Link
                                    to={`/jobs?search=${encodeURIComponent(category.name)}`}
                                    className="category-card"
                                    key={category.name}
                                >
                                    <div className="category-icon">
                                        <Icon size={25} />
                                    </div>

                                    <h3>{category.name}</h3>
                                    <p>{category.jobs}</p>
                                </Link>
                            );
                        })}
                    </div>

                </div>
            </section>

            {/* Featured Jobs Section */}
            <section className="featured-section section">
                <div className="container">

                    <div className="section-heading">
                        <div>
                            <span className="section-tag">
                                Handpicked opportunities
                            </span>

                            <h2 className="section-title">
                                Featured Jobs
                            </h2>

                            <p className="section-description">
                                Explore opportunities worth taking a closer look at.
                            </p>
                        </div>

                        <Link to="/jobs" className="view-all-link">
                            View All Jobs <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="featured-jobs-grid">
                        {featuredJobs.map((job) => (
                            <article className="featured-job-card" key={job.id}>
                                <div className="job-card-top">
                                    <div className={`company-logo ${job.color}`}>
                                        {job.initial}
                                    </div>

                                    <span className="job-type">
                                        {job.type}
                                    </span>
                                </div>

                                <h3>{job.title}</h3>

                                <p className="job-company">
                                    {job.company}
                                </p>

                                <div className="job-location">
                                    <MapPin size={16} />
                                    {job.location}
                                </div>

                                <div className="job-card-footer">
                                    <div className="job-salary">
                                        <strong>{job.salary}</strong>
                                        <span>Annual salary</span>
                                    </div>

                                    <Link
                                        to="/jobs"
                                        className="job-arrow"
                                        aria-label={`Explore ${job.title} jobs`}
                                    >
                                        <ArrowRight size={19} />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="featured-bottom">
                        <Link to="/jobs" className="btn btn-primary">
                            Browse All Jobs <ArrowRight size={17} />
                        </Link>
                    </div>

                </div>
            </section>

            {/* Employer CTA */}
            <section className="employer-section">
                <div className="container employer-container">

                    <div>
                        <span className="employer-tag">
                            For employers
                        </span>

                        <h2>
                            Looking for the right talent?
                        </h2>

                        <p>
                            Post your job openings and connect with
                            talented professionals ready to make an impact.
                        </p>

                        <Link to="/register" className="employer-button">
                            Start Hiring <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="employer-icon">
                        <BriefcaseBusiness size={85} />
                    </div>

                </div>
            </section>

        </main>
    );
}

export default Home;

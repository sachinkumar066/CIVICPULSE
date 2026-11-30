import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";

import {
  Activity,
  ShieldCheck,
  MapPin,
  Users,
  ArrowRight,
  Menu,
  X,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  Building2,
  FileText,
  BarChart3,
  HeartHandshake,
} from "lucide-react";

import { apiRequest } from "./utils/api.js";

import ProtectedRoute from "./ProtectedRoute.jsx";
import SubmitComplaint from "./pages/SubmitComplaint.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import ComplaintDetails from "./pages/ComplaintDetails.jsx";
import MyComplaints from "./pages/MyComplaints.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminComplaintDetails from "./pages/AdminComplaintDetails.jsx";
import ComplaintMap from "./pages/ComplaintMap.jsx";

import "./App.css";

function formatActivityDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [statistics, setStatistics] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  // FETCH REAL HOMEPAGE DATA

  useEffect(() => {
    let isMounted = true;

    const fetchHomepageData = async () => {
      try {
        const response = await apiRequest(
          "/complaints/public/stats",
          {
            method: "GET",
          },
          true
        );

        if (!isMounted) return;

        if (response.success) {
          setStatistics(response.statistics);
          setRecentComplaints(response.recentComplaints || []);
          setApiError(false);
        } else {
          setApiError(true);
        }

      } catch (error) {
        console.error("Homepage Statistics Error:", error);

        if (isMounted) {
          setApiError(true);
        }

      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchHomepageData();

    return () => {
      isMounted = false;
    };
  }, []);

  const features = [
    {
      icon: <MapPin size={28} />,
      title: "Smart Issue Reporting",
      description:
        "Citizens can easily report problems like road damage, water leakage, garbage and other civic issues.",
    },
    {
      icon: <Activity size={28} />,
      title: "Real-Time Tracking",
      description:
        "Track the status of reported complaints and stay updated about their progress.",
    },
    {
      icon: <ShieldCheck size={28} />,
      title: "Transparent Governance",
      description:
        "Improve transparency between citizens and local authorities through a centralized platform.",
    },
    {
      icon: <BarChart3 size={28} />,
      title: "Data Analytics",
      description:
        "Understand civic problems through reports, statistics and visual dashboards.",
    },
    {
      icon: <Users size={28} />,
      title: "Citizen Participation",
      description:
        "Encourage citizens to actively participate in making their city cleaner and better.",
    },
    {
      icon: <HeartHandshake size={28} />,
      title: "Better Communities",
      description:
        "Connect citizens and authorities to build safer and smarter communities.",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Report an Issue",
      description:
        "Citizens submit complaints with details, photos and location.",
    },
    {
      number: "02",
      title: "Authority Reviews",
      description:
        "The concerned department receives and reviews the complaint.",
    },
    {
      number: "03",
      title: "Track Progress",
      description:
        "Citizens can monitor the status of their reported issues.",
    },
    {
      number: "04",
      title: "Problem Solved",
      description:
        "Authorities resolve the issue and update its final status.",
    },
  ];

  const displayValue = (value) => {
    if (isLoading) return "...";

    if (apiError || value === undefined || value === null) {
      return "—";
    }

    return value.toLocaleString("en-IN");
  };

  return (
    <div className="app">

      {/* NAVBAR */}

      <nav className="navbar">
        <div className="nav-container">

          <Link to="/" className="logo" onClick={closeMenu}>
            <div className="logo-icon">
              <Building2 size={25} />
            </div>

            <span>
              Civic<span className="logo-highlight">Pulse</span>
            </span>
          </Link>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About</a>
          </div>

          <div className="nav-buttons">
            <Link to="/login" className="login-btn">
              Login
            </Link>

            <Link to="/register" className="get-started-btn">
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={
              isMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>

        </div>

        {/* MOBILE NAVIGATION */}

        <div
          id="mobile-navigation"
          className={`mobile-nav ${isMenuOpen ? "open" : ""}`}
        >
          <a href="#home" onClick={closeMenu}>
            Home
          </a>

          <a href="#features" onClick={closeMenu}>
            Features
          </a>

          <a href="#how-it-works" onClick={closeMenu}>
            How It Works
          </a>

          <a href="#about" onClick={closeMenu}>
            About
          </a>

          <div className="mobile-nav-buttons">
            <Link to="/login" onClick={closeMenu}>
              Login
            </Link>

            <Link to="/register" onClick={closeMenu}>
              Get Started <ArrowRight size={16} />
            </Link>

            <Link to="/complaint-map" onClick={closeMenu}>
              <MapPin size={16} /> Complaint Map
            </Link>
          </div>

        </div>
      </nav>

      {/* HERO SECTION */}

      <section className="hero-section" id="home">

        <div className="hero-container">

          <div className="hero-content">

            <div className="hero-badge">
              <span className="badge-dot"></span>
              Smart Civic Management Platform
            </div>

            <h1>
              Building Better Cities
              <span> Together.</span>
            </h1>

            <p>
              CivicPulse connects citizens and local authorities
              through a smart digital platform. Report civic
              problems, track complaints and help make your
              city better.
            </p>

            <div className="hero-buttons">

              <Link to="/register" className="primary-btn">
                Get Started
                <ArrowRight size={19} />
              </Link>

              <a href="#how-it-works" className="secondary-btn">
                Explore Platform
              </a>

              <Link to="/complaint-map" className="secondary-btn">
                <MapPin size={18} />
                Explore Complaint Map
              </Link>

            </div>

            <div className="hero-trust">

              <div className="trust-icon">
                <ShieldCheck size={20} />
              </div>

              <span>
                Transparent. Reliable. Citizen First.
              </span>

            </div>

          </div>

          {/* DASHBOARD PREVIEW */}

          <div className="hero-dashboard">

            <div className="dashboard-header">

              <div>
                <h3>City Overview</h3>
                <p>
                  {apiError
                    ? "Statistics currently unavailable"
                    : isLoading
                      ? "Loading live statistics..."
                      : "Live Database Analytics"}
                </p>
              </div>

              <div className="dashboard-status">
                <span></span>
                {apiError
                  ? "Offline"
                  : isLoading
                    ? "Loading"
                    : "Live Data"}
              </div>

            </div>

            {/* REAL DATABASE STATISTICS */}

            <div className="dashboard-stats">

              <div className="stat-card">
                <div className="stat-icon blue">
                  <FileText size={21} />
                </div>

                <div>
                  <h2>
                    {displayValue(statistics?.totalReports)}
                  </h2>
                  <p>Total Reports</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <CheckCircle size={21} />
                </div>

                <div>
                  <h2>
                    {displayValue(statistics?.resolved)}
                  </h2>
                  <p>Resolved</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">
                  <Clock size={21} />
                </div>

                <div>
                  <h2>
                    {displayValue(statistics?.inProgress)}
                  </h2>
                  <p>In Progress</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon red">
                  <AlertTriangle size={21} />
                </div>

                <div>
                  <h2>
                    {displayValue(statistics?.pending)}
                  </h2>
                  <p>Pending</p>
                </div>
              </div>

            </div>

            {/* MAP PREVIEW */}

            <div className="map-preview">

              <div className="map-heading">
                <h4>City Issue Map</h4>
                <span>Illustrative Preview</span>
              </div>

              <div className="map-content">

                <div className="map-grid">

                  <div className="map-road road-one"></div>
                  <div className="map-road road-two"></div>
                  <div className="map-road road-three"></div>

                  <div className="map-marker marker-one">
                    <MapPin size={22} />
                  </div>

                  <div className="map-marker marker-two">
                    <MapPin size={22} />
                  </div>

                  <div className="map-marker marker-three">
                    <MapPin size={22} />
                  </div>

                </div>

              </div>

            </div>

            {/* REAL RECENT ACTIVITY */}

            <div className="recent-activity">

              <div className="activity-heading">
                <h4>Recent Activity</h4>
                <span>
                  {apiError
                    ? "Unavailable"
                    : isLoading
                      ? "Loading"
                      : `${recentComplaints.length} Latest`}
                </span>
              </div>

              {isLoading ? (

                <div className="activity-item">
                  <div className="activity-icon">
                    <Clock size={17} />
                  </div>

                  <div className="activity-info">
                    <h5>Loading complaints...</h5>
                    <p>Please wait</p>
                  </div>

                </div>

              ) : apiError ? (

                <div className="activity-item">
                  <div className="activity-icon">
                    <AlertTriangle size={17} />
                  </div>

                  <div className="activity-info">
                    <h5>Unable to load activity</h5>
                    <p>Please try again later.</p>
                  </div>

                </div>

              ) : recentComplaints.length === 0 ? (

                <div className="activity-item">
                  <div className="activity-icon">
                    <FileText size={17} />
                  </div>

                  <div className="activity-info">
                    <h5>No complaints yet</h5>
                    <p>New complaints will appear here.</p>
                  </div>

                </div>

              ) : (

                recentComplaints.map((complaint) => (

                  <div
                    className="activity-item"
                    key={complaint._id}
                  >

                    <div
                      className={`activity-icon ${
                        complaint.status === "Resolved"
                          ? "green"
                          : ""
                      }`}
                    >
                      {complaint.status === "Resolved" ? (
                        <CheckCircle size={17} />
                      ) : complaint.status === "In Progress" ? (
                        <Clock size={17} />
                      ) : (
                        <AlertTriangle size={17} />
                      )}
                    </div>

                    <div className="activity-info">
                      <h5>
                        {complaint.category || "Civic"} Issue Reported
                      </h5>

                      <p>
                        Reported {formatActivityDate(complaint.createdAt)}
                      </p>
                    </div>

                    <span
                      className={
                        complaint.status === "Resolved"
                          ? "activity-resolved"
                          : "activity-pending"
                      }
                    >
                      {complaint.status}
                    </span>

                  </div>

                ))

              )}

            </div>

          </div>

        </div>

      </section>

      {/* FEATURES SECTION */}

      <section className="features-section" id="features">

        <div className="section-container">

          <div className="section-heading">

            <span className="section-label">
              OUR FEATURES
            </span>

            <h2>
              Everything Your City
              <span> Needs.</span>
            </h2>

            <p>
              Powerful tools designed to improve communication,
              transparency and civic management.
            </p>

          </div>

          <div className="features-grid">

            {features.map((feature, index) => (

              <div className="feature-card" key={index}>

                <div className="feature-icon">
                  {feature.icon}
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <div className="feature-arrow">
                  <ArrowRight size={19} />
                </div>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className="how-section" id="how-it-works">

        <div className="section-container">

          <div className="section-heading">

            <span className="section-label">
              SIMPLE PROCESS
            </span>

            <h2>
              How CivicPulse
              <span> Works.</span>
            </h2>

            <p>
              Reporting and resolving civic problems
              is now easier than ever.
            </p>

          </div>

          <div className="steps-grid">

            {steps.map((step, index) => (

              <div className="step-card" key={index}>

                <div className="step-number">
                  {step.number}
                </div>

                <h3>{step.title}</h3>

                <p>{step.description}</p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ABOUT SECTION */}

      <section className="about-section" id="about">

        <div className="about-container">

          <div className="about-content">

            <span className="section-label">
              ABOUT CIVICPULSE
            </span>

            <h2>
              Your Voice Can
              <span> Change Your City.</span>
            </h2>

            <p>
              CivicPulse is a citizen-focused civic management
              platform that aims to bridge the gap between
              citizens and local authorities.
            </p>

            <p>
              Our mission is to make civic issue reporting
              simple, accessible and transparent through
              technology.
            </p>

            <Link to="/register" className="primary-btn">
              Join CivicPulse
              <ArrowRight size={18} />
            </Link>

          </div>

          <div className="about-visual">

            <div className="about-main-icon">
              <Building2 size={65} />
            </div>

            <div className="about-floating-card">
              <TrendingUp size={24} />

              <div>
                <h4>Better Governance</h4>
                <p>Building smarter communities</p>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* CTA SECTION */}

      <section className="cta-section">

        <div className="cta-container">

          <h2>
            Let's Make Our City
            <span> Better Together.</span>
          </h2>

          <p>
            Be a part of the change. Report issues and
            contribute to a better community.
          </p>

          <Link to="/register" className="cta-button">
            Get Started Today
            <ArrowRight size={18} />
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="footer">

        <div className="footer-container">

          <div className="footer-brand">

            <Link to="/" className="logo">
              <div className="logo-icon">
                <Building2 size={24} />
              </div>

              <span>
                Civic<span className="logo-highlight">Pulse</span>
              </span>
            </Link>

            <p>
              Empowering citizens. Improving communities.
              Building smarter cities.
            </p>

          </div>

          <div className="footer-links">

            <h4>Quick Links</h4>

            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About Us</a>
            <Link to="/complaint-map">Complaint Map</Link>

          </div>

          <div className="footer-links">

            <h4>Account</h4>

            <Link to="/login">Login</Link>
            <Link to="/register">Create Account</Link>

          </div>

        </div>

        <div className="footer-bottom">

          <p>
            © 2026 CivicPulse. All Rights Reserved.
          </p>

          <p>
            Made with ❤️ for Better Communities
          </p>

        </div>

      </footer>

    </div>
  );
}


// MAIN APP ROUTES

function App() {
  return (
    <Routes>

      <Route path="/" element={<HomePage />} />

      <Route
        path="/complaint-map"
        element={<ComplaintMap />}
      />

      <Route path="/login" element={<Login />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/submit-complaint" element={<SubmitComplaint />} />

      <Route path="/my-complaints" element={<MyComplaints />} />

      <Route
        path="/complaint/:id"
        element={<ComplaintDetails />}
      />

      {/* ADMIN PROTECTED ROUTES */}

      <Route element={<ProtectedRoute allowedRole="admin" />}>

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin/complaints/:id"
          element={<AdminComplaintDetails />}
        />

      </Route>

      <Route path="/register" element={<Register />} />

    </Routes>
  );
}

export default App;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  LogOut,
  Plus,
  ClipboardList,
  FileText,
  Clock,
  CheckCircle,
  ArrowRight,
  MapPin,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";

import { apiRequest } from "../utils/api.js";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Fetch Citizen Complaints
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const data = await apiRequest("/complaints/my");

        setComplaints(data.complaints || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  // Statistics
  const total = complaints.length;

  const pending = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  // Status Styling
  const getStatusClass = (status) => {
    if (status === "Pending") return "pending";
    if (status === "In Progress") return "in-progress";
    if (status === "Resolved") return "resolved";
    return "";
  };

  return (
    <div className="citizen-dashboard">

      <style>{`

        .citizen-dashboard {
          min-height: 100vh;
          background: #f4f7fc;
          padding: 30px;
          font-family: Inter, Arial, sans-serif;
          color: #17233d;
        }

        .citizen-dashboard * {
          box-sizing: border-box;
        }

        /* HEADER */

        .citizen-header {
          background: white;
          border: 1px solid #e8edf5;
          border-radius: 15px;
          padding: 17px 25px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          box-shadow: 0 3px 12px rgba(20,40,80,0.04);
        }

        .citizen-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-icon {
          width: 45px;
          height: 45px;
          background: #e9efff;
          color: #3156d8;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
        }

        .citizen-brand h2 {
          margin: 0;
          font-size: 22px;
          color: #1e3a8a;
          font-weight: 800;
        }

        .citizen-brand p {
          margin: 4px 0 0;
          font-size: 11px;
          color: #8b97aa;
        }

        .logout-btn {
          background: #fff0f0;
          color: #dc2626;
          border: 1px solid #fee2e2;
          padding: 11px 17px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          transition: 0.2s;
        }

        .logout-btn:hover {
          background: #dc2626;
          color: white;
        }

        /* WELCOME SECTION */

        .welcome-section {
          margin-top: 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }

        .welcome-section h1 {
          font-size: 27px;
          margin: 0;
          color: #17233d;
          font-weight: 800;
        }

        .welcome-section p {
          color: #8290a5;
          font-size: 13px;
          margin: 9px 0 0;
        }

        .welcome-tag {
          background: #e6f8ee;
          color: #16884c;
          padding: 9px 14px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        /* ACTION BUTTONS */

        .citizen-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 25px;
        }

        .submit-btn,
        .my-complaints-btn {
          border: none;
          padding: 13px 19px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .submit-btn {
          background: #3156d8;
          color: white;
        }

        .submit-btn:hover {
          background: #2344b5;
          transform: translateY(-2px);
        }

        .my-complaints-btn {
          background: white;
          border: 1px solid #dce4f1;
          color: #3156d8;
        }

        .my-complaints-btn:hover {
          background: #edf2ff;
        }

        /* STATISTICS */

        .citizen-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-top: 28px;
        }

        .citizen-stat-card {
          background: white;
          border: 1px solid #e8edf5;
          border-radius: 14px;
          padding: 21px;
          box-shadow: 0 3px 12px rgba(20,40,80,0.04);
          transition: 0.2s;
        }

        .citizen-stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(20,40,80,0.08);
        }

        .stat-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 17px;
        }

        .stat-card-top h3 {
          margin: 0;
          color: #66748a;
          font-size: 12px;
          font-weight: 650;
        }

        .citizen-stat-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 11px;
        }

        .citizen-stat-card h2 {
          font-size: 29px;
          color: #17233d;
          margin: 0;
        }

        .citizen-stat-card p {
          font-size: 11px;
          color: #9aa5b5;
          margin: 8px 0 0;
        }

        .total-stat .citizen-stat-icon {
          background: #e9efff;
          color: #3156d8;
        }

        .pending-stat .citizen-stat-icon {
          background: #fff4df;
          color: #d18a14;
        }

        .progress-stat .citizen-stat-icon {
          background: #e7f3ff;
          color: #2584d8;
        }

        .resolved-stat .citizen-stat-icon {
          background: #e3f9ed;
          color: #16a05b;
        }

        /* RECENT COMPLAINTS */

        .recent-panel {
          background: white;
          border: 1px solid #e7edf5;
          border-radius: 15px;
          padding: 24px;
          margin-top: 28px;
          box-shadow: 0 3px 12px rgba(20,40,80,0.04);
        }

        .recent-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .recent-heading {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .recent-heading-icon {
          width: 39px;
          height: 39px;
          background: #edf2ff;
          color: #3156d8;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .recent-heading h2 {
          margin: 0;
          font-size: 18px;
          color: #17233d;
        }

        .recent-heading p {
          margin: 5px 0 0;
          color: #929db0;
          font-size: 11px;
        }

        .view-all-btn {
          background: #edf2ff;
          color: #3156d8;
          border: none;
          padding: 10px 14px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .view-all-btn:hover {
          background: #3156d8;
          color: white;
        }

        /* COMPLAINT CARD */

        .recent-complaint-card {
          border: 1px solid #e8edf5;
          border-radius: 12px;
          padding: 19px;
          margin-top: 13px;
          transition: 0.2s;
        }

        .recent-complaint-card:hover {
          border-color: #c9d5f5;
          box-shadow: 0 4px 14px rgba(20,40,80,0.05);
        }

        .complaint-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          flex-wrap: wrap;
        }

        .complaint-card-header h3 {
          color: #263653;
          font-size: 14px;
          margin: 0;
        }

        .complaint-status {
          padding: 7px 11px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
        }

        .complaint-status.pending {
          background: #fff4dc;
          color: #c1800b;
        }

        .complaint-status.in-progress {
          background: #e6f2ff;
          color: #2676c7;
        }

        .complaint-status.resolved {
          background: #e1f8eb;
          color: #16884c;
        }

        .complaint-description {
          font-size: 12px;
          line-height: 1.7;
          color: #7d899c;
          margin: 12px 0;
        }

        .complaint-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          color: #8995a8;
          font-size: 11px;
        }

        .complaint-meta span {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .loading-message,
        .empty-message,
        .error-message {
          text-align: center;
          padding: 45px 15px;
          font-size: 13px;
        }

        .loading-message {
          color: #64748b;
        }

        .empty-message {
          color: #8491a5;
        }

        .empty-message h3 {
          color: #334155;
          margin: 12px 0 7px;
        }

        .error-message {
          color: #dc2626;
          background: #fff1f1;
          border-radius: 10px;
        }

        .dashboard-footer {
          text-align: center;
          color: #9aa5b5;
          font-size: 11px;
          margin-top: 28px;
          padding-bottom: 10px;
        }

        /* RESPONSIVE */

        @media (max-width: 1000px) {
          .citizen-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .citizen-dashboard {
            padding: 16px;
          }

          .citizen-header {
            padding: 14px;
          }

          .citizen-brand h2 {
            font-size: 19px;
          }

          .welcome-section h1 {
            font-size: 22px;
          }

          .citizen-actions {
            flex-direction: column;
          }

          .submit-btn,
          .my-complaints-btn {
            justify-content: center;
          }

          .citizen-stats {
            gap: 10px;
          }

          .citizen-stat-card {
            padding: 15px;
          }

          .citizen-stat-card h2 {
            font-size: 24px;
          }

          .stat-card-top h3 {
            font-size: 11px;
          }

          .recent-panel {
            padding: 16px;
          }
        }

      `}</style>

      {/* HEADER */}

      <header className="citizen-header">

        <div className="citizen-brand">

          <div className="brand-icon">
            <LayoutDashboard size={24} />
          </div>

          <div>
            <h2>CivicPulse</h2>
            <p>Citizen Complaint Portal</p>
          </div>

        </div>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          Logout
        </button>

      </header>

      <main>

        {/* WELCOME SECTION */}

        <section className="welcome-section">

          <div>
            <h1>
              Welcome, {user.name || "Citizen"}! 👋
            </h1>

            <p>
              Track and manage your civic complaints from one place.
            </p>
          </div>

          <div className="welcome-tag">
            <ShieldCheck size={15} />
            Citizen Account
          </div>

        </section>

        {/* ACTION BUTTONS */}

        <div className="citizen-actions">

          <button
            className="submit-btn"
            onClick={() => navigate("/submit-complaint")}
          >
            <Plus size={17} />
            Submit New Complaint
          </button>

          <button
            className="my-complaints-btn"
            onClick={() => navigate("/my-complaints")}
          >
            <ClipboardList size={17} />
            My Complaints
          </button>

        </div>

        {/* STATISTICS */}

        <section className="citizen-stats">

          <div className="citizen-stat-card total-stat">

            <div className="stat-card-top">
              <h3>Total Complaints</h3>

              <div className="citizen-stat-icon">
                <FileText size={21} />
              </div>
            </div>

            <h2>{total}</h2>
            <p>All submitted complaints</p>

          </div>

          <div className="citizen-stat-card pending-stat">

            <div className="stat-card-top">
              <h3>Pending</h3>

              <div className="citizen-stat-icon">
                <Clock size={21} />
              </div>
            </div>

            <h2>{pending}</h2>
            <p>Awaiting action</p>

          </div>

          <div className="citizen-stat-card progress-stat">

            <div className="stat-card-top">
              <h3>In Progress</h3>

              <div className="citizen-stat-icon">
                <Activity size={21} />
              </div>
            </div>

            <h2>{inProgress}</h2>
            <p>Currently being processed</p>

          </div>

          <div className="citizen-stat-card resolved-stat">

            <div className="stat-card-top">
              <h3>Resolved</h3>

              <div className="citizen-stat-icon">
                <CheckCircle size={21} />
              </div>
            </div>

            <h2>{resolved}</h2>
            <p>Successfully completed</p>

          </div>

        </section>

        {/* RECENT COMPLAINTS */}

        <section className="recent-panel">

          <div className="recent-header">

            <div className="recent-heading">

              <div className="recent-heading-icon">
                <MessageSquare size={19} />
              </div>

              <div>
                <h2>Recent Complaints</h2>
                <p>Track the latest updates on your complaints.</p>
              </div>

            </div>

            <button
              className="view-all-btn"
              onClick={() => navigate("/my-complaints")}
            >
              View All
              <ArrowRight size={14} />
            </button>

          </div>

          {loading && (

            <div className="loading-message">
              <LoaderCircle
                size={27}
                style={{ marginBottom: 10 }}
              />
              <p>Loading your complaints...</p>
            </div>

          )}

          {error && (

            <div className="error-message">
              <AlertCircle
                size={18}
                style={{ marginRight: 7, verticalAlign: "middle" }}
              />
              {error}
            </div>

          )}

          {!loading && !error && complaints.length === 0 && (

            <div className="empty-message">
              <FileText size={35} />
              <h3>No Complaints Yet</h3>
              <p>
                You haven't submitted any complaints.
                Submit your first complaint to get started.
              </p>
            </div>

          )}

          {!loading &&
            !error &&
            complaints.slice(0, 3).map((complaint) => (

              <div
                className="recent-complaint-card"
                key={complaint._id}
              >

                <div className="complaint-card-header">

                  <h3>{complaint.title}</h3>

                  <span
                    className={`complaint-status ${getStatusClass(
                      complaint.status
                    )}`}
                  >
                    {complaint.status}
                  </span>

                </div>

                <p className="complaint-description">
                  {complaint.description}
                </p>

                <div className="complaint-meta">

                  <span>
                    <FileText size={13} />
                    {complaint.category}
                  </span>

                  <span>
                    <MapPin size={13} />
                    {complaint.location}
                  </span>

                  <span>
                    <CalendarDays size={13} />
                    {complaint.createdAt
                      ? new Date(
                          complaint.createdAt
                        ).toLocaleDateString("en-IN")
                      : "Date unavailable"}
                  </span>

                </div>

              </div>

            ))}

        </section>

      </main>

      {/* FOOTER */}

      <footer className="dashboard-footer">
        © {new Date().getFullYear()} CivicPulse. Citizen Complaint Management System.
      </footer>

    </div>
  );
}

export default Dashboard;
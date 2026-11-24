import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          `http://localhost:5000/api/complaints/${id}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch complaint");
        }

        setComplaint(data.complaint);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id, navigate]);

  const getStatusColor = (status) => {
    if (status === "Resolved") {
      return { background: "#dcfce7", color: "#166534" };
    }

    if (status === "In Progress") {
      return { background: "#dbeafe", color: "#1d4ed8" };
    }

    return { background: "#fef3c7", color: "#92400e" };
  };

  if (loading) {
    return <h2 style={{ textAlign: "center" }}>Loading complaint...</h2>;
  }

  if (error || !complaint) {
    return (
      <div style={styles.container}>
        <h2>Complaint Not Found</h2>
        <p>{error || "Unable to find this complaint."}</p>
        <button onClick={() => navigate("/my-complaints")}>
          Back to My Complaints
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>

        <Link to="/my-complaints" style={styles.backLink}>
          ← Back to My Complaints
        </Link>

        <h1 style={styles.heading}>Complaint Details</h1>

        <div style={styles.card}>

          <div style={styles.header}>
            <h2>{complaint.title}</h2>

            <span
              style={{
                ...styles.status,
                ...getStatusColor(complaint.status),
              }}
            >
              {complaint.status}
            </span>
          </div>

          <hr />

          <div style={styles.info}>
            <p><strong>Complaint ID:</strong></p>
            <p style={styles.id}>{complaint._id}</p>
          </div>

          <div style={styles.info}>
            <p><strong>Category:</strong></p>
            <p>{complaint.category}</p>
          </div>

          <div style={styles.info}>
            <p><strong>Location:</strong></p>
            <p>{complaint.location}</p>
          </div>

          <div style={styles.info}>
            <p><strong>Description:</strong></p>
            <p>{complaint.description}</p>
          </div>

          <div style={styles.info}>
            <p><strong>Submitted On:</strong></p>
            <p>
              {new Date(complaint.createdAt).toLocaleString("en-IN")}
            </p>
          </div>

          <hr />

          <h3 style={styles.trackingHeading}>Complaint Status Tracking</h3>

          <div style={styles.timeline}>
            <div style={styles.timelineItem}>
              <span style={styles.timelineDot}>✓</span>
              <div>
                <strong>Complaint Submitted</strong>
                <p>Your complaint has been successfully registered.</p>
              </div>
            </div>

            <div style={styles.timelineItem}>
              <span
                style={{
                  ...styles.timelineDot,
                  background:
                    complaint.status === "Pending" ? "#f59e0b" : "#2563eb",
                }}
              >
                {complaint.status === "Pending" ? "●" : "✓"}
              </span>
              <div>
                <strong>
                  {complaint.status === "Pending"
                    ? "Pending Review"
                    : "In Progress"}
                </strong>
                <p>
                  {complaint.status === "Pending"
                    ? "Your complaint is waiting for review."
                    : "Your complaint is being processed."}
                </p>
              </div>
            </div>

            <div style={styles.timelineItem}>
              <span
                style={{
                  ...styles.timelineDot,
                  background:
                    complaint.status === "Resolved" ? "#16a34a" : "#94a3b8",
                }}
              >
                {complaint.status === "Resolved" ? "✓" : "○"}
              </span>
              <div>
                <strong>Complaint Resolved</strong>
                <p>
                  {complaint.status === "Resolved"
                    ? "Your complaint has been resolved."
                    : "This step is not completed yet."}
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#f4f7fb",
    padding: "35px 20px",
    fontFamily: "Arial, sans-serif",
  },

  content: {
    maxWidth: "850px",
    margin: "auto",
  },

  backLink: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: "bold",
  },

  heading: {
    color: "#1e3a8a",
    marginTop: "25px",
    marginBottom: "25px",
  },

  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
  },

  status: {
    padding: "8px 15px",
    borderRadius: "20px",
    fontWeight: "bold",
    fontSize: "13px",
  },

  info: {
    margin: "22px 0",
    lineHeight: "1.5",
  },

  id: {
    color: "#64748b",
    wordBreak: "break-all",
  },

  trackingHeading: {
    color: "#1e3a8a",
    marginTop: "25px",
  },

  timeline: {
    marginTop: "25px",
  },

  timelineItem: {
    display: "flex",
    gap: "15px",
    marginBottom: "25px",
    alignItems: "flex-start",
  },

  timelineDot: {
    minWidth: "30px",
    height: "30px",
    borderRadius: "50%",
    background: "#16a34a",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
  },
};

export default ComplaintDetails;
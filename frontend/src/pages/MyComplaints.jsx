import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function MyComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/complaints/my",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch complaints");
        }

        setComplaints(data.complaints || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [navigate]);

  return (
    <div style={styles.container}>
      <div style={styles.content}>

        <Link to="/dashboard" style={styles.backLink}>
          ← Back to Dashboard
        </Link>

        <h1 style={styles.heading}>My Complaints</h1>

        <p style={styles.subtitle}>
          View and track all your submitted civic complaints.
        </p>

        {loading && <p>Loading complaints...</p>}

        {error && <p style={styles.error}>{error}</p>}

        {!loading && !error && complaints.length === 0 && (
          <div style={styles.empty}>
            <h3>No Complaints Found</h3>
            <p>You have not submitted any complaints yet.</p>

            <button
              style={styles.button}
              onClick={() => navigate("/submit-complaint")}
            >
              Submit Your First Complaint
            </button>
          </div>
        )}

        {!loading && !error && complaints.map((complaint) => (
          <div key={complaint._id} style={styles.card}>

            <div style={styles.cardHeader}>
              <h3>{complaint.title}</h3>

              <span
                style={{
                  ...styles.status,
                  background:
                    complaint.status === "Resolved"
                      ? "#dcfce7"
                      : complaint.status === "In Progress"
                      ? "#dbeafe"
                      : "#fef3c7",
                  color:
                    complaint.status === "Resolved"
                      ? "#166534"
                      : complaint.status === "In Progress"
                      ? "#1d4ed8"
                      : "#92400e",
                }}
              >
                {complaint.status}
              </span>
            </div>

            <p style={styles.description}>
              {complaint.description}
            </p>

            <p>
              <strong>Category:</strong> {complaint.category}
            </p>

            <p>
              <strong>Location:</strong> {complaint.location}
            </p>

            <p style={styles.date}>
              Submitted on:{" "}
              {new Date(complaint.createdAt).toLocaleDateString("en-IN")}
            </p>

            <p style={styles.id}>
              Complaint ID: {complaint._id}
            </p>

            <button
              style={styles.detailsButton}
              onClick={() => navigate(`/complaint/${complaint._id}`)}
            >
              View Details →
            </button>

          </div>
        ))}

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
  },

  subtitle: {
    color: "#64748b",
    marginBottom: "30px",
  },

  card: {
    background: "#fff",
    padding: "22px",
    borderRadius: "12px",
    marginBottom: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },

  status: {
    padding: "7px 13px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "bold",
  },

  description: {
    color: "#475569",
    lineHeight: "1.6",
  },

  date: {
    color: "#64748b",
    fontSize: "14px",
  },

  id: {
    color: "#94a3b8",
    fontSize: "12px",
    wordBreak: "break-all",
  },

  detailsButton: {
    background: "#2563eb",
    color: "#fff",
    padding: "11px 18px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    marginTop: "10px",
  },

  error: {
    color: "red",
  },

  empty: {
    background: "#fff",
    padding: "35px",
    borderRadius: "12px",
    textAlign: "center",
  },

  button: {
    background: "#2563eb",
    color: "#fff",
    padding: "12px 20px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginTop: "15px",
  },
};

export default MyComplaints;
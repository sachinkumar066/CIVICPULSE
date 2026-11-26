import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest(`/complaints/${id}`);

        setComplaint(data.complaint);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id]);

  const getStatusColor = (status) => {
    switch (status) {
      case "Resolved":
        return {
          background: "#dcfce7",
          color: "#166534",
        };

      case "In Progress":
        return {
          background: "#dbeafe",
          color: "#1d4ed8",
        };

      default:
        return {
          background: "#fef3c7",
          color: "#92400e",
        };
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <h2>Loading complaint...</h2>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div style={styles.container}>
        <div style={styles.content}>
          <h2>Complaint Not Found</h2>

          <p>{error || "Unable to find this complaint."}</p>

          <button
            style={styles.backButton}
            onClick={() => navigate("/my-complaints")}
          >
            Back to My Complaints
          </button>
        </div>
      </div>
    );
  }

  // Status History
  const history = [...(complaint.statusHistory || [])].sort(
    (a, b) => new Date(a.updatedAt) - new Date(b.updatedAt)
  );

  // Admin Remarks
  const remarks = [...(complaint.adminRemarks || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div style={styles.container}>
      <div style={styles.content}>

        <Link to="/my-complaints" style={styles.backLink}>
          ← Back to My Complaints
        </Link>

        <h1 style={styles.heading}>Complaint Details</h1>

        {/* COMPLAINT INFORMATION */}

        <div style={styles.card}>

          <div style={styles.header}>
            <h2 style={styles.title}>{complaint.title}</h2>

            <span
              style={{
                ...styles.status,
                ...getStatusColor(complaint.status),
              }}
            >
              {complaint.status}
            </span>
          </div>

          <hr style={styles.divider} />

          <div style={styles.info}>
            <strong>Complaint ID</strong>
            <p style={styles.id}>{complaint._id}</p>
          </div>

          <div style={styles.info}>
            <strong>Category</strong>
            <p>{complaint.category}</p>
          </div>

          <div style={styles.info}>
            <strong>Location</strong>
            <p>{complaint.location}</p>
          </div>

          <div style={styles.info}>
            <strong>Description</strong>
            <p>{complaint.description}</p>
          </div>

          <div style={styles.info}>
            <strong>Submitted On</strong>
            <p>{formatDate(complaint.createdAt)}</p>
          </div>

          <div style={styles.info}>
            <strong>Last Updated</strong>
            <p>{formatDate(complaint.updatedAt)}</p>
          </div>

        </div>

        {/* STATUS HISTORY */}

        <div style={styles.card}>

          <h2 style={styles.sectionHeading}>
            Complaint Status History
          </h2>

          {history.length > 0 ? (

            <div style={styles.timeline}>

              {history.map((item, index) => (

                <div key={item._id || index} style={styles.timelineItem}>

                  <div style={styles.timelineMarker}>
                    <span style={styles.timelineDot}>✓</span>

                    {index !== history.length - 1 && (
                      <div style={styles.timelineLine}></div>
                    )}
                  </div>

                  <div style={styles.timelineContent}>

                    <div style={styles.historyHeader}>
                      <span
                        style={{
                          ...styles.historyStatus,
                          ...getStatusColor(item.status),
                        }}
                      >
                        {item.status}
                      </span>

                      <span style={styles.date}>
                        {formatDate(item.updatedAt)}
                      </span>
                    </div>

                    <p style={styles.note}>
                      {item.note || `Status changed to ${item.status}`}
                    </p>

                    {item.updatedBy?.name && (
                      <p style={styles.adminName}>
                        Updated by: {item.updatedBy.name}
                      </p>
                    )}

                  </div>

                </div>

              ))}

            </div>

          ) : (

            <div style={styles.empty}>
              <p>No status history available yet.</p>
              <small>
                Status updates will appear here when the complaint is updated.
              </small>
            </div>

          )}

        </div>

        {/* ADMIN REMARKS */}

        <div style={styles.card}>

          <h2 style={styles.sectionHeading}>
            Admin Remarks & Updates
          </h2>

          {remarks.length > 0 ? (

            <div>

              {remarks.map((remark, index) => (

                <div
                  key={remark._id || index}
                  style={styles.remarkCard}
                >

                  <div style={styles.remarkHeader}>
                    <strong>Admin Update</strong>

                    <span style={styles.date}>
                      {formatDate(remark.createdAt)}
                    </span>
                  </div>

                  <p style={styles.remarkMessage}>
                    {remark.message}
                  </p>

                  {remark.admin?.name && (
                    <small style={styles.adminName}>
                      Posted by: {remark.admin.name}
                    </small>
                  )}

                </div>

              ))}

            </div>

          ) : (

            <div style={styles.empty}>
              <p>No admin remarks available yet.</p>
              <small>
                Admin updates will appear here.
              </small>
            </div>

          )}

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

  center: {
    minHeight: "60vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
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
    marginBottom: "25px",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
  },

  title: {
    color: "#1e293b",
    margin: 0,
  },

  status: {
    padding: "8px 15px",
    borderRadius: "20px",
    fontWeight: "bold",
    fontSize: "13px",
  },

  divider: {
    border: "none",
    borderTop: "1px solid #e2e8f0",
    margin: "20px 0",
  },

  info: {
    margin: "22px 0",
    lineHeight: "1.5",
  },

  id: {
    color: "#64748b",
    wordBreak: "break-all",
  },

  sectionHeading: {
    color: "#1e3a8a",
    marginTop: 0,
    marginBottom: "25px",
  },

  timeline: {
    marginTop: "15px",
  },

  timelineItem: {
    display: "flex",
    gap: "15px",
    marginBottom: "20px",
  },

  timelineMarker: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },

  timelineDot: {
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    background: "#16a34a",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
  },

  timelineLine: {
    width: "2px",
    flex: 1,
    minHeight: "35px",
    background: "#cbd5e1",
  },

  timelineContent: {
    flex: 1,
    paddingBottom: "15px",
  },

  historyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
  },

  historyStatus: {
    padding: "6px 12px",
    borderRadius: "15px",
    fontWeight: "bold",
    fontSize: "13px",
  },

  date: {
    color: "#64748b",
    fontSize: "12px",
  },

  note: {
    color: "#334155",
    lineHeight: "1.6",
    marginTop: "12px",
  },

  adminName: {
    color: "#64748b",
  },

  empty: {
    background: "#f8fafc",
    padding: "20px",
    borderRadius: "8px",
    color: "#64748b",
  },

  remarkCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "18px",
    marginBottom: "15px",
  },

  remarkHeader: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "10px",
    color: "#1e3a8a",
  },

  remarkMessage: {
    color: "#334155",
    lineHeight: "1.7",
    marginTop: "15px",
  },

  backButton: {
    background: "#2563eb",
    color: "#fff",
    padding: "10px 18px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

export default ComplaintDetails;
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

function AdminComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [newStatus, setNewStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [remark, setRemark] = useState("");

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [addingRemark, setAddingRemark] = useState(false);

  // Format date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  // Fetch complaint details
  const fetchComplaint = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(`/complaints/admin/${id}`);

      setComplaint(data.complaint);
      setNewStatus(data.complaint.status);

    } catch (err) {
      setError(err.message || "Failed to load complaint details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  // Update complaint status
  const handleStatusUpdate = async (e) => {
    e.preventDefault();

    try {
      setUpdatingStatus(true);
      setError("");

      const data = await apiRequest(`/complaints/${id}/status`, {
        method: "PATCH",
        body: {
          status: newStatus,
          note: statusNote.trim()
        }
      });

      setComplaint(data.complaint);
      setStatusNote("");

      alert("Complaint status updated successfully!");

    } catch (err) {
      setError(err.message || "Status update failed");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Add admin remark
  const handleAddRemark = async (e) => {
    e.preventDefault();

    if (!remark.trim()) {
      setError("Please enter a remark.");
      return;
    }

    try {
      setAddingRemark(true);
      setError("");

      const data = await apiRequest(`/complaints/${id}/remarks`, {
        method: "POST",
        body: {
          message: remark.trim()
        }
      });

      setComplaint(data.complaint);
      setRemark("");

      alert("Admin remark added successfully!");

    } catch (err) {
      setError(err.message || "Failed to add remark");
    } finally {
      setAddingRemark(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Resolved":
        return "#15803d";
      case "In Progress":
        return "#d97706";
      default:
        return "#dc2626";
    }
  };

  const styles = {
    page: {
      maxWidth: "1100px",
      margin: "30px auto",
      padding: "20px",
      fontFamily: "Arial, sans-serif",
      color: "#1f2937"
    },
    card: {
      background: "#ffffff",
      padding: "24px",
      borderRadius: "12px",
      marginBottom: "22px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
    },
    heading: {
      fontSize: "22px",
      marginBottom: "20px",
      color: "#1e3a8a"
    },
    label: {
      fontWeight: "bold",
      display: "block",
      marginBottom: "6px"
    },
    input: {
      width: "100%",
      padding: "11px",
      border: "1px solid #d1d5db",
      borderRadius: "7px",
      marginBottom: "15px",
      boxSizing: "border-box",
      fontSize: "14px"
    },
    button: {
      padding: "11px 20px",
      background: "#2563eb",
      color: "#ffffff",
      border: "none",
      borderRadius: "7px",
      cursor: "pointer",
      fontWeight: "bold"
    },
    timelineItem: {
      borderLeft: "3px solid #2563eb",
      paddingLeft: "18px",
      marginBottom: "22px",
      position: "relative"
    },
    muted: {
      color: "#6b7280",
      fontSize: "14px"
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "50px", textAlign: "center" }}>
        Loading complaint details...
      </div>
    );
  }

  if (!complaint) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Complaint Not Found</h2>
        <p>{error || "Unable to find this complaint."}</p>

        <button
          style={styles.button}
          onClick={() => navigate("/admin-dashboard")}
        >
          Back to Admin Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>

      {/* Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "25px"
      }}>
        <h1 style={{ color: "#1e3a8a", margin: 0 }}>
          Admin Complaint Details
        </h1>

        <button
          style={styles.button}
          onClick={() => navigate("/admin-dashboard")}
        >
          Back to Dashboard
        </button>
      </div>

      {error && (
        <div style={{
          background: "#fee2e2",
          color: "#991b1b",
          padding: "12px",
          borderRadius: "7px",
          marginBottom: "20px"
        }}>
          {error}
        </div>
      )}

      {/* Complaint Information */}
      <div style={styles.card}>
        <h2 style={styles.heading}>Complaint Information</h2>

        <p><strong>Title:</strong> {complaint.title}</p>

        <p>
          <strong>Description:</strong> {complaint.description}
        </p>

        <p><strong>Category:</strong> {complaint.category}</p>

        <p><strong>Location:</strong> {complaint.location}</p>

        <p>
          <strong>Current Status:</strong>{" "}
          <span style={{
            color: getStatusColor(complaint.status),
            fontWeight: "bold"
          }}>
            {complaint.status}
          </span>
        </p>

        <p>
          <strong>Submitted On:</strong>{" "}
          {formatDate(complaint.createdAt)}
        </p>

        <p>
          <strong>Last Updated:</strong>{" "}
          {formatDate(complaint.updatedAt)}
        </p>

        <p style={{ wordBreak: "break-all" }}>
          <strong>Complaint ID:</strong> {complaint._id}
        </p>
      </div>

      {/* Citizen Information */}
      <div style={styles.card}>
        <h2 style={styles.heading}>Citizen Information</h2>

        <p>
          <strong>Name:</strong>{" "}
          {complaint.user?.name || "Not available"}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          {complaint.user?.email || "Not available"}
        </p>

        <p>
          <strong>Phone:</strong>{" "}
          {complaint.user?.phone || "Not available"}
        </p>
      </div>

      {/* Update Status */}
      <div style={styles.card}>
        <h2 style={styles.heading}>Update Complaint Status</h2>

        <form onSubmit={handleStatusUpdate}>
          <label style={styles.label}>Select New Status</label>

          <select
            style={styles.input}
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            required
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <label style={styles.label}>
            Admin Note (Optional)
          </label>

          <textarea
            style={{ ...styles.input, minHeight: "90px" }}
            placeholder="Enter reason for status update..."
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
          />

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: updatingStatus ? 0.6 : 1
            }}
            disabled={updatingStatus || newStatus === complaint.status}
          >
            {updatingStatus ? "Updating..." : "Update Status"}
          </button>
        </form>
      </div>

      {/* Status History */}
      <div style={styles.card}>
        <h2 style={styles.heading}>Status History Timeline</h2>

        {complaint.statusHistory?.length > 0 ? (
          complaint.statusHistory.map((item, index) => (
            <div key={index} style={styles.timelineItem}>
              <h3 style={{
                margin: "0 0 8px",
                color: getStatusColor(item.status)
              }}>
                {item.status}
              </h3>

              <p style={styles.muted}>
                {formatDate(item.updatedAt)}
              </p>

              <p>
                <strong>Updated By:</strong>{" "}
                {item.updatedBy?.name || "Unknown"}
              </p>

              <p>
                <strong>Note:</strong>{" "}
                {item.note || "No note provided"}
              </p>
            </div>
          ))
        ) : (
          <p style={styles.muted}>No status history available.</p>
        )}
      </div>

      {/* Add Admin Remark */}
      <div style={styles.card}>
        <h2 style={styles.heading}>Add Admin Remark</h2>

        <form onSubmit={handleAddRemark}>
          <label style={styles.label}>Your Remark</label>

          <textarea
            style={{ ...styles.input, minHeight: "100px" }}
            placeholder="Write an update or remark for this complaint..."
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            required
          />

          <button
            type="submit"
            style={{
              ...styles.button,
              opacity: addingRemark ? 0.6 : 1
            }}
            disabled={addingRemark}
          >
            {addingRemark ? "Adding..." : "Add Remark"}
          </button>
        </form>
      </div>

      {/* Previous Admin Remarks */}
      <div style={styles.card}>
        <h2 style={styles.heading}>Admin Remarks History</h2>

        {complaint.adminRemarks?.length > 0 ? (
          complaint.adminRemarks.map((item, index) => (
            <div
              key={index}
              style={{
                background: "#f3f4f6",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "12px"
              }}
            >
              <p>{item.message}</p>

              <p style={styles.muted}>
                Added by: {item.admin?.name || "Admin"}
              </p>

              <p style={styles.muted}>
                {formatDate(item.createdAt)}
              </p>
            </div>
          ))
        ) : (
          <p style={styles.muted}>No admin remarks added yet.</p>
        )}
      </div>

    </div>
  );
}

export default AdminComplaintDetails;
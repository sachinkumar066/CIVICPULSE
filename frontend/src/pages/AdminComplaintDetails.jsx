import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  MapPin,
  User,
  Mail,
  Phone,
  CalendarDays,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Send,
  RefreshCw,
  ShieldCheck
} from "lucide-react";

import { apiRequest } from "../utils/api.js";
import "./AdminComplaintDetails.css";

function AdminComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newStatus, setNewStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [remark, setRemark] = useState("");

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [addingRemark, setAddingRemark] = useState(false);

  // Format date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  // Fetch complaint details
  useEffect(() => {
    let isMounted = true;

    const loadComplaint = async () => {
      try {
        const data = await apiRequest(`/complaints/admin/${id}`);

        if (!data?.success || !data?.complaint) {
          throw new Error("Unable to load complaint details.");
        }

        if (isMounted) {
          setComplaint(data.complaint);
          setNewStatus(data.complaint.status);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load complaint.");
          setComplaint(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadComplaint();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Update complaint status
  const handleStatusUpdate = async (e) => {
    e.preventDefault();

    if (newStatus === complaint?.status) return;

    try {
      setUpdatingStatus(true);
      setError("");
      setSuccess("");

      const data = await apiRequest(`/complaints/${id}/status`, {
        method: "PATCH",
        body: {
          status: newStatus,
          note: statusNote.trim()
        }
      });

      setComplaint(data.complaint);
      setNewStatus(data.complaint.status);
      setStatusNote("");

      setSuccess("Complaint status updated successfully!");
    } catch (err) {
      setError(err.message || "Status update failed.");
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
      setSuccess("");

      const data = await apiRequest(`/complaints/${id}/remarks`, {
        method: "POST",
        body: {
          message: remark.trim()
        }
      });

      setComplaint(data.complaint);
      setRemark("");

      setSuccess("Admin remark added successfully!");
    } catch (err) {
      setError(err.message || "Failed to add remark.");
    } finally {
      setAddingRemark(false);
    }
  };

  // Status CSS class
  const getStatusClass = (status) => {
    if (status === "Resolved") return "resolved";
    if (status === "In Progress") return "progress";
    return "pending";
  };

  // Loading screen
  if (loading) {
    return (
      <div className="admin-details-page">
        <div className="admin-loading">
          <RefreshCw className="loading-icon" size={38} />
          <h3>Loading Complaint Details...</h3>
          <p>Please wait while we fetch the information.</p>
        </div>
      </div>
    );
  }

  // Complaint not found
  if (!complaint) {
    return (
      <div className="admin-details-page">
        <div className="admin-error-page">
          <div className="error-icon">
            <AlertCircle size={42} />
          </div>

          <h2>Complaint Not Found</h2>
          <p>{error || "Unable to find this complaint."}</p>

          <button
            type="button"
            className="primary-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-details-page">
      <header className="details-header">
        <div className="header-left">
          <div className="header-icon">
            <ShieldCheck size={26} />
          </div>

          <div>
            <h1>Complaint Management</h1>
            <p>Admin Control Panel / Complaint Details</p>
          </div>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/admin-dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </header>

      <main className="details-container">
        <div className="page-title">
          <div>
            <span className="eyebrow">COMPLAINT OVERVIEW</span>
            <h2>Complaint Details</h2>
            <p>Review and manage citizen complaint information.</p>
          </div>

          <span className={`status-badge ${getStatusClass(complaint.status)}`}>
            {complaint.status}
          </span>
        </div>

        {error && (
          <div className="notification error-notification">
            <AlertCircle size={19} />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Close error notification"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="notification success-notification">
            <CheckCircle size={19} />
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Close success notification"
            >
              ×
            </button>
          </div>
        )}

        {/* Complaint Information */}
        <section className="details-card">
          <div className="card-heading">
            <div className="heading-icon blue-icon">
              <FileText size={21} />
            </div>

            <div>
              <h3>Complaint Information</h3>
              <p>Basic information about the reported issue.</p>
            </div>
          </div>

          <div className="information-grid">
            <div className="info-item full-width">
              <span>Complaint Title</span>
              <h4>{complaint.title || "Not available"}</h4>
            </div>

            <div className="info-item full-width">
              <span>Description</span>
              <p>
                {complaint.description || "No description provided."}
              </p>
            </div>

            <div className="info-item">
              <span>Category</span>
              <h4>{complaint.category || "Not available"}</h4>
            </div>

            <div className="info-item">
              <span>Location</span>
              <h4 className="icon-text">
                <MapPin size={17} />
                {complaint.location || "Not available"}
              </h4>
            </div>

            <div className="info-item">
              <span>Submitted On</span>
              <h4 className="icon-text">
                <CalendarDays size={17} />
                {formatDate(complaint.createdAt)}
              </h4>
            </div>

            <div className="info-item">
              <span>Last Updated</span>
              <h4 className="icon-text">
                <Clock size={17} />
                {formatDate(complaint.updatedAt)}
              </h4>
            </div>

            <div className="info-item full-width">
              <span>Complaint ID</span>
              <p className="complaint-id">{complaint._id}</p>
            </div>
          </div>
        </section>

        {/* Citizen Information */}
        <section className="details-card">
          <div className="card-heading">
            <div className="heading-icon green-icon">
              <User size={21} />
            </div>

            <div>
              <h3>Citizen Information</h3>
              <p>Details of the citizen who submitted this complaint.</p>
            </div>
          </div>

          <div className="citizen-grid">
            <div className="citizen-item">
              <div className="citizen-icon">
                <User size={20} />
              </div>

              <div>
                <span>Citizen Name</span>
                <h4>{complaint.user?.name || "Not available"}</h4>
              </div>
            </div>

            <div className="citizen-item">
              <div className="citizen-icon">
                <Mail size={20} />
              </div>

              <div>
                <span>Email Address</span>
                <h4>{complaint.user?.email || "Not available"}</h4>
              </div>
            </div>

            <div className="citizen-item">
              <div className="citizen-icon">
                <Phone size={20} />
              </div>

              <div>
                <span>Phone Number</span>
                <h4>{complaint.user?.phone || "Not available"}</h4>
              </div>
            </div>
          </div>
        </section>

        {/* Update Complaint Status */}
        <section className="details-card">
          <div className="card-heading">
            <div className="heading-icon orange-icon">
              <RefreshCw size={21} />
            </div>

            <div>
              <h3>Update Complaint Status</h3>
              <p>Change the current status and add an update note.</p>
            </div>
          </div>

          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label htmlFor="complaint-status">
                Select New Status
              </label>

              <select
                id="complaint-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                required
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status-note">
                Admin Note (Optional)
              </label>

              <textarea
                id="status-note"
                placeholder="Enter details about the status update..."
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                rows="4"
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={
                updatingStatus ||
                newStatus === complaint.status
              }
            >
              {updatingStatus ? (
                <>
                  <RefreshCw size={17} className="loading-icon" />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle size={17} />
                  Update Status
                </>
              )}
            </button>
          </form>
        </section>

        {/* Status History */}
        <section className="details-card">
          <div className="card-heading">
            <div className="heading-icon purple-icon">
              <Clock size={21} />
            </div>

            <div>
              <h3>Status History Timeline</h3>
              <p>Track every status update made by administrators.</p>
            </div>
          </div>

          {complaint.statusHistory?.length > 0 ? (
            <div className="timeline">
              {[...complaint.statusHistory].reverse().map((item, index) => (
                <div
                  className="timeline-item"
                  key={item._id || index}
                >
                  <div
                    className={`timeline-dot ${getStatusClass(item.status)}`}
                  >
                    <CheckCircle size={15} />
                  </div>

                  <div className="timeline-content">
                    <div className="timeline-top">
                      <h4>{item.status}</h4>
                      <span>{formatDate(item.updatedAt)}</span>
                    </div>

                    <p>
                      <strong>Updated By:</strong>{" "}
                      {item.updatedBy?.name || "Unknown"}
                    </p>

                    <p>
                      <strong>Note:</strong>{" "}
                      {item.note || "No note provided"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">
              No status history available.
            </p>
          )}
        </section>

        {/* Add Admin Remark */}
        <section className="details-card">
          <div className="card-heading">
            <div className="heading-icon blue-icon">
              <MessageSquare size={21} />
            </div>

            <div>
              <h3>Add Admin Remark</h3>
              <p>Write an update or instruction for this complaint.</p>
            </div>
          </div>

          <form onSubmit={handleAddRemark}>
            <div className="form-group">
              <label htmlFor="admin-remark">Your Remark</label>

              <textarea
                id="admin-remark"
                placeholder="Write your remark here..."
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                rows="4"
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={addingRemark}
            >
              {addingRemark ? (
                <>
                  <RefreshCw size={17} className="loading-icon" />
                  Adding...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Add Remark
                </>
              )}
            </button>
          </form>
        </section>

        {/* Admin Remarks History */}
        <section className="details-card">
          <div className="card-heading">
            <div className="heading-icon green-icon">
              <MessageSquare size={21} />
            </div>

            <div>
              <h3>Admin Remarks History</h3>
              <p>Previously added remarks and administrator information.</p>
            </div>
          </div>

          {complaint.adminRemarks?.length > 0 ? (
            <div className="remarks-list">
              {[...complaint.adminRemarks].reverse().map((item, index) => (
                <div
                  className="remark-item"
                  key={item._id || index}
                >
                  <div className="remark-icon">
                    <MessageSquare size={19} />
                  </div>

                  <div className="remark-content">
                    <p>{item.message}</p>

                    <div className="remark-meta">
                      <span>
                        <User size={14} />
                        {item.admin?.name || "Admin"}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">
              No admin remarks added yet.
            </p>
          )}
        </section>
      </main>

      <footer className="admin-footer">
        CivicPulse Admin Panel · Complaint Management System
      </footer>
    </div>
  );
}

export default AdminComplaintDetails;
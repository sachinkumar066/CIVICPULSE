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

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  // Fetch complaint
  const fetchComplaint = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest(`/complaints/admin/${id}`);

      setComplaint(data.complaint);
      setNewStatus(data.complaint.status);

    } catch (err) {
      setError(err.message || "Failed to load complaint");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  // Update status
  const handleStatusUpdate = async (e) => {
    e.preventDefault();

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
      setStatusNote("");
      setSuccess("Complaint status updated successfully!");

    } catch (err) {
      setError(err.message || "Status update failed");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Add remark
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
      setError(err.message || "Failed to add remark");
    } finally {
      setAddingRemark(false);
    }
  };

  // Status badge
  const getStatusClass = (status) => {
    if (status === "Resolved") return "resolved";
    if (status === "In Progress") return "progress";
    return "pending";
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <RefreshCw className="loading-icon" size={35} />
        <h3>Loading Complaint Details...</h3>
        <p>Please wait while we fetch the information.</p>

        <style>{styles}</style>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="admin-error-page">
        <AlertCircle size={45} />
        <h2>Complaint Not Found</h2>
        <p>{error || "Unable to find this complaint."}</p>

        <button
          className="primary-button"
          onClick={() => navigate("/admin-dashboard")}
        >
          Back to Dashboard
        </button>

        <style>{styles}</style>
      </div>
    );
  }

  return (
    <div className="admin-details-page">

      <style>{styles}</style>

      {/* Header */}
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
          className="back-button"
          onClick={() => navigate("/admin-dashboard")}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>
      </header>

      <main className="details-container">

        {/* Page Title */}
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

        {/* Notifications */}
        {error && (
          <div className="notification error-notification">
            <AlertCircle size={19} />
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {success && (
          <div className="notification success-notification">
            <CheckCircle size={19} />
            {success}
            <button onClick={() => setSuccess("")}>×</button>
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
              <h4>{complaint.title}</h4>
            </div>

            <div className="info-item full-width">
              <span>Description</span>
              <p>{complaint.description}</p>
            </div>

            <div className="info-item">
              <span>Category</span>
              <h4>{complaint.category}</h4>
            </div>

            <div className="info-item">
              <span>Location</span>
              <h4 className="icon-text">
                <MapPin size={17} />
                {complaint.location}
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

        {/* Update Status */}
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
              <label>Select New Status</label>

              <select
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
              <label>Admin Note (Optional)</label>

              <textarea
                placeholder="Enter details about the status update..."
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                rows="4"
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={updatingStatus || newStatus === complaint.status}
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

              {[...complaint.statusHistory]
                .reverse()
                .map((item, index) => (

                  <div className="timeline-item" key={index}>

                    <div className={`timeline-dot ${getStatusClass(item.status)}`}>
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
            <p className="empty-message">No status history available.</p>
          )}
        </section>

        {/* Add Remark */}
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
              <label>Your Remark</label>

              <textarea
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

        {/* Remarks History */}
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

              {[...complaint.adminRemarks]
                .reverse()
                .map((item, index) => (

                  <div className="remark-item" key={index}>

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
            <p className="empty-message">No admin remarks added yet.</p>
          )}
        </section>

      </main>

      <footer className="admin-footer">
        CivicPulse Admin Panel · Complaint Management System
      </footer>

    </div>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

.admin-details-page {
  min-height: 100vh;
  background: #f3f6fc;
  color: #1e293b;
  font-family: Arial, sans-serif;
}

.details-header {
  background: #14213d;
  color: white;
  padding: 22px 5%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: #263b63;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}

.header-left h1 {
  font-size: 21px;
  margin: 0 0 5px;
}

.header-left p {
  color: #b8c5dc;
  margin: 0;
  font-size: 13px;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 17px;
  background: #ffffff;
  color: #14213d;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.details-container {
  max-width: 1150px;
  width: 92%;
  margin: 35px auto;
}

.page-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
  flex-wrap: wrap;
}

.eyebrow {
  color: #2563eb;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.page-title h2 {
  margin: 8px 0;
  font-size: 29px;
}

.page-title p {
  color: #64748b;
  margin: 0;
  font-size: 14px;
}

.status-badge {
  padding: 9px 16px;
  border-radius: 30px;
  font-weight: 700;
  font-size: 13px;
}

.pending {
  background: #fee2e2;
  color: #b91c1c;
}

.progress {
  background: #fef3c7;
  color: #b45309;
}

.resolved {
  background: #dcfce7;
  color: #15803d;
}

.details-card {
  background: white;
  padding: 27px;
  border-radius: 13px;
  margin-bottom: 22px;
  box-shadow: 0 3px 14px rgba(15, 23, 42, 0.05);
  border: 1px solid #e8edf5;
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 25px;
}

.heading-icon {
  width: 43px;
  height: 43px;
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.blue-icon {
  background: #dbeafe;
  color: #2563eb;
}

.green-icon {
  background: #dcfce7;
  color: #15803d;
}

.orange-icon {
  background: #ffedd5;
  color: #ea580c;
}

.purple-icon {
  background: #ede9fe;
  color: #7c3aed;
}

.card-heading h3 {
  margin: 0 0 5px;
  font-size: 18px;
}

.card-heading p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}

.information-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 23px;
}

.info-item {
  min-width: 0;
}

.full-width {
  grid-column: 1 / -1;
}

.info-item span,
.citizen-item span {
  color: #64748b;
  display: block;
  font-size: 12px;
  margin-bottom: 8px;
}

.info-item h4,
.info-item p {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.icon-text {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-text svg {
  color: #2563eb;
  flex-shrink: 0;
}

.complaint-id {
  background: #f1f5f9;
  padding: 10px;
  border-radius: 7px;
  color: #475569;
}

.citizen-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 17px;
}

.citizen-item {
  background: #f8fafc;
  padding: 17px;
  border-radius: 10px;
  display: flex;
  gap: 12px;
  align-items: center;
  min-width: 0;
}

.citizen-icon {
  min-width: 40px;
  height: 40px;
  border-radius: 9px;
  background: #e0e7ff;
  color: #4338ca;
  display: flex;
  align-items: center;
  justify-content: center;
}

.citizen-item h4 {
  font-size: 13px;
  margin: 0;
  overflow-wrap: anywhere;
}

.form-group {
  margin-bottom: 19px;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 9px;
}

.form-group select,
.form-group textarea {
  width: 100%;
  padding: 13px;
  border: 1px solid #dbe2ed;
  border-radius: 8px;
  background: #fff;
  font-family: inherit;
  font-size: 14px;
  color: #1e293b;
  outline: none;
  transition: 0.2s;
}

.form-group select:focus,
.form-group textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.form-group textarea {
  resize: vertical;
}

.primary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 12px 20px;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  transition: 0.2s;
}

.primary-button:hover:not(:disabled) {
  background: #1d4ed8;
  transform: translateY(-1px);
}

.primary-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.timeline {
  margin-top: 10px;
}

.timeline-item {
  display: flex;
  gap: 17px;
  position: relative;
  padding-bottom: 27px;
}

.timeline-item:not(:last-child)::before {
  content: "";
  position: absolute;
  left: 16px;
  top: 34px;
  bottom: 0;
  width: 2px;
  background: #e2e8f0;
}

.timeline-dot {
  min-width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1;
}

.timeline-content {
  flex: 1;
  background: #f8fafc;
  padding: 17px;
  border-radius: 9px;
}

.timeline-top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.timeline-top h4 {
  margin: 0;
  font-size: 15px;
}

.timeline-top span {
  font-size: 12px;
  color: #64748b;
}

.timeline-content p {
  font-size: 13px;
  color: #475569;
  margin: 7px 0;
  line-height: 1.6;
}

.remarks-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.remark-item {
  display: flex;
  gap: 14px;
  background: #f8fafc;
  border: 1px solid #e8edf5;
  padding: 17px;
  border-radius: 10px;
}

.remark-icon {
  min-width: 38px;
  height: 38px;
  border-radius: 9px;
  background: #dbeafe;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remark-content {
  flex: 1;
  min-width: 0;
}

.remark-content > p {
  font-size: 14px;
  line-height: 1.7;
  margin: 0 0 13px;
  overflow-wrap: anywhere;
}

.remark-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.remark-meta span {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 12px;
}

.empty-message {
  color: #94a3b8;
  text-align: center;
  padding: 25px;
  background: #f8fafc;
  border-radius: 9px;
}

.notification {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  border-radius: 8px;
  margin-bottom: 18px;
  font-size: 14px;
}

.notification button {
  margin-left: auto;
  background: none;
  border: none;
  font-size: 22px;
  cursor: pointer;
}

.error-notification {
  background: #fee2e2;
  color: #991b1b;
}

.success-notification {
  background: #dcfce7;
  color: #166534;
}

.admin-footer {
  text-align: center;
  padding: 24px;
  color: #64748b;
  font-size: 12px;
}

.admin-loading,
.admin-error-page {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 12px;
  color: #475569;
  font-family: Arial, sans-serif;
}

.admin-loading p,
.admin-error-page p {
  color: #64748b;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .details-header {
    padding: 18px 4%;
  }

  .header-left h1 {
    font-size: 17px;
  }

  .details-container {
    width: 94%;
    margin: 23px auto;
  }

  .details-card {
    padding: 19px;
  }

  .citizen-grid {
    grid-template-columns: 1fr;
  }

  .information-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .page-title h2 {
    font-size: 24px;
  }

  .timeline-top {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .details-header {
    align-items: flex-start;
  }

  .back-button {
    width: 100%;
    justify-content: center;
  }

  .page-title {
    align-items: flex-start;
  }

  .details-card {
    padding: 16px;
  }

  .card-heading h3 {
    font-size: 16px;
  }

  .remark-meta {
    flex-direction: column;
    gap: 9px;
  }

  .primary-button {
    width: 100%;
  }
}
`;

export default AdminComplaintDetails;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  RefreshCw,
  FileText,
  Clock,
  LoaderCircle,
  CheckCircle,
  Search,
  MapPin,
  User,
  Mail,
  Phone,
  Eye,
  AlertCircle,
  Filter,
  ClipboardList,
  ArrowUpRight,
} from "lucide-react";

import { apiRequest } from "../utils/api.js";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  // FETCH ALL COMPLAINTS
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setMessage("");

      const data = await apiRequest("/complaints/admin/all");

      setComplaints(data.complaints || []);
    } catch (error) {
      setMessage(error.message || "Failed to load complaints.");
    } finally {
      setLoading(false);
    }
  };

  // INITIAL COMPLAINT FETCH
  useEffect(() => {
    let isMounted = true;

    const loadComplaints = async () => {
      try {
        const data = await apiRequest("/complaints/admin/all");

        if (isMounted) {
          setComplaints(data.complaints || []);
          setMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setMessage(error.message || "Failed to load complaints.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadComplaints();

    return () => {
      isMounted = false;
    };
  }, []);

  // VIEW COMPLAINT DETAILS
  const viewDetails = (id) => {
    navigate(`/admin/complaints/${id}`);
  };

  // UPDATE COMPLAINT STATUS
  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setMessage("");

      const data = await apiRequest(
        `/complaints/${id}/status`,
        {
          method: "PATCH",
          body: { status },
        }
      );

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint._id === id
            ? {
                ...complaint,
                status: data.complaint.status,
              }
            : complaint
        )
      );

      setMessage("Complaint status updated successfully!");
    } catch (error) {
      setMessage(error.message || "Status update failed.");
    } finally {
      setUpdatingId(null);
    }
  };

  // STATISTICS
  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter(
    (c) => c.status === "Pending"
  ).length;

  const inProgressComplaints = complaints.filter(
    (c) => c.status === "In Progress"
  ).length;

  const resolvedComplaints = complaints.filter(
    (c) => c.status === "Resolved"
  ).length;

  // SEARCH AND FILTER
  const filteredComplaints = complaints.filter((complaint) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      complaint.title?.toLowerCase().includes(searchText) ||
      complaint.category?.toLowerCase().includes(searchText) ||
      complaint.location?.toLowerCase().includes(searchText) ||
      complaint.user?.name?.toLowerCase().includes(searchText) ||
      complaint.user?.email?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" ||
      complaint.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // STATUS CLASS
  const getStatusClass = (status) => {
    if (status === "Pending") return "pending";
    if (status === "In Progress") return "in-progress";
    if (status === "Resolved") return "resolved";

    return "";
  };

  return (
    <div className="admin-dashboard modern-admin">

      {/* HEADER */}
      <header className="admin-topbar">
        <div className="admin-title">
          <div className="admin-title-icon">
            <LayoutDashboard size={25} />
          </div>

          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage and monitor citizen complaints.</p>
          </div>
        </div>

        <button
          type="button"
          className="refresh-btn"
          onClick={fetchComplaints}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "refresh-spinning" : ""}
          />

          {loading ? "Refreshing..." : "Refresh Complaints"}
        </button>
      </header>

      {/* NOTIFICATIONS */}
      {message && (
        <div
          className={`admin-notification ${
            message.includes("successfully")
              ? "admin-success"
              : "admin-error"
          }`}
        >
          {message.includes("successfully") ? (
            <CheckCircle size={17} />
          ) : (
            <AlertCircle size={17} />
          )}

          <span>{message}</span>
        </div>
      )}

      {/* STATISTICS */}
      <section className="stats-grid">

        <div className="stat-card stat-total">
          <div className="stat-top">
            <div className="stat-icon">
              <FileText size={22} />
            </div>
          </div>

          <h3>Total Complaints</h3>
          <h2>{totalComplaints}</h2>
          <p>All registered complaints</p>
        </div>

        <div className="stat-card stat-pending">
          <div className="stat-top">
            <div className="stat-icon">
              <Clock size={22} />
            </div>
          </div>

          <h3>Pending</h3>
          <h2>{pendingComplaints}</h2>
          <p>Awaiting action</p>
        </div>

        <div className="stat-card stat-progress">
          <div className="stat-top">
            <div className="stat-icon">
              <LoaderCircle size={22} />
            </div>
          </div>

          <h3>In Progress</h3>
          <h2>{inProgressComplaints}</h2>
          <p>Currently being processed</p>
        </div>

        <div className="stat-card stat-resolved">
          <div className="stat-top">
            <div className="stat-icon">
              <CheckCircle size={22} />
            </div>
          </div>

          <h3>Resolved</h3>
          <h2>{resolvedComplaints}</h2>
          <p>Successfully completed</p>
        </div>

      </section>

      {/* COMPLAINTS SECTION */}
      <section className="complaints-panel">

        <div className="panel-heading">
          <div>
            <h2>
              <ClipboardList size={21} />
              All Citizen Complaints
            </h2>

            <p>
              View, search and manage complaints.
            </p>
          </div>

          <span className="count-label">
            Showing {filteredComplaints.length} of {totalComplaints}
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="filter-row">

          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by title, category, location or citizen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

        {/* LOADING */}
        {loading ? (
          <div className="loading-state">
            <LoaderCircle size={32} className="loading-spinner" />
            <p>Loading complaints...</p>
          </div>
        ) : filteredComplaints.length === 0 ? (

          /* EMPTY STATE */
          <div className="empty-state">
            <Filter size={36} />
            <h3>No Complaints Found</h3>
            <p>Try changing your search or filter.</p>
          </div>

        ) : (

          /* COMPLAINTS TABLE */
          <div className="table-container">

            <table className="complaint-table">

              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Citizen Details</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredComplaints.map((complaint) => (

                  <tr key={complaint._id}>

                    <td>
                      <div className="complaint-name">
                        {complaint.title}
                      </div>
                    </td>

                    <td>
                      {complaint.category}
                    </td>

                    <td>
                      <div className="location-info">
                        <MapPin size={15} />
                        <span>{complaint.location}</span>
                      </div>
                    </td>

                    <td>
                      <div className="citizen-info">

                        <strong>
                          <User size={13} />
                          {complaint.user?.name || "N/A"}
                        </strong>

                        <small>
                          <Mail size={12} />
                          {complaint.user?.email || "N/A"}
                        </small>

                        <small>
                          <Phone size={12} />
                          {complaint.user?.phone || "N/A"}
                        </small>

                      </div>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${getStatusClass(
                          complaint.status
                        )}`}
                      >
                        {complaint.status}
                      </span>
                    </td>

                    <td>
                      <select
                        className="status-select"
                        value={complaint.status}
                        disabled={updatingId === complaint._id}
                        onChange={(e) =>
                          updateStatus(
                            complaint._id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>

                      {updatingId === complaint._id && (
                        <small className="updating-label">
                          Updating...
                        </small>
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="view-btn"
                        onClick={() =>
                          viewDetails(complaint._id)
                        }
                      >
                        <Eye size={15} />
                        View Details
                        <ArrowUpRight size={14} />
                      </button>
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
}

export default AdminDashboard;
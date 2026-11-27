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

import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch All Complaints
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(
        "http://localhost:5000/api/complaints/admin/all",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch complaints");
      }

      setComplaints(data.complaints || []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Navigate to Complaint Details
  const viewDetails = (id) => {
    navigate(`/admin/complaints/${id}`);
  };

  // Update Complaint Status
  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/complaints/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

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
      setMessage(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Dashboard Statistics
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

  // Search and Filter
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

  // Status Badge Class
  const getStatusClass = (status) => {
    if (status === "Pending") return "pending";
    if (status === "In Progress") return "in-progress";
    if (status === "Resolved") return "resolved";
    return "";
  };

  return (
    <div className="admin-dashboard modern-admin">

      <style>{`
        .modern-admin {
          min-height: 100vh;
          background: #f4f7fc;
          padding: 32px;
          color: #17233d;
          font-family: Inter, Arial, sans-serif;
        }

        .modern-admin * {
          box-sizing: border-box;
        }

        .modern-admin .admin-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 30px;
          flex-wrap: wrap;
        }

        .modern-admin .admin-title {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .modern-admin .admin-title-icon {
          width: 52px;
          height: 52px;
          border-radius: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e8edff;
          color: #3457d5;
        }

        .modern-admin .admin-title h1 {
          margin: 0;
          font-size: 27px;
          font-weight: 750;
          color: #17233d;
        }

        .modern-admin .admin-title p {
          margin: 7px 0 0;
          color: #7b879c;
          font-size: 13px;
        }

        .modern-admin .refresh-btn {
          border: none;
          background: #3156d8;
          color: white;
          padding: 12px 19px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 9px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 650;
          transition: 0.2s;
        }

        .modern-admin .refresh-btn:hover {
          background: #2344b5;
          transform: translateY(-2px);
        }

        .modern-admin .refresh-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .modern-admin .admin-notification {
          padding: 14px 17px;
          border-radius: 11px;
          margin-bottom: 22px;
          font-size: 13px;
          font-weight: 600;
        }

        .modern-admin .admin-success {
          background: #dcfce9;
          color: #15803d;
          border: 1px solid #bbf7d0;
        }

        .modern-admin .admin-error {
          background: #feecec;
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        .modern-admin .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 28px;
        }

        .modern-admin .stat-card {
          background: white;
          padding: 22px;
          border-radius: 15px;
          border: 1px solid #e8edf5;
          box-shadow: 0 3px 12px rgba(20, 40, 80, 0.04);
          transition: 0.2s;
        }

        .modern-admin .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(20, 40, 80, 0.08);
        }

        .modern-admin .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 17px;
        }

        .modern-admin .stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .modern-admin .stat-card h2 {
          font-size: 29px;
          margin: 0;
          color: #17233d;
        }

        .modern-admin .stat-card h3 {
          font-size: 13px;
          font-weight: 650;
          color: #66748a;
          margin: 0 0 8px;
        }

        .modern-admin .stat-card p {
          font-size: 11px;
          color: #9aa5b5;
          margin: 7px 0 0;
        }

        .modern-admin .stat-total .stat-icon {
          background: #e9efff;
          color: #3156d8;
        }

        .modern-admin .stat-pending .stat-icon {
          background: #fff4df;
          color: #d18a14;
        }

        .modern-admin .stat-progress .stat-icon {
          background: #e7f3ff;
          color: #2584d8;
        }

        .modern-admin .stat-resolved .stat-icon {
          background: #e3f9ed;
          color: #16a05b;
        }

        .modern-admin .complaints-panel {
          background: white;
          border: 1px solid #e7edf5;
          border-radius: 16px;
          padding: 25px;
          box-shadow: 0 3px 12px rgba(20, 40, 80, 0.04);
        }

        .modern-admin .panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .modern-admin .panel-heading h2 {
          font-size: 19px;
          margin: 0;
          color: #17233d;
        }

        .modern-admin .panel-heading p {
          margin: 7px 0 0;
          color: #8995a8;
          font-size: 12px;
        }

        .modern-admin .count-label {
          background: #edf2ff;
          color: #3156d8;
          padding: 9px 13px;
          border-radius: 9px;
          font-size: 12px;
          font-weight: 650;
        }

        .modern-admin .filter-row {
          display: flex;
          gap: 13px;
          margin-bottom: 22px;
        }

        .modern-admin .search-box {
          flex: 1;
          position: relative;
        }

        .modern-admin .search-box svg {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #9aa5b5;
        }

        .modern-admin .search-box input,
        .modern-admin .filter-select {
          width: 100%;
          height: 45px;
          border: 1px solid #e1e7f0;
          border-radius: 9px;
          background: #fff;
          outline: none;
          font-size: 12px;
          color: #334155;
        }

        .modern-admin .search-box input {
          padding: 0 14px 0 42px;
        }

        .modern-admin .filter-select {
          width: 180px;
          padding: 0 12px;
          cursor: pointer;
        }

        .modern-admin .search-box input:focus,
        .modern-admin .filter-select:focus {
          border-color: #3156d8;
          box-shadow: 0 0 0 3px rgba(49, 86, 216, 0.08);
        }

        .modern-admin .table-container {
          width: 100%;
          overflow-x: auto;
        }

        .modern-admin .complaint-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 900px;
        }

        .modern-admin .complaint-table th {
          background: #f7f9fd;
          color: #77849a;
          text-align: left;
          padding: 15px 13px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.4px;
          font-weight: 700;
          border-bottom: 1px solid #e9edf4;
        }

        .modern-admin .complaint-table td {
          padding: 17px 13px;
          border-bottom: 1px solid #edf0f5;
          color: #58667c;
          font-size: 12px;
          vertical-align: middle;
        }

        .modern-admin .complaint-table tbody tr:hover {
          background: #fafbff;
        }

        .modern-admin .complaint-name {
          color: #263653;
          font-weight: 700;
          font-size: 12px;
          max-width: 170px;
          line-height: 1.5;
        }

        .modern-admin .citizen-info {
          line-height: 1.9;
          min-width: 140px;
        }

        .modern-admin .citizen-info strong {
          color: #334155;
        }

        .modern-admin .citizen-info small {
          color: #8b97a9;
          font-size: 11px;
        }

        .modern-admin .location-info {
          display: flex;
          gap: 6px;
          align-items: flex-start;
          max-width: 145px;
          line-height: 1.5;
        }

        .modern-admin .location-info svg {
          flex-shrink: 0;
          color: #8292aa;
        }

        .modern-admin .status-badge {
          display: inline-block;
          padding: 7px 11px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
        }

        .modern-admin .status-badge.pending {
          background: #fff4dc;
          color: #c1800b;
        }

        .modern-admin .status-badge.in-progress {
          background: #e6f2ff;
          color: #2676c7;
        }

        .modern-admin .status-badge.resolved {
          background: #e1f8eb;
          color: #16884c;
        }

        .modern-admin .status-select {
          border: 1px solid #e1e7f0;
          background: white;
          border-radius: 8px;
          padding: 8px;
          color: #475569;
          font-size: 11px;
          outline: none;
          cursor: pointer;
          max-width: 125px;
        }

        .modern-admin .status-select:focus {
          border-color: #3156d8;
        }

        .modern-admin .updating-label {
          display: block;
          color: #3156d8;
          font-size: 10px;
          margin-top: 5px;
        }

        .modern-admin .view-btn {
          border: none;
          background: #edf2ff;
          color: #3156d8;
          padding: 9px 12px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: 0.2s;
        }

        .modern-admin .view-btn:hover {
          background: #3156d8;
          color: white;
        }

        .modern-admin .empty-state,
        .modern-admin .loading-state {
          text-align: center;
          padding: 55px 20px;
          color: #8793a7;
        }

        .modern-admin .empty-state svg,
        .modern-admin .loading-state svg {
          margin-bottom: 12px;
          color: #9ba9c0;
        }

        .modern-admin .empty-state h3 {
          color: #334155;
          margin: 0 0 8px;
          font-size: 16px;
        }

        .modern-admin .empty-state p {
          margin: 0;
          font-size: 12px;
        }

        @media (max-width: 1000px) {
          .modern-admin .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .modern-admin {
            padding: 17px;
          }

          .modern-admin .admin-title h1 {
            font-size: 21px;
          }

          .modern-admin .admin-topbar {
            align-items: flex-start;
          }

          .modern-admin .refresh-btn {
            width: 100%;
            justify-content: center;
          }

          .modern-admin .stats-grid {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .modern-admin .stat-card {
            padding: 15px;
          }

          .modern-admin .stat-card h2 {
            font-size: 24px;
          }

          .modern-admin .stat-card h3 {
            font-size: 11px;
          }

          .modern-admin .complaints-panel {
            padding: 16px;
          }

          .modern-admin .filter-row {
            flex-direction: column;
          }

          .modern-admin .filter-select {
            width: 100%;
          }
        }
      `}</style>

      {/* Dashboard Header */}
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
          className="refresh-btn"
          onClick={fetchComplaints}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh Complaints"}
        </button>

      </header>

      {/* Notification */}
      {message && (
        <div
          className={`admin-notification ${
            message.includes("successfully")
              ? "admin-success"
              : "admin-error"
          }`}
        >
          {message.includes("successfully") ? (
            <CheckCircle size={16} style={{ marginRight: 8 }} />
          ) : (
            <AlertCircle size={16} style={{ marginRight: 8 }} />
          )}

          {message}
        </div>
      )}

      {/* Statistics Cards */}
      <section className="stats-grid">

        <div className="stat-card stat-total">
          <div className="stat-top">
            <h3>Total Complaints</h3>
            <div className="stat-icon">
              <FileText size={21} />
            </div>
          </div>

          <h2>{totalComplaints}</h2>
          <p>All registered complaints</p>
        </div>

        <div className="stat-card stat-pending">
          <div className="stat-top">
            <h3>Pending</h3>
            <div className="stat-icon">
              <Clock size={21} />
            </div>
          </div>

          <h2>{pendingComplaints}</h2>
          <p>Awaiting action</p>
        </div>

        <div className="stat-card stat-progress">
          <div className="stat-top">
            <h3>In Progress</h3>
            <div className="stat-icon">
              <LoaderCircle size={21} />
            </div>
          </div>

          <h2>{inProgressComplaints}</h2>
          <p>Currently being processed</p>
        </div>

        <div className="stat-card stat-resolved">
          <div className="stat-top">
            <h3>Resolved</h3>
            <div className="stat-icon">
              <CheckCircle size={21} />
            </div>
          </div>

          <h2>{resolvedComplaints}</h2>
          <p>Successfully completed</p>
        </div>

      </section>

      {/* Complaints Management */}
      <section className="complaints-panel">

        <div className="panel-heading">

          <div>
            <h2>
              <ClipboardList
                size={19}
                style={{ marginRight: 8, verticalAlign: "middle" }}
              />
              All Citizen Complaints
            </h2>

            <p>View, search and manage complaints.</p>
          </div>

          <span className="count-label">
            Showing {filteredComplaints.length} of {totalComplaints}
          </span>

        </div>

        {/* Search and Filter */}
        <div className="filter-row">

          <div className="search-box">
            <Search size={17} />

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

        {/* Complaints Table */}
        {loading ? (

          <div className="loading-state">
            <LoaderCircle size={30} />
            <p>Loading complaints...</p>
          </div>

        ) : filteredComplaints.length === 0 ? (

          <div className="empty-state">
            <Filter size={35} />
            <h3>No Complaints Found</h3>
            <p>Try changing your search or filter.</p>
          </div>

        ) : (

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

                    <td>{complaint.category}</td>

                    <td>
                      <div className="location-info">
                        <MapPin size={14} />
                        <span>{complaint.location}</span>
                      </div>
                    </td>

                    <td>
                      <div className="citizen-info">

                        <strong>
                          <User
                            size={12}
                            style={{ marginRight: 5, verticalAlign: "middle" }}
                          />
                          {complaint.user?.name || "N/A"}
                        </strong>

                        <br />

                        <small>
                          <Mail
                            size={11}
                            style={{ marginRight: 5, verticalAlign: "middle" }}
                          />
                          {complaint.user?.email || "N/A"}
                        </small>

                        <br />

                        <small>
                          <Phone
                            size={11}
                            style={{ marginRight: 5, verticalAlign: "middle" }}
                          />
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
                        onClick={() => viewDetails(complaint._id)}
                      >
                        <Eye size={14} />
                        View Details
                        <ArrowUpRight size={13} />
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
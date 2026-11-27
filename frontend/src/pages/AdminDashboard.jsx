import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

  return (
    <div className="admin-dashboard">

      {/* Dashboard Header */}

      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage and monitor citizen complaints.</p>
        </div>

        <button
          onClick={fetchComplaints}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "↻ Refresh Complaints"}
        </button>
      </header>

      {/* Notification */}

      {message && (
        <div
          className={
            message.includes("successfully")
              ? "admin-success"
              : "admin-error"
          }
        >
          {message}
        </div>
      )}

      {/* Statistics Cards */}

      <section className="admin-stats">

        <div className="admin-stat-card">
          <h3>Total Complaints</h3>
          <h2>{totalComplaints}</h2>
          <p>All registered complaints</p>
        </div>

        <div className="admin-stat-card">
          <h3>Pending</h3>
          <h2>{pendingComplaints}</h2>
          <p>Awaiting action</p>
        </div>

        <div className="admin-stat-card">
          <h3>In Progress</h3>
          <h2>{inProgressComplaints}</h2>
          <p>Currently being processed</p>
        </div>

        <div className="admin-stat-card">
          <h3>Resolved</h3>
          <h2>{resolvedComplaints}</h2>
          <p>Successfully completed</p>
        </div>

      </section>

      {/* Complaints Management */}

      <section className="admin-complaints">

        <div className="admin-complaints-header">
          <div>
            <h2>All Citizen Complaints</h2>
            <p>View, search and manage complaints.</p>
          </div>

          <span>
            Showing {filteredComplaints.length} of {totalComplaints}
          </span>
        </div>

        {/* Search and Filter */}

        <div className="admin-filters">

          <input
            type="text"
            placeholder="Search by title, category, location or citizen..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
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

          <p>Loading complaints...</p>

        ) : filteredComplaints.length === 0 ? (

          <div className="admin-empty">
            <h3>No Complaints Found</h3>
            <p>Try changing your search or filter.</p>
          </div>

        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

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
                      <strong>{complaint.title}</strong>
                    </td>

                    <td>{complaint.category}</td>

                    <td>{complaint.location}</td>

                    <td>
                      <strong>
                        {complaint.user?.name || "N/A"}
                      </strong>

                      <br />

                      {complaint.user?.email || "N/A"}

                      <br />

                      {complaint.user?.phone || "N/A"}
                    </td>

                    <td>
                      <span
                        className={`admin-status ${complaint.status
                          ?.toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {complaint.status}
                      </span>
                    </td>

                    <td>

                      <select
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
                        <small> Updating...</small>
                      )}

                    </td>

                    <td>
                      <button
                        type="button"
                        onClick={() => viewDetails(complaint._id)}
                      >
                        View Details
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
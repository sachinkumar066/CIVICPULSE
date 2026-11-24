import { useEffect, useState } from "react";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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

  // Update Complaint Status
  const updateStatus = async (id, status) => {
    try {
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
            ? { ...complaint, status: data.complaint.status }
            : complaint
        )
      );

      alert("Complaint status updated successfully!");

    } catch (error) {
      alert(error.message);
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

  return (
    <div className="admin-dashboard">

      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage and monitor citizen complaints.</p>
        </div>

        <button onClick={fetchComplaints}>
          Refresh Complaints
        </button>
      </header>

      {message && (
        <p className="admin-error">{message}</p>
      )}

      {/* Statistics */}

      <div className="admin-stats">

        <div className="admin-stat-card">
          <h3>Total Complaints</h3>
          <h2>{totalComplaints}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Pending</h3>
          <h2>{pendingComplaints}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>In Progress</h3>
          <h2>{inProgressComplaints}</h2>
        </div>

        <div className="admin-stat-card">
          <h3>Resolved</h3>
          <h2>{resolvedComplaints}</h2>
        </div>

      </div>

      {/* Complaints Table */}

      <div className="admin-complaints">

        <h2>All Citizen Complaints</h2>

        {loading ? (
          <p>Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <p>No complaints found.</p>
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
                </tr>
              </thead>

              <tbody>

                {complaints.map((complaint) => (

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

                    <td>{complaint.status}</td>

                    <td>
                      <select
                        value={complaint.status}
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
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default AdminDashboard;
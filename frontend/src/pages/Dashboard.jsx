import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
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
  }, [token, navigate]);

  const pending = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f4f7fb",
        padding: "30px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* HEADER */}

      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "#fff",
          padding: "20px 30px",
          borderRadius: "12px",
        }}
      >
        <h2 style={{ color: "#1e3a8a", margin: 0 }}>
          CivicPulse
        </h2>

        <button
          onClick={handleLogout}
          style={{
            background: "#dc2626",
            color: "#fff",
            border: "none",
            padding: "11px 22px",
            borderRadius: "7px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </header>

      <main style={{ marginTop: "35px" }}>
        <h1>Welcome, {user.name || "Citizen"}! 👋</h1>

        <p style={{ color: "#64748b" }}>
          Track and manage your civic complaints.
        </p>

        {/* ACTION BUTTONS */}

        <div
          style={{
            display: "flex",
            gap: "15px",
            flexWrap: "wrap",
            marginTop: "25px",
          }}
        >
          <button
            onClick={() => navigate("/submit-complaint")}
            style={{
              background: "#2563eb",
              color: "#fff",
              border: "none",
              padding: "13px 22px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "15px",
            }}
          >
            + Submit New Complaint
          </button>

          <button
            onClick={() => navigate("/my-complaints")}
            style={{
              background: "#fff",
              color: "#1e3a8a",
              border: "1px solid #2563eb",
              padding: "13px 22px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: "15px",
            }}
          >
            My Complaints
          </button>
        </div>

        {/* STATISTICS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px",
            marginTop: "30px",
          }}
        >
          {[
            {
              title: "Total Complaints",
              value: complaints.length,
            },
            {
              title: "Pending Complaints",
              value: pending,
            },
            {
              title: "Resolved Complaints",
              value: resolved,
            },
          ].map((item, index) => (
            <div
              key={index}
              style={{
                background: "#fff",
                padding: "25px",
                borderRadius: "12px",
                boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
              }}
            >
              <p style={{ color: "#64748b" }}>
                {item.title}
              </p>

              <h1 style={{ color: "#1e3a8a" }}>
                {item.value}
              </h1>
            </div>
          ))}
        </div>

        {/* MY COMPLAINTS PREVIEW */}

        <section
          style={{
            background: "#fff",
            padding: "25px",
            borderRadius: "12px",
            marginTop: "30px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <h2>Recent Complaints</h2>

            <button
              onClick={() => navigate("/my-complaints")}
              style={{
                background: "transparent",
                border: "none",
                color: "#2563eb",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              View All →
            </button>
          </div>

          {loading && <p>Loading complaints...</p>}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {!loading && !error && complaints.length === 0 && (
            <p>No complaints submitted yet.</p>
          )}

          {!loading &&
            complaints.slice(0, 3).map((complaint) => (
              <div
                key={complaint._id}
                style={{
                  border: "1px solid #e2e8f0",
                  padding: "18px",
                  borderRadius: "10px",
                  marginTop: "15px",
                }}
              >
                <h3>{complaint.title}</h3>

                <p>{complaint.description}</p>

                <p>
                  <strong>Category:</strong>{" "}
                  {complaint.category}
                </p>

                <p>
                  <strong>Location:</strong>{" "}
                  {complaint.location}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    style={{
                      color:
                        complaint.status === "Resolved"
                          ? "green"
                          : "#d97706",
                    }}
                  >
                    {complaint.status}
                  </span>
                </p>

                <small style={{ color: "#64748b" }}>
                  {new Date(
                    complaint.createdAt
                  ).toLocaleDateString("en-IN")}
                </small>
              </div>
            ))}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
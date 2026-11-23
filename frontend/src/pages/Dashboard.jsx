import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f4f7fb",
      padding: "40px",
      fontFamily: "Arial, sans-serif"
    }}>

      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#ffffff",
        padding: "20px 30px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
      }}>
        <h2 style={{ color: "#1e3a8a", margin: 0 }}>
          CivicPulse Dashboard
        </h2>

        <button
          onClick={handleLogout}
          style={{
            background: "#dc2626",
            color: "white",
            border: "none",
            padding: "11px 22px",
            borderRadius: "7px",
            cursor: "pointer"
          }}
        >
          Logout
        </button>
      </header>

      <main style={{ marginTop: "45px" }}>
        <h1>Welcome, {user.name || "Citizen"}! 👋</h1>

        <p style={{ color: "#64748b", fontSize: "16px" }}>
          Welcome to your CivicPulse account.
        </p>

        <div style={{
          background: "white",
          padding: "25px",
          borderRadius: "12px",
          marginTop: "30px",
          maxWidth: "500px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
        }}>
          <h2>Account Information</h2>

          <p><strong>Name:</strong> {user.name || "Not available"}</p>
          <p><strong>Email:</strong> {user.email || "Not available"}</p>
          <p><strong>Role:</strong> {user.role || "Citizen"}</p>
        </div>
      </main>

    </div>
  );
}

export default Dashboard;
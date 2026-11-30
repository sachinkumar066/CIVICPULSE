import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

function SubmitComplaint() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
  });

  const [coordinates, setCoordinates] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "location") {
      setCoordinates(null);
    }
  };

  // GET CURRENT GPS LOCATION
  const handleGetLocation = () => {
    setMessage("");

    if (!navigator.geolocation) {
      setMessageType("error");
      setMessage("Your browser does not support GPS location.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setCoordinates({
          latitude,
          longitude,
        });

        setLocationLoading(false);
        setMessageType("success");
        setMessage("GPS location captured successfully!");
      },

      (error) => {
        setLocationLoading(false);
        setMessageType("error");

        if (error.code === error.PERMISSION_DENIED) {
          setMessage("Location permission denied. Please allow location access.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setMessage("Your current location is unavailable.");
        } else if (error.code === error.TIMEOUT) {
          setMessage("Location request timed out. Please try again.");
        } else {
          setMessage("Unable to get your current location.");
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // SUBMIT COMPLAINT
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const complaintData = {
        ...formData,
        ...(coordinates && { coordinates }),
      };

      await apiRequest("/complaints", {
        method: "POST",
        body: complaintData,
      });

      setMessageType("success");
      setMessage("Complaint submitted successfully!");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);

    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Failed to submit complaint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <Link to="/dashboard" style={styles.backLink}>
          ← Back to Dashboard
        </Link>

        <h1 style={styles.heading}>Submit New Complaint</h1>

        <p style={styles.subtitle}>
          Report a civic problem in your area.
        </p>

        {message && (
          <div
            style={{
              ...styles.message,
              ...(messageType === "error" ? styles.errorMessage : {}),
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Complaint Title</label>

          <input
            type="text"
            name="title"
            placeholder="Enter complaint title"
            value={formData.title}
            onChange={handleChange}
            required
            style={styles.input}
          />

          <label style={styles.label}>Category</label>

          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            style={styles.input}
          >
            <option value="">Select Category</option>
            <option value="Road">Road Problem</option>
            <option value="Water">Water Supply</option>
            <option value="Electricity">Electricity</option>
            <option value="Garbage">Garbage</option>
            <option value="Drainage">Drainage</option>
            <option value="Other">Other</option>
          </select>

          <label style={styles.label}>Location</label>

          <input
            type="text"
            name="location"
            placeholder="Enter your area or city"
            value={formData.location}
            onChange={handleChange}
            required
            style={styles.input}
          />

          <button
            type="button"
            onClick={handleGetLocation}
            disabled={locationLoading || loading}
            style={styles.locationButton}
          >
            {locationLoading
              ? "Getting Location..."
              : coordinates
              ? "✓ GPS Location Captured"
              : "📍 Use My Current Location"}
          </button>

          {coordinates && (
            <div style={styles.coordinatesBox}>
              <strong>GPS Coordinates:</strong>
              <p>Latitude: {coordinates.latitude}</p>
              <p>Longitude: {coordinates.longitude}</p>
            </div>
          )}

          <p style={styles.locationNote}>
            GPS access is optional. You can also enter your location manually.
          </p>

          <label style={styles.label}>Complaint Description</label>

          <textarea
            name="description"
            placeholder="Describe your problem in detail..."
            value={formData.description}
            onChange={handleChange}
            required
            rows="5"
            style={styles.textarea}
          />

          <button
            type="submit"
            disabled={loading || locationLoading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Submitting..." : "Submit Complaint"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background: "#f4f7fb",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "30px 15px",
    fontFamily: "Arial, sans-serif",
  },

  card: {
    width: "100%",
    maxWidth: "600px",
    background: "#ffffff",
    padding: "35px",
    borderRadius: "15px",
    boxShadow: "0 5px 25px rgba(0,0,0,0.08)",
  },

  backLink: {
    color: "#2563eb",
    textDecoration: "none",
    fontWeight: "bold",
  },

  heading: {
    color: "#1e3a8a",
    marginTop: "25px",
    marginBottom: "8px",
  },

  subtitle: {
    color: "#64748b",
    marginBottom: "25px",
  },

  label: {
    display: "block",
    marginBottom: "8px",
    marginTop: "18px",
    fontWeight: "bold",
    color: "#334155",
  },

  input: {
    width: "100%",
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "15px",
    boxSizing: "border-box",
  },

  textarea: {
    width: "100%",
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "15px",
    boxSizing: "border-box",
    resize: "vertical",
  },

  locationButton: {
    width: "100%",
    padding: "12px",
    marginTop: "12px",
    background: "#eff6ff",
    color: "#1d4ed8",
    border: "1px solid #bfdbfe",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  coordinatesBox: {
    marginTop: "12px",
    padding: "12px",
    background: "#f0fdf4",
    color: "#166534",
    borderRadius: "8px",
    fontSize: "13px",
    overflowWrap: "anywhere",
  },

  locationNote: {
    color: "#64748b",
    fontSize: "12px",
    marginTop: "8px",
  },

  button: {
    width: "100%",
    padding: "14px",
    marginTop: "25px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  message: {
    padding: "12px",
    background: "#dcfce7",
    color: "#166534",
    borderRadius: "8px",
    marginBottom: "15px",
  },

  errorMessage: {
    background: "#fee2e2",
    color: "#991b1b",
  },
};

export default SubmitComplaint;
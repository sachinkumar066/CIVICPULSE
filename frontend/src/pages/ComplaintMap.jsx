import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  MapPin,
  RefreshCw,
  AlertCircle,
  Filter
} from "lucide-react";

import { apiRequest } from "../utils/api";
import "./ComplaintMap.css";

// ==================================
// CUSTOM MAP MARKER
// ==================================

const createMarkerIcon = (status) => {
  let markerClass = "pending-marker";

  if (status === "Resolved") {
    markerClass = "resolved-marker";
  } else if (status === "In Progress") {
    markerClass = "progress-marker";
  }

  return L.divIcon({
    className: "complaint-marker-wrapper",
    html: `<div class="complaint-marker ${markerClass}"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
};

// ==================================
// COMPLAINT MAP COMPONENT
// ==================================

function ComplaintMap() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // ==================================
  // FETCH COMPLAINTS - MANUAL REFRESH
  // ==================================

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        "/complaints/public/map",
        { method: "GET" },
        true
      );

      if (!response.success) {
        throw new Error("Unable to load complaint map");
      }

      setComplaints(response.complaints || []);

    } catch (err) {
      console.error("Complaint Map Error:", err);

      setError(
        err.message || "Failed to load complaint locations"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================
  // INITIAL DATA FETCH
  // ==================================

  useEffect(() => {
    let isMounted = true;

    const loadComplaints = async () => {
      try {
        const response = await apiRequest(
          "/complaints/public/map",
          { method: "GET" },
          true
        );

        if (!response.success) {
          throw new Error("Unable to load complaint map");
        }

        if (isMounted) {
          setComplaints(response.complaints || []);
          setError("");
        }

      } catch (err) {
        console.error("Complaint Map Error:", err);

        if (isMounted) {
          setError(
            err.message || "Failed to load complaint locations"
          );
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

  // ==================================
  // FILTER CATEGORIES
  // ==================================

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        complaints.map((item) => item.category)
      )
    ];
  }, [complaints]);

  // ==================================
  // FILTER COMPLAINTS
  // ==================================

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const categoryMatch =
        categoryFilter === "All" ||
        complaint.category === categoryFilter;

      const statusMatch =
        statusFilter === "All" ||
        complaint.status === statusFilter;

      return categoryMatch && statusMatch;
    });
  }, [complaints, categoryFilter, statusFilter]);

  // ==================================
  // MAP CENTER
  // ==================================

  const mapCenter = useMemo(() => {
    if (filteredComplaints.length === 0) {
      return [25.6, 85.1];
    }

    const totalLatitude = filteredComplaints.reduce(
      (sum, item) => sum + item.coordinates.latitude,
      0
    );

    const totalLongitude = filteredComplaints.reduce(
      (sum, item) => sum + item.coordinates.longitude,
      0
    );

    return [
      totalLatitude / filteredComplaints.length,
      totalLongitude / filteredComplaints.length
    ];
  }, [filteredComplaints]);

  // ==================================
  // LOADING SCREEN
  // ==================================

  if (loading) {
    return (
      <div className="complaint-map-message">
        <RefreshCw className="map-loading-icon" size={32} />
        <p>Loading complaint map...</p>
      </div>
    );
  }

  // ==================================
  // MAIN PAGE
  // ==================================

  return (
    <div className="complaint-map-page">

      <div className="complaint-map-header">

        <div>
          <span className="map-eyebrow">
            CIVICPULSE LIVE MAP
          </span>

          <h1>Complaint Map</h1>

          <p>
            Explore reported civic issues through their
            approximate locations.
          </p>
        </div>

        <button
          className="map-refresh-button"
          onClick={fetchComplaints}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh Map
        </button>

      </div>

      {error && (
        <div className="map-error">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* MAP STATISTICS */}

      <div className="map-summary-card">

        <div className="map-summary-icon">
          <MapPin size={24} />
        </div>

        <div>
          <h2>{filteredComplaints.length}</h2>
          <p>Complaints on Map</p>
        </div>

      </div>

      {/* FILTER SECTION */}

      <div className="map-filter-panel">

        <div className="map-filter-heading">
          <Filter size={19} />
          <span>Filter Complaints</span>
        </div>

        <div className="map-filter-group">

          <label htmlFor="categoryFilter">
            Category
          </label>

          <select
            id="categoryFilter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

        </div>

        <div className="map-filter-group">

          <label htmlFor="statusFilter">
            Status
          </label>

          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

      </div>

      {/* MAP */}

      <div className="complaint-map-container">

        {filteredComplaints.length > 0 ? (

          <MapContainer
            key={mapCenter.join(",")}
            center={mapCenter}
            zoom={11}
            scrollWheelZoom={true}
            className="complaint-leaflet-map"
          >

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filteredComplaints.map((complaint) => (

              <Marker
                key={complaint._id}
                position={[
                  complaint.coordinates.latitude,
                  complaint.coordinates.longitude
                ]}
                icon={createMarkerIcon(complaint.status)}
              >

                <Popup>

                  <div className="complaint-map-popup">

                    <h3>{complaint.category}</h3>

                    <p>
                      <strong>Status:</strong>{" "}
                      {complaint.status}
                    </p>

                    <p>
                      <strong>Reported:</strong>{" "}
                      {new Date(
                        complaint.createdAt
                      ).toLocaleDateString()}
                    </p>

                  </div>

                </Popup>

              </Marker>

            ))}

          </MapContainer>

        ) : (

          <div className="map-empty-state">
            <MapPin size={42} />

            <h3>No Complaints Found</h3>

            <p>
              No complaints match the selected filters,
              or no GPS-enabled complaints have been submitted yet.
            </p>
          </div>

        )}

      </div>

      {/* MAP LEGEND */}

      <div className="map-legend">

        <span>
          <i className="legend-dot pending-dot"></i>
          Pending
        </span>

        <span>
          <i className="legend-dot progress-dot"></i>
          In Progress
        </span>

        <span>
          <i className="legend-dot resolved-dot"></i>
          Resolved
        </span>

      </div>

      {/* PRIVACY NOTE */}

      <div className="map-privacy-note">
        <AlertCircle size={19} />

        <p>
          <strong>Privacy Notice:</strong> Map markers show
          approximate complaint locations only. Exact GPS
          coordinates and personal information are not displayed.
        </p>

      </div>

    </div>
  );
}

export default ComplaintMap;
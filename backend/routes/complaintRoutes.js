import express from "express";
import mongoose from "mongoose";

import Complaint from "../models/complaint.js";
import protect from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();


// ==================================
// CREATE NEW COMPLAINT
// ==================================

router.post("/", protect, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      location,
      coordinates
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !location
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // Validate optional GPS coordinates
    if (coordinates !== undefined && coordinates !== null) {
      const { latitude, longitude } = coordinates;

      if (
        typeof latitude !== "number" ||
        typeof longitude !== "number" ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid latitude and longitude are required"
        });
      }
    }

    const complaintData = {
      title,
      description,
      category,
      location,
      user: req.user.id,
      statusHistory: [
        {
          status: "Pending",
          updatedBy: req.user.id,
          note: "Complaint submitted"
        }
      ]
    };

    // Save coordinates only when provided
    if (coordinates) {
      complaintData.coordinates = {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      };
    }

    const complaint = await Complaint.create(complaintData);

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint
    });

  } catch (error) {
    console.error("Complaint Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to submit complaint"
    });
  }
});


// ==================================
// GET MY COMPLAINTS
// ==================================

router.get("/my", protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error("Fetch Complaint Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaints"
    });
  }
});


// ==================================
// PUBLIC: HOMEPAGE STATISTICS
// ==================================

router.get("/public/stats", async (req, res) => {
  try {
    const [
      totalReports,
      resolved,
      inProgress,
      pending,
      recentComplaints
    ] = await Promise.all([
      Complaint.countDocuments(),

      Complaint.countDocuments({
        status: "Resolved"
      }),

      Complaint.countDocuments({
        status: "In Progress"
      }),

      Complaint.countDocuments({
        status: "Pending"
      }),

      Complaint.find()
        .select("category status createdAt")
        .sort({ createdAt: -1 })
        .limit(4)
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        totalReports,
        resolved,
        inProgress,
        pending
      },
      recentComplaints
    });

  } catch (error) {
    console.error("Public Statistics Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch homepage statistics"
    });
  }
});

// ==================================
// PUBLIC: GET APPROXIMATE COMPLAINT MAP DATA
// ==================================

router.get("/public/map", async (req, res) => {
  try {
    const complaints = await Complaint.find({
      "coordinates.latitude": { $exists: true, $ne: null },
      "coordinates.longitude": { $exists: true, $ne: null }
    })
      .select("category status coordinates createdAt")
      .sort({ createdAt: -1 })
      .lean();

    // Hide exact GPS location by rounding coordinates
    const mapComplaints = complaints.map((complaint) => ({
      _id: complaint._id,
      category: complaint.category,
      status: complaint.status,
      createdAt: complaint.createdAt,
      coordinates: {
        latitude:
          Math.round(complaint.coordinates.latitude * 100) / 100,
        longitude:
          Math.round(complaint.coordinates.longitude * 100) / 100
      }
    }));

    return res.status(200).json({
      success: true,
      count: mapComplaints.length,
      complaints: mapComplaints
    });

  } catch (error) {
    console.error("Public Map Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaint map data"
    });
  }
});

// ==================================
// ADMIN: GET ALL COMPLAINTS
// ==================================

router.get("/admin/all", protect, adminMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("user", "name email phone")
      .populate("statusHistory.updatedBy", "name email")
      .populate("adminRemarks.admin", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error("Admin Fetch Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch all complaints"
    });
  }
});


// ==================================
// ADMIN: GET SINGLE COMPLAINT DETAILS
// ==================================

router.get("/admin/:id", protect, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    const complaint = await Complaint.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("statusHistory.updatedBy", "name email")
      .populate("adminRemarks.admin", "name email");

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    return res.status(200).json({
      success: true,
      complaint
    });

  } catch (error) {
    console.error("Admin Details Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaint details"
    });
  }
});


// ==================================
// ADMIN: UPDATE COMPLAINT STATUS
// ==================================

router.patch("/:id/status", protect, adminMiddleware, async (req, res) => {
  try {
    const { status, note } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Resolved"
    ];

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status"
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    complaint.status = status;

    complaint.statusHistory.push({
      status,
      updatedBy: req.user.id,
      note:
        typeof note === "string" && note.trim()
          ? note.trim()
          : `Status changed to ${status}`
    });

    await complaint.save();

    await complaint.populate("user", "name email phone");
    await complaint.populate("statusHistory.updatedBy", "name email");
    await complaint.populate("adminRemarks.admin", "name email");

    return res.status(200).json({
      success: true,
      message: "Complaint status updated successfully",
      complaint
    });

  } catch (error) {
    console.error("Status Update Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update complaint status"
    });
  }
});


// ==================================
// ADMIN: ADD REMARK
// ==================================

router.post("/:id/remarks", protect, adminMiddleware, async (req, res) => {
  try {
    const { message } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Remark message is required"
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    complaint.adminRemarks.push({
      message: message.trim(),
      admin: req.user.id
    });

    await complaint.save();

    await complaint.populate("adminRemarks.admin", "name email");

    return res.status(201).json({
      success: true,
      message: "Admin remark added successfully",
      complaint
    });

  } catch (error) {
    console.error("Admin Remark Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to add admin remark"
    });
  }
});


// ==================================
// CITIZEN: GET SINGLE COMPLAINT DETAILS
// ==================================

router.get("/:id", protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID"
      });
    }

    const complaint = await Complaint.findOne({
      _id: req.params.id,
      user: req.user.id
    })
      .populate("statusHistory.updatedBy", "name")
      .populate("adminRemarks.admin", "name");

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    return res.status(200).json({
      success: true,
      complaint
    });

  } catch (error) {
    console.error("Complaint Details Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch complaint details"
    });
  }
});

export default router;

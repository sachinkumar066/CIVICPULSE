import express from "express";
import Complaint from "../models/complaint.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// ==================================
// CREATE NEW COMPLAINT
// ==================================

router.post("/", protect, async (req, res) => {
  try {
    const { title, description, category, location } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const complaint = await Complaint.create({
      title,
      description,
      category,
      location,
      user: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint
    });

  } catch (error) {
    console.error("Complaint Error:", error.message);

    res.status(500).json({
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

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });

  } catch (error) {
    console.error("Fetch Complaint Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch complaints"
    });
  }
});


// ==================================
// GET SINGLE COMPLAINT DETAILS
// ==================================

router.get("/:id", protect, async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found"
      });
    }

    res.status(200).json({
      success: true,
      complaint
    });

  } catch (error) {
    console.error("Complaint Details Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch complaint details"
    });
  }
});

export default router;
import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    // Optional GPS Coordinates
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },

      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending"
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    // Complaint Status History
    statusHistory: [
      {
        status: {
          type: String,
          enum: ["Pending", "In Progress", "Resolved"]
        },

        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },

        note: {
          type: String,
          trim: true
        },

        updatedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],

    // Admin Remarks
    adminRemarks: [
      {
        message: {
          type: String,
          required: true,
          trim: true
        },

        admin: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },

        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

const Complaint = mongoose.model("Complaint", complaintSchema);

export default Complaint;
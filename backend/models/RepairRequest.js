const mongoose = require("mongoose");

const repairRequestSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    contactInfo: { type: String, required: true, trim: true },
    deviceCategory: {
      type: String,
      required: true,
      enum: ["Laptops", "Phones", "Audio & Amps", "Consoles & TVs", "Other"],
    },
    brandAndModel: { type: String, required: true, trim: true },
    issueDescription: { type: String, required: true, trim: true },
    serviceMode: {
      type: String,
      enum: ["Drop-off", "Pickup", "On-site"],
      default: "Drop-off",
    },
    estimatedQuote: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["Pending Quote", "Quoted", "In Repair", "Completed"],
      default: "Pending Quote",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RepairRequest", repairRequestSchema);
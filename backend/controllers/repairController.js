const RepairRequest = require("../models/RepairRequest");

// CREATE a repair / quotation request
exports.createRepair = async (req, res) => {
  try {
    const created = await RepairRequest.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// READ all repair / quotation requests (with optional category or status filter)
exports.getRepairs = async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== "All") {
      filter.deviceCategory = req.query.category;
    }
    if (req.query.status && req.query.status !== "All") {
      filter.status = req.query.status;
    }
    const repairs = await RepairRequest.find(filter).sort({ createdAt: -1 });
    res.status(200).json(repairs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE a repair request (quote price, status, or notes)
exports.updateRepair = async (req, res) => {
  try {
    const updated = await RepairRequest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: "Repair request not found" });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE a repair request
exports.deleteRepair = async (req, res) => {
  try {
    const deleted = await RepairRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Repair request not found" });
    }
    res.status(200).json({ message: "Repair request deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
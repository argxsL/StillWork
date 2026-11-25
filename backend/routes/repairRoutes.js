const express = require("express");
const router = express.Router();
const {
  createRepair,
  getRepairs,
  updateRepair,
  deleteRepair,
} = require("../controllers/repairController");

router.post("/", createRepair);
router.get("/", getRepairs);
router.put("/:id", updateRepair);
router.delete("/:id", deleteRepair);

module.exports = router;
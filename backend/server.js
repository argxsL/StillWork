const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const repairRoutes = require("./routes/repairRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "Electronics repair backend is running" });
});

app.use("/api/repairs", repairRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas");
    app.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on http://localhost:${process.env.PORT || 5000}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });
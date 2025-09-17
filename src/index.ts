import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import studentRoutes from "./routes/studentRoutes";

const app = express();
app.use(cors({
  origin: "http://localhost:3000", 
  credentials: true,              
}));

app.use(express.json());

// Routes
app.use("/api", studentRoutes);

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/studentsdb")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.listen(5000, () => {
  console.log("🚀 Server running at http://localhost:5000");
});

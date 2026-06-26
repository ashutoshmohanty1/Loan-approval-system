require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

// ================= CORS CONFIG =================
app.use(
  cors({
    origin: [
      "http://localhost:5173", // local frontend
      process.env.FRONTEND_URL, // production frontend
    ],
    credentials: true,
  })
);

// ================= MIDDLEWARE =================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ================= ROUTES IMPORT =================
const authRoutes = require("./routes/authroutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const loanRoutes = require("./routes/loanRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

// ================= ROOT TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("🚀 Loan Approval Backend Running Successfully");
});

// ================= API ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/loan", loanRoutes);
app.use("/api/analytics", analyticsRoutes);

// ================= DATABASE CONNECTION =================
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected");
    console.log("Connected DB:", mongoose.connection.name);
  })
  .catch((err) => {
    console.error("❌ MongoDB Error:", err.message);
  });

// ================= HANDLE UNKNOWN ROUTES =================
app.use((req, res) => {
  res.status(404).json({ message: "Route Not Found" });
});

// ================= SERVER START =================
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log("User connected: ",socket.id);

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
const express = require("express");
const router = express.Router();

// ✅ CORRECT IMPORT
const authController = require("../controllers/authController");

const {
  registerUser,
  loginUser,
  getAllUsers,
  forgotPassword,
  resetPassword
} = authController;

// ================= ROUTES =================

// AUTH
router.post("/register", registerUser);
router.post("/login", loginUser);

// ADMIN
router.get("/users", getAllUsers);

// PASSWORD
router.post("/forgot-password", forgotPassword);
router.put("/reset-password/:token", resetPassword);

module.exports = router;
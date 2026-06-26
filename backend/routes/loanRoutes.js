const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authmiddleware");

const {
  applyLoan,
  getAllLoans,
  getUserLoans,
  updateLoanStatus,
  generateReceipt
} = require("../controllers/loanController");

// 🔐 PROTECTED ROUTES
router.post("/apply", authMiddleware, applyLoan);
router.get("/all", authMiddleware, getAllLoans);
router.get("/user/:userId", authMiddleware, getUserLoans);
router.put("/update-status", authMiddleware, updateLoanStatus);
router.get("/receipt/:loanId", authMiddleware, generateReceipt);

module.exports = router;
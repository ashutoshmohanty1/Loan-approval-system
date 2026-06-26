const express = require("express");
const router = express.Router();

const {
  addFeedback,
  getAllFeedbacks,
  getUserFeedbacks,
  deleteFeedback,
} = require("../controllers/feedbackController");

// User adds feedback
router.post("/add", addFeedback);

// Admin gets all feedbacks
router.get("/all", getAllFeedbacks);

// Get feedbacks by user
router.get("/user/:userId", getUserFeedbacks);

// Admin deletes feedback
router.delete("/delete/:feedbackId", deleteFeedback);

module.exports = router;

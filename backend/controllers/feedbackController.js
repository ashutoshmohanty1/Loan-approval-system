const Feedback = require("../models/Feedback");

// ADD FEEDBACK (USER)
exports.addFeedback = async (req, res) => {
  try {
    const { userId, message } = req.body;

    if (!userId || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const feedback = new Feedback({
      userId,
      message,
    });

    await feedback.save();

    res.status(201).json({
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    console.error("ADD FEEDBACK ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET ALL FEEDBACKS (ADMIN)
exports.getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(feedbacks);
  } catch (error) {
    console.error("GET ALL FEEDBACKS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET FEEDBACKS BY USER (OPTIONAL)
exports.getUserFeedbacks = async (req, res) => {
  try {
    const { userId } = req.params;

    const feedbacks = await Feedback.find({ userId })
      .sort({ createdAt: -1 });

    res.status(200).json(feedbacks);
  } catch (error) {
    console.error("GET USER FEEDBACK ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE FEEDBACK (ADMIN)
exports.deleteFeedback = async (req, res) => {
  try {
    const { feedbackId } = req.params;

    const feedback = await Feedback.findByIdAndDelete(feedbackId);

    if (!feedback) {
      return res.status(404).json({ message: "Feedback not found" });
    }

    res.status(200).json({
      message: "Feedback deleted successfully",
    });
  } catch (error) {
    console.error("DELETE FEEDBACK ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

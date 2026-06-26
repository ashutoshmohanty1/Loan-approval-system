const User = require("../models/User");
const Loan = require("../models/Loan");

exports.getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalLoans = await Loan.countDocuments();
    const pendingLoans = await Loan.countDocuments({ status: "pending" });
    const approvedLoans = await Loan.countDocuments({ status: "approved" });
    const rejectedLoans = await Loan.countDocuments({ status: "rejected" });

    const approvalRate =
      totalLoans === 0
        ? 0
        : ((approvedLoans / totalLoans) * 100).toFixed(2);

    // Monthly growth (last 6 months)
    const monthlyData = await Loan.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.status(200).json({
      totalUsers,
      totalLoans,
      pendingLoans,
      approvedLoans,
      rejectedLoans,
      approvalRate,
      monthlyData,
    });
  } catch (error) {
    console.error("ANALYTICS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
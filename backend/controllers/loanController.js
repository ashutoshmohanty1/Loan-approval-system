const Loan = require("../models/Loan");
const mongoose = require("mongoose");
const PDFDocument = require("pdfkit");

// ================= APPLY LOAN =================
exports.applyLoan = async (req, res) => {
  try {

    let {
      userId,
      amount,
      income,
      employment,
      creditScore,
      tenure,
      bank,
      interestRate,
      collateral
    } = req.body;

    // ===== VALIDATION =====
    if (
      !userId ||
      !amount ||
      !income ||
      !employment ||
      !creditScore ||
      !tenure ||
      !bank ||
      !interestRate ||
      !collateral
    ) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const amt = Number(amount);
    const inc = Number(income);
    const credit = Number(creditScore);
    const years = Number(tenure);

    const ratio = amt > 0 ? inc / amt : 0;

    let score = 0;
    let reasons = [];

    // ===== CREDIT =====
    if (credit >= 800) {
      score += 40;
      reasons.push("Excellent credit score");
    } else if (credit >= 700) {
      score += 30;
      reasons.push("Good credit score");
    } else if (credit >= 600) {
      score += 20;
      reasons.push("Average credit score");
    } else {
      score += 10;
      reasons.push("Low credit score");
    }

    // ===== INCOME =====
    if (ratio >= 0.25) {
      score += 30;
      reasons.push("Strong income-to-loan ratio");
    } else if (ratio >= 0.15) {
      score += 20;
      reasons.push("Moderate income ratio");
    } else if (ratio >= 0.1) {
      score += 10;
      reasons.push("Low income ratio");
    } else {
      reasons.push("Very weak income ratio");
    }

    // ===== EMPLOYMENT =====
    if (employment === "salaried") {
      score += 15;
      reasons.push("Stable job");
    } else {
      score += 10;
      reasons.push("Self-employed");
    }

    // ===== COLLATERAL =====
    if (collateral === "property") {
      score += 20;
      reasons.push("Strong collateral");
    } else if (collateral === "gold") {
      score += 15;
      reasons.push("Gold collateral");
    } else {
      score += 5;
      reasons.push("No collateral");
    }

    // ===== TENURE =====
    if (years <= 3) {
      score += 15;
    } else if (years <= 5) {
      score += 10;
    } else {
      score += 5;
    }

    // ===== PROBABILITY =====
    const probability = Math.min(95, score);

    // ===== RISK =====
    let riskLevel = "High";
    if (score >= 75) riskLevel = "Low";
    else if (score >= 50) riskLevel = "Medium";

    // ===== STATUS =====
    let status = "pending";
    let autoProcessed = false;

    if (score >= 80) {
      status = "approved";
      autoProcessed = true;
    } else if (score < 40) {
      status = "rejected";
      autoProcessed = true;
    }

    const explanation = reasons.join(", ");

    console.log("ML RESULT:", { score, probability, riskLevel, status });

    const newLoan = await Loan.create({
      userId,
      amount: amt,
      income: inc,
      employment,
      creditScore: credit,
      tenure: years,
      bank,
      interestRate,
      collateral,
      mlScore: score,
      probability,
      riskLevel,
      explanation,
      status,
    });

    // ===== AUTO FINAL DECISION =====
    if (!autoProcessed) {
      setTimeout(async () => {
        try {
          const loan = await Loan.findById(newLoan._id);

          if (loan && loan.status === "pending") {

            const finalStatus =
              score >= 80 ? "approved" :
              score >= 50 ? "pending" :
              "rejected";

            await Loan.findByIdAndUpdate(newLoan._id, {
              status: finalStatus,
              explanation:
                finalStatus === "approved"
                  ? "Approved after ML review"
                  : "Rejected after ML review"
            });

            console.log("AUTO FINAL DECISION:", finalStatus);
          }
        } catch (err) {
          console.log("Auto decision error:", err);
        }
      }, 120000);
    }

    res.status(201).json({
      message: `Loan Applied Successfully. Status: ${status}`,
      loan: newLoan,
    });

  } catch (error) {
    console.log("APPLY LOAN ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET ALL LOANS =================
exports.getAllLoans = async (req, res) => {
  try {
    const loans = await Loan.find().populate("userId");
    res.json(loans);
  } catch (error) {
    console.log("GET ALL LOANS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= UPDATE STATUS =================
exports.updateLoanStatus = async (req, res) => {
  try {
    const { loanId, status } = req.body;

    console.log("BODY:", req.body);

    if (!mongoose.Types.ObjectId.isValid(loanId)) {
      return res.status(400).json({ message: "Invalid Loan ID" });
    }

    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updatedLoan = await Loan.findByIdAndUpdate(
      loanId,
      { status },
      { new: true }
    );

    if (!updatedLoan) {
      return res.status(404).json({ message: "Loan not found" });
    }

    res.json({
      message: "Loan updated successfully",
      loan: updatedLoan
    });

  } catch (error) {
    console.log("UPDATE STATUS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET USER LOANS =================
exports.getUserLoans = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid User ID" });
    }

    const loans = await Loan.find({ userId });
    res.json(loans);
  } catch (error) {
    console.log("GET USER LOANS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= MONTHLY ANALYTICS =================
exports.getMonthlyApprovedAmount = async (req, res) => {
  try {
    const data = await Loan.aggregate([
      { $match: { status: "approved" } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalAmount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(data);
  } catch (error) {
    console.log("MONTHLY ANALYTICS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= PDF RECEIPT =================
exports.generateReceipt = async (req, res) => {
  try {
    const { loanId } = req.params;

    const loan = await Loan.findById(loanId).populate("userId");

    if (!loan) {
      return res.status(404).json({ message: "Loan not found" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=loan-${loan._id}.pdf`
    );

    const doc = new PDFDocument();
    doc.pipe(res);

    doc.fontSize(20).text("Loan Receipt", { align: "center" });
    doc.moveDown();

    doc.text(`Loan ID: ${loan._id}`);
    doc.text(`Name: ${loan.userId.name}`);
    doc.text(`Email: ${loan.userId.email}`);
    doc.text(`Amount: ₹ ${loan.amount}`);
    doc.text(`Bank: ${loan.bank}`);
    doc.text(`Interest: ${loan.interestRate}%`);
    doc.text(`Collateral: ${loan.collateral}`);
    doc.text(`ML Score: ${loan.mlScore}`);
    doc.text(`Probability: ${loan.probability}%`);
    doc.text(`Risk Level: ${loan.riskLevel}`);
    doc.text(`Status: ${loan.status}`);
    doc.text(`Date: ${loan.createdAt.toDateString()}`);

    doc.end();

  } catch (error) {
    console.log("PDF ERROR:", error);
    res.status(500).json({ message: "Server error generating PDF" });
  }
};
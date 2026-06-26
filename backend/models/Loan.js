const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  amount: {
    type: Number,
    required: true
  },
  income: {
    type: Number,
    required: true
  },
  employment: {
    type: String,
    enum: ["salaried","self-employed"],
    required: true
  },
  creditScore: {
    type: Number,
    required: true
  },
  tenure: {
    type: Number,
    required: true
  },
  bank: {
    type: String,
    required: true
  },
  interestRate: {
    type: Number,
    required: true
  },
  collateral: {
    type: String,
    enum: ["gold" , "property" , "house" , "none"],
    required: true
  },
  mlScore: Number,
  probability: Number,
  riskLevel: String,
  explanation: String,

  status: {
    type: String,
    enum: ["pending" , "approved" , "rejected"],
    default: "pending",
  },

}, {
  timestamps:true
});

module.exports = mongoose.model("Loan", loanSchema);
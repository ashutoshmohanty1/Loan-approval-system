import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./loan.css";

function LoanForm() {
  const navigate = useNavigate();

  // Logged-in user
  const user = JSON.parse(localStorage.getItem("user"));

  const [form, setForm] = useState({
    amount: "",
    income: "",
    employment: "",
    creditScore: "",
    tenure: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // IMPORTANT: clear old error first
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/loan/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          amount: form.amount,
          income: form.income,
          employment: form.employment,
          creditScore: form.creditScore,
          tenure: form.tenure,
        }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        // ignore JSON parse errors
      }

      if (!res.ok) {
        setError(data.message || "Loan submission failed");
        return;
      }

      // SUCCESS
      alert("Loan application submitted successfully ✅");
      navigate("/user");
    } catch (err) {
      // Only true network/server errors
      setError("Server not responding");
    }
  };

  return (
    <div className="loan-container">
      <div className="loan-card">
        <div className="back-link" onClick={() => navigate("/user")}>
          ← Back to Dashboard
        </div>

        <h2>Loan Application</h2>

        {error && <p style={{ color: "red", marginBottom: "10px" }}>{error}</p>}

        <form className="loan-form" onSubmit={handleSubmit}>
          <label>Loan Amount</label>
          <input
            type="number"
            name="amount"
            value={form.amount}
            onChange={handleChange}
            required
          />

          <label>Monthly Income</label>
          <input
            type="number"
            name="income"
            value={form.income}
            onChange={handleChange}
            required
          />

          <label>Employment Type</label>
          <select
            name="employment"
            value={form.employment}
            onChange={handleChange}
            required
          >
            <option value="">Select</option>
            <option value="salaried">Salaried</option>
            <option value="self-employed">Self Employed</option>
          </select>

          <label>Credit Score</label>
          <input
            type="number"
            name="creditScore"
            value={form.creditScore}
            onChange={handleChange}
            required
          />

          <label>Loan Tenure (years)</label>
          <input
            type="number"
            name="tenure"
            value={form.tenure}
            onChange={handleChange}
            required
          />

          <button type="submit">Submit Application</button>
        </form>
      </div>
    </div>
  );
}

export default LoanForm;

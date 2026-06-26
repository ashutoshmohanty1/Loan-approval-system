import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import "./userDashboard.css";

function UserDashboard() {

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [loans, setLoans] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [statusFilter, setStatusFilter] = useState("all");

  const [amount, setAmount] = useState("");
  const [income, setIncome] = useState("");
  const [employment, setEmployment] = useState("salaried");
  const [creditScore, setCreditScore] = useState("");
  const [tenure, setTenure] = useState("");

  const [bank, setBank] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [collateral, setCollateral] = useState("");

  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [result, setResult] = useState(null);

  // 🔐 PROTECTION
  useEffect(() => {
    if (!user || !token) {
      navigate("/login");
    }
  }, []);

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ================= THEME =================
  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  // ================= EMI =================
  const calculateEMI = () => {
    const principal = Number(amount);
    const rate = 8 / 100 / 12;
    const months = Number(tenure) * 12;

    if (!principal || !months) return 0;

    const emi =
      (principal * rate * Math.pow(1 + rate, months)) /
      (Math.pow(1 + rate, months) - 1);

    return emi ? emi.toFixed(0) : 0;
  };

  // ================= FETCH LOANS =================
  const fetchLoans = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/loan/user/${user.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await res.json();

      if (!res.ok) {
        console.log(data.message);
        return;
      }

      const list = Array.isArray(data) ? data : [];
      setLoans(list);

      const unread = list.filter(
        (loan) =>
          loan.status === "approved" ||
          loan.status === "rejected"
      );

      setNotifications(unread);

    } catch (error) {
      console.log("Loan fetch error", error);
    }
  };

  // ================= SOCKET =================
  useEffect(() => {
    fetchLoans();

    const socket = io("http://localhost:5000");

    socket.on("loanStatusUpdated", (data) => {
      if (data.userId === user.id) {
        fetchLoans();
      }
    });

    return () => socket.disconnect();

  }, []);

  // ================= APPLY LOAN =================
  const applyLoan = async (e) => {
    e.preventDefault();

    if (!bank || !collateral) {
      alert("Select bank and collateral");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/loan/apply",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            userId: user.id,
            amount,
            income,
            employment,
            creditScore,
            tenure,
            bank,
            interestRate,
            collateral
          })
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }

      alert(data.message);
      setResult(data.loan);

      fetchLoans();

      // reset
      setAmount("");
      setIncome("");
      setCreditScore("");
      setTenure("");
      setBank("");
      setInterestRate("");
      setCollateral("");

    } catch (error) {
      alert("Loan failed");
    }
  };

  // ================= PDF DOWNLOAD =================
  const downloadReceipt = async (loanId) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/loan/receipt/${loanId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!res.ok) {
        alert("Download failed");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `loan-${loanId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();

    } catch (error) {
      alert("PDF error");
    }
  };

  // ================= FEEDBACK =================
  const submitFeedback = async () => {
    if (!feedbackMessage) {
      alert("Write feedback");
      return;
    }

    try {
      const res = await fetch(
        "http://localhost:5000/api/feedback/add",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            userId: user.id,
            message: feedbackMessage
          })
        }
      );

      const data = await res.json();
      alert(data.message);
      setFeedbackMessage("");

    } catch (error) {
      alert("Feedback failed");
    }
  };

  const filteredLoans =
    statusFilter === "all"
      ? loans
      : loans.filter((loan) => loan.status === statusFilter);

  return (
    <div className={`user-layout ${theme}`}>

      {/* NAVBAR */}
      <div className="navbar">
        <h2>Loan System</h2>

        <div className="nav-right">
          <span>Welcome, {user?.name}</span>

          <div onClick={() => setShowDropdown(!showDropdown)}>
            🔔 {notifications.length}
          </div>

          <button onClick={toggleTheme}>Toggle</button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {/* MAIN */}
      <div className="main-content">

        {/* APPLY */}
        <div className="card">
          <h3>Apply Loan</h3>

          <form onSubmit={applyLoan}>
            <input type="number" placeholder="Amount" 
              value={amount} onChange={(e)=>setAmount(e.target.value)} required />

            <input type="number" placeholder="Income" 
              value={income} onChange={(e)=>setIncome(e.target.value)} required />

            <select value={employment}
              onChange={(e)=>setEmployment(e.target.value)}>
              <option value="salaried">Salaried</option>
              <option value="self-employed">Self Employed</option>
            </select>

            <input type="number" placeholder="Credit Score"
              value={creditScore} onChange={(e)=>setCreditScore(e.target.value)} required />

            <input type="number" placeholder="Tenure"
              value={tenure} onChange={(e)=>setTenure(e.target.value)} required />

            {/* BANK */}
            <select value={bank} onChange={(e)=>{
              const b = e.target.value;
              setBank(b);

              if(b==="SBI") setInterestRate(8.5);
              else if(b==="HDFC") setInterestRate(9.2);
              else if(b==="ICICI") setInterestRate(9.5);
            }}>
              <option value="">Select Bank</option>
              <option value="SBI">SBI</option>
              <option value="HDFC">HDFC</option>
              <option value="ICICI">ICICI</option>
            </select>

            <input value={interestRate} placeholder="Interest" readOnly />

            {/* COLLATERAL */}
            <select value={collateral} 
              onChange={(e)=>setCollateral(e.target.value)}>
              <option value="">Select Collateral</option>
              <option value="gold">Gold</option>
              <option value="property">Property</option>
              <option value="house">House</option>
              <option value="none">None</option>
            </select>

            <p>EMI: ₹ {calculateEMI()}</p>

            <button type="submit">Apply Loan</button>
          </form>
        </div>

        {/* RESULT */}
        {result && (
          <div className="card">
            <h3>Result</h3>
            <p>Status: {result.status}</p>
            <p>Probability: {result.probability}%</p>
            <p>Risk: {result.riskLevel}</p>
          </div>
        )}

        {/* LOANS */}
        {filteredLoans.map((loan) => (
          <div key={loan._id} className="card">
            <p>₹ {loan.amount}</p>
            <p>Status: {loan.status}</p>
            <p>Bank: {loan.bank}</p>
            <p>Interest: {loan.interestRate}%</p>
            <p>Collateral: {loan.collateral}</p>

            {loan.status === "approved" && (
              <button onClick={() => downloadReceipt(loan._id)}>
                Download Receipt
              </button>
            )}
          </div>
        ))}

        {/* FEEDBACK */}
        <div className="card">
          <textarea
            placeholder="Enter Review..."
            value={feedbackMessage}
            className="textarea"
            onChange={(e)=>setFeedbackMessage(e.target.value)}
          />
          <button onClick={submitFeedback}>Send Feedback</button>
        </div>

      </div>
    </div>
  );
}

export default UserDashboard;
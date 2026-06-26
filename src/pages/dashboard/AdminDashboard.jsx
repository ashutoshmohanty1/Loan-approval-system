import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CountUp from "react-countup";
import "./dashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("analytics");
  const [theme, setTheme] = useState("dark");

  const [analytics, setAnalytics] = useState(null);
  const [loans, setLoans] = useState([]);
  const [users, setUsers] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  // ================= TOGGLE THEME =================
  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  // ================= FETCH DATA =================
  useEffect(() => {
    if (activeTab === "analytics") fetchAnalytics();
    if (activeTab === "loans") fetchLoans();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "feedbacks") fetchFeedbacks();
  }, [activeTab]);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/analytics");
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.log("Analytics error");
    }
  };

  const fetchLoans = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/loan/all",{
        headers:{
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setLoans(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Loan fetch error");
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/auth/users",{
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
      );
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("User fetch error");
    }
  };

  const fetchFeedbacks = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/feedback/all",{
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setFeedbacks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Feedback fetch error");
    }
  };

  // ================= MANUAL APPROVE / REJECT =================
  const updateStatus = async (loanId, status) => {
    const token = localStorage.getItem("token");

    await fetch("http://localhost:5000/api/loan/update-status", {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json" ,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ loanId, status }),
    });

    fetchLoans();
    fetchAnalytics();
  };

  return (
    <div className={`admin-layout ${theme}`}>
      {/* SIDEBAR */}
      <div className="sidebar">
        <div>
          <h2>Admin Panel</h2>

          {["analytics", "loans", "users", "feedbacks"].map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "active-link" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button onClick={toggleTheme}>Toggle Theme</button>
          <button onClick={logout}>Logout</button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="main-content">

        {/* ================= ANALYTICS ================= */}
        {activeTab === "analytics" && analytics && (
          <div className="dashboard-cards">
            <div className="card">
              <h3>Total Users</h3>
              <CountUp end={analytics.totalUsers} duration={2} />
            </div>

            <div className="card">
              <h3>Total Loans</h3>
              <CountUp end={analytics.totalLoans} duration={2} />
            </div>

            <div className="card">
              <h3>Approved</h3>
              <CountUp end={analytics.approvedLoans} duration={2} />
            </div>

            <div className="card">
              <h3>Rejected</h3>
              <CountUp end={analytics.rejectedLoans} duration={2} />
            </div>
          </div>
        )}

        {/* ================= LOANS ================= */}
        {activeTab === "loans" &&
          loans.map((loan) => (
            <div key={loan._id} className="loan-card">
              <h3>{loan.userId?.name}</h3>

              <p>Amount: ₹{loan.amount}</p>
              <p>Status: {loan.status}</p>

              <p>
                Approval Probability:{" "}
                <strong>{loan.probability}%</strong>
              </p>

              <p>
                Risk Level:{" "}
                <span className={`risk-${loan.riskLevel?.toLowerCase()}`}>
                  {loan.riskLevel}
                </span>
              </p>

              {loan.status === "pending" && (
                <>
                  <button onClick={() => updateStatus(loan._id, "approved")}>
                    Approve
                  </button>
                  <button onClick={() => updateStatus(loan._id, "rejected")}>
                    Reject
                  </button>
                </>
              )}
            </div>
          ))}

        {/* ================= USERS ================= */}
        {activeTab === "users" &&
          users.map((user) => (
            <div key={user._id} className="card">
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <p>Role: {user.role}</p>
            </div>
          ))}

        {/* ================= FEEDBACKS ================= */}
        {activeTab === "feedbacks" &&
          feedbacks.map((fb) => (
            <div key={fb._id} className="card">
              <p><strong>{fb.userId?.name}</strong></p>
              <p>{fb.message}</p>
            </div>
          ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
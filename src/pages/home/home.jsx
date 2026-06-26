import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./home.css";

function Home() {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");

  const submitFeedback = async () => {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
      alert("Please login first to submit feedback");
      navigate("/login");
      return;
    }

    if (!message) {
      alert("Please write feedback");
      return;
    }

    try {

      const res = await fetch("http://localhost:5000/api/feedback/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          message: message
        }),
      });

      const data = await res.json();

      alert(data.message);

      setMessage("");

    } catch (error) {

      console.log(error);
      alert("Error submitting feedback");

    }
  };

  return (
    <div className="home-container">

      {/* Navbar */}
      <div className="navbar">
        <h1>Loan Approval System</h1>

        <div className="nav-links">
          <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Home
          </NavLink>

          <NavLink to="/login" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Login
          </NavLink>

          <NavLink to="/register" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            Register
          </NavLink>
        </div>
      </div>

      {/* Hero */}
      <div className="hero">
        <h2>Smart Loan Approval Using Machine Learning</h2>

        <p>
          A secure and intelligent system that predicts loan approval using
          applicant data.
        </p>

        <button
          className="get-started-btn"
          onClick={() => navigate("/register")}
        >
          Get Started
        </button>
      </div>

      {/* Notes */}
      <div className="section">
        <h3>Important Notes</h3>

        <div className="notes">
          <ul>
            <li>✔ This system provides prediction support.</li>
            <li>✔ Final approval depends on bank policies.</li>
            <li>✔ User data is securely handled.</li>
            <li>✔ ML models are used for prediction.</li>
          </ul>
        </div>
      </div>

      {/* Feedback */}
      <div className="section">

        <h3>Feedback</h3>

        <div className="feedback-box">

          <textarea
            placeholder="Write your feedback here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button onClick={submitFeedback}>
            Submit Feedback
          </button>

        </div>

      </div>

      {/* Footer */}
      <div className="footer">
        © 2026 Loan Approval Prediction System | MCA Final Year Project
      </div>

    </div>
  );
}

export default Home;
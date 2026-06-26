import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "./forget.css";

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      alert("Please enter your email");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      console.log("Full Response:", data);

      if (!res.ok) {
        alert(data.message);
        setLoading(false);
        return;
      }

      alert(data.message);

      // 🔥 SHOW RESET LINK IN BROWSER CONSOLE
      console.log("Reset Link:", data.resetUrl);

    } catch (error) {
      console.log("Frontend Error:", error);
      alert("Something went wrong");
    }

    setEmail("");
    setLoading(false);
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <div className="back-link" onClick={() => navigate("/")}>
          ← Back to Home
        </div>

        <h2>Forgot Password</h2>
        <p>Enter your registered email to reset your password</p>

        <form className="forgot-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <div className="forgot-footer">
          <button onClick={() => navigate("/login")}>Login</button>
          <button onClick={() => navigate("/register")}>Register</button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    // Validation
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match!");
      setLoading(false);
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long!");
      setLoading(false);
      return;
    }

    // Single-role app: always register admins
    const registrationData = {
      username: form.username,
      email: form.email,
      password: form.password,
      role: "admin"
    };

    try {
      const response = await fetch("http://127.0.0.1:8000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(registrationData)
      });

      if (response.ok) {
        setSuccess("Account created successfully! Redirecting to login...");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        const data = await response.json();
        setError(data.detail || "Registration failed. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <nav className="navbar navbar-dark" style={styles.navbar}>
        <div className="container-fluid">
          <Link to="/" className="navbar-brand" style={styles.brand}>
            🔒 CyberIDS
          </Link>
        </div>
      </nav>

      <div style={styles.signupWrapper}>
        <div style={styles.signupBox}>
          <div style={styles.signupHeader}>
            <h2 className="text-center" style={styles.title}>Create Account</h2>
            <p className="text-center" style={styles.subtitle}>Join the security revolution</p>
          </div>

          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert" style={styles.alert}>
              <strong>Error:</strong> {error}
              <button type="button" className="btn-close" onClick={() => setError("")}></button>
            </div>
          )}

          {success && (
            <div className="alert alert-success alert-dismissible fade show" role="alert" style={styles.alertSuccess}>
              <strong>Success!</strong> {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="username" className="form-label" style={styles.label}>Username</label>
              <input
                type="text"
                className="form-control"
                id="username"
                placeholder="Choose a username"
                value={form.username}
                onChange={(e) => setForm({...form, username: e.target.value})}
                required
                style={styles.input}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="email" className="form-label" style={styles.label}>Email Address</label>
              <input
                type="email"
                className="form-control"
                id="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                required
                style={styles.input}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label" style={styles.label}>Password</label>
              <input
                type="password"
                className="form-control"
                id="password"
                placeholder="Create a strong password"
                value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                required
                style={styles.input}
              />
              <small style={styles.hint}>Password must be at least 8 characters long</small>
            </div>

            <div className="mb-3">
              <label htmlFor="confirmPassword" className="form-label" style={styles.label}>Confirm Password</label>
              <input
                type="password"
                className="form-control"
                id="confirmPassword"
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                required
                style={styles.input}
              />
            </div>
            <button
              type="submit"
              className="btn btn-lg w-100"
              disabled={loading}
              style={styles.btnSubmit}
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          <div style={styles.divider}></div>

          <div style={styles.footer}>
            <p className="text-center mb-0" style={styles.footerText}>
              Already have an account?{" "}
              <Link to="/login" style={styles.link}>Sign in here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "linear-gradient(135deg, #0a0e27 0%, #1a2847 50%, #2a4877 100%)",
    minHeight: "100vh"
  },
  navbar: {
    background: "linear-gradient(90deg, #0f172e 0%, #1a2847 100%)",
    borderBottom: "2px solid #00d4ff"
  },
  brand: {
    fontSize: "1.5rem",
    color: "#00d4ff",
    letterSpacing: "2px",
    fontWeight: "bold"
  },
  signupWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "calc(100vh - 80px)",
    padding: "20px"
  },
  signupBox: {
    background: "linear-gradient(135deg, #0f172e 0%, #1a2847 100%)",
    border: "2px solid #00d4ff",
    borderRadius: "15px",
    padding: "3rem 2.5rem",
    width: "100%",
    maxWidth: "450px",
    boxShadow: "0 10px 40px rgba(0, 212, 255, 0.2)"
  },
  signupHeader: {
    marginBottom: "2rem",
    textAlign: "center"
  },
  title: {
    color: "#00d4ff",
    fontWeight: "bold",
    fontSize: "2rem",
    textShadow: "0 0 15px rgba(0, 212, 255, 0.3)",
    marginBottom: "0.5rem"
  },
  subtitle: {
    color: "#64b5f6",
    fontSize: "1rem",
    marginBottom: "0"
  },
  alert: {
    background: "rgba(255, 23, 68, 0.1)",
    border: "1px solid #ff1744",
    color: "#ff6b6b"
  },
  alertSuccess: {
    background: "rgba(76, 175, 80, 0.1)",
    border: "1px solid #4caf50",
    color: "#81c784"
  },
  input: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid #00d4ff",
    color: "#e0e0e0",
    borderRadius: "8px",
    padding: "10px 15px",
    fontSize: "1rem"
  },
  hint: {
    color: "#90caf9",
    fontSize: "0.85rem",
    marginTop: "0.25rem"
  },
  btnSubmit: {
    background: "linear-gradient(90deg, #00d4ff 0%, #0099cc 100%)",
    color: "#0a0e27",
    border: "none",
    fontWeight: "bold",
    borderRadius: "8px",
    padding: "12px",
    marginTop: "1.5rem",
    transition: "all 0.3s ease"
  },
  divider: {
    borderTop: "1px solid rgba(0, 212, 255, 0.2)",
    margin: "2rem 0"
  },
  footer: {
    textAlign: "center"
  },
  footerText: {
    color: "#b0bec5",
    fontSize: "0.95rem"
  },
  link: {
    color: "#00d4ff",
    textDecoration: "none",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.3s ease"
  },
  label: {
    color: "#00d4ff",
    fontWeight: "600",
    fontSize: "0.95rem"
  }
};

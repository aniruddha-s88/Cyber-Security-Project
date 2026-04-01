import { Link, useNavigate } from "react-router-dom";

export default function AccessDenied() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div style={styles.container}>
      <nav className="navbar navbar-dark" style={styles.navbar}>
        <div className="container-fluid">
          <Link to="/" className="navbar-brand" style={styles.brand}>
            🔒 CyberIDS
          </Link>
          <button
            className="btn btn-outline-light"
            onClick={handleLogout}
            style={styles.logoutBtn}
          >
            Logout
          </button>
        </div>
      </nav>

      <div style={styles.content}>
        <div style={styles.card}>
          <div style={styles.iconContainer}>
            <div style={styles.icon}>🚫</div>
          </div>
          <h1 style={styles.title}>Access Denied</h1>
          <p style={styles.message}>
            You don't have permission to access this page.
          </p>
          <div style={styles.actions}>
            <Link to="/" className="btn btn-lg" style={styles.btnHome}>
              Go to Home
            </Link>
          </div>

          <div style={styles.infoBox}>
            <h5>ℹ️ Information</h5>
            <p>
              Admin-only pages require administrator privileges. If you believe
              this is an error, please contact your system administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "linear-gradient(135deg, #0a0e27 0%, #1a2847 100%)",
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
  logoutBtn: {
    borderColor: "#00d4ff",
    color: "#00d4ff"
  },
  content: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "calc(100vh - 80px)",
    padding: "2rem"
  },
  card: {
    background: "linear-gradient(135deg, #0f172e 0%, #1a2847 100%)",
    border: "2px solid #ff6b6b",
    borderRadius: "15px",
    padding: "3rem 2rem",
    textAlign: "center",
    maxWidth: "500px",
    boxShadow: "0 10px 40px rgba(255, 107, 107, 0.2)"
  },
  iconContainer: {
    marginBottom: "2rem"
  },
  icon: {
    fontSize: "5rem",
    display: "inline-block"
  },
  title: {
    color: "#ff6b6b",
    fontWeight: "bold",
    fontSize: "2.5rem",
    marginBottom: "1rem"
  },
  message: {
    color: "#b0bec5",
    fontSize: "1.1rem",
    marginBottom: "1.5rem"
  },
  actions: {
    display: "flex",
    gap: "1rem",
    flexDirection: "column",
    marginBottom: "2rem"
  },
  btnHome: {
    background: "linear-gradient(90deg, #00d4ff 0%, #0099cc 100%)",
    color: "#0a0e27",
    border: "none",
    fontWeight: "bold",
    borderRadius: "50px"
  },
  infoBox: {
    background: "rgba(255, 107, 107, 0.05)",
    border: "1px solid rgba(255, 107, 107, 0.2)",
    borderRadius: "8px",
    padding: "1.5rem",
    color: "#b0bec5"
  }
};

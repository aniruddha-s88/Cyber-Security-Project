import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div style={styles.pageWrapper}>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark" style={styles.navbar}>
        <div className="container-fluid">
          <span className="navbar-brand fw-bold" style={styles.brand}>
            🔒 CyberIDS
          </span>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link" href="#features">Features</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#how-it-works">How It Works</a>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/login">Login</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={styles.heroSection}>
        <div className="container">
          <div className="row align-items-center" style={{ minHeight: "80vh" }}>
            <div className="col-lg-6">
              <h1 style={styles.heroTitle}>
                Enterprise Network Defense
              </h1>
              <p style={styles.heroSubtitle}>
                Real-time threat detection and intelligent prevention powered by Snort IDS and FastAPI
              </p>
              <p style={styles.heroDescription}>
                Protect your infrastructure from cyber threats with our hybrid intrusion detection and prevention system. Monitor threats in real-time and block malicious activity instantly.
              </p>
              <div style={styles.heroButtons}>
                <Link to="/signup" className="btn btn-lg" style={styles.btnPrimary}>
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-lg" style={styles.btnSecondary}>
                  Sign In
                </Link>
              </div>
            </div>
            <div className="col-lg-6">
              <div style={styles.heroIllustration}>
                <div style={styles.animatedShield}>🛡️</div>
                <div style={styles.threatIndicators}>
                  <div style={styles.threatDot} className="threat-pulse"></div>
                  <div style={styles.threatDot} className="threat-pulse" styles={{ animationDelay: "0.5s" }}></div>
                  <div style={styles.threatDot} className="threat-pulse" styles={{ animationDelay: "1s" }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={styles.featuresSection}>
        <div className="container py-5">
          <h2 style={styles.sectionTitle}>Key Features</h2>
          <div className="row mt-5">
            <div className="col-md-4 mb-4">
              <div style={styles.featureCard} className="card h-100">
                <div style={styles.featureIcon}>⚡</div>
                <div className="card-body text-center">
                  <h5 className="card-title">Real-Time Detection</h5>
                  <p className="card-text">Monitor network traffic in real-time with Snort IDS technology</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div style={styles.featureCard} className="card h-100">
                <div style={styles.featureIcon}>🚀</div>
                <div className="card-body text-center">
                  <h5 className="card-title">Instant Prevention</h5>
                  <p className="card-text">Block threats automatically with intelligent IPS capabilities</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div style={styles.featureCard} className="card h-100">
                <div style={styles.featureIcon}>📊</div>
                <div className="card-body text-center">
                  <h5 className="card-title">Live Dashboard</h5>
                  <p className="card-text">Comprehensive admin panel to visualize threats and responses</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={styles.howItWorksSection}>
        <div className="container py-5">
          <h2 style={styles.sectionTitle}>How It Works</h2>
          <div className="row mt-5">
            <div className="col-md-6 mb-4">
              <div style={styles.stepCard}>
                <div style={styles.stepNumber}>1</div>
                <h5>Network Monitoring</h5>
                <p>Snort monitors all incoming and outgoing network traffic</p>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div style={styles.stepCard}>
                <div style={styles.stepNumber}>2</div>
                <h5>Threat Analysis</h5>
                <p>ML algorithms analyze patterns and detect suspicious activity</p>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div style={styles.stepCard}>
                <div style={styles.stepNumber}>3</div>
                <h5>Instant Alert</h5>
                <p>Threats are detected and flagged immediately</p>
              </div>
            </div>
            <div className="col-md-6 mb-4">
              <div style={styles.stepCard}>
                <div style={styles.stepNumber}>4</div>
                <h5>Automatic Block</h5>
                <p>Malicious IPs are blocked and quarantined automatically</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={styles.ctaSection}>
        <div className="container py-5 text-center">
          <h2 style={styles.ctaTitle}>Ready to Protect Your Network?</h2>
          <p style={styles.ctaSubtitle}>Start your free trial today and experience enterprise-grade security</p>
          <Link to="/signup" className="btn btn-lg" style={styles.btnCTA}>
            Sign Up Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <div className="container text-center py-4">
          <p>&copy; 2026 CyberIDS. Protect. Detect. Prevent.</p>
        </div>
      </footer>

      <style>{`
        .threat-pulse {
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

const styles = {
  pageWrapper: {
    background: "#0a0e27",
    color: "#e0e0e0",
    minHeight: "100vh"
  },
  navbar: {
    background: "linear-gradient(90deg, #0f172e 0%, #1a2847 100%)",
    borderBottom: "2px solid #00d4ff",
    boxShadow: "0 2px 15px rgba(0, 212, 255, 0.1)"
  },
  brand: {
    fontSize: "1.5rem",
    color: "#00d4ff",
    letterSpacing: "2px"
  },
  heroSection: {
    background: "linear-gradient(135deg, #0a0e27 0%, #1a2847 50%, #2a4877 100%)",
    backgroundAttachment: "fixed",
    position: "relative",
    overflow: "hidden",
    borderBottom: "2px solid #00d4ff"
  },
  heroTitle: {
    fontSize: "3.5rem",
    fontWeight: "700",
    color: "#00d4ff",
    textShadow: "0 0 30px rgba(0, 212, 255, 0.5)",
    marginBottom: "1.5rem",
    letterSpacing: "1px"
  },
  heroSubtitle: {
    fontSize: "1.5rem",
    color: "#64b5f6",
    marginBottom: "1rem",
    fontWeight: "500"
  },
  heroDescription: {
    fontSize: "1.1rem",
    color: "#b0bec5",
    marginBottom: "2rem",
    lineHeight: "1.8"
  },
  heroButtons: {
    display: "flex",
    gap: "1rem",
    flexWrap: "wrap"
  },
  btnPrimary: {
    background: "linear-gradient(90deg, #00d4ff 0%, #0099cc 100%)",
    color: "#0a0e27",
    border: "none",
    fontWeight: "bold",
    borderRadius: "50px",
    padding: "12px 40px",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 15px rgba(0, 212, 255, 0.3)"
  },
  btnSecondary: {
    background: "transparent",
    color: "#00d4ff",
    border: "2px solid #00d4ff",
    fontWeight: "bold",
    borderRadius: "50px",
    padding: "10px 38px",
    transition: "all 0.3s ease"
  },
  heroIllustration: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    height: "500px"
  },
  animatedShield: {
    fontSize: "15rem",
    filter: "drop-shadow(0 0 30px rgba(0, 212, 255, 0.6))",
    animation: "float 3s ease-in-out infinite"
  },
  threatIndicators: {
    position: "absolute",
    display: "flex",
    gap: "20px",
    bottom: "50px",
    left: "50%",
    transform: "translateX(-50%)"
  },
  threatDot: {
    width: "15px",
    height: "15px",
    borderRadius: "50%",
    backgroundColor: "#ff1744"
  },
  featuresSection: {
    background: "#0a0e27",
    padding: "80px 0"
  },
  featureCard: {
    background: "linear-gradient(135deg, #1a2847 0%, #2a4877 100%)",
    border: "1px solid #00d4ff",
    borderRadius: "10px",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 15px rgba(0, 212, 255, 0.1)",
    color: "#e0e0e0"
  },
  featureIcon: {
    fontSize: "3rem",
    marginTop: "1.5rem"
  },
  howItWorksSection: {
    background: "linear-gradient(135deg, #1a2847 0%, #2a4877 100%)",
    padding: "80px 0"
  },
  stepCard: {
    background: "linear-gradient(135deg, #0a0e27 0%, #1a2847 100%)",
    border: "2px solid #00d4ff",
    borderRadius: "10px",
    padding: "2rem",
    textAlign: "center",
    transition: "all 0.3s ease"
  },
  stepNumber: {
    fontSize: "2.5rem",
    fontWeight: "bold",
    color: "#00d4ff",
    marginBottom: "1rem",
    textShadow: "0 0 15px rgba(0, 212, 255, 0.5)"
  },
  sectionTitle: {
    fontSize: "2.5rem",
    fontWeight: "bold",
    color: "#00d4ff",
    textAlign: "center",
    textShadow: "0 0 20px rgba(0, 212, 255, 0.3)"
  },
  ctaSection: {
    background: "linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)",
    color: "#0a0e27",
    padding: "60px 0"
  },
  ctaTitle: {
    fontSize: "2.5rem",
    fontWeight: "bold",
    marginBottom: "1rem"
  },
  ctaSubtitle: {
    fontSize: "1.2rem",
    marginBottom: "2rem",
    opacity: "0.9"
  },
  btnCTA: {
    background: "#0a0e27",
    color: "#00d4ff",
    border: "2px solid #0a0e27",
    fontWeight: "bold",
    borderRadius: "50px",
    padding: "12px 40px",
    transition: "all 0.3s ease"
  },
  footer: {
    background: "#0f172e",
    borderTop: "2px solid #00d4ff",
    color: "#64b5f6"
  }
};
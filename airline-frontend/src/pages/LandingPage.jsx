import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";

const CITIES = ["Delhi", "Mumbai", "Bangalore", "Chennai", "Hyderabad", "Kolkata", "Goa", "Jaipur"];

const STATS = [
  { value: "3.2M+", label: "Happy Passengers" },
  { value: "500+", label: "Routes" },
  { value: "99%", label: "On-Time" },
  { value: "15+", label: "Airlines" },
];

const FEATURES = [
  {
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #2563eb, #4f46e5)",
    title: "Instant Search",
    desc: "Find and compare flights across 500+ routes in real-time with smart suggestions.",
  },
  {
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #059669, #0891b2)",
    title: "Secure Booking",
    desc: "JWT-authenticated bookings with fully encrypted passenger and payment data.",
  },
  {
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #7c3aed, #c026d3)",
    title: "Seat Selection",
    desc: "Choose your preferred seat from an interactive cabin map before confirming.",
  },
  {
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M7 21l-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" /><path d="M22 21H7" /><path d="M5 11l4 4" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #d97706, #ea580c)",
    title: "E-Tickets PDF",
    desc: "Download beautifully formatted PDF tickets instantly after booking confirmation.",
  },
  {
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #0891b2, #2563eb)",
    title: "Multi-Passenger",
    desc: "Book for the whole family or group. Add multiple passengers with individual details.",
  },
  {
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
      </svg>
    ),
    gradient: "linear-gradient(135deg, #7c3aed, #2563eb)",
    title: "Booking History",
    desc: "Manage all past and upcoming trips from a single organised dashboard.",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [tripType, setTripType] = useState("oneway");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  return (
    <div style={{ background: "linear-gradient(135deg, #e8eeff 0%, #f3eeff 40%, #e8f5ff 100%)", minHeight: "100vh" }}>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="landing-hero">
        <div className="landing-hero-bg" />

        {/* Decorative blobs */}
        <div style={{
          position: "absolute", top: "8%", left: "5%", width: "340px", height: "340px",
          borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.14) 0%, transparent 70%)",
          filter: "blur(40px)", zIndex: 0,
        }} />
        <div style={{
          position: "absolute", bottom: "10%", right: "5%", width: "400px", height: "400px",
          borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
          filter: "blur(48px)", zIndex: 0,
        }} />

        <div className="landing-hero-content">
          {/* Badge */}
          <div className="animate-fade-in-up" style={{ animationDelay: "0s" }}>
            <span className="landing-badge">
              ✈️ &nbsp;India's Premium Flight Experience
            </span>
          </div>

          {/* Airplane */}
          <div className="landing-airplane-wrap animate-float" style={{ margin: "1.5rem auto" }}>
            <img
              src="/hero_airplane.png"
              alt="SkyLux Premium Airplane"
              className="landing-airplane-img"
            />
          </div>

          {/* Heading */}
          <div className="animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            <h1 className="landing-title">
              Fly in Style,<br />Arrive in Comfort
            </h1>
          </div>

          {/* Subtitle */}
          <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <p className="landing-subtitle">
              Discover premium flights across 500+ Indian routes. Book smarter, travel better — with SkyLux.
            </p>
          </div>

          {/* CTAs */}
          <div className="landing-cta-group animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <Link to={isAuthenticated ? "/dashboard" : "/login"} className="btn-cta-primary">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Start Your Journey
            </Link>
            <Link to={isAuthenticated ? "/history" : "/register"} className="btn-cta-secondary">
              {isAuthenticated ? "View Bookings" : "Create Account"}
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="landing-stats-row animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
          {STATS.map((stat, i) => (
            <span key={stat.label} style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
              <div className="landing-stat-item">
                <p className="landing-stat-value">{stat.value}</p>
                <p className="landing-stat-label">{stat.label}</p>
              </div>
              {i < STATS.length - 1 && <span className="landing-stat-divider" />}
            </span>
          ))}
        </div>
      </section>

      {/* ── Search Widget ─────────────────────────────────────────── */}
      <section className="landing-search-section">
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <span className="page-eyebrow">Book Your Flight</span>
          <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 900, color: "var(--text-primary)", marginTop: "0.75rem", letterSpacing: "-0.02em" }}>
            Where do you want to go?
          </h2>
          <p style={{ color: "var(--text-muted)", marginTop: "0.5rem", fontSize: "1rem" }}>
            Search flights — we'll handle the rest
          </p>
        </div>

        <div className="landing-search-card">
          {/* Trip type tabs */}
          <div className="search-tabs">
            <button
              type="button"
              className={`search-tab ${tripType === "oneway" ? "search-tab-active" : ""}`}
              onClick={() => setTripType("oneway")}
            >
              ✈ One Way
            </button>
            <button
              type="button"
              className={`search-tab ${tripType === "roundtrip" ? "search-tab-active" : ""}`}
              onClick={() => setTripType("roundtrip")}
            >
              ⇄ Round Trip
            </button>
          </div>

          <form onSubmit={handleSearch}>
            <div className="search-grid" style={{ gap: "1rem" }}>
              {/* From */}
              <div>
                <label className="field-label">From</label>
                <select
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="input-field"
                  style={{ cursor: "pointer" }}
                >
                  <option value="">Select city</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* To */}
              <div>
                <label className="field-label">To</label>
                <select
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="input-field"
                  style={{ cursor: "pointer" }}
                >
                  <option value="">Select city</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Departure */}
              <div>
                <label className="field-label">Departure</label>
                <input
                  type="date"
                  className="input-field"
                  min={new Date().toISOString().split("T")[0]}
                  defaultValue={new Date().toISOString().split("T")[0]}
                />
              </div>

              {/* Return */}
              <div>
                <label className="field-label" style={{ color: tripType === "oneway" ? "#c0cce4" : undefined }}>
                  Return
                </label>
                <input
                  type="date"
                  className="input-field"
                  disabled={tripType === "oneway"}
                  min={new Date().toISOString().split("T")[0]}
                  style={{ opacity: tripType === "oneway" ? 0.45 : 1 }}
                />
              </div>

              {/* Travelers */}
              <div>
                <label className="field-label">Travelers</label>
                <select className="input-field" style={{ cursor: "pointer" }}>
                  <option>1 Adult</option>
                  <option>2 Adults</option>
                  <option>3 Adults</option>
                  <option>4 Adults</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: "1.25rem", width: "100%", padding: "1rem", fontSize: "1rem", borderRadius: "0.9rem" }}>
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><path strokeLinecap="round" d="M21 21l-4.35-4.35" />
              </svg>
              Search Flights
            </button>
          </form>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────── */}
      <section className="features-section">
        <div style={{ textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
          <span className="page-eyebrow">Why SkyLux</span>
          <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", fontWeight: 900, color: "var(--text-primary)", marginTop: "0.75rem", letterSpacing: "-0.02em" }}>
            Everything you need for the perfect flight
          </h2>
          <p style={{ color: "var(--text-muted)", marginTop: "0.65rem", lineHeight: 1.7, fontSize: "0.97rem" }}>
            Built with modern technology to make flight booking effortless, fast, and reliable.
          </p>
        </div>

        <div className="features-grid">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="feature-card">
              <div className="feature-icon" style={{ background: feature.gradient }}>
                <span style={{ color: "white" }}>{feature.icon}</span>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ─────────────────────────────────────────────── */}
      <section style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
        <div style={{
          maxWidth: "680px", margin: "0 auto",
          background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 50%, #7c3aed 100%)",
          borderRadius: "2rem",
          padding: "3rem 2rem",
          boxShadow: "0 24px 60px rgba(37, 99, 235, 0.3)",
        }}>
          <h2 style={{ color: "white", fontSize: "clamp(1.7rem, 4vw, 2.4rem)", fontWeight: 900, margin: 0, letterSpacing: "-0.02em" }}>
            Ready to take off?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.8)", marginTop: "0.75rem", fontSize: "1rem", lineHeight: 1.7 }}>
            Join 3.2 million+ travellers who trust SkyLux for every journey.
          </p>
          <div style={{ marginTop: "1.75rem", display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.5rem",
                background: "white", color: "#2563eb", fontWeight: 700,
                padding: "0.9rem 1.75rem", borderRadius: "999px", fontSize: "0.97rem",
                boxShadow: "0 4px 16px rgba(0,0,0,0.15)", textDecoration: "none",
                transition: "transform 0.2s, box-shadow 0.2s",
              }}
              onMouseOver={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(0,0,0,0.2)"; }}
              onMouseOut={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.15)"; }}
            >
              {isAuthenticated ? "Go to Dashboard" : "Get Started Free"}
            </Link>
            <Link
              to="/login"
              style={{
                display: "inline-flex", alignItems: "center",
                color: "rgba(255,255,255,0.9)", fontWeight: 600,
                padding: "0.9rem 1.5rem", borderRadius: "999px", fontSize: "0.97rem",
                border: "1.5px solid rgba(255,255,255,0.35)", textDecoration: "none",
                transition: "background 0.2s, border-color 0.2s",
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.6)"; }}
              onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.35)"; }}
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

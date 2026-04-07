import { Link } from "react-router-dom";
import FlightSearch from "../components/FlightSearch";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";

const STATS = [
  { value: "500+", label: "Routes", icon: "🗺️", gradient: "linear-gradient(135deg, #2563eb, #4f46e5)" },
  { value: "15+",  label: "Airlines", icon: "✈️", gradient: "linear-gradient(135deg, #7c3aed, #c026d3)" },
  { value: "2M+",  label: "Passengers", icon: "👥", gradient: "linear-gradient(135deg, #059669, #0891b2)" },
  { value: "99%",  label: "On-Time", icon: "⏱️", gradient: "linear-gradient(135deg, #d97706, #ea580c)" },
];

const QUICK_ACTIONS = [
  {
    to: "/dashboard",
    icon: (
      <svg width="22" height="22" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
      </svg>
    ),
    gradient: "linear-gradient(135deg, #2563eb, #4f46e5)",
    title: "Search Flights",
    desc: "Find and book flights",
  },
  {
    to: "/history",
    icon: (
      <svg width="22" height="22" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>
      </svg>
    ),
    gradient: "linear-gradient(135deg, #7c3aed, #c026d3)",
    title: "View Bookings",
    desc: "Manage your trips",
  },
  {
    to: "/profile",
    icon: (
      <svg width="22" height="22" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    ),
    gradient: "linear-gradient(135deg, #059669, #0891b2)",
    title: "Edit Profile",
    desc: "Update your details",
  },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Search flights", description: "Enter source, destination and travel date to see all available options." },
  { step: "02", title: "Add passengers", description: "Fill in passenger names, ages, and contact details with ease." },
  { step: "03", title: "Select seats", description: "Pick your preferred seat from the interactive cabin map." },
  { step: "04", title: "Download ticket", description: "Get your e-ticket as a PDF instantly after payment." },
];

export default function Home() {
  const { user } = useAuth();
  const firstName = user?.fullName?.split(" ")[0] || "Traveler";

  return (
    <div className="page-shell">
      <div className="page-container" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

        {/* ── Welcome Banner ─────────────────────────────────────── */}
        <section className="section-card animate-fade-in-up dashboard-hero">
          <div className="dashboard-hero-copy">
            <span className="page-eyebrow">Dashboard</span>
            <h1 className="dashboard-title" style={{ marginTop: "0.75rem" }}>
              Hello, {firstName}! 👋
            </h1>
            <p className="dashboard-subtitle">
              Ready for your next adventure? Search flights, manage bookings, and download your tickets — all in one place.
            </p>
            <div className="dashboard-actions">
              <Link to="/history" className="btn-secondary">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/>
                </svg>
                View Bookings
              </Link>
              <Link to="/profile" className="btn-secondary">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                My Profile
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="dashboard-stats">
            {STATS.map((stat) => (
              <div key={stat.label} className="dashboard-stat-card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                  <span style={{ fontSize: "1.3rem" }}>{stat.icon}</span>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #7c3aed)", display: "inline-block", animation: "pulseDot 2s infinite" }} />
                </div>
                <p className="dashboard-stat-value">{stat.value}</p>
                <p className="dashboard-stat-label">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Quick Actions ──────────────────────────────────────── */}
        <section>
          <div style={{ marginBottom: "1rem" }}>
            <span className="page-eyebrow">Quick Actions</span>
            <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "0.4rem" }}>
              What would you like to do?
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {QUICK_ACTIONS.map((action) => (
              <Link key={action.title} to={action.to} className="quick-action-card">
                <div className="quick-action-icon" style={{ background: action.gradient }}>
                  {action.icon}
                </div>
                <p className="quick-action-title">{action.title}</p>
                <p className="quick-action-desc">{action.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Flight Search ──────────────────────────────────────── */}
        <section className="section-card animate-fade-in-up">
          <FlightSearch />
        </section>

        {/* ── How It Works ──────────────────────────────────────── */}
        <section>
          <div style={{ marginBottom: "1rem" }}>
            <span className="page-eyebrow">How It Works</span>
            <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "0.4rem" }}>
              Book your flight in 4 steps
            </h2>
          </div>
          <div className="dashboard-steps">
            {HOW_IT_WORKS.map((item, index) => (
              <div key={item.step} className="dashboard-step-card" style={{ position: "relative", overflow: "hidden" }}>
                {/* Step connector line */}
                {index < HOW_IT_WORKS.length - 1 && (
                  <div style={{
                    position: "absolute", top: "1.4rem", right: "-0.5rem", width: "1rem", height: "2px",
                    background: "linear-gradient(90deg, rgba(37,99,235,0.3), transparent)",
                    display: "none",
                  }} />
                )}
                <p className="dashboard-step-number">{item.step}</p>
                <h3 className="dashboard-step-title">{item.title}</h3>
                <p className="dashboard-step-text">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Footer */}
      <div style={{ marginTop: "3rem" }}>
        <Footer />
      </div>
    </div>
  );
}

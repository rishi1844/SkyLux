import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import ConfirmDialog from "./ConfirmDialog";

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setAvatarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setAvatarOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const navLinks = isAuthenticated
    ? [
        { to: "/", label: "Home" },
        { to: "/dashboard", label: "Flights" },
        { to: "/history", label: "Bookings" },
      ]
    : [
        { to: "/", label: "Home" },
        { to: "/#features", label: "Features" },
      ];

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const handleLogout = () => {
    logout();
    setLogoutOpen(false);
    toast.info("Signed out successfully.");
    navigate("/");
  };

  if (["/login", "/register"].includes(location.pathname)) {
    return null;
  }

  const isLandingPage = location.pathname === "/";

  return (
    <>
      <nav
        className={`app-navbar ${scrolled || !isLandingPage ? "app-navbar-scrolled" : ""}`}
        style={!scrolled && isLandingPage ? { background: "rgba(255,255,255,0.6)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", borderBottom: "1px solid rgba(37,99,235,0.08)" } : {}}
      >
        <div className="page-container">
          <div className="app-navbar-inner">
            {/* ── Brand ── */}
            <Link to="/" className="app-brand">
              <img src="/skylogo.png" alt="SkyLux" className="app-brand-logo" />
            </Link>

            {/* ── Nav Links (desktop) ── */}
            <div className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`navbar-link ${isActive(link.to) ? "navbar-link-active" : ""}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* ── Right Side ── */}
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  {/* Avatar Dropdown (desktop) */}
                  <div className="relative hidden md:block" ref={menuRef}>
                    <button
                      type="button"
                      className="avatar-trigger"
                      onClick={() => setAvatarOpen((current) => !current)}
                      aria-label="User menu"
                    >
                      <div className="avatar-badge">
                        {user?.profileImage ? (
                          <img src={user.profileImage} alt="Profile" />
                        ) : (
                          user?.fullName?.[0]?.toUpperCase() || "U"
                        )}
                      </div>
                      <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--text-secondary)", maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {user?.fullName?.split(" ")[0] || "Traveler"}
                      </span>
                      <svg
                        style={{ width: "14px", height: "14px", color: "var(--text-faint)", transition: "transform 0.2s", transform: avatarOpen ? "rotate(180deg)" : "rotate(0deg)", flexShrink: 0 }}
                        fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {avatarOpen && (
                      <div className="avatar-dropdown animate-fade-in">
                        {/* User info header */}
                        <div style={{ padding: "0.85rem 1rem", borderBottom: "1px solid rgba(37,99,235,0.08)" }}>
                          <p style={{ fontWeight: 800, fontSize: "0.9rem", color: "var(--text-primary)" }}>
                            {user?.fullName || "Traveler"}
                          </p>
                          <p style={{ fontSize: "0.78rem", color: "var(--text-faint)", marginTop: "0.1rem" }}>
                            {user?.email}
                          </p>
                        </div>
                        <button type="button" className="avatar-dropdown-link" onClick={() => { setAvatarOpen(false); navigate("/dashboard"); }}>
                          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                          Dashboard
                        </button>
                        <button type="button" className="avatar-dropdown-link" onClick={() => { setAvatarOpen(false); navigate("/profile"); }}>
                          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                          Profile
                        </button>
                        <button type="button" className="avatar-dropdown-link" onClick={() => { setAvatarOpen(false); navigate("/history"); }}>
                          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
                          My Bookings
                        </button>
                        <div style={{ height: "1px", background: "rgba(37,99,235,0.08)", margin: "0.2rem 0" }} />
                        <button
                          type="button"
                          className="avatar-dropdown-link avatar-dropdown-danger"
                          onClick={() => { setAvatarOpen(false); setLogoutOpen(true); }}
                        >
                          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                          Logout
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Hamburger (mobile) */}
                  <button
                    type="button"
                    style={{ padding: "0.5rem", border: "1.5px solid rgba(37,99,235,0.15)", borderRadius: "0.6rem", background: "rgba(255,255,255,0.8)", color: "var(--text-muted)", cursor: "pointer" }}
                    className="md:hidden"
                    onClick={() => setMenuOpen((current) => !current)}
                    aria-label="Toggle menu"
                  >
                    {menuOpen ? (
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                    )}
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="btn-secondary" style={{ padding: "0.55rem 1.1rem", fontSize: "0.88rem" }}>
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary" style={{ padding: "0.55rem 1.1rem", fontSize: "0.88rem" }}>
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* ── Mobile Menu ── */}
          {menuOpen && isAuthenticated && (
            <div className="section-card mb-3 md:hidden animate-fade-in" style={{ marginBottom: "0.75rem" }}>
              {/* User info */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", paddingBottom: "0.85rem", borderBottom: "1px solid rgba(37,99,235,0.1)", marginBottom: "0.75rem" }}>
                <div className="avatar-badge" style={{ width: "2.4rem", height: "2.4rem", fontSize: "1rem" }}>
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
                  ) : (
                    user?.fullName?.[0]?.toUpperCase() || "U"
                  )}
                </div>
                <div>
                  <p style={{ fontWeight: 800, fontSize: "0.9rem", color: "var(--text-primary)" }}>{user?.fullName}</p>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-faint)" }}>{user?.email}</p>
                </div>
              </div>

              {[
                { to: "/", label: "Home" },
                { to: "/dashboard", label: "Flights" },
                { to: "/history", label: "My Bookings" },
                { to: "/profile", label: "Profile" },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`navbar-link ${isActive(link.to) ? "navbar-link-active" : ""}`}
                  style={{ display: "block", marginBottom: "0.25rem" }}
                >
                  {link.label}
                </Link>
              ))}

              <button
                type="button"
                onClick={() => { setMenuOpen(false); setLogoutOpen(true); }}
                style={{ marginTop: "0.5rem", width: "100%", border: "1px solid rgba(220,38,38,0.2)", background: "rgba(254,226,226,0.5)", color: "#b91c1c", fontWeight: 600, fontSize: "0.88rem", padding: "0.7rem 1rem", borderRadius: "0.75rem", cursor: "pointer", textAlign: "left" }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      <ConfirmDialog
        open={logoutOpen}
        title="Sign out of SkyLux?"
        message="You will need to sign in again to access your dashboard and bookings."
        confirmLabel="Sign Out"
        danger
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </>
  );
}

export default Navbar;

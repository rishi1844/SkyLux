import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  calculateBookingTotal,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
} from "../utils/formatters";
import Footer from "../components/Footer";

async function downloadTicketPdf(bookingId) {
  const response = await API.get(`/booking/${bookingId}/pdf`, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `booking-${bookingId}.pdf`;
  link.click();
  window.URL.revokeObjectURL(url);
}

function StatusBadge({ status }) {
  return (
    <span
      className={`${
        status === "CONFIRMED" ? "badge-confirmed" : status === "CANCELLED" ? "badge-cancelled" : "badge-pending"
      }`}
      style={{ display: "inline-block", borderRadius: "999px", padding: "0.3rem 0.9rem", fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase" }}
    >
      {status}
    </span>
  );
}

export default function BookingHistoryPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyBookingId, setBusyBookingId] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user?.userId) return;
      setLoading(true); setError("");
      try {
        const response = await API.get(`/booking/history?userId=${user.userId}`);
        const sorted = (response.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setBookings(sorted);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load bookings.");
      } finally { setLoading(false); }
    };
    fetchBookings();
  }, [user?.userId]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Cancel this booking? Seats will be released immediately.")) return;
    setBusyBookingId(bookingId);
    try {
      await API.post(`/booking/cancel?bookingId=${bookingId}`);
      setBookings((current) => current.map((b) => b.id === bookingId ? { ...b, status: "CANCELLED" } : b));
      toast.success("Booking cancelled successfully.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to cancel booking.");
    } finally { setBusyBookingId(null); }
  };

  const handleDownload = async (bookingId) => {
    setBusyBookingId(bookingId);
    try {
      await downloadTicketPdf(bookingId);
      toast.success("Ticket download started.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to download ticket.");
    } finally { setBusyBookingId(null); }
  };

  return (
    <div className="page-shell">
      <div className="page-container">
        {/* Page Header */}
        <div className="page-header animate-fade-in-up">
          <div>
            <span className="page-eyebrow">My Bookings</span>
            <h1 className="page-title">All your bookings</h1>
            <p className="page-subtitle">
              View passengers, download tickets, or cancel upcoming trips — all from one place.
            </p>
          </div>
          <Link to="/dashboard" className="btn-primary" style={{ flexShrink: 0 }}>
            <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path strokeLinecap="round" d="M21 21l-4.35-4.35"/>
            </svg>
            Search Flights
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="form-error-banner" style={{ marginBottom: "1.25rem" }}>{error}</div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="shimmer" style={{ height: "12rem", borderRadius: "1.75rem" }} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && bookings.length === 0 && !error && (
          <div className="section-card" style={{ textAlign: "center", padding: "4rem 2rem" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>✈️</div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 900, color: "var(--text-primary)" }}>No bookings yet</h2>
            <p style={{ color: "var(--text-muted)", marginTop: "0.65rem", fontSize: "0.95rem" }}>
              Search for flights and your upcoming trips will appear here.
            </p>
            <Link to="/dashboard" className="btn-primary" style={{ marginTop: "1.5rem", display: "inline-flex" }}>
              Search Flights
            </Link>
          </div>
        )}

        {/* Booking Cards */}
        {!loading && bookings.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {bookings.map((booking) => {
              const flight = booking.flight || {};
              const passengerCount = booking.passengers?.length || 1;
              const total = calculateBookingTotal(flight.price, passengerCount);
              const isFutureTrip = new Date(flight.departureTime) > new Date();
              const canCancel = booking.status === "CONFIRMED" && isFutureTrip;

              return (
                <div
                  key={booking.id}
                  className="section-card animate-fade-in-up"
                  style={{ padding: "1.5rem" }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                    {/* ── Top Row: Airline + Status ── */}
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: "0.75rem" }}>
                      <div>
                        <p style={{ fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--brand-blue)", marginBottom: "0.3rem" }}>
                          {flight.airline}
                        </p>
                        <h2 style={{ fontSize: "1.35rem", fontWeight: 900, color: "var(--text-primary)" }}>
                          {flight.source} → {flight.destination}
                        </h2>
                        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                          {flight.flightNumber} · Booked on {formatDateTime(booking.createdAt)}
                        </p>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        <StatusBadge status={booking.status} />
                        <span style={{ background: "rgba(37,99,235,0.07)", border: "1px solid rgba(37,99,235,0.15)", color: "var(--brand-blue)", borderRadius: "999px", padding: "0.3rem 0.85rem", fontSize: "0.72rem", fontWeight: 700 }}>
                          #{booking.id}
                        </span>
                      </div>
                    </div>

                    {/* ── Info Cards Row ── */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem" }}>
                      {[
                        { label: "Departure", main: formatTime(flight.departureTime), sub: formatDate(flight.departureTime) },
                        { label: "Arrival", main: formatTime(flight.arrivalTime), sub: formatDate(flight.arrivalTime) },
                        { label: "Seats", main: booking.seats?.map((s) => s.seatNumber).join(", ") || "Pending", sub: `${passengerCount} passenger${passengerCount > 1 ? "s" : ""}` },
                        { label: "Total Paid", main: formatCurrency(total), sub: "per booking", accent: true },
                      ].map((item) => (
                        <div key={item.label} style={{ background: "rgba(248,250,255,0.9)", border: "1px solid rgba(37,99,235,0.09)", borderRadius: "1rem", padding: "1rem", boxShadow: "var(--shadow-sm)" }}>
                          <p style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--text-faint)", marginBottom: "0.4rem" }}>{item.label}</p>
                          <p style={{ fontSize: "1.15rem", fontWeight: 900, color: item.accent ? "#059669" : "var(--text-primary)" }}>{item.main}</p>
                          <p style={{ fontSize: "0.78rem", color: "var(--text-faint)", marginTop: "0.1rem" }}>{item.sub}</p>
                        </div>
                      ))}
                    </div>

                    {/* ── Passengers ── */}
                    <div style={{ background: "rgba(248,250,255,0.7)", border: "1px solid rgba(37,99,235,0.09)", borderRadius: "1.25rem", padding: "1.1rem" }}>
                      <p style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.18em", color: "var(--text-faint)", marginBottom: "0.75rem" }}>
                        👥 Passengers ({passengerCount})
                      </p>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {booking.passengers?.map((passenger, index) => (
                          <div key={`${passenger.fullName}-${index}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "white", border: "1px solid rgba(37,99,235,0.09)", borderRadius: "0.85rem", padding: "0.75rem 1rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                              <div style={{ width: "1.8rem", height: "1.8rem", borderRadius: "50%", background: "linear-gradient(135deg, #2563eb, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "0.7rem", fontWeight: 800 }}>
                                {passenger.fullName?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)" }}>{passenger.fullName}</p>
                                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Age {passenger.age} · {passenger.phone}</p>
                              </div>
                            </div>
                            <span style={{ background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.15)", color: "var(--brand-blue)", borderRadius: "0.6rem", padding: "0.25rem 0.65rem", fontSize: "0.75rem", fontWeight: 700 }}>
                              Seat {booking.seats?.[index]?.seatNumber || booking.seats?.[0]?.seatNumber || "—"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── Actions Row ── */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => navigate("/ticket", { state: { bookingId: booking.id } })}
                      >
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                        View Ticket
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleDownload(booking.id)}
                        disabled={busyBookingId === booking.id}
                      >
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                        {busyBookingId === booking.id ? "Preparing..." : "Download PDF"}
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() => handleCancel(booking.id)}
                          disabled={busyBookingId === booking.id}
                          style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.75rem 1.2rem", borderRadius: "0.75rem", border: "1px solid rgba(220,38,38,0.2)", background: "rgba(254,226,226,0.5)", color: "#b91c1c", fontWeight: 700, fontSize: "0.88rem", cursor: "pointer", transition: "all 0.2s" }}
                          onMouseOver={(e) => e.currentTarget.style.background = "rgba(254,226,226,1)"}
                          onMouseOut={(e) => e.currentTarget.style.background = "rgba(254,226,226,0.5)"}
                        >
                          {busyBookingId === booking.id ? "Please wait..." : "Cancel Booking"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ marginTop: "3rem" }}>
        <Footer />
      </div>
    </div>
  );
}

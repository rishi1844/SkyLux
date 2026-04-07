import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/api";
import { useToast } from "../context/ToastContext";
import {
  calculateBookingTotal,
  formatCurrency,
  formatDate,
  formatTime,
} from "../utils/formatters";

const PAYMENT_METHODS = [
  { id: "CARD", label: "Debit / Credit Card" },
  { id: "UPI", label: "UPI" },
  { id: "QR", label: "QR Code" },
];

function QrPreview() {
  const blocks = Array.from({ length: 64 }, (_, index) => index);
  return (
    <div className="grid grid-cols-8 gap-1 rounded-[24px] border border-white/10 bg-white p-4">
      {blocks.map((block) => {
        const active = [0, 1, 2, 5, 7, 8, 10, 14, 16, 18, 20, 21, 23, 24, 27, 29, 32, 33, 35, 38, 40, 42, 45, 48, 49, 50, 53, 56, 58, 61, 62].includes(block);
        return <div key={block} className={`h-6 w-6 rounded-sm ${active ? "bg-slate-950" : "bg-slate-200"}`} />;
      })}
    </div>
  );
}

export default function PaymentPage() {
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const existingBooking = location.state?.booking || null;
  const bookingDraft = location.state?.bookingDraft || null;

  const booking = existingBooking || bookingDraft;
  const flight = existingBooking?.flight || bookingDraft?.flight;
  const passengers = existingBooking?.passengers || bookingDraft?.passengers || [];
  const seats = existingBooking?.seats || bookingDraft?.selectedSeats || [];

  const [method, setMethod] = useState("CARD");
  const [countdown, setCountdown] = useState(300);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [upiId, setUpiId] = useState("");

  const passengerCount = passengers.length || 1;
  const seatLabel = seats.map((seat) => seat.seatNumber).join(", ") || "Pending";
  const total = useMemo(() => calculateBookingTotal(flight?.price, passengerCount), [flight?.price, passengerCount]);

  useEffect(() => {
    if (!booking || !flight) {
      navigate("/", { replace: true });
    }
  }, [booking, flight, navigate]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const formatCountdown = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${minutes}:${String(remainder).padStart(2, "0")}`;
  };

  const formatCardNumber = (value) =>
    value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

  const formatExpiry = (value) =>
    value.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d{1,2})$/, "$1/$2");

  const validate = () => {
    if (method === "CARD") {
      if (card.number.replace(/\s/g, "").length !== 16) return "Card number must contain 16 digits.";
      if (!card.name.trim()) return "Cardholder name is required.";
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) return "Enter card expiry in MM/YY format.";
      if (!/^\d{3}$/.test(card.cvv)) return "CVV must contain 3 digits.";
    }

    if (method === "UPI" && !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
      return "Enter a valid UPI ID.";
    }

    if (countdown <= 0) {
      return "Session expired. Return to booking and choose seats again.";
    }

    return "";
  };

  const handlePay = async () => {
    const validationMessage = validate();
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    setLoading(true);
    setError("");

    let createdBooking = existingBooking;
    const seatIds = seats.map((seat) => seat.id);

    try {
      if (!createdBooking?.id) {
        await API.post("/seats/lock-multiple", seatIds);
        const createResponse = await API.post("/booking/create-multiple", {
          userId: bookingDraft.userId,
          seatIds,
          passengers: bookingDraft.passengers,
        });
        createdBooking = createResponse.data;
      }

      await API.post(`/payment/pay?bookingId=${createdBooking.id}&paymentMethod=${method}`);

      setSuccess(true);
      toast.success("Payment successful. Your ticket is ready.");
      window.setTimeout(() => navigate("/ticket", { state: { bookingId: createdBooking.id } }), 1400);
    } catch (err) {
      if (!existingBooking?.id && createdBooking?.id) {
        await API.post(`/booking/cancel?bookingId=${createdBooking.id}`).catch(() => {});
      } else if (!existingBooking?.id && seatIds.length) {
        await API.post("/seats/release-multiple", seatIds).catch(() => {});
      }
      setError(err.response?.data?.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!booking || !flight) {
    return null;
  }

  if (success) {
    return (
      <div className="page-shell">
        <div className="page-container">
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-[32px] border border-emerald-500/20 bg-emerald-500/10 p-8 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow-2xl shadow-emerald-500/30">
              <svg className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="mt-6 text-4xl font-black text-white">Payment confirmed</h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-emerald-100">
              Your booking is confirmed and the ticket is being prepared.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="page-container">
        <div className="page-header">
          <div>
            <span className="page-eyebrow">Payment</span>
            <h1 className="page-title">Complete payment</h1>
            <p className="page-subtitle">
              Seats remain temporary until the final confirmation request succeeds.
            </p>
          </div>
        </div>

        <div className="booking-layout">
          <section className="section-card">
            <div className="rounded-[20px] border border-amber-500/20 bg-amber-500/10 px-4 py-3">
              <p className="text-sm font-semibold text-amber-200">Seat selection window</p>
              <p className="mt-1 text-2xl font-black text-white">{formatCountdown(countdown)}</p>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {PAYMENT_METHODS.map((paymentMethod) => (
                <button
                  key={paymentMethod.id}
                  type="button"
                  onClick={() => {
                    setMethod(paymentMethod.id);
                    setError("");
                  }}
                  className={`rounded-[20px] border px-4 py-4 text-left transition ${
                    method === paymentMethod.id
                      ? "border-blue-400/40 bg-blue-500/15"
                      : "border-white/10 bg-white/5 hover:border-blue-400/20 hover:bg-blue-500/5"
                  }`}
                >
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-300">{paymentMethod.id}</p>
                  <p className="mt-2 text-base font-semibold text-white">{paymentMethod.label}</p>
                </button>
              ))}
            </div>

            {method === "CARD" && (
              <div className="mt-6 space-y-5">
                <div className="rounded-[24px] bg-gradient-to-br from-blue-700 to-cyan-700 p-6 text-white shadow-lg shadow-blue-900/30">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-100/80">Card preview</p>
                  <p className="mt-8 text-2xl font-black tracking-[0.18em]">
                    {card.number || "0000 0000 0000 0000"}
                  </p>
                  <div className="mt-6 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-blue-100/80">Cardholder</p>
                      <p className="mt-1 text-sm font-semibold">{card.name || "YOUR NAME"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-blue-100/80">Expiry</p>
                      <p className="mt-1 text-sm font-semibold">{card.expiry || "MM/YY"}</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="field-label">Card Number</label>
                    <input
                      type="text"
                      value={card.number}
                      onChange={(event) => setCard((current) => ({ ...current, number: formatCardNumber(event.target.value) }))}
                      className="input-field"
                      placeholder="1234 5678 9012 3456"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="field-label">Cardholder Name</label>
                    <input
                      type="text"
                      value={card.name}
                      onChange={(event) => setCard((current) => ({ ...current, name: event.target.value }))}
                      className="input-field"
                      placeholder="Passenger cardholder"
                    />
                  </div>
                  <div>
                    <label className="field-label">Expiry</label>
                    <input
                      type="text"
                      value={card.expiry}
                      onChange={(event) => setCard((current) => ({ ...current, expiry: formatExpiry(event.target.value) }))}
                      className="input-field"
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label className="field-label">CVV</label>
                    <input
                      type="password"
                      value={card.cvv}
                      onChange={(event) => setCard((current) => ({ ...current, cvv: event.target.value.replace(/\D/g, "").slice(0, 3) }))}
                      className="input-field"
                      placeholder="123"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === "UPI" && (
              <div className="mt-6 space-y-5">
                <div className="rounded-[24px] border border-white/10 bg-slate-950/50 p-6">
                  <p className="page-eyebrow">UPI</p>
                  <h2 className="section-title">Pay with your UPI app</h2>
                  <p className="section-subtitle mt-2">This remains a UI simulation only.</p>
                </div>
                <div>
                  <label className="field-label">UPI ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(event) => setUpiId(event.target.value)}
                    className="input-field"
                    placeholder="name@upi"
                  />
                </div>
              </div>
            )}

            {method === "QR" && (
              <div className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
                <QrPreview />
                <div className="rounded-[24px] border border-white/10 bg-slate-950/50 p-6">
                  <p className="page-eyebrow">QR Code</p>
                  <h2 className="section-title">Scan and pay</h2>
                  <div className="mt-5 space-y-3 rounded-[20px] border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Payee</span>
                      <span className="font-semibold text-white">SkyBook Demo</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Amount</span>
                      <span className="font-semibold text-white">{formatCurrency(total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {error && <p className="form-error-banner mt-6">{error}</p>}

            <button type="button" className="btn-primary mt-6 w-full" onClick={handlePay} disabled={loading}>
              {loading ? "Processing payment..." : `Pay ${formatCurrency(total)}`}
            </button>
          </section>

          <aside className="space-y-6">
            <section className="section-card">
              <p className="page-eyebrow">Trip Summary</p>
              <h2 className="section-title">Review before payment</h2>

              <div className="mt-5 rounded-[20px] border border-white/10 bg-slate-950/50 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.24em] text-cyan-300">{flight.airline}</p>
                    <p className="mt-1 text-sm text-slate-400">{flight.flightNumber}</p>
                  </div>
                  <div className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-sm font-semibold text-blue-200">
                    {existingBooking?.id ? `Booking #${existingBooking.id}` : "Booking ID after payment"}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div>
                    <p className="summary-label">From</p>
                    <p className="summary-value">{flight.source}</p>
                    <p className="summary-caption">{formatTime(flight.departureTime)}</p>
                  </div>
                  <div>
                    <p className="summary-label">To</p>
                    <p className="summary-value">{flight.destination}</p>
                    <p className="summary-caption">{formatTime(flight.arrivalTime)}</p>
                  </div>
                  <div>
                    <p className="summary-label">Date</p>
                    <p className="summary-value text-base">{formatDate(flight.departureTime)}</p>
                  </div>
                  <div>
                    <p className="summary-label">Seats</p>
                    <p className="summary-value text-base">{seatLabel}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-[20px] border border-white/10 bg-slate-950/50 p-5">
                <p className="summary-label">Passengers</p>
                <div className="mt-4 space-y-3">
                  {passengers.map((passenger, index) => (
                    <div key={`${passenger.fullName}-${index}`} className="flex flex-col gap-3 rounded-[18px] border border-white/10 bg-white/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{passenger.fullName}</p>
                        <p className="text-xs text-slate-400">Age {passenger.age} | {passenger.phone}</p>
                      </div>
                      <span className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-xs font-semibold text-blue-200">
                        Seat {seats[index]?.seatNumber || seats[0]?.seatNumber}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 rounded-[20px] border border-white/10 bg-slate-950/50 p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Base fare</span>
                  <span className="font-semibold text-white">{formatCurrency((flight.price || 0) * passengerCount)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-slate-400">Taxes and fees</span>
                  <span className="font-semibold text-white">{formatCurrency(total - (flight.price || 0) * passengerCount)}</span>
                </div>
                <div className="mt-4 border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-slate-300">Total payable</span>
                    <span className="text-2xl font-black text-emerald-300">{formatCurrency(total)}</span>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

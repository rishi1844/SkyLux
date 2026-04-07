import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../api/api";
import { useToast } from "../context/ToastContext";
import {
  calculateBookingTotal,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatTime,
} from "../utils/formatters";

async function downloadTicketPdf(bookingId) {
  const response = await API.get(`/booking/${bookingId}/pdf`, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `booking-${bookingId}.pdf`;
  link.click();
  window.URL.revokeObjectURL(url);
}

export default function TicketPage() {
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const bookingId = location.state?.bookingId;
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchTicket = async () => {
      if (!bookingId) {
        navigate("/history", { replace: true });
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await API.get(`/booking/${bookingId}`);
        setTicket(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load ticket details.");
      } finally {
        setLoading(false);
      }
    };

    fetchTicket();
  }, [bookingId, navigate]);

  const total = useMemo(
    () => calculateBookingTotal(ticket?.flight?.price, ticket?.passengers?.length || 1),
    [ticket?.flight?.price, ticket?.passengers?.length]
  );

  const handleDownload = async () => {
    if (!ticket?.id) return;
    setDownloading(true);
    try {
      await downloadTicketPdf(ticket.id);
      toast.success("Ticket download started.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to download ticket.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 pt-24 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="shimmer h-20 rounded-[32px]" />
          <div className="shimmer h-[420px] rounded-[32px]" />
        </div>
      </div>
    );
  }

  if (error || !ticket?.flight) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 pt-24 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-xl rounded-[32px] border border-red-500/20 bg-red-500/10 p-8 text-center">
          <h1 className="text-3xl font-black text-white">Ticket unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-red-100/80">{error || "We could not find this booking."}</p>
          <Link to="/history" className="btn-primary mt-6 inline-block">Back to bookings</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 pb-10 pt-24 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-cyan-300">Ticket</p>
            <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">Boarding summary for booking #{ticket.id}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              View passenger details, print the ticket, or download the backend-generated PDF again.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-secondary" onClick={() => window.print()}>
              Print ticket
            </button>
            <button type="button" className="btn-secondary" onClick={handleDownload} disabled={downloading}>
              {downloading ? "Preparing PDF..." : "Download PDF"}
            </button>
            <Link to="/history" className="btn-primary">My bookings</Link>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[32px] border border-white/10 bg-white text-slate-900 shadow-2xl shadow-slate-950/40">
            <div className="grid gap-0 md:grid-cols-[1.1fr_0.9fr]">
              <div className="border-b border-slate-200 p-6 md:border-b-0 md:border-r">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.24em] text-blue-600">{ticket.flight.airline}</p>
                    <h2 className="mt-2 text-3xl font-black">{ticket.flight.source} to {ticket.flight.destination}</h2>
                    <p className="mt-1 text-sm text-slate-500">{ticket.flight.flightNumber}</p>
                  </div>
                  <div className={`rounded-full px-4 py-2 text-xs font-black uppercase tracking-[0.2em] ${
                    ticket.status === "CONFIRMED"
                      ? "bg-emerald-100 text-emerald-700"
                      : ticket.status === "CANCELLED"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                  }`}>
                    {ticket.status}
                  </div>
                </div>

                <div className="mt-8 grid gap-6 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Departure</p>
                    <p className="mt-2 text-3xl font-black">{formatTime(ticket.flight.departureTime)}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDate(ticket.flight.departureTime)}</p>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="w-full max-w-[180px]">
                      <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Non-stop</p>
                      <div className="mt-3 h-px bg-slate-300" />
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Arrival</p>
                    <p className="mt-2 text-3xl font-black">{formatTime(ticket.flight.arrivalTime)}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDate(ticket.flight.arrivalTime)}</p>
                  </div>
                </div>

                <div className="mt-8 rounded-[28px] border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Passengers</p>
                  <div className="mt-4 space-y-3">
                    {ticket.passengers?.map((passenger, index) => (
                      <div key={`${passenger.fullName}-${index}`} className="flex flex-col gap-3 rounded-[20px] border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-semibold">{passenger.fullName}</p>
                          <p className="text-sm text-slate-500">Age {passenger.age} · {passenger.phone}</p>
                        </div>
                        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                          Seat {ticket.seats?.[index]?.seatNumber || ticket.seats?.[0]?.seatNumber}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Booking snapshot</p>
                <div className="mt-5 space-y-4">
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Booking ID</p>
                    <p className="mt-2 text-lg font-black">{ticket.id}</p>
                  </div>
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Booking time</p>
                    <p className="mt-2 text-lg font-black">{formatDateTime(ticket.createdAt)}</p>
                  </div>
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Seats</p>
                    <p className="mt-2 text-lg font-black">{ticket.seats?.map((seat) => seat.seatNumber).join(", ")}</p>
                  </div>
                  <div className="rounded-[24px] border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Amount paid</p>
                    <p className="mt-2 text-2xl font-black text-emerald-300">{formatCurrency(total)}</p>
                  </div>
                </div>

                <div className="mt-8 rounded-[24px] border border-dashed border-white/20 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Barcode reference</p>
                  <div className="mt-4 flex gap-1">
                    {[10, 4, 6, 12, 3, 8, 5, 10, 4, 11, 6, 8].map((height, index) => (
                      <div key={index} className="w-2 rounded-sm bg-white" style={{ height: `${height * 4}px` }} />
                    ))}
                  </div>
                  <p className="mt-3 text-xs font-semibold tracking-[0.3em] text-slate-400">
                    TKT-{ticket.id}-{ticket.flight.flightNumber}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <aside className="rounded-[32px] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Travel checklist</p>
            <h2 className="mt-2 text-2xl font-black text-white">Before you fly</h2>
            <div className="mt-5 space-y-4">
              {[
                "Carry a valid government ID for all passengers.",
                "Arrive at the airport at least 2 hours before departure.",
                "Keep this ticket PDF available on your phone for quick access.",
                "Review passenger mobile numbers before departure updates are sent.",
              ].map((item) => (
                <div key={item} className="rounded-[24px] border border-white/10 bg-white/5 px-4 py-4 text-sm leading-6 text-slate-300">
                  {item}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

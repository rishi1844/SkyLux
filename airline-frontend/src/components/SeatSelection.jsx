import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../api/api";

function parseSeat(seatNumber) {
  const match = seatNumber?.match(/^(\d+)([A-Fa-f])$/);
  if (match) return { row: Number.parseInt(match[1], 10), col: match[2].toUpperCase() };
  const alt = seatNumber?.match(/^([A-Fa-f])(\d+)$/);
  if (alt) return { row: Number.parseInt(alt[2], 10), col: alt[1].toUpperCase() };
  return { row: 0, col: seatNumber };
}

const LEFT = ["A", "B", "C"];
const RIGHT = ["D", "E", "F"];

function SeatButton({ seat, isSelected, onSelect, disabled }) {
  let className = "relative flex h-11 w-11 items-center justify-center rounded-xl border text-xs font-bold transition-all duration-200 ";

  if (seat.status === "BOOKED") {
    className += "cursor-not-allowed border-red-800/40 bg-red-900/40 text-red-500";
  } else if (seat.status === "LOCKED" && !isSelected) {
    className += "cursor-not-allowed border-amber-700/40 bg-amber-900/30 text-amber-400";
  } else if (isSelected) {
    className += "border-blue-300 bg-blue-500 text-white shadow-lg shadow-blue-500/30";
  } else {
    className += "border-emerald-700/40 bg-emerald-900/20 text-emerald-400 hover:scale-105 hover:border-emerald-400 hover:bg-emerald-500/20";
  }

  return (
    <button
      type="button"
      className={className}
      title={`Seat ${seat.seatNumber} - ${seat.status}`}
      disabled={disabled || (seat.status !== "AVAILABLE" && !isSelected)}
      onClick={() => onSelect(seat)}
    >
      {seat.seatNumber}
    </button>
  );
}

export default function SeatSelection({
  flight,
  selectionLimit,
  selectedSeats,
  onSelectedSeatsChange,
  disabled = false,
}) {
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectionMessage, setSelectionMessage] = useState("");

  const selectedSeatIds = useMemo(
    () => new Set((selectedSeats || []).map((seat) => seat.id)),
    [selectedSeats]
  );

  const fetchSeats = useCallback(async () => {
    if (!flight?.id) return;
    setLoading(true);
    setError("");
    try {
      const response = await API.get(`/seats/by-flight?flightId=${flight.id}`);
      setSeats(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load seats for this flight.");
    } finally {
      setLoading(false);
    }
  }, [flight?.id]);

  useEffect(() => {
    fetchSeats();
  }, [fetchSeats]);

  useEffect(() => {
    setSelectionMessage("");
  }, [selectionLimit, flight?.id]);

  useEffect(() => {
    const validSeats = (selectedSeats || []).filter((seat) => seats.some((item) => item.id === seat.id));
    if (validSeats.length !== (selectedSeats || []).length) {
      onSelectedSeatsChange(validSeats);
    }
  }, [onSelectedSeatsChange, seats, selectedSeats]);

  const handleToggleSeat = (seat) => {
    setSelectionMessage("");
    const currentSeats = selectedSeats || [];
    const alreadySelected = currentSeats.some((item) => item.id === seat.id);

    if (alreadySelected) {
      onSelectedSeatsChange(currentSeats.filter((item) => item.id !== seat.id));
      return;
    }

    if (currentSeats.length >= selectionLimit) {
      setSelectionMessage(`You can select ${selectionLimit} seat${selectionLimit > 1 ? "s" : ""} for ${selectionLimit} passenger${selectionLimit > 1 ? "s" : ""}.`);
      return;
    }

    onSelectedSeatsChange([...currentSeats, seat]);
  };

  const byRow = seats.reduce((accumulator, seat) => {
    const { row, col } = parseSeat(seat.seatNumber);
    if (!accumulator[row]) {
      accumulator[row] = {};
    }
    accumulator[row][col] = seat;
    return accumulator;
  }, {});

  const rows = Object.keys(byRow).sort((a, b) => Number(a) - Number(b));
  const availableSeats = seats.filter((seat) => seat.status === "AVAILABLE").length;
  const lockedSeats = seats.filter((seat) => seat.status === "LOCKED").length;
  const bookedSeats = seats.filter((seat) => seat.status === "BOOKED").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
          Select {selectionLimit} seat{selectionLimit > 1 ? "s" : ""}
        </span>
        <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          Available {availableSeats}
        </span>
        <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
          Locked {lockedSeats}
        </span>
        <span className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-300">
          Booked {bookedSeats}
        </span>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {selectionMessage && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          {selectionMessage}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="shimmer h-16 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="glass-light overflow-x-auto rounded-[28px] p-4 sm:p-6">
          <div className="mb-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Cabin Layout</p>
            <h3 className="mt-2 text-xl font-black text-white">Choose your preferred seats</h3>
          </div>

          <div className="mx-auto mb-4 flex min-w-max w-fit items-center justify-center gap-1">
            <div className="w-6" />
            {LEFT.map((col) => (
              <div key={col} className="w-11 text-center text-xs font-bold text-slate-500">{col}</div>
            ))}
            <div className="w-8" />
            {RIGHT.map((col) => (
              <div key={col} className="w-11 text-center text-xs font-bold text-slate-500">{col}</div>
            ))}
          </div>

          <div className="mx-auto min-w-max w-fit space-y-2">
            {rows.map((row) => (
              <div key={row} className="flex items-center gap-1">
                <div className="w-6 text-center text-xs font-semibold text-slate-500">{row}</div>
                {LEFT.map((col) => {
                  const seat = byRow[row]?.[col];
                  return seat ? (
                    <SeatButton
                      key={`${row}-${col}`}
                      seat={seat}
                      isSelected={selectedSeatIds.has(seat.id)}
                      onSelect={handleToggleSeat}
                      disabled={disabled}
                    />
                  ) : (
                    <div key={`${row}-${col}`} className="h-11 w-11" />
                  );
                })}
                <div className="flex w-8 justify-center">
                  <div className="h-10 w-px bg-slate-800" />
                </div>
                {RIGHT.map((col) => {
                  const seat = byRow[row]?.[col];
                  return seat ? (
                    <SeatButton
                      key={`${row}-${col}`}
                      seat={seat}
                      isSelected={selectedSeatIds.has(seat.id)}
                      onSelect={handleToggleSeat}
                      disabled={disabled}
                    />
                  ) : (
                    <div key={`${row}-${col}`} className="h-11 w-11" />
                  );
                })}
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Selected seats</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(selectedSeats || []).length ? (
                selectedSeats.map((seat) => (
                  <span key={seat.id} className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-sm font-semibold text-blue-200">
                    {seat.seatNumber}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-400">No seat selected yet.</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

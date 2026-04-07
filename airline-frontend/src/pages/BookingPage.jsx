import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/api";
import SeatSelection from "../components/SeatSelection";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  calculateBookingTotal,
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
} from "../utils/formatters";

function createPassenger(user, index = 0) {
  return {
    fullName: index === 0 ? user?.fullName || "" : "",
    age: index === 0 && user?.age ? String(user.age) : "",
    phone: index === 0 ? user?.phone || "" : "",
  };
}

function validatePassenger(passenger) {
  const errors = {};

  if (!passenger.fullName.trim()) {
    errors.fullName = "Name is required.";
  }

  const ageNumber = Number(passenger.age);
  if (!passenger.age || Number.isNaN(ageNumber) || ageNumber < 1 || ageNumber > 120) {
    errors.age = "Enter a valid age.";
  }

  if (!/^[6-9]\d{9}$/.test(passenger.phone.trim())) {
    errors.phone = "Enter a valid 10-digit mobile number.";
  }

  return errors;
}

function FlightOption({ flight, onSelect }) {
  return (
    <button type="button" className="flight-option-card" onClick={() => onSelect(flight)}>
      <div>
        <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-300">{flight.airline}</p>
        <p className="mt-1 text-sm text-slate-400">{flight.flightNumber}</p>
      </div>

      <div className="flight-option-timeline">
        <div>
          <p className="text-xl font-black text-white">{formatTime(flight.departureTime)}</p>
          <p className="text-xs text-slate-500">{formatDate(flight.departureTime)}</p>
        </div>
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            {formatDuration(flight.departureTime, flight.arrivalTime)}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xl font-black text-white">{formatTime(flight.arrivalTime)}</p>
          <p className="text-xs text-slate-500">{flight.destination}</p>
        </div>
      </div>

      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm font-bold text-emerald-300">
        {formatCurrency(flight.price)}
      </div>
    </button>
  );
}

function BookingPage() {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const initialFlight = location.state?.flight;
  const routeSource = location.state?.source || initialFlight?.source;
  const routeDestination = location.state?.dest || initialFlight?.destination;
  const travelDate = location.state?.date || initialFlight?.departureTime?.slice?.(0, 10);

  const [flight, setFlight] = useState(initialFlight);
  const [passengers, setPassengers] = useState(() => [createPassenger(user, 0)]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [pageError, setPageError] = useState("");
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  const [alternativeFlights, setAlternativeFlights] = useState([]);

  useEffect(() => {
    if (!initialFlight) {
      navigate("/", { replace: true });
    }
  }, [initialFlight, navigate]);

  useEffect(() => {
    setSelectedSeats((current) => current.slice(0, passengers.length));
  }, [passengers.length]);

  useEffect(() => {
    setSelectedSeats([]);
  }, [flight?.id]);

  const bookingTotal = useMemo(
    () => calculateBookingTotal(flight?.price, passengers.length),
    [flight?.price, passengers.length]
  );

  const handlePassengerChange = (index, field, value) => {
    setPassengers((current) =>
      current.map((passenger, passengerIndex) =>
        passengerIndex === index ? { ...passenger, [field]: value } : passenger
      )
    );

    setValidationErrors((current) =>
      current.map((errors, errorIndex) =>
        errorIndex === index ? { ...errors, [field]: "" } : errors
      )
    );
  };

  const addPassenger = () => {
    setPassengers((current) => [...current, createPassenger(user, current.length)]);
  };

  const removePassenger = (index) => {
    setPassengers((current) => current.filter((_, passengerIndex) => passengerIndex !== index));
    setValidationErrors((current) => current.filter((_, errorIndex) => errorIndex !== index));
  };

  const fetchAlternativeFlights = useCallback(async () => {
    if (!routeSource || !routeDestination || !travelDate) {
      return;
    }

    setLoadingAlternatives(true);
    setPageError("");

    try {
      const response = await API.get(
        `/flights/search?source=${routeSource}&destination=${routeDestination}&date=${travelDate}`
      );
      setAlternativeFlights((response.data || []).filter((item) => item.id !== flight?.id));
    } catch (err) {
      setPageError(err.response?.data?.message || "Unable to load alternative flights.");
    } finally {
      setLoadingAlternatives(false);
    }
  }, [flight?.id, routeDestination, routeSource, travelDate]);

  const toggleAlternatives = async () => {
    const nextState = !showAlternatives;
    setShowAlternatives(nextState);
    if (nextState) {
      await fetchAlternativeFlights();
    }
  };

  const handleChangeFlight = (nextFlight) => {
    setFlight(nextFlight);
    setSelectedSeats([]);
    setShowAlternatives(false);
    toast.info("Flight changed. Seat selection has been reset.");
  };

  const handleContinue = () => {
    const nextValidationErrors = passengers.map(validatePassenger);
    setValidationErrors(nextValidationErrors);

    if (nextValidationErrors.some((errors) => Object.keys(errors).length > 0)) {
      setPageError("Fix the passenger details before continuing.");
      return;
    }

    if (selectedSeats.length !== passengers.length) {
      setPageError(`Select ${passengers.length} seat${passengers.length > 1 ? "s" : ""} before continuing.`);
      return;
    }

    setPageError("");
    navigate("/payment", {
      state: {
        bookingDraft: {
          userId: user.userId,
          flight,
          passengers: passengers.map((passenger) => ({
            fullName: passenger.fullName.trim(),
            age: Number(passenger.age),
            phone: passenger.phone.trim(),
          })),
          selectedSeats,
        },
      },
    });
  };

  if (!flight) {
    return null;
  }

  return (
    <div className="page-shell">
      <div className="page-container">
        <div className="page-header">
          <div>
            <span className="page-eyebrow">Booking</span>
            <h1 className="page-title">Passenger details and temporary seat selection</h1>
            <p className="page-subtitle">
              Seats are only selected locally on this screen. Nothing is locked until you confirm payment.
            </p>
          </div>
          <button type="button" className="btn-secondary page-header-action" onClick={toggleAlternatives}>
            {showAlternatives ? "Hide Flights" : "Change Flight"}
          </button>
        </div>

        <div className="booking-layout">
          <section className="section-card">
            <div className="booking-summary-grid">
              <div>
                <p className="summary-label">Route</p>
                <p className="summary-value">{flight.source} to {flight.destination}</p>
              </div>
              <div>
                <p className="summary-label">Flight</p>
                <p className="summary-value">{flight.airline}</p>
                <p className="summary-caption">{flight.flightNumber}</p>
              </div>
              <div>
                <p className="summary-label">Departure</p>
                <p className="summary-value">{formatTime(flight.departureTime)}</p>
                <p className="summary-caption">{formatDate(flight.departureTime)}</p>
              </div>
              <div>
                <p className="summary-label">Fare</p>
                <p className="summary-value text-emerald-300">{formatCurrency(flight.price)}</p>
                <p className="summary-caption">per passenger</p>
              </div>
            </div>

            {showAlternatives && (
              <div className="mt-6 rounded-[24px] border border-blue-500/20 bg-blue-500/5 p-5">
                <div className="section-heading">
                  <div>
                    <p className="page-eyebrow">Alternative Flights</p>
                    <h2 className="section-title">Keep the same route, choose a different departure</h2>
                  </div>
                  <button type="button" className="btn-secondary" onClick={fetchAlternativeFlights}>
                    Refresh
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  {loadingAlternatives ? (
                    [1, 2, 3].map((item) => <div key={item} className="shimmer h-24 rounded-[20px]" />)
                  ) : alternativeFlights.length ? (
                    alternativeFlights.map((option) => (
                      <FlightOption key={option.id} flight={option} onSelect={handleChangeFlight} />
                    ))
                  ) : (
                    <div className="rounded-[20px] border border-white/10 bg-white/5 px-4 py-4 text-sm text-slate-300">
                      No alternative flights available for this route on the selected date.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6">
              <div className="section-heading">
                <div>
                  <p className="page-eyebrow">Passengers</p>
                  <h2 className="section-title">Traveler details</h2>
                </div>
                <button type="button" className="btn-primary" onClick={addPassenger}>
                  Add Passenger
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {passengers.map((passenger, index) => {
                  const errors = validationErrors[index] || {};
                  return (
                    <div key={`passenger-${index}`} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="summary-label">Passenger {index + 1}</p>
                          <p className="summary-value text-lg">Enter name, age, and mobile</p>
                        </div>
                        {passengers.length > 1 && (
                          <button
                            type="button"
                            className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
                            onClick={() => removePassenger(index)}
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid gap-4 md:grid-cols-3">
                        <div>
                          <label className="field-label">Name</label>
                          <input
                            type="text"
                            value={passenger.fullName}
                            onChange={(event) => handlePassengerChange(index, "fullName", event.target.value)}
                            className="input-field"
                            placeholder="Passenger full name"
                          />
                          {errors.fullName && <p className="field-error">{errors.fullName}</p>}
                        </div>
                        <div>
                          <label className="field-label">Age</label>
                          <input
                            type="number"
                            min="1"
                            max="120"
                            value={passenger.age}
                            onChange={(event) => handlePassengerChange(index, "age", event.target.value)}
                            className="input-field"
                            placeholder="Age"
                          />
                          {errors.age && <p className="field-error">{errors.age}</p>}
                        </div>
                        <div>
                          <label className="field-label">Mobile</label>
                          <input
                            type="tel"
                            value={passenger.phone}
                            onChange={(event) => handlePassengerChange(index, "phone", event.target.value.replace(/\D/g, "").slice(0, 10))}
                            className="input-field"
                            placeholder="9876543210"
                          />
                          {errors.phone && <p className="field-error">{errors.phone}</p>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <section className="section-card">
              <div className="section-heading">
                <div>
                  <p className="page-eyebrow">Seats</p>
                  <h2 className="section-title">Select seats</h2>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelectedSeats([])}
                  disabled={!selectedSeats.length}
                >
                  Reset Seats
                </button>
              </div>

              <p className="section-subtitle mt-2">
                Selected seats: {selectedSeats.length} of {passengers.length}
              </p>

              <div className="mt-5">
                <SeatSelection
                  flight={flight}
                  selectionLimit={passengers.length}
                  selectedSeats={selectedSeats}
                  onSelectedSeatsChange={setSelectedSeats}
                />
              </div>
            </section>

            <section className="section-card">
              <p className="page-eyebrow">Summary</p>
              <h2 className="section-title">Ready for payment</h2>

              <div className="mt-5 space-y-4 rounded-[20px] border border-white/10 bg-slate-950/50 p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Passengers</span>
                  <span className="font-semibold text-white">{passengers.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Seats</span>
                  <span className="font-semibold text-white">
                    {selectedSeats.length ? selectedSeats.map((seat) => seat.seatNumber).join(", ") : "Pending"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Duration</span>
                  <span className="font-semibold text-white">{formatDuration(flight.departureTime, flight.arrivalTime)}</span>
                </div>
                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-400">Estimated total</span>
                    <span className="text-2xl font-black text-emerald-300">{formatCurrency(bookingTotal)}</span>
                  </div>
                </div>
              </div>

              {pageError && <p className="form-error-banner mt-5">{pageError}</p>}

              <button type="button" className="btn-primary mt-5 w-full" onClick={handleContinue}>
                Continue to Payment
              </button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default BookingPage;

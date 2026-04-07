import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/api";
import {
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
} from "../utils/formatters";

const CITIES = [
  { code: "DEL", name: "New Delhi" },
  { code: "BOM", name: "Mumbai" },
  { code: "BLR", name: "Bangalore" },
  { code: "MAA", name: "Chennai" },
  { code: "HYD", name: "Hyderabad" },
  { code: "CCU", name: "Kolkata" },
  { code: "PNQ", name: "Pune" },
  { code: "AMD", name: "Ahmedabad" },
  { code: "COK", name: "Kochi" },
  { code: "GOI", name: "Goa" },
  { code: "JAI", name: "Jaipur" },
  { code: "LKO", name: "Lucknow" },
  { code: "IXC", name: "Chandigarh" },
  { code: "NAG", name: "Nagpur" },
  { code: "CJB", name: "Coimbatore" },
  { code: "VTZ", name: "Visakhapatnam" },
  { code: "TRV", name: "Thiruvananthapuram" },
  { code: "GAU", name: "Guwahati" },
];

function CityInput({ id, label, value, onChange, placeholder }) {
  const [query, setQuery] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!ref.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleInput = (event) => {
    const nextQuery = event.target.value;
    setQuery(nextQuery);
    onChange("");

    if (!nextQuery.trim()) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const filtered = CITIES.filter(
      (city) =>
        city.name.toLowerCase().includes(nextQuery.toLowerCase()) ||
        city.code.toLowerCase().includes(nextQuery.toLowerCase())
    );

    setSuggestions(filtered);
    setOpen(filtered.length > 0);
  };

  const selectCity = (city) => {
    setQuery(`${city.name} (${city.code})`);
    onChange(city.code);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <label className="field-label">{label}</label>
      <input
        id={id}
        type="text"
        value={query}
        onChange={handleInput}
        onFocus={() => query && suggestions.length && setOpen(true)}
        className="input-field"
        placeholder={placeholder}
        autoComplete="off"
      />

      {open && (
        <div className="search-suggestions">
          {suggestions.map((city) => (
            <button
              key={city.code}
              type="button"
              onClick={() => selectCity(city)}
              className="search-suggestion-item"
            >
              <span className="search-suggestion-code">{city.code}</span>
              <span className="text-sm text-slate-200">{city.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FlightSearch() {
  const location = useLocation();
  const navigate = useNavigate();
  const [source, setSource] = useState(location.state?.source || "");
  const [destination, setDestination] = useState(location.state?.dest || "");
  const [date, setDate] = useState(location.state?.date || new Date().toISOString().split("T")[0]);
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const searchFlights = async () => {
    if (!source || !destination) {
      setError("Select both source and destination.");
      return;
    }

    if (source === destination) {
      setError("Source and destination must be different.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);

    try {
      const response = await API.get(`/flights/search?source=${source}&destination=${destination}&date=${date}`);
      setFlights(response.data || []);
      setSearched(true);
      if (!response.data?.length) {
        setError(`No flights found for ${source} to ${destination} on the selected date.`);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reach the backend right now.");
    } finally {
      setLoading(false);
    }
  };

  const selectFlight = (flight) => {
    navigate("/booking", {
      state: {
        flight,
        source,
        dest: destination,
        date,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="section-heading">
        <div>
          <p className="page-eyebrow">Flight Search</p>
          <h2 className="section-title">Find the right route</h2>
          <p className="section-subtitle">
            Keep the search inputs aligned on larger screens and neatly stacked on smaller ones.
          </p>
        </div>
      </div>

      <div className="search-form-grid">
        <CityInput id="source-city" label="From" value={source} onChange={setSource} placeholder="Delhi or DEL" />
        <CityInput id="destination-city" label="To" value={destination} onChange={setDestination} placeholder="Mumbai or BOM" />
        <div>
          <label className="field-label">Date</label>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="input-field"
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
        <div className="search-action">
          <button type="button" className="btn-primary search-submit" onClick={searchFlights} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {error && <p className="form-error-banner">{error}</p>}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => <div key={item} className="shimmer h-28 rounded-[24px]" />)}
        </div>
      )}

      {!loading && searched && flights.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            {flights.length} option{flights.length > 1 ? "s" : ""} available
          </p>

          {flights.map((flight) => (
            <div key={flight.id} className="search-result-card">
              <div className="search-result-main">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-300">{flight.airline}</p>
                  <p className="mt-1 text-sm text-slate-400">{flight.flightNumber}</p>
                </div>

                <div className="search-result-timeline">
                  <div>
                    <p className="text-2xl font-black text-white">{formatTime(flight.departureTime)}</p>
                    <p className="mt-1 text-sm text-slate-400">{flight.source}</p>
                    <p className="text-xs text-slate-500">{formatDate(flight.departureTime)}</p>
                  </div>

                  <div className="search-duration">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                      {formatDuration(flight.departureTime, flight.arrivalTime)}
                    </p>
                    <div className="mt-2 h-px bg-slate-700" />
                    <p className="mt-2 text-xs text-slate-500">Non-stop</p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-2xl font-black text-white">{formatTime(flight.arrivalTime)}</p>
                    <p className="mt-1 text-sm text-slate-400">{flight.destination}</p>
                    <p className="text-xs text-slate-500">{formatDate(flight.arrivalTime)}</p>
                  </div>
                </div>
              </div>

              <div className="search-result-side">
                <div>
                  <p className="text-2xl font-black text-emerald-300">{formatCurrency(flight.price)}</p>
                  <p className="text-xs text-slate-500">per passenger</p>
                </div>
                <button type="button" className="btn-primary" onClick={() => selectFlight(flight)}>
                  Select flight
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

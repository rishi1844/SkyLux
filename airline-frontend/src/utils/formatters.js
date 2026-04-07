export function formatTime(dt) {
  if (!dt) return "--";
  return new Date(dt).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDate(dt) {
  if (!dt) return "--";
  return new Date(dt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dt) {
  if (!dt) return "--";
  return new Date(dt).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatCurrency(amount) {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return "INR --";
  }
  return `INR ${Math.round(amount).toLocaleString("en-IN")}`;
}

export function calculateBookingTotal(price, passengerCount = 1) {
  if (typeof price !== "number") {
    return 0;
  }
  return Math.round(price * passengerCount * 1.18);
}

export function formatDuration(departureTime, arrivalTime) {
  if (!departureTime || !arrivalTime) return "";
  const diffMs = new Date(arrivalTime).getTime() - new Date(departureTime).getTime();
  const hours = Math.floor(diffMs / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  return `${hours}h ${minutes}m`;
}

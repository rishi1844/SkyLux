function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) {
    return null;
  }

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 110,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(15, 23, 42, 0.45)", padding: "1rem",
      backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)",
    }}>
      <div style={{
        width: "100%", maxWidth: "420px",
        background: "rgba(255, 255, 255, 0.98)",
        border: "1px solid rgba(37, 99, 235, 0.12)",
        borderRadius: "1.5rem",
        padding: "1.75rem",
        boxShadow: "0 24px 60px rgba(15, 23, 42, 0.18), 0 4px 20px rgba(37, 99, 235, 0.08)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 900, color: "var(--text-primary)", marginTop: 0 }}>{title}</h2>
        <p style={{ marginTop: "0.65rem", fontSize: "0.9rem", lineHeight: 1.65, color: "var(--text-muted)" }}>{message}</p>

        <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "row", justifyContent: "flex-end", gap: "0.65rem", flexWrap: "wrap" }}>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={onConfirm}
            style={danger ? { background: "linear-gradient(135deg, #ef4444, #dc2626)", boxShadow: "0 4px 16px rgba(220, 38, 38, 0.3)" } : undefined}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;

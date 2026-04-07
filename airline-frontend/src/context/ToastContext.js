import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, type }]);
    window.setTimeout(() => dismissToast(id), 3500);
  }, [dismissToast]);

  const value = useMemo(
    () => ({
      showToast,
      success: (message) => showToast(message, "success"),
      error: (message) => showToast(message, "error"),
      info: (message) => showToast(message, "info"),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col items-end gap-3 sm:left-auto sm:right-4 sm:w-[360px]">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto toast-card ${
              toast.type === "success"
                ? "toast-success"
                : toast.type === "error"
                  ? "toast-error"
                  : "toast-info"
            }`}
          >
            <div className="flex-1 text-sm font-semibold">{toast.message}</div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="ml-3 rounded-full border border-white/10 px-2 py-1 text-xs text-slate-300 transition hover:border-white/30 hover:text-white"
            >
              Close
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatDateTime } from "../utils/formatters";

function PasswordField({ label, value, onChange, placeholder, error, autoComplete, extraAction = null }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginBottom: "0.5rem" }}>
        <label className="field-label" style={{ margin: 0 }}>{label}</label>
        {extraAction}
      </div>
      <div className="password-field">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          className="input-field"
          style={{ paddingRight: "3.5rem" }}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button type="button" className="password-toggle" onClick={() => setVisible((c) => !c)}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function ForgotPasswordDialog({ open, onClose }) {
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otpMeta, setOtpMeta] = useState(null);
  const [form, setForm] = useState({ email: "", otp: "", newPassword: "", confirmPassword: "" });

  useEffect(() => {
    if (!open) {
      setStep(1); setLoading(false); setError(""); setOtpMeta(null);
      setForm({ email: "", otp: "", newPassword: "", confirmPassword: "" });
    }
  }, [open]);

  if (!open) return null;

  const requestOtp = async () => {
    if (!form.email.trim()) { setError("Enter your registered email address."); return; }
    setLoading(true); setError("");
    try {
      const response = await API.post("/auth/forgot-password/request-otp", { email: form.email });
      setOtpMeta(response.data); setStep(2);
      toast.success("OTP generated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to generate OTP.");
    } finally { setLoading(false); }
  };

  const resetPassword = async () => {
    if (!form.otp.trim()) { setError("Enter the OTP."); return; }
    if (form.newPassword.length < 6) { setError("New password must be at least 6 characters."); return; }
    if (form.newPassword !== form.confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true); setError("");
    try {
      const response = await API.post("/auth/forgot-password/reset", {
        email: form.email, otp: form.otp, newPassword: form.newPassword,
      });
      toast.success(response.data?.message || "Password updated successfully.");
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reset password.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 120, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,0.4)", padding: "1rem", backdropFilter: "blur(8px)" }}>
      <div className="auth-card animate-fade-in-up" style={{ maxWidth: "480px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <span className="page-eyebrow">Forgot Password</span>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 900, color: "var(--text-primary)", marginTop: "0.5rem" }}>Reset with OTP</h2>
          </div>
          <button type="button" className="btn-secondary" style={{ padding: "0.45rem 1rem", fontSize: "0.85rem" }} onClick={onClose}>
            Close
          </button>
        </div>

        {step === 1 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label className="field-label">Registered Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))} className="input-field" placeholder="you@example.com" />
            </div>
            <p style={{ fontSize: "0.83rem", color: "var(--text-muted)", lineHeight: 1.6 }}>A demo OTP will be shown after requesting — enter it in the next step.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ padding: "1rem", background: "rgba(37,99,235,0.07)", border: "1px solid rgba(37,99,235,0.18)", borderRadius: "1rem" }}>
              <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--brand-blue)" }}>{otpMeta?.message}</p>
              <p style={{ fontSize: "1.75rem", fontWeight: 900, letterSpacing: "0.3em", color: "var(--text-primary)", marginTop: "0.4rem" }}>{otpMeta?.demoOtp}</p>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.35rem" }}>Expires at {formatDateTime(otpMeta?.expiresAt)}</p>
            </div>
            <div>
              <label className="field-label">OTP</label>
              <input type="text" value={form.otp} onChange={(e) => setForm((c) => ({ ...c, otp: e.target.value.replace(/\D/g, "").slice(0, 6) }))} className="input-field" placeholder="6-digit OTP" />
            </div>
            <PasswordField label="New Password" value={form.newPassword} onChange={(e) => setForm((c) => ({ ...c, newPassword: e.target.value }))} placeholder="At least 6 characters" />
            <PasswordField label="Confirm Password" value={form.confirmPassword} onChange={(e) => setForm((c) => ({ ...c, confirmPassword: e.target.value }))} placeholder="Repeat password" />
          </div>
        )}

        {error && <p className="form-error-banner" style={{ marginTop: "1rem" }}>{error}</p>}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.35rem" }}>
          {step === 2 && (
            <button type="button" className="btn-secondary" onClick={() => setStep(1)}>Back</button>
          )}
          <button type="button" className="btn-primary" onClick={step === 1 ? requestOtp : resetPassword} disabled={loading}>
            {loading ? "Please wait..." : step === 1 ? "Generate OTP" : "Reset Password"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  const validateForm = () => {
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = "Email is required.";
    if (!form.password.trim()) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validateForm()) return;
    setLoading(true);
    try {
      const response = await API.post("/auth/login", form);
      login(response.data);
      toast.success(`Welcome back, ${response.data.fullName?.split(" ")[0] || "traveler"}!`);
      navigate("/dashboard");
    } catch (err) {
      const message = err.response?.data?.message || "Wrong email or password.";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="auth-shell">
        <div className="auth-card auth-card-narrow animate-fade-in-up">
          {/* Header */}
          <div className="auth-header">
            <div className="auth-logo">
              <img src="/skylogo.png" alt="SkyLux" className="auth-logo-img" />
            </div>
            <h1 className="auth-title">Welcome back</h1>
            <p className="auth-subtitle">Sign in to your SkyLux account to continue your journey.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            <div>
              <label className="field-label">Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={(e) => { setForm((c) => ({ ...c, email: e.target.value })); setErrors((c) => ({ ...c, email: "" })); }}
                className="input-field"
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <PasswordField
              label="Password"
              value={form.password}
              onChange={(e) => { setForm((c) => ({ ...c, password: e.target.value })); setErrors((c) => ({ ...c, password: "" })); }}
              placeholder="Enter your password"
              error={errors.password}
              autoComplete="current-password"
              extraAction={
                <button type="button" style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--brand-blue)", background: "none", border: "none", cursor: "pointer" }} onClick={() => setForgotOpen(true)}>
                  Forgot password?
                </button>
              }
            />

            {formError && <p className="form-error-banner">{formError}</p>}

            <button type="submit" className="btn-primary w-full" disabled={loading} style={{ marginTop: "0.25rem", width: "100%", justifyContent: "center" }}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div style={{ height: "1px", background: "rgba(37,99,235,0.1)", margin: "1.5rem 0" }} />

          <p style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-muted)" }}>
            New to SkyLux?{" "}
            <Link to="/register" style={{ color: "var(--brand-blue)", fontWeight: 700 }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <ForgotPasswordDialog open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </>
  );
}

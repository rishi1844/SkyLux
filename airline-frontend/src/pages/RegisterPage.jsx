import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function PasswordField({ label, value, onChange, placeholder, error }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="field-label">{label}</label>
      <div className="password-field">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          className="input-field"
          style={{ paddingRight: "3.5rem" }}
          placeholder={placeholder}
        />
        <button type="button" className="password-toggle" onClick={() => setVisible((c) => !c)}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export default function RegisterPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "", phone: "", age: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!form.email.trim()) nextErrors.email = "Email is required.";
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) nextErrors.phone = "Enter a valid 10-digit mobile number.";
    if (form.age && (Number(form.age) < 1 || Number(form.age) > 120)) nextErrors.age = "Enter a valid age.";
    if (!form.password) nextErrors.password = "Password is required.";
    else if (form.password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    if (!form.confirm) nextErrors.confirm = "Please confirm your password.";
    else if (form.password !== form.confirm) nextErrors.confirm = "Passwords do not match.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validateForm()) return;
    setLoading(true);
    try {
      const response = await API.post("/auth/register", {
        fullName: form.fullName, email: form.email, password: form.password,
        phone: form.phone, age: form.age ? Number(form.age) : null,
      });
      login(response.data);
      toast.success("Account created — welcome to SkyLux! ✈️");
      navigate("/dashboard");
    } catch (err) {
      const message = err.response?.data?.message || "Registration failed. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card animate-fade-in-up">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo">
            <img src="/skylogo.png" alt="SkyLux" className="auth-logo-img" />
          </div>
          <h1 className="auth-title">Join SkyLux</h1>
          <p className="auth-subtitle">Create your account to start booking premium flights across India.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem", gridTemplateColumns: "1fr 1fr" }}>
          {/* Full Name */}
          <div style={{ gridColumn: "1 / -1" }}>
            <label className="field-label">Full Name</label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => { setForm((c) => ({ ...c, fullName: e.target.value })); setErrors((c) => ({ ...c, fullName: "" })); }}
              className="input-field"
              placeholder="Your full name"
            />
            {errors.fullName && <p className="field-error">{errors.fullName}</p>}
          </div>

          {/* Email */}
          <div style={{ gridColumn: "1 / -1" }}>
            <label className="field-label">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => { setForm((c) => ({ ...c, email: e.target.value })); setErrors((c) => ({ ...c, email: "" })); }}
              className="input-field"
              placeholder="you@example.com"
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          {/* Mobile */}
          <div>
            <label className="field-label">Mobile Number</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => { setForm((c) => ({ ...c, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })); setErrors((c) => ({ ...c, phone: "" })); }}
              className="input-field"
              placeholder="9876543210"
            />
            {errors.phone && <p className="field-error">{errors.phone}</p>}
          </div>

          {/* Age */}
          <div>
            <label className="field-label">Age</label>
            <input
              type="number"
              min="1"
              max="120"
              value={form.age}
              onChange={(e) => { setForm((c) => ({ ...c, age: e.target.value })); setErrors((c) => ({ ...c, age: "" })); }}
              className="input-field"
              placeholder="28"
            />
            {errors.age && <p className="field-error">{errors.age}</p>}
          </div>

          {/* Password */}
          <PasswordField
            label="Password"
            value={form.password}
            onChange={(e) => { setForm((c) => ({ ...c, password: e.target.value })); setErrors((c) => ({ ...c, password: "" })); }}
            placeholder="At least 6 characters"
            error={errors.password}
          />

          {/* Confirm Password */}
          <PasswordField
            label="Confirm Password"
            value={form.confirm}
            onChange={(e) => { setForm((c) => ({ ...c, confirm: e.target.value })); setErrors((c) => ({ ...c, confirm: "" })); }}
            placeholder="Repeat password"
            error={errors.confirm}
          />

          {formError && <p className="form-error-banner" style={{ gridColumn: "1 / -1" }}>{formError}</p>}

          <div style={{ gridColumn: "1 / -1", marginTop: "0.25rem" }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </div>
        </form>

        <div style={{ height: "1px", background: "rgba(37,99,235,0.1)", margin: "1.5rem 0" }} />

        <p style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--brand-blue)", fontWeight: 700 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

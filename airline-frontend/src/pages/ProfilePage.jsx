import { useEffect, useRef, useState } from "react";
import API from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Footer from "../components/Footer";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({ fullName: "", email: "", phone: "", age: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [profileImage, setProfileImage] = useState(() => {
    try { return localStorage.getItem(`profile_img_${user?.userId}`) || ""; } catch { return ""; }
  });

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true); setFormError("");
      try {
        const response = await API.get(`/auth/profile/${user.userId}`);
        setForm({
          fullName: response.data.fullName || "",
          email: response.data.email || "",
          phone: response.data.phone || "",
          age: response.data.age ? String(response.data.age) : "",
        });
      } catch (err) {
        setFormError(err.response?.data?.message || "Unable to load profile.");
      } finally { setLoading(false); }
    };
    if (user?.userId) fetchProfile();
  }, [user?.userId]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2 MB."); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target.result;
      setProfileImage(base64);
      localStorage.setItem(`profile_img_${user?.userId}`, base64);
      updateUser({ profileImage: base64 });
      toast.success("Profile photo updated.");
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = "Name is required.";
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone.trim())) nextErrors.phone = "Enter a valid 10-digit mobile number.";
    if (form.age && (Number(form.age) < 1 || Number(form.age) > 120)) nextErrors.age = "Enter a valid age.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (event) => {
    event.preventDefault(); setFormError("");
    if (!validateForm()) return;
    setSaving(true);
    try {
      const response = await API.put("/auth/profile", {
        userId: user.userId,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        age: Number(form.age),
      });
      updateUser(response.data);
      toast.success("Profile updated successfully.");
    } catch (err) {
      setFormError(err.response?.data?.message || "Unable to update profile.");
    } finally { setSaving(false); }
  };

  return (
    <div className="page-shell">
      <div className="page-container">
        {/* Page Header */}
        <div className="page-header animate-fade-in-up">
          <div>
            <span className="page-eyebrow">My Profile</span>
            <h1 className="page-title">Manage your details</h1>
            <p className="page-subtitle">Keep your name, mobile and photo updated so bookings stay prefilled.</p>
          </div>
        </div>

        <div className="profile-layout animate-fade-in-up">
          {/* ── Left: Profile Card ─────────────────────────── */}
          <section className="section-card" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="shimmer" style={{ height: "8rem", borderRadius: "1.5rem" }} />
                <div className="shimmer" style={{ height: "5rem", borderRadius: "1.25rem" }} />
                <div className="shimmer" style={{ height: "5rem", borderRadius: "1.25rem" }} />
              </div>
            ) : (
              <>
                {/* Avatar section */}
                <div style={{
                  background: "linear-gradient(135deg, rgba(37,99,235,0.07) 0%, rgba(124,58,237,0.06) 100%)",
                  border: "1px solid rgba(37,99,235,0.12)",
                  borderRadius: "1.5rem",
                  padding: "1.75rem",
                  textAlign: "center",
                }}>
                  {/* Profile Picture */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
                    <div
                      style={{
                        width: "5rem", height: "5rem", borderRadius: "50%",
                        background: profileImage ? "transparent" : "linear-gradient(135deg, #2563eb, #7c3aed)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "1.6rem", fontWeight: 900, color: "white",
                        border: "3px solid white", boxShadow: "0 8px 24px rgba(37,99,235,0.2)",
                        overflow: "hidden", cursor: "pointer", position: "relative",
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      title="Click to change photo"
                    >
                      {profileImage ? (
                        <img src={profileImage} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        form.fullName?.[0]?.toUpperCase() || "U"
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--brand-blue)", background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.18)", borderRadius: "999px", padding: "0.3rem 0.85rem", cursor: "pointer" }}
                    >
                      📷 Change Photo
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
                  </div>

                  <h2 style={{ fontSize: "1.35rem", fontWeight: 900, color: "var(--text-primary)", marginTop: "0.85rem" }}>
                    {form.fullName || "Traveler"}
                  </h2>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>{form.email}</p>
                </div>

                {/* Info Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.85rem" }}>
                  {[
                    { label: "Mobile", value: form.phone || "Not added", icon: "📱" },
                    { label: "Age", value: form.age || "Not added", icon: "🎂" },
                  ].map((item) => (
                    <div key={item.label} style={{
                      background: "rgba(255,255,255,0.9)", border: "1px solid rgba(37,99,235,0.1)",
                      borderRadius: "1rem", padding: "1rem", boxShadow: "var(--shadow-sm)",
                    }}>
                      <p className="summary-label">{item.icon} {item.label}</p>
                      <p className="summary-value" style={{ fontSize: "1rem", marginTop: "0.3rem" }}>{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Tip */}
                <div style={{ background: "rgba(37,99,235,0.05)", border: "1px solid rgba(37,99,235,0.12)", borderRadius: "1rem", padding: "0.85rem 1rem", display: "flex", gap: "0.65rem", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "1rem" }}>💡</span>
                  <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.55 }}>
                    Your name shown in the navbar is always your full name's first word. Keep it updated!
                  </p>
                </div>
              </>
            )}
          </section>

          {/* ── Right: Edit Form ───────────────────────────── */}
          <section className="section-card">
            <span className="page-eyebrow">Edit Profile</span>
            <h2 style={{ fontSize: "1.35rem", fontWeight: 900, color: "var(--text-primary)", marginTop: "0.5rem", marginBottom: "1.5rem" }}>
              Update traveler information
            </h2>

            <form onSubmit={handleSave} style={{ display: "grid", gap: "1.1rem", gridTemplateColumns: "1fr 1fr" }}>
              {/* Name */}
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

              {/* Email (readonly) */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="field-label">Email Address</label>
                <input type="email" value={form.email} className="input-field" disabled />
                <p style={{ fontSize: "0.78rem", color: "var(--text-faint)", marginTop: "0.35rem" }}>Email cannot be changed.</p>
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

              {formError && <p className="form-error-banner" style={{ gridColumn: "1 / -1" }}>{formError}</p>}

              <div style={{ gridColumn: "1 / -1" }}>
                <button type="submit" className="btn-primary" disabled={saving || loading} style={{ width: "100%", justifyContent: "center" }}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      <div style={{ marginTop: "3rem" }}>
        <Footer />
      </div>
    </div>
  );
}

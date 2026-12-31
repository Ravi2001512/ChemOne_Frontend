import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Mail, UserPlus, UserRound } from "lucide-react";
import API from "../services/api";
import {
  AuthField,
  AuthSubmitButton,
  CinematicAuthShell,
} from "../components/lms/CinematicAuthShell";

function getStrength(pw) {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const levels = [
    null,
    { label: "WEAK", color: "#fb7185", bars: 1 },
    { label: "FAIR", color: "#fb923c", bars: 2 },
    { label: "GOOD", color: "#fbbf24", bars: 3 },
    { label: "STRONG", color: "#34d399", bars: 4 },
    { label: "EXCELLENT", color: "#22d3ee", bars: 5 },
  ];
  return levels[Math.max(1, Math.min(s, 5))];
}

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
    batch: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const validate = () => {
    if (!form.name.trim()) return setError("Full name is required.");
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(form.email)) return setError("Enter a valid real email address.");

    // Ensure the email is a Google Mail account
    const emailDomain = form.email.split("@")[1]?.toLowerCase();
    if (emailDomain !== "gmail.com") {
      return setError("Only real Google Mail (@gmail.com) accounts are allowed.");
    }
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    if (form.role === "student" && !form.batch) return setError("Please select your batch.");
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setError("");
    try {
      const payload = { ...form };
      delete payload.confirmPassword;
      await API.post("/auth/register", payload);
      setSuccess(true);
      setTimeout(() => navigate("/admin/students"), 2500);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Registration failed.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const pw = form.password ? getStrength(form.password) : null;
  const allowInstructor =
    new URLSearchParams(window.location.search).get("admin") === "true" ||
    JSON.parse(sessionStorage.getItem("user") || "{}").role === "instructor";

  return (
    <CinematicAuthShell
      icon={success ? CheckCircle2 : UserPlus}
      title={success ? "Account created" : "Create account"}
      subtitle={
        success
          ? "Returning to student management…"
          : "Create a new ChemBridge account."
      }
      error={error}
      backTo="/admin/students"
      backLabel="Back to Students"
      headlineTop="Expand your"
      headlineAccent="ChemBridge."
      description="Register students and instructors into your digital A/L Chemistry workspace."
      mobileTagline="Register a new ChemBridge account."
      wide
      headingId="signup-heading"
    >
      {success ? (
        <div className="cb-auth-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Account created successfully. Returning to student management…</span>
        </div>
      ) : (
        <form className="cb-auth-form" onSubmit={submit}>
          <AuthField
            label="Full name"
            name="name"
            icon={UserRound}
            autoComplete="name"
            placeholder="e.g. Kavindu Perera"
            value={form.name}
            onChange={change}
          />

          <AuthField
            type="email"
            label="Gmail address"
            name="email"
            autoComplete="email"
            icon={Mail}
            placeholder="student@gmail.com"
            value={form.email}
            onChange={change}
          />

          <div className="cb-auth-pair">
            <AuthField
              label="Password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="Min. 6 chars"
              value={form.password}
              onChange={change}
            />
            <AuthField
              label="Confirm password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Repeat"
              value={form.confirmPassword}
              onChange={change}
            />
          </div>

          {pw && (
            <div className="cb-auth-strength" style={{ color: pw.color }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <i
                  key={i}
                  style={{
                    background: i <= pw.bars ? pw.color : "rgba(148, 163, 184, 0.2)",
                  }}
                />
              ))}
              <span>{pw.label}</span>
            </div>
          )}

          <div className="cb-auth-pair">
            <div className="cb-auth-field">
              <label htmlFor="signup-role">Role</label>
              <select
                id="signup-role"
                name="role"
                className="cb-auth-select"
                value={form.role}
                onChange={change}
              >
                <option value="student">Student</option>
                {allowInstructor && <option value="instructor">Instructor</option>}
              </select>
            </div>

            {form.role === "student" && (
              <div className="cb-auth-field">
                <label htmlFor="signup-batch">Batch year</label>
                <select
                  id="signup-batch"
                  name="batch"
                  className="cb-auth-select"
                  value={form.batch}
                  onChange={change}
                >
                  <option value="">Select batch</option>
                  {[2026, 2027, 2028, 2029, 2030].map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <AuthSubmitButton loading={loading} loadingText="Creating account...">
            Create Account
          </AuthSubmitButton>
        </form>
      )}
    </CinematicAuthShell>
  );
}

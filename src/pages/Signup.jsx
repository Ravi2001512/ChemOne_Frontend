import { AuthLayout, Field, SubmitButton } from '../components/lms/AuthLayout'
import { Link } from 'react-router-dom'
import { Mail, UserRound } from 'lucide-react'
import { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function getStrength(pw) {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const levels = [
    null,
    { label: "WEAK", color: "#ef4444", bars: 1 },
    { label: "FAIR", color: "#f97316", bars: 2 },
    { label: "GOOD", color: "#eab308", bars: 3 },
    { label: "STRONG", color: "#22c55e", bars: 4 },
    { label: "EXCELLENT", color: "#c8f230", bars: 5 },
  ];
  return levels[Math.max(1, Math.min(s, 5))];
}

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "", role: "student", batch: "",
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
    const emailDomain = form.email.split('@')[1]?.toLowerCase();
    if (emailDomain !== 'gmail.com') {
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

  return (
    <AuthLayout title={success ? 'Account created' : 'Create account'}
      subtitle={success ? 'Returning to student management…' : 'Register a new ChemBridge user.'} error={error}>
      {!success && <form onSubmit={submit}>
        <Field label="Full name" name="name" icon={UserRound} autoComplete="name" value={form.name} onChange={change} />
        <Field type="email" label="Gmail address" name="email" autoComplete="email" icon={Mail}
          placeholder="student@gmail.com" value={form.email} onChange={change} />
        <div className="auth-pair">
          <Field label="Password" type="password" name="password" autoComplete="new-password" value={form.password} onChange={change}/>
          <Field label="Confirm password" type="password" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={change}/>
        </div>
        {pw && <div className="auth-strength" style={{color:pw.color}}>
          {[1,2,3,4,5].map(i => <i key={i} style={{background:i <= pw.bars ? pw.color : 'var(--line)'}} />)}
          {pw.label}
        </div>}
        <div className="auth-pair">
          <label>Role
            <select name="role" value={form.role} onChange={change}>
              <option value="student">Student</option>
              {(new URLSearchParams(window.location.search).get("admin") === "true" ||
                JSON.parse(sessionStorage.getItem("user") || "{}").role === "instructor") && (
                <option value="instructor">Instructor</option>
              )}
            </select>
          </label>
          {form.role === "student" && <label>Batch year
            <select name="batch" value={form.batch} onChange={change}>
              <option value="">Select batch</option>
              {[2026,2027,2028,2029,2030].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>}
        </div>
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>}
      <Link to="/admin/students" className="auth-home">Back to students</Link>
    </AuthLayout>
  )
}

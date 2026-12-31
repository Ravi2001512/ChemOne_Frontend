import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../services/api";
import { useNavigate } from "react-router-dom";
import { Link } from 'react-router-dom'
import { Mail, UserRound } from 'lucide-react'
import { AuthLayout, Field, SubmitButton } from '../components/lms/AuthLayout'
export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = JSON.parse(sessionStorage.getItem("user") || "null");
    const token = sessionStorage.getItem("token");
    if (token && user) {
      if (user.role === "instructor") {
        navigate("/admin");
      } else {
        navigate("/student");
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await axios.post(`${API}/api/auth/login`, formData);
      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));
      if (res.data.user.role === "instructor") {
        navigate("/admin");
      } else {
        navigate("/student");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    sessionStorage.setItem("token", "guest-token");
    sessionStorage.setItem("user", JSON.stringify({ name: "Guest User", role: "guest", email: "guest@chembridge.com" }));
    navigate("/student");
  };

  return (
    <AuthLayout title="Sign in" subtitle="Enter your account details to open your workspace." error={error}>
      <form onSubmit={handleSubmit}>
        <Field label="Email address" icon={Mail} type="email" name="email" autoComplete="username"
          placeholder="you@example.com" value={formData.email} onChange={handleChange} required />
        <Field label="Password" type="password" name="password" autoComplete="current-password"
          placeholder="Enter your password" value={formData.password} onChange={handleChange} required />
        <Link className="auth-link" to="/forgot-password">Forgot password?</Link>
        <SubmitButton loading={loading}>Sign in</SubmitButton>
      </form>
      <div className="auth-or">or</div>
      <button className="lms-button" type="button" disabled={loading} onClick={handleGuestLogin}>
        <UserRound size={18}/>Continue as guest
      </button>
    </AuthLayout>
  )
}

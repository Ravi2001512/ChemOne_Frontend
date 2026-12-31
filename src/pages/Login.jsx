import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Mail, UserRound } from "lucide-react";
import { API } from "../services/api";
import {
  AuthField,
  AuthSubmitButton,
  CinematicAuthShell,
} from "../components/lms/CinematicAuthShell";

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
    sessionStorage.setItem(
      "user",
      JSON.stringify({ name: "Guest User", role: "guest", email: "guest@chembridge.com" })
    );
    navigate("/student");
  };

  return (
    <CinematicAuthShell
      title="Sign in"
      subtitle="Access your ChemBridge learning space."
      error={error}
      headingId="login-heading"
    >
      <form className="cb-auth-form" onSubmit={handleSubmit}>
        <AuthField
          id="login-email"
          label="Email address"
          icon={Mail}
          type="email"
          name="email"
          autoComplete="username"
          placeholder="you@example.com"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <AuthField
          id="login-password"
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <div className="cb-auth-forgot-row">
          <Link className="cb-auth-forgot" to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <AuthSubmitButton loading={loading} loadingText="Signing in...">
          Sign In
        </AuthSubmitButton>
      </form>

      <div className="cb-auth-divider">Or continue with</div>

      <button
        type="button"
        className="cb-auth-guest"
        disabled={loading}
        onClick={handleGuestLogin}
      >
        <UserRound size={18} aria-hidden="true" />
        Continue as Guest
      </button>
    </CinematicAuthShell>
  );
}

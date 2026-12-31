import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mail,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import API from "../services/api";
import {
  AuthField,
  AuthSubmitButton,
  CinematicAuthShell,
} from "../components/lms/CinematicAuthShell";

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [timer, setTimer] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleSendOTP = async (e) => {
    if (e) e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setError("");
      if (step === 1) setLoading(true);
      else setResending(true);

      await API.post("/auth/forgot-password", { email });
      setStep(2);
      setTimer(60);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send reset link."
      );
    } finally {
      setLoading(false);
      setResending(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp) {
      setError("Please enter the 6-digit OTP sent to your email.");
      return;
    }
    if (!newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setError("");
      setLoading(true);
      await API.post("/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      setSuccess(true);
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const cardIcon = success ? CheckCircle2 : step === 1 ? KeyRound : ShieldCheck;
  const title = success
    ? "Password updated"
    : step === 1
      ? "Forgot your password?"
      : "Verify & reset password";
  const subtitle = success
    ? "Your password has been updated. Returning to sign in…"
    : step === 1
      ? "Enter your email address to receive a verification code."
      : `Enter the 6-digit verification code sent to ${email} and choose a new password.`;

  return (
    <CinematicAuthShell
      icon={cardIcon}
      title={title}
      subtitle={subtitle}
      error={error}
      backTo="/login"
      backLabel="Back to Sign In"
      headlineTop="Recover your"
      headlineAccent="ChemBridge."
      description="Reset your password securely and get right back to your chemistry lessons."
      mobileTagline="Secure account recovery."
      headingId="forgot-heading"
    >
      {success ? (
        <div className="cb-auth-success" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Password updated successfully. Redirecting to Sign In…</span>
        </div>
      ) : (
        <form
          className="cb-auth-form"
          onSubmit={step === 1 ? handleSendOTP : handleResetPassword}
        >
          {step === 1 ? (
            <AuthField
              type="email"
              label="Email address"
              icon={Mail}
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              required
            />
          ) : (
            <>
              <AuthField
                label="Verification code"
                icon={KeyRound}
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder="000000"
                className="cb-auth-otp"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value);
                  if (error) setError("");
                }}
                required
              />

              <div className="cb-auth-action-row">
                <button
                  type="button"
                  className="cb-auth-text-btn"
                  onClick={() => handleSendOTP()}
                  disabled={timer > 0 || resending}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  {resending
                    ? "Sending…"
                    : timer > 0
                      ? `Resend in ${timer}s`
                      : "Resend code"}
                </button>
                <button
                  type="button"
                  className="cb-auth-text-btn"
                  onClick={() => {
                    setStep(1);
                    setError("");
                  }}
                >
                  Change email
                </button>
              </div>

              <AuthField
                label="New password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError("");
                }}
                required
              />

              <AuthField
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError("");
                }}
                required
              />
            </>
          )}

          <AuthSubmitButton
            loading={loading}
            loadingText={step === 1 ? "Sending code..." : "Updating password..."}
          >
            {step === 1 ? "Send Verification Code" : "Reset Password"}
          </AuthSubmitButton>
        </form>
      )}

      {success && (
        <Link className="cb-auth-foot-link" to="/login">
          <ArrowLeft size={16} aria-hidden="true" />
          Return to Sign In
        </Link>
      )}
    </CinematicAuthShell>
  );
};

export default ForgotPassword;

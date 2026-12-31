import { AuthLayout, Field, SubmitButton } from '../components/lms/AuthLayout'
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, KeyRound, ArrowLeft, RotateCcw } from "lucide-react";
import API from "../services/api";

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
      setTimer(60); // 60 seconds cooldown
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

  return (
    <AuthLayout error={error}
      title={success ? 'Password updated' : step === 1 ? 'Forgot password?' : 'Reset password'}
      subtitle={success ? 'Returning to sign in…' : step === 1 ? 'Enter your email to receive a reset code.' : 'Enter the six-digit code sent to ' + email}>
      {!success && <form onSubmit={step === 1 ? handleSendOTP : handleResetPassword}>
        {step === 1 ?
          <Field type="email" label="Email address" icon={Mail} autoComplete="email" placeholder="you@example.com"
            value={email} onChange={e => setEmail(e.target.value)} required />
          : <>
            <Field label="Verification code" icon={KeyRound} inputMode="numeric" maxLength={6} autoComplete="one-time-code"
              placeholder="000000" value={otp} onChange={e => setOtp(e.target.value)} required />
            <button type="button" className="auth-link" onClick={() => handleSendOTP()} disabled={timer > 0 || resending}>
              <RotateCcw size={15}/> {resending ? 'Sending…' : timer > 0 ? 'Resend in ' + timer + 's' : 'Resend code'}
            </button>
            <Field label="New password" type="password" autoComplete="new-password" placeholder="At least 6 characters"
              value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
            <Field label="Confirm password" type="password" autoComplete="new-password"
              value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
          </>}
        <SubmitButton loading={loading}>{step === 1 ? 'Send code' : 'Reset password'}</SubmitButton>
        {step === 2 && <button type="button" className="auth-link" onClick={() => setStep(1)}>Change email</button>}
      </form>}
      <Link className="auth-home" to="/login"><ArrowLeft size={16}/>Back to sign in</Link>
    </AuthLayout>
  )
}

export default ForgotPassword

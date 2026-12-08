/* eslint-disable react/no-unknown-property */
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { IoMdArrowRoundBack } from "react-icons/io";

import logo from "../../assets/auctech-logo.png";

const API = import.meta.env.VITE_API_BASE_URL;

// Step 1: email  →  challengeId
// Step 2: OTP    →  resetToken
// Step 3: naya password  →  login page

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1
  const [email, setEmail] = useState("");

  // Step 2
  const [otp, setOtp] = useState("");
  const [challengeId, setChallengeId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [canResend, setCanResend] = useState(false);

  // Step 3
  const [resetToken, setResetToken] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Resend countdown
  useEffect(() => {
    let timer;
    if (timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [timeLeft]);

  const startCooldown = () => {
    setTimeLeft(60);
    setCanResend(false);
  };

  /* ────────────────────────────────────────────
   * Step 1: Email bhejo
   * POST /auth/forgot-password/send-otp  →  { email }
   * ──────────────────────────────────────────── */
  const sendOtp = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Email required");
      return;
    }

    setLoading(true);
    axios
      .post(`${API}auth/forgot-password/send-otp`, { email: email.trim() })
      .then((res) => {
        setLoading(false);
        // Registered ya unregistered — dono ke liye same response (enumeration block)
        setChallengeId(res?.data?.data?.challengeId);
        toast.success(res?.data?.message || "OTP sent if email is registered");
        setStep(2);
        startCooldown();
      })
      .catch((error) => {
        setLoading(false);
        toast.error(
          error?.response?.data?.message || "Failed to send OTP"
        );
      });
  };

  /* ────────────────────────────────────────────
   * Step 2a: OTP Resend
   * POST /auth/forgot-password/resend-otp  →  { challengeId }
   * ──────────────────────────────────────────── */
  const resendOtp = (e) => {
    e.preventDefault();
    setLoading(true);

    axios
      .post(`${API}auth/forgot-password/resend-otp`, { challengeId })
      .then((res) => {
        setLoading(false);
        if (res?.data?.data?.challengeId) {
          setChallengeId(res.data.data.challengeId);
        }
        toast.success(res?.data?.message || "OTP resent");
        startCooldown();
      })
      .catch((error) => {
        setLoading(false);
        // 429: 60s cooldown active
        toast.error(
          error?.response?.data?.message || "Failed to resend"
        );
      });
  };

  /* ────────────────────────────────────────────
   * Step 2b: OTP Verify
   * POST /auth/forgot-password/verify-otp  →  { challengeId, otp }
   * Response: { resetToken, expiresIn: 600 }
   * ──────────────────────────────────────────── */
  const verifyOtp = (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }

    setLoading(true);
    axios
      .post(`${API}auth/forgot-password/verify-otp`, { challengeId, otp })
      .then((res) => {
        setLoading(false);
        const token = res?.data?.data?.resetToken;
        if (token) {
          setResetToken(token);
          toast.success(res?.data?.message || "OTP verified");
          setStep(3);
        } else {
          toast.error("Reset token not received");
        }
      })
      .catch((error) => {
        setLoading(false);
        // 400: galat/expired OTP | 429: 5 attempts exceeded
        toast.error(
          error?.response?.data?.message || "OTP verification failed"
        );
      });
  };

  /* ────────────────────────────────────────────
   * Step 3: Naya password set karo
   * POST /auth/reset-password
   * →  { resetToken, newPassword, confirmPassword }
   * ──────────────────────────────────────────── */
  const resetPassword = (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    axios
      .post(`${API}auth/reset-password`, {
        resetToken,
        newPassword,
        confirmPassword,
      })
      .then((res) => {
        setLoading(false);
        toast.success(res?.data?.message || "Password reset successfully");
        navigate("/login");
      })
      .catch((error) => {
        setLoading(false);
        // 400: token invalid/expired | 422: weak password
        const errors = error?.response?.data?.errors;
        const msg =
          (errors?.length ? errors[0].message : null) ||
          error?.response?.data?.message ||
          "Failed to reset password";
        toast.error(msg);
      });
  };

  /* ────────────────────────────────────────────
   * UI
   * ──────────────────────────────────────────── */
  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center"
      style={{ backgroundColor: "#000000" }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card p-4 bg-white shadow">
              <div className="card-body text-center">

                {/* Logo */}
                <div
                  style={{
                    width: "100%",
                    height: "175px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 0 2px 0",
                    padding: 0,
                    overflow: "visible",
                  }}
                >
                  <img
                    src={logo}
                    alt="Logo"
                    style={{
                      display: "block",
                      width: "320px",
                      height: "210px",
                      objectFit: "contain",
                      objectPosition: "center",
                      padding: 0,
                      margin: 0,
                      transform: "scale(1.45)",
                    }}
                  />
                </div>

                <h3 className="mb-3 text-black">Forgot Password</h3>

                {/* Step indicators */}
                <div className="d-flex justify-content-center align-items-center gap-2 mb-3">
                  {[1, 2, 3].map((s) => (
                    <div key={s} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 700,
                          background: step >= s
                            ? "linear-gradient(to right, #000756, #06004d)"
                            : "#e9ecef",
                          color: step >= s ? "#fff" : "#6c757d",
                        }}
                      >
                        {s}
                      </div>
                      {s < 3 && (
                        <div
                          style={{
                            width: 24,
                            height: 2,
                            background: step > s ? "#000756" : "#e9ecef",
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* ── STEP 1: EMAIL ── */}
                {step === 1 && (
                  <form onSubmit={sendOtp}>
                    <div className="input-block text-start mb-1">
                      <label className="col-form-label text-black">
                        Registered Email
                      </label>
                      <input
                        type="email"
                        className="form-control bg-white text-black"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                      <small className="text-muted">
                        OTP registered email par bheja jayega
                      </small>
                    </div>

                    <button
                      type="submit"
                      className="btn w-100 text-white mt-3"
                      style={{
                        background: "linear-gradient(to right, #000756, #06004d)",
                      }}
                      disabled={loading}
                    >
                      {loading ? "Sending..." : "Send OTP"}
                    </button>

                    <div className="d-flex justify-content-center mt-3">
                      <Link
                        to="/login"
                        className="text-black d-flex align-items-center gap-1"
                      >
                        <IoMdArrowRoundBack /> Back to Login
                      </Link>
                    </div>
                  </form>
                )}

                {/* ── STEP 2: OTP ── */}
                {step === 2 && (
                  <form onSubmit={verifyOtp}>
                    <div className="input-block text-start mb-1">
                      <label className="col-form-label text-black">
                        Enter OTP
                      </label>
                      <small className="d-block text-muted mb-1">
                        {email} par bheja gaya — 5 minutes valid
                      </small>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        className="form-control bg-white text-black"
                        placeholder="6-digit OTP"
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, ""))
                        }
                        required
                      />
                    </div>

                    <div className="text-start my-2">
                      {canResend ? (
                        <button
                          type="button"
                          className="btn btn-link p-0 text-decoration-none text-black"
                          onClick={resendOtp}
                        >
                          Resend OTP
                        </button>
                      ) : (
                        <span className="text-muted">
                          Resend OTP in {timeLeft}s
                        </span>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="btn w-100 text-white"
                      style={{
                        background: "linear-gradient(to right, #9F8054, #9F8054)",
                      }}
                      disabled={loading}
                    >
                      {loading ? "Verifying..." : "Verify OTP"}
                    </button>

                    <div className="d-flex justify-content-start mt-2">
                      <span
                        className="d-flex align-items-center gap-2"
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          setStep(1);
                          setOtp("");
                        }}
                      >
                        <IoMdArrowRoundBack /> Change email
                      </span>
                    </div>
                  </form>
                )}

                {/* ── STEP 3: NAYA PASSWORD ── */}
                {step === 3 && (
                  <form onSubmit={resetPassword}>
                    <div className="input-block text-start mb-2">
                      <label className="col-form-label text-black">
                        New Password
                      </label>
                      <div className="position-relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          className="form-control bg-white text-black"
                          placeholder="New password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                        />
                        <span
                          onClick={() => setShowPassword(!showPassword)}
                          style={{
                            position: "absolute",
                            top: "50%",
                            right: "15px",
                            transform: "translateY(-50%)",
                            cursor: "pointer",
                          }}
                        >
                          {showPassword ? (
                            <FaEye className="text-black fs-5" />
                          ) : (
                            <FaEyeSlash className="text-black fs-5" />
                          )}
                        </span>
                      </div>
                      <small className="text-muted">
                        Min 8 chars · uppercase · lowercase · number · special (@#$...)
                      </small>
                    </div>

                    <div className="input-block text-start mb-4">
                      <label className="col-form-label text-black">
                        Confirm Password
                      </label>
                      <div className="position-relative">
                        <input
                          type={showConfirm ? "text" : "password"}
                          className="form-control bg-white text-black"
                          placeholder="Confirm password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                        />
                        <span
                          onClick={() => setShowConfirm(!showConfirm)}
                          style={{
                            position: "absolute",
                            top: "50%",
                            right: "15px",
                            transform: "translateY(-50%)",
                            cursor: "pointer",
                          }}
                        >
                          {showConfirm ? (
                            <FaEye className="text-black fs-5" />
                          ) : (
                            <FaEyeSlash className="text-black fs-5" />
                          )}
                        </span>
                      </div>
                      {confirmPassword && newPassword !== confirmPassword && (
                        <small className="text-danger">Passwords do not match</small>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="btn w-100 text-white"
                      style={{
                        background: "linear-gradient(to right, #000756, #06004d)",
                      }}
                      disabled={loading || (confirmPassword && newPassword !== confirmPassword)}
                    >
                      {loading ? "Resetting..." : "Reset Password"}
                    </button>
                  </form>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

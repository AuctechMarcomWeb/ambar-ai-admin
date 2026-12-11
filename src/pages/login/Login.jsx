/* eslint-disable react/no-unknown-property */
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import useCookie from "../../Hooks/cookie";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { IoMdArrowRoundBack } from "react-icons/io";

import logo from "../../assets/auctech-logo.png";

const API = import.meta.env.VITE_API_BASE_URL; 

const Login = () => {
  const navigate = useNavigate();
  const { setCookie } = useCookie();

  // â”€â”€ Mode: password login (true) ya OTP login (false)
  const [loginWithPassword, setLoginWithPassword] = useState(true);

  // â”€â”€ OTP flow ka step: false = identifier entry, true = OTP entry
  const [isOtp, setIsOtp] = useState(false);

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Password login ke liye
  const [formData, setFormData] = useState({ userId: "", password: "" });

  // OTP login ke liye
  const [identifier, setIdentifier] = useState(""); // userId / email / phone
  const [otp, setOtp] = useState("");
  const [challengeId, setChallengeId] = useState(null);

  // Resend timer
  const [timeLeft, setTimeLeft] = useState(0);
  const [canResend, setCanResend] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Resend countdown timer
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

  // â”€â”€ Token save karke navigate
  const handleLoginSuccess = (token, user) => {
    const role = user?.roles;
    
    const normalizedRoles = (Array.isArray(role) ? role : [role])
    .filter(Boolean)
    .map((r) =>
      String(r).trim().toUpperCase().replace(/[\s_-]/g, "")
  );
  
  const isAdminUser =
  normalizedRoles.some((r) =>
    ["SUPERADMIN", "ADMIN"].includes(r)
  ) || user?.isAdmin === true;
  

  console.log("isAdminUser===========>>>>>>>>>", isAdminUser);

if (isAdminUser) {
    setCookie("AmberAI", token, 30);
    toast.success("Login Successful");
    if (user?.mustChangePassword) {
      navigate("/");
    } else {
      navigate("/");
    }
    window.location.reload();
}else{
   toast.error("Access Denied! You are not authorized to access this panel.");
   
}
  

  };

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   * 1. Password Login
   * POST /auth/login  â†’  { userId, password }
   * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handlePasswordLogin = (e) => {
    e.preventDefault();

    if (!formData.userId || !formData.password) {
      toast.error("User ID and password required");
      return;
    }

    setLoading(true);
    axios
      .post(`${API}auth/login`, {
        userId: formData.userId.trim().toUpperCase(),
        password: formData.password,
      })
      .then((res) => {
        setLoading(false);
        const { token, user } = res?.data?.data || {};
        if (token) {
          handleLoginSuccess(token, user);
        } else {
          toast.error("Token not received. Please try again.");
        }
      })
      .catch((error) => {
        setLoading(false);
        toast.error(
          error?.response?.data?.message || "Login failed"
        );
      });
  };

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   * 2. OTP Send
   * POST /auth/login/otp/send  â†’  { identifier }
   * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const sendOtp = (e) => {
    e.preventDefault();

    if (!identifier.trim()) {
      toast.error("User ID, email or phone required");
      return;
    }

    setLoading(true);
    axios
      .post(`${API}auth/login/otp/send`, { identifier: identifier.trim() })
      .then((res) => {
        setLoading(false);
        setChallengeId(res?.data?.data?.challengeId);
        toast.success(res?.data?.message || "OTP sent to registered email");
        setIsOtp(true);
        startCooldown();
      })
      .catch((error) => {
        setLoading(false);
        toast.error(
          error?.response?.data?.message || "Failed to send OTP"
        );
      });
  };

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   * 3. OTP Resend
   * POST /auth/login/otp/resend  â†’  { challengeId }
   * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const handleResend = (e) => {
    e.preventDefault();
    setLoading(true);

    axios
      .post(`${API}auth/login/otp/resend`, { challengeId })
      .then((res) => {
        setLoading(false);
        // Backend naya challengeId de sakta hai
        if (res?.data?.data?.challengeId) {
          setChallengeId(res.data.data.challengeId);
        }
        toast.success(res?.data?.message || "OTP resent");
        startCooldown();
      })
      .catch((error) => {
        setLoading(false);
        // 429: cooldown active, 60s baaki hai
        toast.error(
          error?.response?.data?.message || "Failed to resend OTP"
        );
      });
  };

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   * 4. OTP Verify
   * POST /auth/login/otp/verify  â†’  { challengeId, otp }
   * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  const verifyOtp = (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }

    setLoading(true);
    axios
      .post(`${API}auth/login/otp/verify`, { challengeId, otp })
      .then((res) => {
        setLoading(false);
        const { token, user } = res?.data?.data || {};
        if (token) {
          handleLoginSuccess(token, user);
        } else {
          toast.error("Token not received. Please try again.");
        }
      })
      .catch((error) => {
        setLoading(false);
        // 400: galat/expired OTP | 429: 5 attempts cross
        toast.error(
          error?.response?.data?.message || "OTP verification failed"
        );
      });
  };

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   * UI
   * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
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

                <h3 className="mb-1 text-black">Login</h3>

                {/* â•â• OTP LOGIN FLOW â•â• */}
                {!loginWithPassword ? (
                  <>
                    {/* OTP Step 2 â€” Enter OTP */}
                    {isOtp ? (
                      <form onSubmit={verifyOtp}>
                        <div className="input-block text-start mb-1">
                          <label className="col-form-label text-black">
                            OTP <small className="text-muted">(sent to registered email)</small>
                          </label>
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
                              onClick={handleResend}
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
                              setIsOtp(false);
                              setOtp("");
                            }}
                          >
                            <IoMdArrowRoundBack />
                            <span>Back</span>
                          </span>
                        </div>
                      </form>
                    ) : (
                      /* OTP Step 1 â€” Enter identifier */
                      <form onSubmit={sendOtp}>
                        <div className="input-block text-start mb-4">
                          <label className="col-form-label text-black">
                            User ID / Email / Phone
                          </label>
                          <input
                            type="text"
                            className="form-control bg-white text-black"
                            placeholder="User ID, Email ya Phone"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          className="btn w-100 text-white"
                          style={{
                            background: "linear-gradient(to right, #9F8054, #9F8054)",
                          }}
                          disabled={loading}
                        >
                          {loading ? "Sending..." : "Send OTP"}
                        </button>

                        <div className="d-flex justify-content-end mt-2">
                          <span
                            style={{ cursor: "pointer" }}
                            className="text-black"
                            onClick={() => setLoginWithPassword(true)}
                          >
                            Login With Password
                          </span>
                        </div>
                      </form>
                    )}
                  </>
                ) : (
                  /* â•â• PASSWORD LOGIN FLOW â•â• */
                  <form onSubmit={handlePasswordLogin}>
                    <div className="input-block text-start mb-2">
                      <label className="col-form-label text-black">User ID / Email</label>
                      <input
                        type="text"
                        className="form-control bg-white text-black"
                        placeholder="User ID, Email ya Phone"
                        name="userId"
                        value={formData.userId}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="input-block mb-3">
                      <div className="row align-items-center">
                        <div className="col text-start">
                          <label className="col-form-label text-black">
                            Password
                          </label>
                        </div>
                        <div className="col-auto">
                          <Link
                            to="/forgot-password"
                            className="text-black"
                            style={{ fontSize: "13px" }}
                          >
                            Forgot password?
                          </Link>
                        </div>
                      </div>

                      <div className="position-relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          className="form-control bg-white text-black"
                          placeholder="Password"
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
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
                    </div>

                    <button
                      type="submit"
                      className="btn w-100 text-white"
                      style={{
                        background: "linear-gradient(to right, #000756, #06004d)",
                      }}
                      disabled={loading}
                    >
                      {loading ? "Logging in..." : "Login"}
                    </button>

                    {/* <div className="d-flex justify-content-end mt-2">
                      <span
                        style={{ cursor: "pointer" }}
                        className="text-black"
                        onClick={() => {
                          setLoginWithPassword(false);
                          setIsOtp(false);
                        }}
                      >
                        Login With OTP
                      </span>
                    </div> */}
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

export default Login;

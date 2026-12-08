import React, { Suspense, useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Cookies from "js-cookie";
import { Toaster } from "react-hot-toast";

import "./scss/style.scss";
import "./App.css";

import ScrollToTop from "./components/ScrollToTop";

const DefaultLayout = React.lazy(() => import("./layout/DefaultLayout"));
const Login = React.lazy(() => import("./pages/login/Login"));
const ForgotPassword = React.lazy(() => import("./pages/forgotPassword/ForgotPassword"));
const Register = React.lazy(() => import("./pages/register/Register"));
const Page404 = React.lazy(() => import("./pages/page404/Page404"));
const Page500 = React.lazy(() => import("./pages/page500/Page500"));

// ==========================================
// AMBER AI PREMIUM LOADER
// ==========================================

const AppLoader = () => (
  <div className="amber-loader">
    <style>
      {`
        .amber-loader {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(
              ellipse at 50% 45%,
              #243d60 0%,
              #142944 40%,
              #0b1729 100%
            );
          font-family: 'Segoe UI', Tahoma, sans-serif;
        }

        .amber-loader::before {
          content: "";
          position: absolute;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          background: rgba(255, 166, 0, 0.10);
          filter: blur(100px);
          animation: amberGlow 3s ease-in-out infinite alternate;
          pointer-events: none;
        }

        .amber-loader-content {
          position: relative;
          z-index: 2;
          width: 90%;
          max-width: 400px;
          text-align: center;
        }

        /* BRAND */

        .amber-brand {
          position: relative;
          display: inline-block;
          margin-bottom: 12px;
          animation: amberFade 1s ease both;
        }

        .amber-brand h1 {
          margin: 0;
          color: #ffffff;
          font-size: 38px;
          font-weight: 800;
          letter-spacing: 5px;
        }

        .amber-brand h1 span {
          color: #ff7b00;
        }

        .amber-brand-line {
          width: 55px;
          height: 3px;
          margin: 12px auto;
          border-radius: 10px;
          background: linear-gradient(
            90deg,
            #ff7b00,
            #ff7b00
          );
        }

        .amber-subtitle {
          color: rgba(255,255,255,0.55);
          font-size: 10px;
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        /* ANIMATED RINGS */

        .amber-loader-animation {
          position: relative;
          width: 76px;
          height: 76px;
          margin: 42px auto 25px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .amber-loader-circle {
          position: absolute;
          inset: 0;
          border: 2px solid rgba(255,255,255,0.08);
          border-top-color: #ffad24;
          border-right-color: #ffad24;
          border-radius: 50%;
          animation: amberRotate 1.4s linear infinite;
        }

        .amber-loader-circle.inner {
          inset: 12px;
          border-top-color: rgba(255,255,255,0.8);
          border-right-color: transparent;
          border-bottom-color: #ffad24;
          animation: amberRotateReverse 2s linear infinite;
        }

        .amber-loader-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #ff7b00;
          box-shadow: 0 0 18px #ff7b00;
          animation: amberPulse 1.2s ease-in-out infinite;
        }

        /* LOADING TEXT */

        .amber-loading-text {
          color: rgba(255,255,255,0.75);
          font-size: 12px;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        /* PROGRESS BAR */

        .amber-progress {
          width: 190px;
          height: 3px;
          margin: 17px auto 0;
          overflow: hidden;
          border-radius: 10px;
          background: rgba(255,255,255,0.12);
        }

        .amber-progress-bar {
          width: 35%;
          height: 100%;
          border-radius: 10px;
          background: linear-gradient(
            90deg,
            #ff7b00,
            #ff7b00
          );
          animation: amberProgress 1.8s ease-in-out infinite;
        }

        /* FOOTER */

        .amber-footer {
          position: absolute;
          bottom: 30px;
          left: 0;
          right: 0;
          color: rgba(255,255,255,0.3);
          font-size: 9px;
          letter-spacing: 2px;
          text-align: center;
          text-transform: uppercase;
        }

        /* ANIMATIONS */

        @keyframes amberRotate {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes amberRotateReverse {
          to {
            transform: rotate(-360deg);
          }
        }

        @keyframes amberPulse {
          50% {
            transform: scale(1.5);
            opacity: 0.65;
          }
        }

        @keyframes amberGlow {
          from {
            transform: scale(0.8);
            opacity: 0.5;
          }
          to {
            transform: scale(1.2);
            opacity: 1;
          }
        }

        @keyframes amberProgress {
          0% {
            transform: translateX(-120%);
          }
          100% {
            transform: translateX(350%);
          }
        }

        @keyframes amberFade {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* RESPONSIVE */

        @media (max-width: 576px) {
          .amber-brand h1 {
            font-size: 30px;
            letter-spacing: 4px;
          }

          .amber-subtitle {
            font-size: 8px;
            letter-spacing: 2px;
          }

          .amber-loader-animation {
            width: 68px;
            height: 68px;
          }

          .amber-footer {
            font-size: 8px;
            letter-spacing: 1px;
          }
        }

        /* REDUCED MOTION */

        @media (prefers-reduced-motion: reduce) {
          .amber-loader *,
          .amber-loader::before {
            animation: none !important;
          }
        }
      `}
    </style>

    <div className="amber-loader-content">
      {/* BRAND NAME */}

      <div className="amber-brand">
        <h1>
          AMBER<span> AI</span>
        </h1>

        <div className="amber-brand-line" />

        <div className="amber-subtitle">Integrated Operations Platform</div>
      </div>

      {/* LOADER ANIMATION */}

      <div className="amber-loader-animation">
        <div className="amber-loader-circle" />

        <div className="amber-loader-circle inner" />

        <div className="amber-loader-dot" />
      </div>

      {/* LOADING STATUS */}

      <div className="amber-loading-text">Initializing System</div>

      {/* PROGRESS BAR */}

      <div className="amber-progress">
        <div className="amber-progress-bar" />
      </div>
    </div>

    {/* FOOTER */}

    <div className="amber-footer">AMBER AI · Operations & Monitoring</div>
  </div>
);

// ==========================================
// MAIN APPLICATION
// ==========================================

const App = () => {
  const token = Cookies.get("AmberAI");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  // INITIAL LOADING

  if (loading) {
    return <AppLoader />;
  }

  // APPLICATION ROUTES

  return (
    <>
      <Toaster />

      <BrowserRouter>
        {/* AUTO SCROLL ON ROUTE CHANGE */}

        <ScrollToTop />

        {/* LAZY LOADING */}

        <Suspense fallback={<AppLoader />}>
          <Routes>
            {/* ROOT ROUTE */}

            <Route
              path="/"
              element={
                token ? <DefaultLayout /> : <Navigate to="/login" replace />
              }
            />

            {/* PUBLIC ROUTES */}

            <Route path="/login" element={<Login />} />

            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route path="/register" element={<Register />} />

            <Route path="/404" element={<Page404 />} />

            <Route path="/500" element={<Page500 />} />

            {/* PROTECTED / FALLBACK ROUTE */}

            <Route
              path="*"
              element={
                token ? <DefaultLayout /> : <Navigate to="/login" replace />
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
};

export default App;

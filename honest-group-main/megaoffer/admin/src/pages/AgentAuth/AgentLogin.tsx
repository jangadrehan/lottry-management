

import React, { useEffect, useRef, useState } from "react";
import {
  Card,
  CardBody,
  Col,
  Container,
  Input,
  Label,
  Row,
  Button,
  Spinner,
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import logoLight from "../../assets/logo/Sn foodmall.png";
import ParticlesAuth from "../AuthenticationInner/ParticlesAuth";

import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "../../firebase";

// ─── Axios instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Save auth data to localStorage and sessionStorage */
const persistAuth = (data: any) => {
  const roleId =
    data.role_id ||
    (Array.isArray(data.roles) && data.roles.length > 0
      ? Math.min(...data.roles.map((r: any) => Number(r.role_id)))
      : data.user?.role_id);
  const userWithRole = { ...data.user, role_id: Number(roleId) };

  localStorage.setItem("token", data.token);
  localStorage.setItem("auth", "true");
  localStorage.setItem("user", JSON.stringify(userWithRole));
  localStorage.setItem("authUser", JSON.stringify(userWithRole));
  localStorage.setItem("admin_user", JSON.stringify(userWithRole));
  localStorage.setItem("admin_roles", JSON.stringify(data.roles));
  sessionStorage.setItem("adminSessionAlive", "true");

  const channel = new BroadcastChannel("admin_auth_channel");
  channel.postMessage({ type: "AUTH_ACTIVE" });
};

/** Destroy old reCAPTCHA widget so it can be re-rendered */
const destroyRecaptcha = () => {
  try {
    if ((window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier.clear();
      (window as any).recaptchaVerifier = null;
    }
    const el = document.getElementById("recaptcha-container");
    if (el) el.innerHTML = "";
  } catch (_) { }
};

/** Create (or re-create) the reCAPTCHA verifier */
const setupRecaptcha = () => {
  destroyRecaptcha();
  (window as any).recaptchaVerifier = new RecaptchaVerifier(
    auth,
    "recaptcha-container",
    { size: "normal" }
  );
  (window as any).recaptchaVerifier.render();
};

// ─── Component ────────────────────────────────────────────────────────────────
const AgentLogin = () => {
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [passwordShow, setPasswordShow] = useState(false);
  const [loginMode, setLoginMode] = useState<"otp" | "password">("password");
  const [loader, setLoader] = useState(false);
  const [otpLoader, setOtpLoader] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [countdown, setCountdown] = useState(0);   // resend timer
  const [autoCapturing, setAutoCapturing] = useState(false);

  const otpInputRef = useRef<HTMLInputElement>(null);

  // ── Initial reCAPTCHA setup ───────────────────────────────────────────────
  useEffect(() => {
    document.title = "Agent Login";
    const t = setTimeout(setupRecaptcha, 500);
    return () => {
      clearTimeout(t);
      destroyRecaptcha();
    };
  }, []);

  // ── Resend countdown ──────────────────────────────────────────────────────
  useEffect(() => {
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  // ── WebOTP API – auto-capture SMS OTP ────────────────────────────────────
  useEffect(() => {
    if (!otpSent) return;
    if (!("OTPCredential" in window)) return; // browser doesn't support

    const controller = new AbortController();
    setAutoCapturing(true);

    (navigator.credentials as any)
      .get({ otp: { transport: ["sms"] }, signal: controller.signal })
      .then((credential: any) => {
        if (credential && credential.code) {
          setOtp(credential.code);
          toast.info("OTP auto-filled ✓");
        }
      })
      .catch(() => {/* user dismissed or browser denied – silent */ })
      .finally(() => setAutoCapturing(false));

    return () => controller.abort();
  }, [otpSent]);

  // ─────────────────────────────────────
  // Send OTP
  // ─────────────────────────────────────
  const sendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phone.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    try {
      setLoader(true);

      // Re-render reCAPTCHA fresh each time to avoid stale widget errors
      setupRecaptcha();
      await new Promise(r => setTimeout(r, 300)); // tiny wait for render

      const appVerifier = (window as any).recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, "+91" + phone, appVerifier);
      setConfirmationResult(result);
      setOtpSent(true);
      setCountdown(30); // enable resend after 30 s
      toast.success("OTP sent successfully!");

      // Focus OTP input
      setTimeout(() => otpInputRef.current?.focus(), 200);
    } catch (err: any) {
      console.error("Firebase Error:", err);
      const code = err?.code ?? "";

      if (code === "auth/too-many-requests") {
        toast.error("Too many attempts. Please wait a few minutes and try again.");
      } else if (code === "auth/invalid-phone-number") {
        toast.error("Invalid phone number format.");
      } else if (code === "auth/captcha-check-failed") {
        toast.error("reCAPTCHA failed. Please try again.");
        setupRecaptcha(); // reset widget
      } else {
        toast.error(err?.message || "Failed to send OTP. Please try again.");
      }
    } finally {
      setLoader(false);
    }
  };

  // ─────────────────────────────────────
  // Resend OTP
  // ─────────────────────────────────────
  const resendOtp = async () => {
    setOtp("");
    setOtpSent(false);
    setConfirmationResult(null);
    destroyRecaptcha();
    // small delay so the recaptcha-container re-mounts
    setTimeout(() => {
      setupRecaptcha();
      sendOtp();
    }, 400);
  };

  // ─────────────────────────────────────
  // Verify OTP
  // ─────────────────────────────────────
  const verifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!otp || otp.length < 4) {
      toast.error("Please enter the OTP");
      return;
    }
    try {
      setOtpLoader(true);

      await confirmationResult.confirm(otp);

      // ✅ Use the phone the user typed — same value that works for password login.
      const rawPhone = phone.replace(/^\+91/, "").replace(/\D/g, "");

      const response = await api.post("/api/agent/login", { phone: rawPhone });
      persistAuth(response.data);

      toast.success("Login successful! Redirecting…");
      setTimeout(() => navigate("/dashboard"), 500);
    } catch (err: any) {
      const code = err?.code ?? "";
      if (code === "auth/invalid-verification-code") {
        toast.error("Invalid OTP. Please check and try again.");
      } else if (code === "auth/code-expired") {
        toast.error("OTP expired. Please resend.");
      } else {
        const msg = err.response?.data?.message || err.message || "Verification failed.";
        toast.error(msg);
      }
    } finally {
      setOtpLoader(false);
    }
  };

  // ─────────────────────────────────────
  // Password Login
  // ─────────────────────────────────────
  const handlePasswordLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phone.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    if (!password) {
      toast.error("Please enter your password");
      return;
    }
    try {
      setLoader(true);
      const rawPhone = phone.replace(/^\+91/, "");
      const response = await api.post("/api/agent/login", { phone: rawPhone, password });
      persistAuth(response.data);
      toast.success("Login successful! Redirecting…");
      setTimeout(() => navigate("/dashboard"), 500);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Login failed.");
    } finally {
      setLoader(false);
    }
  };

  // ─────────────────────────────────────
  // Switch login mode (reset OTP state)
  // ─────────────────────────────────────
  const switchMode = (mode: "otp" | "password") => {
    setLoginMode(mode);
    setOtpSent(false);
    setOtp("");
    setConfirmationResult(null);
    setCountdown(0);
    if (mode === "otp") {
      setTimeout(setupRecaptcha, 300);
    } else {
      destroyRecaptcha();
    }
  };

  // ─────────────────────────────────────
  // Phone input
  // ─────────────────────────────────────
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, "");
    if (v.length <= 10) setPhone(v);
  };

  // ─────────────────────────────────────
  // Render
  // ─────────────────────────────────────
  return (
    <ParticlesAuth>
      <div className="auth-page-content mt-lg-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} xl={5}>
              <Card className="mt-4">
                <CardBody className="p-4">

                  {/* ── Logo & Headings ── */}
                  <div className="text-center mb-3">
                    <img src={logoLight} alt="" height="80" />
                    <h5 className="text-primary mt-3">Welcome Back</h5>
                    <p className="text-muted">Sign in to your agent account</p>
                  </div>

                  {/* ── Removed Modern Mode Toggle Pill ── */}


                  {/* ── Mobile number ── */}
                  <div className="mb-3">
                    <Label>Mobile Number</Label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 10-digit Mobile Number"
                      value={phone}
                      onChange={handlePhoneChange}
                      disabled={otpSent}
                      onKeyDown={e => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (loginMode === "otp" && !otpSent) sendOtp();
                          if (loginMode === "password") document.getElementById("password-input")?.focus();
                        }
                      }}
                    />
                  </div>

                  {/* ══════════════ OTP FLOW ══════════════ */}
                  {loginMode === "otp" && (
                    <>
                      {!otpSent ? (
                        /* Send OTP */
                        <>
                          { <Button
                            color="success"
                            className="w-100 mt-2"
                            disabled={loader || phone.length < 10}
                            onClick={sendOtp}
                          >
                            {loader ? <Spinner size="sm" className="me-2" /> : null}
                            Send OTP
                          </Button> }

                          {/* reCAPTCHA widget */}
                          <div
                            id="recaptcha-container"
                            className="mt-3 d-flex justify-content-center"
                            style={{ minHeight: "78px" }}
                          />
                        </>
                      ) : (
                        /* Enter & Verify OTP */
                        <div className="mt-3">
                          <Label>
                            Enter OTP
                            {autoCapturing && (
                              <span className="ms-2 text-primary" style={{ fontSize: "12px" }}>
                                (auto-detecting...)
                              </span>
                            )}
                          </Label>
                          <Input
                            innerRef={otpInputRef}
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            maxLength={6}
                            onChange={e => setOtp(e.target.value.replace(/\D/g, ""))}
                            onKeyDown={e => e.key === "Enter" && verifyOtp()}
                          />

                          <Button
                            color="success"
                            className="w-100 mt-3"
                            disabled={otpLoader || otp.length < 4}
                            onClick={verifyOtp}
                          >
                            {otpLoader ? <Spinner size="sm" className="me-2" /> : null}
                            Verify Code
                          </Button>

                          {/* Resend */}
                          { <div className="text-center mt-3">
                            {countdown > 0 ? (
                              <small className="text-muted">
                                Resend OTP in <strong>{countdown}s</strong>
                              </small>
                            ) : (
                              <Button color="link" size="sm" onClick={resendOtp}>
                                Resend OTP
                              </Button>
                            )}
                          </div> }

                          {/* Change number */}
                          <div className="text-center mt-1">
                            <Button
                              color="link"
                              size="sm"
                              className="text-muted"
                              onClick={() => {
                                setOtpSent(false);
                                setOtp("");
                                setConfirmationResult(null);
                                setCountdown(0);
                                setTimeout(setupRecaptcha, 300);
                              }}
                            >
                              Change Mobile Number
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* ══════════════ PASSWORD FLOW ══════════════ */}
                  {loginMode === "password" && (
                    <div className="mb-3">
                      <Label>Password</Label>
                      <div className="position-relative">
                        <Input
                          id="password-input"
                          type={passwordShow ? "text" : "password"}
                          placeholder="Enter password"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && handlePasswordLogin()}
                        />
                        <button
                          type="button"
                          className="btn btn-link position-absolute end-0 top-0"
                          onClick={() => setPasswordShow(!passwordShow)}
                        >
                          👁
                        </button>
                      </div>
                      {<Button
                        color="success"
                        className="w-100 mt-4"
                        disabled={loader}
                        onClick={handlePasswordLogin}
                      >
                        {loader ? <Spinner size="sm" className="me-2" /> : null}
                        Sign In
                      </Button>}
                    </div>
                  )}

                  {/* { ── Admin Login Link (Matches Login.tsx format) ── } */}
                  { <div className="mt-3 text-center" style={{ borderTop: "1px solid #f1f1f1", paddingTop: 14 }}>
                    <p className="mb-0" style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
                      Are you an Admin?{" "}
                      <span
                        onClick={() => navigate("/login")}
                        style={{
                          color: "#334155",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "#1e293b")}
                        onMouseLeave={(e) => (e.currentTarget.style.color = "#334155")}
                      >
                        Sign in here →
                      </span>
                    </p>
                  </div> }

                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </ParticlesAuth>
  );
};

export default AgentLogin;
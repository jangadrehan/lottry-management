import React, { useEffect, useState } from "react";
import {
  Card, CardBody, Col, Container,
  Input, Label, Row, Button,
  Form, FormFeedback, Alert, Spinner,
} from "reactstrap";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { useFormik } from "formik";
import { createSelector } from "reselect";
import { resetLoginFlag, verify2FA } from "../../slices/thunks";
import logoLight from "../../assets/logo/Sn foodmall.png";
import ParticlesAuth from "../AuthenticationInner/ParticlesAuth";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { APIClient, setAuthorization } from "../../helpers/api_helper";

const api = new APIClient();

const Login = () => {
  const dispatch: any = useDispatch();
  const navigate = useNavigate();

  const [loader, setLoader] = useState(false);
  const [passwordShow, setPasswordShow] = useState(false);
  const [error, setError] = useState<string>("");
  const [otpStep, setOtpStep] = useState(false);
  const [adminId, setAdminId] = useState<number | null>(null);
  const [twoFaSetup, setTwoFaSetup] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [googleOtp, setGoogleOtp] = useState("");
  const [attempts, setAttempts] = useState(3);
  const [copied, setCopied] = useState(false);

  const selectState = (state: any) => state.Login;
  const selectData = createSelector(selectState, (s) => ({ errorMsg: s.errorMsg }));
  const { errorMsg } = useSelector(selectData);

  /* ================= STEP 1: Email + Password ================= */

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: { email: "", password: "" },
    validationSchema: Yup.object({
      email: Yup.string().required("Please Enter Your Email"),
      password: Yup.string().required("Please Enter Your Password"),
    }),
    onSubmit: async (values) => {
      try {
        setLoader(true);
        setError("");
        const response: any = await api.create("/api/login", values);

        if (response?.step === "2fa_setup_required") {
          setAdminId(response.admin_id);
          const setup: any = await api.create("/api/login/2fa/setup", {
            admin_id: response.admin_id,
          });
          setQrCode(setup.qr_code);
          setSecret(setup.secret);
          setTwoFaSetup(true);
          setOtpStep(true);
          return;
        }

        if (response?.step === "otp_required") {
          setAdminId(response.admin_id);
          setTwoFaSetup(false);
          setOtpStep(true);
          return;
        }

      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
          err?.message ||
          "Login failed. Please check your credentials."
        );
      } finally {
        setLoader(false);
      }
    },
  });

  /* ================= STEP 2: Google Authenticator OTP ================= */
  const submitOtpCall = async (otpValue: string) => {
    if (!adminId) { setError("Session lost. Please login again."); return; }
    try {
      setLoader(true);
      setError("");

      const result = await dispatch(verify2FA(adminId, otpValue));

      if (result?.payload?.step === "logged_in") {
        navigate("/dashboard");
      } else {
        const newAttempts = attempts - 1;
        setAttempts(newAttempts);
        setGoogleOtp("");
        if (newAttempts <= 0) {
          setError("Too many failed attempts. Please login again.");
          setTimeout(() => handleBack(), 2000);
        } else {
          setError(`Invalid code. ${newAttempts} attempt${newAttempts !== 1 ? "s" : ""} remaining.`);
        }
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Verification failed."
      );
    } finally {
      setLoader(false);
    }
  };
  const submitOtp = async () => {
    let currentOtp = "";
    for (let i = 0; i < 6; i++) {
      const el = document.getElementById(`google-otp-box-${i}`) as HTMLInputElement;
      currentOtp += el?.value || "";
    }

    if (currentOtp.length < 6) {
      setError("Please enter the 6-digit Google Authenticator code");
      return;
    }

    setGoogleOtp(currentOtp);
    await submitOtpCall(currentOtp);
  };

  const copySecret = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBack = () => {
    setOtpStep(false);
    setTwoFaSetup(false);
    setGoogleOtp("");
    setError("");
    setAdminId(null);
    setQrCode("");
    setSecret("");
    setAttempts(3);
  };

  useEffect(() => {
    if (errorMsg) {
      setError(errorMsg);
      setTimeout(() => {
        dispatch(resetLoginFlag());
        setLoader(false);
      }, 3000);
    }
  }, [dispatch, errorMsg]);

  document.title = "Admin Login";

  return (
    <ParticlesAuth>
      <div className="auth-page-content mt-lg-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} xl={5}>
              <Card className="mt-4">
                <CardBody className="p-4">

                  <div className="text-center mb-3">
                    <img src={logoLight} alt="" height="80" />
                    <h5 className="text-primary mt-3">
                      {otpStep ? "Two-Factor Authentication" : "Welcome Back"}
                    </h5>
                    <p className="text-muted">
                      {otpStep
                        ? twoFaSetup
                          ? "Scan the QR code to set up Google Authenticator"
                          : "Enter your Google Authenticator code"
                        : "Sign in to continue"}
                    </p>
                  </div>

                  {error && <Alert color="danger">{error}</Alert>}

                  {otpStep && attempts < 3 && !error && (
                    <Alert color="warning">
                      ⚠️ {attempts} attempt{attempts !== 1 ? "s" : ""} remaining
                    </Alert>
                  )}

                  <Form onSubmit={(e) => {
                    e.preventDefault();
                    otpStep ? submitOtp() : validation.handleSubmit();
                  }}>

                    {/* SCREEN 1 — Email + Password */}
                    {!otpStep && (
                      <>
                        <div className="mb-3">
                          <Label>Email</Label>
                          <Input
                            name="email"
                            type="email"
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            value={validation.values.email}
                            autoFocus
                            invalid={!!(validation.touched.email && validation.errors.email)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                document.getElementById("password-input")?.focus();
                              }
                            }}
                          />
                          <FormFeedback>{validation.errors.email}</FormFeedback>
                        </div>

                        <div className="mb-3">
                          <Label>Password</Label>
                          <div className="position-relative">
                            <Input
                              id="password-input"
                              name="password"
                              type={passwordShow ? "text" : "password"}
                              onChange={validation.handleChange}
                              onBlur={validation.handleBlur}
                              value={validation.values.password}
                              invalid={!!(validation.touched.password && validation.errors.password)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  validation.handleSubmit();
                                }
                              }}
                            />
                            <button
                              type="button"
                              className="btn btn-link position-absolute end-0 top-0"
                              onClick={() => setPasswordShow(!passwordShow)}
                            >
                              👁
                            </button>
                            <FormFeedback>{validation.errors.password}</FormFeedback>
                          </div>
                        </div>
                      </>
                    )}

                    {/* SCREEN 2A — QR Setup */}
                    {otpStep && twoFaSetup && (
                      <div
                        className="mb-3 p-3 text-center"
                        style={{ background: "#f8f9ff", borderRadius: 10 }}
                      >
                        <ol className="text-start text-muted small mb-3 ps-3">
                          <li className="mb-1">Install <strong>Google Authenticator</strong> on your phone</li>
                          <li className="mb-1">Tap <strong>+</strong> → <strong>Scan a QR code</strong></li>
                          <li className="mb-1">Scan the QR code below</li>
                          <li>Enter the 6-digit code shown in the app</li>
                        </ol>

                        {qrCode && (
                          <div className="d-flex justify-content-center mb-3">
                            <img
                              src={qrCode}
                              alt="Scan in Google Authenticator"
                              width={180}
                              height={180}
                              style={{
                                border: "2px dashed #dee2e6",
                                borderRadius: 8,
                                padding: 8,
                                background: "#fff",
                              }}
                            />
                          </div>
                        )}

                        <p className="text-muted small mb-1">Can't scan? Enter this key manually:</p>
                        <div
                          className="d-flex align-items-center justify-content-between px-2 py-2 mb-1"
                          style={{
                            background: "#fff",
                            border: "1px solid #dee2e6",
                            borderRadius: 6,
                          }}
                        >
                          <code style={{ fontSize: 11, letterSpacing: 1, wordBreak: "break-all" }}>
                            {secret}
                          </code>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary ms-2"
                            onClick={copySecret}
                            style={{ fontSize: 11 }}
                          >
                            {copied ? " Copied" : "Copy"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* SCREEN 2B — Google OTP boxes */}
                    {otpStep && (
                      <div className="mb-4 text-center">
                        <Label>
                          {twoFaSetup
                            ? "Enter code from Google Authenticator"
                            : "Google Authenticator Code"}
                        </Label>

                        <div className="d-flex gap-2 justify-content-center mb-2">
                          {[0, 1, 2, 3, 4, 5].map((i) => (
                            <input
                              key={i}
                              id={`google-otp-box-${i}`}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={googleOtp[i] || ""}
                              autoFocus={i === 0}
                              autoComplete="off"
                              onChange={(e) => {
                                const digit = e.target.value.replace(/\D/g, "").slice(-1);
                                const arr = googleOtp.split("");
                                arr[i] = digit;
                                const newOtp = arr.join("").slice(0, 6);
                                setGoogleOtp(newOtp);
                                setError("");

                                if (digit && i < 5) {
                                  document.getElementById(`google-otp-box-${i + 1}`)?.focus();
                                }

                                if (digit && i === 5 && newOtp.length === 6) {
                                  setTimeout(() => submitOtpCall(newOtp), 100);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Backspace" && !googleOtp[i] && i > 0) {
                                  const arr = googleOtp.split("");
                                  arr[i - 1] = "";
                                  setGoogleOtp(arr.join(""));
                                  document.getElementById(`google-otp-box-${i - 1}`)?.focus();
                                }
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  submitOtp();
                                }
                              }}
                              onPaste={(e) => {
                                e.preventDefault();
                                const paste = e.clipboardData
                                  .getData("text")
                                  .replace(/\D/g, "")
                                  .slice(0, 6);
                                if (paste.length === 6) {
                                  setGoogleOtp(paste);
                                  setTimeout(() => submitOtpCall(paste), 100);
                                }
                              }}
                              style={{
                                width: 44,
                                height: 52,
                                textAlign: "center",
                                fontSize: 22,
                                fontWeight: 700,
                                border: `2px solid ${googleOtp[i] ? "#0ab39c" : "#dee2e6"}`,
                                borderRadius: 8,
                                background: googleOtp[i] ? "#f0faf9" : "#fff",
                                color: "#364574",
                                outline: "none",
                                transition: "border-color 0.2s",
                              }}
                            />
                          ))}
                        </div>

                        <small className="text-muted d-block text-center">
                          {twoFaSetup
                            ? "Code refreshes every 30 seconds in the app"
                            : "Open Google Authenticator and enter the 6-digit code"}
                        </small>
                      </div>
                    )}

                    { <Button
                      color="success"
                      className="w-100"
                      disabled={loader}
                      type="submit"
                    >
                      {loader && <Spinner size="sm" className="me-2" />}
                      {otpStep
                        ? twoFaSetup ? "Enable 2FA & Continue" : "Verify Code"
                        : "Sign In"}
                    </Button> }

                    {otpStep && (
                      <Button
                        color="link"
                        className="w-100 mt-2 text-muted"
                        type="button"
                        onClick={handleBack}
                      >
                        ← Back to Login
                      </Button>
                    )}

                  </Form>
                  {/* ── Agent Login Link ── */}
                  { <div className="mt-3 text-center" style={{ borderTop: "1px solid #f1f1f1", paddingTop: 14 }}>
                    <p className="mb-0" style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
                      Are you an Agent?{" "}
                      <span
                        onClick={() => navigate("/agent/login")}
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
    </ParticlesAuth >
  );
};

export default Login;
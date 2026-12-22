import React, { useEffect, useState } from "react";
import {
  Card, CardBody, Col, Container, Row,
  Button, Alert, Spinner,
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import {
  onAuthStateChanged,
  sendEmailVerification,
  reload,
} from "firebase/auth";
import { auth } from "../../firebase";

/**
 * VerifyEmail.tsx
 *
 * Firebase does not use a custom OTP flow like the previous Laravel API.
 * Instead, it sends a verification link to the user's registered email.
 *
 * This component:
 *  1. Detects the currently signed-in (but unverified) user.
 *  2. Allows resending the verification email.
 *  3. Polls Firebase every 5 seconds to check if the email was verified.
 *  4. Redirects to /dashboard once verified.
 *
 * NOTE: If you don't need email verification enforcement, you can simply
 * remove this component and this route entirely — Firebase auth still works
 * without it.
 */
const VerifyEmail = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loader, setLoader] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (!u) {
        navigate("/login");
        return;
      }
      if (u.emailVerified) {
        navigate("/dashboard");
        return;
      }
      setUser(u);
    });
    return () => unsubscribe();
  }, [navigate]);

  // Poll every 5 seconds to auto-detect verification
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(async () => {
      try {
        setChecking(true);
        await reload(auth.currentUser!);
        if (auth.currentUser?.emailVerified) {
          clearInterval(interval);
          navigate("/dashboard");
        }
      } catch {
        // ignore
      } finally {
        setChecking(false);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  const handleResend = async () => {
    if (!auth.currentUser) return;
    setLoader(true);
    setResendSuccess(false);
    setError(null);
    try {
      await sendEmailVerification(auth.currentUser);
      setResendSuccess(true);
    } catch (err: any) {
      let msg = "Failed to resend email. Please try again.";
      if (err.code === "auth/too-many-requests") {
        msg = "Too many requests. Please wait before trying again.";
      }
      setError(msg);
    } finally {
      setLoader(false);
    }
  };

  const handleCheckNow = async () => {
    if (!auth.currentUser) return;
    setChecking(true);
    try {
      await reload(auth.currentUser);
      if (auth.currentUser.emailVerified) {
        navigate("/dashboard");
      } else {
        setError("Email not yet verified. Please check your inbox.");
      }
    } catch {
      setError("Could not check verification status.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <Card>
            <CardBody className="p-4 text-center">
              <div className="mb-3">
                <i
                  className="ri-mail-check-line"
                  style={{ fontSize: 48, color: "#198754" }}
                />
              </div>
              <h4 className="mb-2">Verify Your Email</h4>
              <p className="text-muted mb-4">
                A verification link was sent to{" "}
                <strong>{user?.email}</strong>.<br />
                Please check your inbox and click the link to activate your account.
              </p>

              {error && <Alert color="danger">{error}</Alert>}
              {resendSuccess && (
                <Alert color="success">
                  Verification email resent! Please check your inbox.
                </Alert>
              )}

              <div className="d-flex gap-2 justify-content-center">
                <Button
                  color="success"
                  onClick={handleCheckNow}
                  disabled={checking}
                >
                  {checking && <Spinner size="sm" className="me-2" />}
                  I've Verified
                </Button>

                <Button
                  color="outline-secondary"
                  onClick={handleResend}
                  disabled={loader}
                  outline
                >
                  {loader && <Spinner size="sm" className="me-2" />}
                  Resend Email
                </Button>
              </div>

              <p className="text-muted mt-3" style={{ fontSize: "0.8rem" }}>
                {checking ? "Checking verification status…" : "Auto-checking every 5 seconds"}
              </p>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default VerifyEmail;
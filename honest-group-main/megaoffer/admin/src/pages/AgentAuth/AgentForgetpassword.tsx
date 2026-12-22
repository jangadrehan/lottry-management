import React, { useState } from "react";
import {
  Row, Col, Alert, Card, CardBody,
  Container, FormFeedback, Input, Label, Form, Spinner,
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { useFormik } from "formik";
import axios from "axios"; // Firebase hata kar Axios laga diya Boss
import logoLight from "../../assets/logo/Sn foodmall.png";
import ParticlesAuth from "../AuthenticationInner/ParticlesAuth";

// ─── Axios instance (Backend API ke liye) ─────────
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL ?? "http://localhost:8000",
  withCredentials: true,
  headers: { Accept: "application/json" },
});

const ForgetPasswordPage = () => {
  const navigate = useNavigate();
  const [loader, setLoader] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: { phone: "" }, // Email se Phone kar diya
    validationSchema: Yup.object({
      phone: Yup.string()
        .matches(/^[0-9]{10}$/, "Mobile number must be exactly 10 digits")
        .required("Please enter your Mobile Number"),
    }),
    onSubmit: async (values) => {
      setLoader(true);
      setSuccessMsg("");
      setErrorMsg("");
      try {
        // Backend endpoint par phone number bhej rahe hain
        const res = await api.post("/api/agent/forgot-password", {
          phone: values.phone.trim(),
        });

        if (res.data.status === "success" || res.data.message) {
          setSuccessMsg(
            res.data.message || `Password reset instructions sent to ${values.phone}.`
          );
          validation.resetForm();
        }
      } catch (err: any) {
        const msg =
          err.response?.data?.message ||
          "Failed to send reset link. Please check the mobile number and try again.";
        setErrorMsg(msg);
      } finally {
        setLoader(false);
      }
    },
  });

  // ─── Live Restriction Handler (Max 10 Digits Only) ─────────────────────────
  const handlePhoneChange = (e: { target: { value: string; }; }) => {
    const value = e.target.value.replace(/\D/g, ""); // Sirf numbers allow karega
    if (value.length <= 10) {
      validation.setFieldValue("phone", value);
    }
  };

  document.title = "Forgot Password | Agent Panel";

  return (
    <ParticlesAuth>
      <div className="auth-page-content mt-lg-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} xl={5}>
              <Card className="mt-4">
                <CardBody className="p-4">
                  <div className="text-center mb-4">
                    <img src={logoLight} alt="Logo" height="80" />
                    <h5 className="text-primary mt-3">Forgot Password?</h5>
                    <p className="text-muted">
                      Enter your registered mobile number and we'll send you a reset link.
                    </p>
                  </div>

                  {errorMsg && <Alert color="danger">{errorMsg}</Alert>}
                  {successMsg && (
                    <Alert color="success">
                      <i className="ri-mail-send-line me-2" />
                      {successMsg}
                    </Alert>
                  )}

                  {!successMsg && (
                    <Form
                      onSubmit={(e) => {
                        e.preventDefault();
                        validation.handleSubmit();
                      }}
                    >
                      {/* MOBILE NUMBER INPUT */}
                      <div className="mb-3">
                        <Label>Mobile Number</Label>
                        <Input
                          name="phone"
                          type="tel"
                          placeholder="Enter 10-digit mobile number"
                          autoFocus
                          onChange={handlePhoneChange} // Live restriction active
                          onBlur={validation.handleBlur}
                          value={validation.values.phone}
                          invalid={!!(validation.touched.phone && validation.errors.phone)}
                        />
                        <FormFeedback>{validation.errors.phone}</FormFeedback>
                      </div>

                      <button
                        className="btn btn-success w-100"
                        type="submit"
                        disabled={loader}
                      >
                        {loader && <Spinner size="sm" className="me-2" />}
                        Send Reset Link
                      </button>
                    </Form>
                  )}

                  {/* BACK TO LOGIN (Validation Bug Fixed) */}
                  <div className="mt-4 text-center">
                    <span
                      onMouseDown={(e) => {
                        e.preventDefault(); // Input blur hone se rokega, koi error nahi aayega!
                        navigate("/agent/login");
                      }}
                      className="text-muted"
                      style={{ color: "#334155", fontWeight: 600, cursor: "pointer" }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#1e293b")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "#334155")}
                    >
                      <i className="ri-arrow-left-line me-1" />
                      Back to Agent Login
                    </span>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </ParticlesAuth>
  );
};

export default ForgetPasswordPage;



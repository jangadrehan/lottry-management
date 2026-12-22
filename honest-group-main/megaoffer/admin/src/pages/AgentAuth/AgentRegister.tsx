import React, { useEffect, useState } from "react";
import {
  Row, Col, CardBody, Card, Alert, Container,
  Input, Label, Form, FormFeedback, Button, Spinner,
} from "reactstrap";
import * as Yup from "yup";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import logoLight from "../../assets/logo/Sn foodmall.png";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ParticlesAuth from "../AuthenticationInner/ParticlesAuth";

// ─── Axios instance ────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL ?? "http://localhost:8000",
  withCredentials: true,
  headers: { Accept: "application/json" },
});

const Register = () => {
  const navigate = useNavigate();
  const { key } = useParams();

  const SECRET_KEY = "AdminRegisterKey108";

  useEffect(() => {
    if (key !== SECRET_KEY) {
      navigate("/login");
    }
  }, [key, navigate]);

  const [loader, setLoader] = useState(false);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [passwordShow, setPasswordShow] = useState(false);
  const [confirmPasswordShow, setConfirmPasswordShow] = useState(false);

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      phone: "",
      first_name: "",
      password: "",
      confirm_password: "",
    },
    validationSchema: Yup.object({
      phone: Yup.string()
        .matches(/^[0-9]{10}$/, "Mobile number must be exactly 10 digits")
        .required("Please enter your Mobile Number"),
      first_name: Yup.string().required("Please enter your Username"),
      password: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .required("Please enter your Password"),
      confirm_password: Yup.string()
        .oneOf([Yup.ref("password")], "Passwords must match")
        .required("Please confirm your Password"),
    }),

    onSubmit: async (values) => {
      setLoader(true);
      setRegisterError("");

      try {
       
        const formData = new FormData();

        
        formData.append("role", "agent");
        formData.append("name", values.first_name); 

        formData.append("phone", values.phone.trim());
        formData.append("password", values.password);
        formData.append("password_confirmation", values.confirm_password);
        if (avatar) {
          formData.append("avatar", avatar);
        }

        const res = await api.post("/api/auth/register", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (res.data.status === "success") {
          setRegisterSuccess(true);
          toast.success("Registration successful! Redirecting to login...");
          setTimeout(() => navigate("/agent/login"), 3000);
        }
      } catch (err: any) {
        // Laravel validation errors (422)
        const laravelErrors = err.response?.data?.errors;
        if (laravelErrors) {
          // pehli error message dikhao
          const firstMsg = Object.values(laravelErrors)[0] as string[];
          setRegisterError(firstMsg[0]);
          toast.error(firstMsg[0]);
        } else {
          const msg =
            err.response?.data?.message ||
            "Registration failed. Please try again.";
          setRegisterError(msg);
          toast.error(msg);
        }
      } finally {
        setLoader(false);
      }
    },
  });

  document.title = "Agent Register";

  return (
    <ParticlesAuth>
      <div className="auth-page-content">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} xl={5}>
              <Card className="mt-5">
                <CardBody className="p-4">
                  <div className="text-center mt-2">
                    <img src={logoLight} alt="Logo" height="80" className="mb-3" />
                    <h5 className="text-primary">Create New Account</h5>
                    <p className="text-muted">Agent Registration</p>
                  </div>

                  <div className="p-2 mt-4">
                    <Form
                      onSubmit={(e) => {
                        e.preventDefault();
                        validation.handleSubmit();
                      }}
                    >
                      {registerSuccess && (
                        <Alert color="success" className="py-2 small">
                          Registered successfully. Redirecting to login…
                        </Alert>
                      )}

                      {registerError && (
                        <Alert color="danger" className="py-2 small">
                          {registerError}
                        </Alert>
                      )}

                      {/* AVATAR PREVIEW */}
                      {avatarPreview && (
                        <div className="text-center mb-3">
                          <img
                            src={avatarPreview}
                            alt="Preview"
                            style={{
                              width: 80, height: 80,
                              borderRadius: "50%",
                              objectFit: "cover",
                              border: "3px solid #198754",
                            }}
                          />
                        </div>
                      )}

                      {/* MOBILE NUMBER */}
                      <div className="mb-3">
                        <Label className="form-label">Mobile Number *</Label>
                        <Input
                          name="phone"
                          type="tel"
                          placeholder="Enter 10-digit mobile number"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.phone}
                          invalid={!!(validation.touched.phone && validation.errors.phone)}
                        />
                        <FormFeedback className="small">{validation.errors.phone}</FormFeedback>
                      </div>

                      {/* USERNAME */}
                      <div className="mb-3">
                        <Label className="form-label">Username *</Label>
                        <Input
                          name="first_name"
                          type="text"
                          placeholder="Enter username"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.first_name}
                          invalid={!!(validation.touched.first_name && validation.errors.first_name)}
                        />
                        <FormFeedback className="small">{validation.errors.first_name}</FormFeedback>
                      </div>

                      {/* PASSWORD */}
                      <div className="mb-3">
                        <Label className="form-label">Password *</Label>
                        <div className="position-relative">
                          <Input
                            name="password"
                            type={passwordShow ? "text" : "password"}
                            placeholder="Min. 8 characters"
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            value={validation.values.password}
                            invalid={!!(validation.touched.password && validation.errors.password)}
                          />
                          <button
                            type="button"
                            className="btn btn-link position-absolute end-0 top-0 text-decoration-none"
                            onClick={() => setPasswordShow(!passwordShow)}
                            style={{ zIndex: 5 }}
                            tabIndex={-1}
                          >
                            <i className={passwordShow ? "ri-eye-off-line" : "ri-eye-line"} />
                          </button>
                          <FormFeedback className="small">{validation.errors.password}</FormFeedback>
                        </div>
                      </div>

                      {/* CONFIRM PASSWORD */}
                      <div className="mb-3">
                        <Label className="form-label">Confirm Password *</Label>
                        <div className="position-relative">
                          <Input
                            name="confirm_password"
                            type={confirmPasswordShow ? "text" : "password"}
                            placeholder="Re-enter password"
                            onChange={validation.handleChange}
                            onBlur={validation.handleBlur}
                            value={validation.values.confirm_password}
                            invalid={!!(validation.touched.confirm_password && validation.errors.confirm_password)}
                          />
                          <button
                            type="button"
                            className="btn btn-link position-absolute end-0 top-0 text-decoration-none"
                            onClick={() => setConfirmPasswordShow(!confirmPasswordShow)}
                            style={{ zIndex: 5 }}
                            tabIndex={-1}
                          >
                            <i className={confirmPasswordShow ? "ri-eye-off-line" : "ri-eye-line"} />
                          </button>
                          <FormFeedback className="small">{validation.errors.confirm_password}</FormFeedback>
                        </div>
                      </div>

                      {/* AVATAR */}
                      <div className="mb-3">
                        <Label className="form-label">Avatar (optional)</Label>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setAvatar(file);
                              setAvatarPreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </div>

                      <Button
                        color="success"
                        className="w-100"
                        type="submit"
                        disabled={loader}
                      >
                        {loader && <Spinner size="sm" className="me-2" />}
                        Create Account
                      </Button>
                    </Form>
                  </div>
                </CardBody>
              </Card>

              <div className="mt-4 text-center">
                <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                  Already have an account?{" "}
                  <Link
                    to="/agent/login"
                    className="fw-semibold"
                    style={{ color: "#334155", textDecoration: "none" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#1e293b")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#334155")}
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </ParticlesAuth>
  );
};

export default Register;
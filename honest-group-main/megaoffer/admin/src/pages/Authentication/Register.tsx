import React, { useEffect, useState } from "react";
import {
  Row,
  Col,
  CardBody,
  Card,
  Alert,
  Container,
  Input,
  Label,
  Form,
  FormFeedback,
  Button,
  Spinner,
} from "reactstrap";

import * as Yup from "yup";
import { useFormik } from "formik";

import { toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
import logoLight from "../../assets/logo/Sn foodmall.png";

import { registerUser, resetRegisterFlag } from "../../slices/thunks";

import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createSelector } from "reselect";

import ParticlesAuth from "../AuthenticationInner/ParticlesAuth";

const Register = () => {
  const navigate = useNavigate();
  const dispatch: any = useDispatch();

  const SECRET_KEY = "AdminRegisterKey108";
  const { key } = useParams();

  useEffect(() => {
    if (key !== SECRET_KEY) {
      navigate("/login");
    }
  }, [key, navigate]);

  const [loader, setLoader] = useState(false);
  const [avatar, setAvatar] = useState<File | null>(null);

  const validation = useFormik({
    enableReinitialize: true,

    initialValues: {
      email: "",
      first_name: "",
      password: "",
      confirm_password: "",
    },

    validationSchema: Yup.object({
      email: Yup.string().required("Please Enter Your Email"),
      first_name: Yup.string().required("Please Enter Your Username"),
      password: Yup.string().min(8, "Password must be at least 8 characters").required("Please Enter Your Password"),
      confirm_password: Yup.string()
        .oneOf([Yup.ref("password")], "Passwords must match")
        .required("Confirm Password is required"),
    }),

    onSubmit: (values) => {
      const formData = new FormData();
      formData.append("name", values.first_name);
      formData.append("email", values.email);
      formData.append("password", values.password);
      formData.append("password_confirmation", values.confirm_password);
      if (avatar) {
        formData.append("avatar", avatar);
      }
      dispatch(registerUser(formData));
      setLoader(true);
    },
  });

  const selectLayoutState = (state: any) => state.Account;
  const registerdatatype = createSelector(selectLayoutState, (account) => ({
    success: account.success,
    error: account.registrationError, // ← FIX: was account.error (boolean)
  }));

  const { success, error } = useSelector(registerdatatype);

  const getErrorMessage = (): string => {
    if (!error) return "";
    if (typeof error === "string") return error;
    if (typeof error === "object") {
      // Laravel: { errors: { email: ["The email has already been taken."] } }
      if (error.errors) {
        const messages = Object.values(error.errors).flat() as string[];
        if (messages.length > 0) return messages[0];
      }
      // Laravel: { message: "..." }
      if (error.message) return error.message;
      // fallback
      const messages = Object.values(error).flat() as string[];
      if (messages.length > 0) return messages[0];
    }
    return "Registration failed. Please try again.";
  };

  useEffect(() => {
    if (success) {
      toast.success("Registration successful. Redirecting...");
      setTimeout(() => navigate("/login"), 3000);
    }

    if (error) {
      setLoader(false);
      const msg = getErrorMessage();
      if (msg) toast.error(msg);
    }

    const timer = setTimeout(() => {
      dispatch(resetRegisterFlag());
    }, 3000);

    return () => clearTimeout(timer);
  }, [success, error, dispatch, navigate]);

  document.title = "Admin Register";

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
                    <p className="text-muted">Admin Registration</p>
                  </div>

                  <div className="p-2 mt-4">
                    <Form
                      onSubmit={(e) => {
                        e.preventDefault();
                        validation.handleSubmit();
                      }}
                    >
                      {success && (
                        <Alert color="success" className="py-2 small">
                          Registered successfully. Redirecting to login…
                        </Alert>
                      )}

                      {error && (
                        <Alert color="danger" className="py-2 small">
                          {getErrorMessage()}
                        </Alert>
                      )}

                      {/* EMAIL */}
                      <div className="mb-3">
                        <Label className="form-label">Email *</Label>
                        <Input
                          name="email"
                          type="email"
                          placeholder="Enter email"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.email}
                          invalid={!!(validation.touched.email && validation.errors.email)}
                        />
                        <FormFeedback className="small">{validation.errors.email}</FormFeedback>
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
                        <Input
                          name="password"
                          type="password"
                          placeholder="Min. 8 characters"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.password}
                          invalid={!!(validation.touched.password && validation.errors.password)}
                        />
                        <FormFeedback className="small">{validation.errors.password}</FormFeedback>
                      </div>

                      {/* CONFIRM PASSWORD */}
                      <div className="mb-3">
                        <Label className="form-label">Confirm Password *</Label>
                        <Input
                          name="confirm_password"
                          type="password"
                          placeholder="Re-enter password"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.confirm_password}
                          invalid={!!(validation.touched.confirm_password && validation.errors.confirm_password)}
                        />
                        <FormFeedback className="small">{validation.errors.confirm_password}</FormFeedback>
                      </div>

                      {/* AVATAR */}
                      <div className="mb-3">
                        <Label className="form-label">Avatar (optional)</Label>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e: any) => setAvatar(e.target.files[0])}
                        />
                      </div>

                      <Button
                        color="success"
                        className="w-100"
                        type="submit"
                        disabled={loader}
                      >
                        {loader && <Spinner size="sm" className="me-2" />}
                        Sign Up
                      </Button>
                    </Form>
                  </div>
                </CardBody>
              </Card>

              <div className="mt-4 text-center">
                <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                  Already have an account?{" "}
                  <Link
                    to="/login"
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
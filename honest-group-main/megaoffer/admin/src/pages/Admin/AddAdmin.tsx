import React, { useState, useEffect } from "react";
import {
  Card, CardBody, Col, Container, Form, FormGroup,
  Input, Label, Button, Row, Spinner, FormFeedback,
} from "reactstrap";
import { useNavigate } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const AddAdmin = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [managements, setManagements] = useState<any[]>([]);
  const [fieldMasters, setFieldMasters] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role_id: 1,
    management_code: "",
    mobile: "",
    city: "",
    address: "",
    commission: "",
    fm_code: "",
    management_id: "",
    phone: "",
    village: "",
    agent_code: "",
    field_master_id: "",
    sub_agent_code: "",
    agent_id: "",
  });
  useEffect(() => {
    if (formData.role_id === 4 && managements.length === 0) {
      api.get("/api/admin/managements")
        .then((res: any) => {
          const d = res?.data?.data ?? res?.data ?? res;
          setManagements(Array.isArray(d) ? d : []);
        })
        .catch(() => toast.error("Failed to load Managements"));
    }
    if (formData.role_id === 5 && fieldMasters.length === 0) {
      api.get("/api/admin/field-masters")
        .then((res: any) => {
          const d = res?.data?.data ?? res?.data ?? res;
          const sorted = (Array.isArray(d) ? d : []).sort((a: any, b: any) =>
            (a.fm_code || "").localeCompare(b.fm_code || "", undefined, { numeric: true, sensitivity: "base" })
          );
          setFieldMasters(sorted);
        })
        .catch(() => toast.error("Failed to load Field Masters"));
    }
    if (formData.role_id === 6 && agents.length === 0) {
      api.get("/api/admin/agents")
        .then((res: any) => {
          const d = res?.data?.data ?? res?.data ?? res;
          const sorted = (Array.isArray(d) ? d : []).sort((a: any, b: any) =>
            (a.agent_code || "").localeCompare(b.agent_code || "", undefined, { numeric: true, sensitivity: "base" })
          );
          setAgents(sorted);
        })
        .catch(() => toast.error("Failed to load Agents"));
    }
  }, [formData.role_id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "role_id" ? Number(value) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => { const u = { ...prev }; delete u[name]; return u; });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const { role_id } = formData;

    if (!formData.name.trim()) newErrors.name = t("name_required", "Name is required");

    if ([1, 2].includes(role_id)) {
      if (!formData.email.trim()) newErrors.email = t("email_required", "Email is required");
      else if (!emailRegex.test(formData.email)) newErrors.email = t("valid_email_required", "Enter a valid email");
      if (!formData.password) newErrors.password = t("password_required", "Password is required");
      else if (formData.password.length < 6) newErrors.password = t("min_6_characters", "Min 6 characters");
    }

    if (role_id === 3) {
      if (!formData.management_code.trim()) newErrors.management_code = "Management code required";
      if (!formData.mobile.trim()) newErrors.mobile = "Mobile required";
      if (!formData.city.trim()) newErrors.city = "City required";
      if (formData.password && formData.password.length < 6) newErrors.password = t("min_6_characters");
    }

    if (role_id === 4) {
      if (!formData.fm_code.trim()) newErrors.fm_code = "FM Code required";
      if (!formData.phone.trim()) newErrors.phone = "Phone required";
      if (formData.password && formData.password.length < 6) newErrors.password = t("min_6_characters");
    }

    if (role_id === 5) {
      if (!formData.agent_code.trim()) newErrors.agent_code = "Agent code required";
      if (!formData.phone.trim()) newErrors.phone = "Phone required";
      if (!formData.field_master_id) newErrors.field_master_id = "Select a Field Master";
      if (formData.password && formData.password.length < 6) newErrors.password = t("min_6_characters");
    }

    if (role_id === 6) {
      if (!formData.sub_agent_code.trim()) newErrors.sub_agent_code = "Sub Agent code required";
      if (!formData.phone.trim()) newErrors.phone = "Phone required";
      if (!formData.agent_id) newErrors.agent_id = "Select a Main Agent";
      if (formData.password && formData.password.length < 6) newErrors.password = t("min_6_characters");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error(t("fix_errors", "Please fix the errors ❌"));
      return;
    }
    setLoading(true);
    try {
      const { role_id } = formData;
      const payload: any = { name: formData.name.trim(), role_id };

      if ([1, 2].includes(role_id)) {
        payload.email = formData.email.trim();
        payload.password = formData.password;
      }
      if (role_id === 3) {
        payload.management_code = formData.management_code.trim();
        payload.mobile = formData.mobile.trim();
        payload.city = formData.city.trim();
        if (formData.address.trim()) payload.address = formData.address.trim();
        if (formData.commission) payload.commission = formData.commission;
        if (formData.password) payload.password = formData.password;
      }
      if (role_id === 4) {
        payload.fm_code = formData.fm_code.trim();
        payload.phone = formData.phone.trim();
        if (formData.management_id) payload.management_id = formData.management_id;
        if (formData.village.trim()) payload.village = formData.village.trim();
        if (formData.address.trim()) payload.address = formData.address.trim();
        if (formData.commission) payload.commission_rate = formData.commission;
        if (formData.password) payload.password = formData.password;
      }
      if (role_id === 5) {
        payload.agent_code = formData.agent_code.trim();
        payload.phone = formData.phone.trim();
        payload.field_master_id = formData.field_master_id;
        if (formData.village.trim()) payload.village = formData.village.trim();
        if (formData.address.trim()) payload.address = formData.address.trim();
        if (formData.commission) payload.commission = formData.commission;
        if (formData.password) payload.password = formData.password;
      }
      if (role_id === 6) {
        payload.sub_agent_code = formData.sub_agent_code.trim();
        payload.phone = formData.phone.trim();
        payload.agent_id = formData.agent_id;
        if (formData.village.trim()) payload.village = formData.village.trim();
        if (formData.address.trim()) payload.address = formData.address.trim();
        if (formData.commission) payload.commission_rate = formData.commission;
        if (formData.password) payload.password = formData.password;
      }

      await api.create("/api/admin/admins", payload);
      toast.success(t("admin_created", "Admin created successfully ✅"));
      setTimeout(() => navigate("/admins"), 1500);
    } catch (error: any) {
      const serverErrors = error?.response?.data?.errors ?? {};
      if (Object.keys(serverErrors).length > 0) {
        const mapped: Record<string, string> = {};
        Object.keys(serverErrors).forEach((k) => { mapped[k] = serverErrors[k][0]; });
        setErrors(mapped);
        toast.error(t("fix_errors", "Please fix the errors ❌"));
      } else {
        toast.error(error?.response?.data?.message || t("admin_creation_failed", "Failed creating admin ❌"));
      }
    } finally {
      setLoading(false);
    }
  };

  const roleId = formData.role_id;

  return (
    <>
      <style>{`
        /* ── Mobile Responsive ── */
        @media (max-width: 576px) {
          .add-admin-card .card-body { padding: 16px !important; }
          .add-admin-header { flex-wrap: nowrap; gap: 10px; margin-bottom: 20px !important; padding-bottom: 14px !important; }
          .add-admin-header h4 { font-size: 16px !important; }
          .add-admin-back-btn { width: 28px !important; height: 28px !important; flex-shrink: 0; }
          .add-admin-row .col-md-4,
          .add-admin-row .col-md-6 { margin-bottom: 0; }
          .add-admin-row .form-group { margin-bottom: 14px !important; }
          .add-admin-row label { font-size: 13px !important; margin-bottom: 4px !important; }
          .add-admin-row .form-control,
          .add-admin-row .form-select { font-size: 13px !important; padding: 6px 10px !important; }
          .add-admin-alert { font-size: 12px !important; padding: 8px 12px !important; }
          .add-admin-footer { margin-top: 20px !important; padding-top: 16px !important; flex-wrap: wrap; gap: 10px; }
          .add-admin-footer .btn { width: 100% !important; margin-left: 0 !important; }
          .add-admin-footer .btn-primary { order: 1; }
          .add-admin-footer .btn-light { order: 2; }
        }

        @media (max-width: 768px) {
          .add-admin-card .card-body { padding: 20px !important; }
          .add-admin-row .form-group { margin-bottom: 16px !important; }
          .add-admin-footer .btn {
            padding: 8px 20px !important;
            font-size: 14px !important;
          }
        }
      `}</style>

      <div className="page-content" style={{ paddingTop: "100px" }}>
        <Container fluid>
          <Row className="justify-content-center">
            <Col xl={12} lg={11}>
              <Card className="border-0 shadow-sm add-admin-card" style={{ borderRadius: "12px" }}>
                <CardBody className="p-4">

                  {/* Header */}
                  <div className="d-flex align-items-center mb-4 pb-3 border-bottom add-admin-header">
                    <Button
                      color="light"
                      className="btn-icon btn-sm me-3 add-admin-back-btn"
                      onClick={() => navigate("/admins")}
                      style={{
                        backgroundColor: "#f3f4f6", border: "none",
                        width: "32px", height: "32px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        borderRadius: "8px", flexShrink: 0,
                      }}
                    >
                      <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem", color: "#4b5563" }}></i>
                    </Button>
                    <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>
                      {t("create_admin_title", "Add Member")}
                    </h4>
                  </div>

                  <Form onSubmit={handleSubmit} noValidate>

                    {/* ── Row 1: Name + Role ── */}
                    <Row className="add-admin-row">
                      <Col xs={12} md={6}>
                        <FormGroup className="mb-4">
                          <Label>{t("full_name", "Full Name")} <span className="text-danger">*</span></Label>
                          <Input name="name" placeholder={t("enter_full_name", "Enter full name")}
                            value={formData.name} onChange={handleChange}
                            invalid={!!errors.name} className="py-2" />
                          <FormFeedback>{errors.name}</FormFeedback>
                        </FormGroup>
                      </Col>
                      <Col xs={12} md={6}>
                        <FormGroup className="mb-4">
                          <Label>{t("role", "Role")} <span className="text-danger">*</span></Label>
                          <Input type="select" name="role_id" value={formData.role_id}
                            onChange={handleChange} className="py-2">
                            <option value={1}>{t("admin", "Super Admin")}</option>
                            <option value={2}>{t("staff", "Staff")}</option>
                            <option value={3}>{t("management", "Management")}</option>
                            <option value={4}>{t("fieldmaster", "Field Master")}</option>
                            <option value={5}>{t("main_agent", "Main Agent")}</option>
                            <option value={6}>{t("sub_agent", "Sub Agent")}</option>
                          </Input>
                        </FormGroup>
                      </Col>
                    </Row>

                    {/* ── ROLE 1 & 2 ── */}
                    {[1, 2].includes(roleId) && (
                      <Row className="add-admin-row">
                        <Col xs={12} md={6}>
                          <FormGroup className="mb-4">
                            <Label>{t("email_address", "Email Address")} <span className="text-danger">*</span></Label>
                            <Input type="email" name="email" placeholder={t("enter_email", "Enter email")}
                              value={formData.email} onChange={handleChange}
                              invalid={!!errors.email} className="py-2" />
                            <FormFeedback>{errors.email}</FormFeedback>
                          </FormGroup>
                        </Col>
                        <Col xs={12} md={6}>
                          <FormGroup className="mb-4">
                            <Label>{t("password", "Password")} <span className="text-danger">*</span></Label>
                            <Input type="password" name="password" placeholder={t("enter_password", "Enter password")}
                              value={formData.password} onChange={handleChange}
                              invalid={!!errors.password} className="py-2" />
                            <FormFeedback>{errors.password}</FormFeedback>
                            {!errors.password && <small className="text-muted d-block mt-1">{t("min_6_characters", "Min 6 characters")}</small>}
                          </FormGroup>
                        </Col>
                      </Row>
                    )}

                    {/* ── ROLE 3: Management ── */}
                    {roleId === 3 && (
                      <>
                        <div className="alert alert-info py-2 px-3 mb-3 add-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
                          <i className="ri-information-line me-1"></i>
                          This user will also be added to the Management list.
                        </div>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Management Code <span className="text-danger">*</span></Label>
                              <Input name="management_code" placeholder="e.g. MGT001"
                                value={formData.management_code} onChange={handleChange}
                                invalid={!!errors.management_code} className="py-2" />
                              <FormFeedback>{errors.management_code}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Mobile Number <span className="text-danger">*</span></Label>
                              <Input name="mobile" placeholder="Enter mobile"
                                value={formData.mobile} onChange={handleChange}
                                invalid={!!errors.mobile} className="py-2" maxLength={10}
                                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                  e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                                }} />
                              <FormFeedback>{errors.mobile}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>City <span className="text-danger">*</span></Label>
                              <Input name="city" placeholder="Enter city"
                                value={formData.city} onChange={handleChange}
                                invalid={!!errors.city} className="py-2" />
                              <FormFeedback>{errors.city}</FormFeedback>
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Commission (₹)</Label>
                              <Input type="number" name="commission" placeholder="Enter amount"
                                value={formData.commission} onChange={handleChange}
                                min={0} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Address</Label>
                              <Input name="address" placeholder="Enter address"
                                value={formData.address} onChange={handleChange} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Login Password <span className="text-muted small">(optional)</span></Label>
                              <Input type="password" name="password" placeholder="Min 6 characters"
                                value={formData.password} onChange={handleChange}
                                invalid={!!errors.password} className="py-2" />
                              <FormFeedback>{errors.password}</FormFeedback>
                              <small className="text-muted d-block mt-1">Providing a password will grant login access.</small>
                            </FormGroup>
                          </Col>
                        </Row>
                      </>
                    )}

                    {/* ── ROLE 4: Field Master ── */}
                    {roleId === 4 && (
                      <>
                        <div className="alert alert-info py-2 px-3 mb-3 add-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
                          <i className="ri-information-line me-1"></i>
                          This user will also be added to the Field Masters list.
                        </div>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>FM Code <span className="text-danger">*</span></Label>
                              <Input name="fm_code" placeholder="e.g. FM001"
                                value={formData.fm_code} onChange={handleChange}
                                invalid={!!errors.fm_code} className="py-2" />
                              <FormFeedback>{errors.fm_code}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Phone <span className="text-danger">*</span></Label>
                              <Input name="phone" placeholder="Enter phone"
                                value={formData.phone} onChange={handleChange}
                                invalid={!!errors.phone} className="py-2" maxLength={10}
                                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                  e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                                }} />
                              <FormFeedback>{errors.phone}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Management</Label>
                              <Input type="select" name="management_id"
                                value={formData.management_id} onChange={handleChange} className="py-2">
                                <option value="">Select Management (optional)</option>
                                {managements.map((m: any) => (
                                  <option key={m.id} value={m.id}>{m.management_code} — {m.name}</option>
                                ))}
                              </Input>
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Village</Label>
                              <Input name="village" placeholder="Enter village"
                                value={formData.village} onChange={handleChange} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Address</Label>
                              <Input name="address" placeholder="Enter address"
                                value={formData.address} onChange={handleChange} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Commission (₹)</Label>
                              <Input type="number" name="commission" placeholder="Enter amount"
                                value={formData.commission} onChange={handleChange}
                                min={0} className="py-2" />
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Login Password <span className="text-muted small">(optional)</span></Label>
                              <Input type="password" name="password" placeholder="Min 6 characters"
                                value={formData.password} onChange={handleChange}
                                invalid={!!errors.password} className="py-2" />
                              <FormFeedback>{errors.password}</FormFeedback>
                              <small className="text-muted d-block mt-1">Providing a password will grant login access.</small>
                            </FormGroup>
                          </Col>
                        </Row>
                      </>
                    )}

                    {/* ── ROLE 5: Main Agent ── */}
                    {roleId === 5 && (
                      <>
                        <div className="alert alert-info py-2 px-3 mb-3 add-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
                          <i className="ri-information-line me-1"></i>
                          This user will also be added to the Main Agents list.
                        </div>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Agent Code <span className="text-danger">*</span></Label>
                              <Input name="agent_code" placeholder="e.g. AGT001"
                                value={formData.agent_code} onChange={handleChange}
                                invalid={!!errors.agent_code} className="py-2" />
                              <FormFeedback>{errors.agent_code}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Phone <span className="text-danger">*</span></Label>
                              <Input name="phone" placeholder="Enter phone"
                                value={formData.phone} onChange={handleChange}
                                invalid={!!errors.phone} className="py-2" maxLength={10}
                                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                  e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                                }} />
                              <FormFeedback>{errors.phone}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Field Master <span className="text-danger">*</span></Label>
                              <Input type="select" name="field_master_id"
                                value={formData.field_master_id} onChange={handleChange}
                                invalid={!!errors.field_master_id} className="py-2">
                                <option value="">Select Field Master</option>
                                {fieldMasters.map((fm: any) => (
                                  <option key={fm.id} value={fm.id}>{fm.fm_code} — {fm.name}</option>
                                ))}
                              </Input>
                              <FormFeedback>{errors.field_master_id}</FormFeedback>
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Village</Label>
                              <Input name="village" placeholder="Enter village"
                                value={formData.village} onChange={handleChange} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Address</Label>
                              <Input name="address" placeholder="Enter address"
                                value={formData.address} onChange={handleChange} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Commission (₹)</Label>
                              <Input type="number" name="commission" placeholder="Enter amount"
                                value={formData.commission} onChange={handleChange}
                                min={0} className="py-2" />
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Login Password <span className="text-muted small">(optional)</span></Label>
                              <Input type="password" name="password" placeholder="Min 6 characters"
                                value={formData.password} onChange={handleChange}
                                invalid={!!errors.password} className="py-2" />
                              <FormFeedback>{errors.password}</FormFeedback>
                              <small className="text-muted d-block mt-1">Providing a password will grant login access.</small>
                            </FormGroup>
                          </Col>
                        </Row>
                      </>
                    )}

                    {/* ── ROLE 6: Sub Agent ── */}
                    {roleId === 6 && (
                      <>
                        <div className="alert alert-info py-2 px-3 mb-3 add-admin-alert" style={{ fontSize: "13px", borderRadius: "8px" }}>
                          <i className="ri-information-line me-1"></i>
                          This user will also be added to the Sub Agents list.
                        </div>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Sub Agent Code <span className="text-danger">*</span></Label>
                              <Input name="sub_agent_code" placeholder="e.g. SA001"
                                value={formData.sub_agent_code} onChange={handleChange}
                                invalid={!!errors.sub_agent_code} className="py-2" />
                              <FormFeedback>{errors.sub_agent_code}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Phone <span className="text-danger">*</span></Label>
                              <Input name="phone" placeholder="Enter phone"
                                value={formData.phone} onChange={handleChange}
                                invalid={!!errors.phone} className="py-2" maxLength={10}
                                onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                  e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                                }} />
                              <FormFeedback>{errors.phone}</FormFeedback>
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Main Agent <span className="text-danger">*</span></Label>
                              <Input type="select" name="agent_id"
                                value={formData.agent_id} onChange={handleChange}
                                invalid={!!errors.agent_id} className="py-2">
                                <option value="">Select Main Agent</option>
                                {agents.map((a: any) => (
                                  <option key={a.id} value={a.id}>{a.agent_code} — {a.name}</option>
                                ))}
                              </Input>
                              <FormFeedback>{errors.agent_id}</FormFeedback>
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Village</Label>
                              <Input name="village" placeholder="Enter village"
                                value={formData.village} onChange={handleChange} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Address</Label>
                              <Input name="address" placeholder="Enter address"
                                value={formData.address} onChange={handleChange} className="py-2" />
                            </FormGroup>
                          </Col>
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Commission (₹)</Label>
                              <Input type="number" name="commission" placeholder="Enter amount"
                                value={formData.commission} onChange={handleChange}
                                min={0} className="py-2" />
                            </FormGroup>
                          </Col>
                        </Row>
                        <Row className="add-admin-row">
                          <Col xs={12} sm={6} md={4}>
                            <FormGroup className="mb-4">
                              <Label>Login Password <span className="text-muted small">(optional)</span></Label>
                              <Input type="password" name="password" placeholder="Min 6 characters"
                                value={formData.password} onChange={handleChange}
                                invalid={!!errors.password} className="py-2" />
                              <FormFeedback>{errors.password}</FormFeedback>
                              <small className="text-muted d-block mt-1">Providing a password will grant login access.</small>
                            </FormGroup>
                          </Col>
                        </Row>
                      </>
                    )}

                    {/* Submit */}
                    <div className="d-flex align-items-center flex-wrap mt-4 pt-3 border-top add-admin-footer" style={{ gap: "12px" }}>
                      <Button
                        color="primary"
                        disabled={loading}
                        className="px-5 py-2 fw-semibold"
                        style={{ backgroundColor: "#1f5b43", borderColor: "#1f5b43", borderRadius: "8px" }}
                      >
                        {loading
                          ? <><Spinner size="sm" className="me-2" />{t("creating", "Creating...")}</>
                          : t("create_admin", "Add Member")
                        }
                      </Button>
                      <Button
                        type="button"
                        color="light"
                        className="px-4 py-2"
                        onClick={() => navigate("/admins")}
                        disabled={loading}
                        style={{ borderRadius: "8px" }}
                      >
                        {t("cancel", "Cancel")}
                      </Button>
                    </div>

                  </Form>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </>
  );
};

export default AddAdmin;
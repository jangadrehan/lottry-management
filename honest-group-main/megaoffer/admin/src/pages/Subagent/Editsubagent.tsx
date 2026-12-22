import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Card, CardBody, Col, Container, Row, Form, FormGroup, Label,
  Input, Button, FormFeedback, Spinner,
} from "reactstrap";
import { toast } from "react-toastify";
import { APIClient } from "../../helpers/api_helper";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/storage`
  : "/storage";

interface FormData {
  sub_agent_code: string;
  name: string;
  phone: string;
  village: string;
  address: string;
  agent_id: string;
  photo: File | null;
  is_active: boolean;
  password: string;
}

interface FormErrors {
  sub_agent_code?: string;
  name?: string;
  phone?: string;
  village?: string;
  address?: string;
  commission?: string;
  agent_id?: string;
  photo?: string;
  password?: string;
}

interface SchemeOption {
  id: number;
  scheme_name: string;
  is_active: boolean;
  commission?: string;
}

interface CommissionRow {
  key: string;
  scheme_id: string;
  commission: string;
}

const makeRowKey = () => `row_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const EditSubAgent: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [formData, setFormData] = useState<FormData>({
    sub_agent_code: "",
    name: "",
    phone: "",
    village: "",
    address: "",
    agent_id: "",
    photo: null,
    is_active: true,
    password: "",
  });

  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [isPromoted, setIsPromoted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [existingPhoto, setExistingPhoto] = useState<string | null>(null);
  const [agents, setAgents] = useState<Array<{
    id: number;
    name: string;
    agent_code: string;
    phone?: string;
    village?: string;
  }>>([]);
  const [agentsLoading, setAgentsLoading] = useState(true);

  const [schemes, setSchemes] = useState<SchemeOption[]>([]);
  const [schemesLoading, setSchemesLoading] = useState(true);
  const [commissionRows, setCommissionRows] = useState<CommissionRow[]>([
    { key: makeRowKey(), scheme_id: "", commission: "" },
  ]);

  useEffect(() => {
    setAgentsLoading(true);
    api.get("/api/admin/sub-agents/agents/dropdown")
      .then((res: any) => {
        const data = res?.data?.data ?? res?.data ?? [];
        const sorted = (Array.isArray(data) ? data : []).sort((a: any, b: any) =>
          (a.agent_code || "").localeCompare(b.agent_code || "", undefined, { numeric: true, sensitivity: "base" })
        );
        setAgents(sorted);
      })
      .catch((err) => {
        console.error("Failed to load agents:", err);
        toast.error(t("main_agents_load_failed"));
        setAgents([]);
      })
      .finally(() => setAgentsLoading(false));
  }, [t]);

  useEffect(() => {
    setSchemesLoading(true);
    api.get("/api/admin/schemes")
      .then((res: any) => {
        const data = res?.data?.data ?? res?.data ?? [];
        setSchemes(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Failed to load schemes:", err);
        toast.error(t("schemes_load_failed"));
        setSchemes([]);
      })
      .finally(() => setSchemesLoading(false));
  }, [t]);

useEffect(() => {
  if (!id) return;
  setFetchLoading(true);
  api.get(`/api/admin/sub-agents/${id}`)
    .then((res: any) => {
      const d = res?.data?.data ?? res?.data ?? {};
      
      setFormData({
        sub_agent_code: d.sub_agent_code ?? "",
        name: d.name ?? "",
        phone: d.phone ?? "",
        village: d.village ?? "",
        address: d.address ?? "",
        agent_id: d.agent_id != null ? String(d.agent_id) : "",
        photo: null,
        is_active: d.is_active ?? true,
        password: "",
      });

      setIsPromoted(d.is_promoted === true);

      if (d.agent_id) {
        const agent = agents.find((a: typeof agents[0]) => String(a.id) === String(d.agent_id));
        setSelectedAgent(agent || null);
      }
      if (d.photo) setExistingPhoto(`${STORAGE_URL}/${d.photo}`);
      else if (d.photo_url) setExistingPhoto(d.photo_url);

      // ✅ FIXED: Check all possible keys and force String conversion for dropdown binding!
      const rates = d.commissions || d.commission_rates || d.commissionRates || [];
      if (Array.isArray(rates) && rates.length > 0) {
        setCommissionRows(
          rates.map((c: any) => ({
            key: makeRowKey(),
            scheme_id: String(c.scheme_id ?? ""),
            commission: String(c.commission !== undefined && c.commission !== null ? Number(c.commission) : ""),
          }))
        );
      } else {
        // Fallback to empty row if no commissions exist
        setCommissionRows([{ key: makeRowKey(), scheme_id: "", commission: "" }]);
      }
    })
    .catch((err) => {
      console.error("Fetch Sub Agent Error:", err);
      toast.error(t("sub_agent_not_found"));
      navigate("/sub-agents");
    })
    .finally(() => setFetchLoading(false));
}, [id, navigate, t, agents]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "is_active") {
      setFormData((prev) => ({ ...prev, is_active: value === "1" }));
    } else if (name === "agent_id") {
      setFormData((prev) => ({ ...prev, agent_id: value }));
      const agent = agents.find((a: typeof agents[0]) => String(a.id) === value);
      setSelectedAgent(agent || null);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const addCommissionRow = () => {
    setCommissionRows((prev) => [...prev, { key: makeRowKey(), scheme_id: "", commission: "" }]);
  };

  const removeCommissionRow = (key: string) => {
    setCommissionRows((prev) => (prev.length === 1 ? prev : prev.filter((r) => r.key !== key)));
  };

  const updateCommissionRow = (key: string, field: "scheme_id" | "commission", value: string) => {
    setCommissionRows((prev) =>
      prev.map((r) => {
        if (r.key === key) {
          const updated = { ...r, [field]: value };
          if (field === "scheme_id") {
            const selectedScheme = schemes.find((s) => String(s.id) === value);
            if (selectedScheme) {
              updated.commission = selectedScheme.commission || "0";
            }
          }
          return updated;
        }
        return r;
      })
    );
    setErrors((prev) => ({ ...prev, commission: "" }));
  };

  const isSchemeUsedElsewhere = (currentKey: string, schemeId: string) =>
    commissionRows.some((r) => r.key !== currentKey && r.scheme_id === schemeId && schemeId !== "");

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file && file.size > 2 * 1024 * 1024) {
      toast.error(t("photo_must_be_under_2mb"));
      return;
    }
    setFormData((prev) => ({ ...prev, photo: file }));
    setErrors((prev) => ({ ...prev, photo: undefined }));
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview(null);
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.sub_agent_code.trim()) newErrors.sub_agent_code = t("sub_agent_code_required");
    if (!formData.name.trim()) newErrors.name = t("name_required");
    if (!formData.phone.trim()) {
      newErrors.phone = t("phone_required");
    } else if (!/^[0-9]{10,15}$/.test(formData.phone.trim())) {
      newErrors.phone = t("phone_invalid");
    }
    if (!formData.village.trim()) newErrors.village = t("village_required");
    if (!formData.address.trim()) newErrors.address = t("address_required");
    if (!formData.agent_id) newErrors.agent_id = t("main_agent_required");

    const validRows = commissionRows.filter(
      (r) => r.scheme_id !== "" && r.commission !== "" && !isNaN(Number(r.commission))
    );

    if (validRows.length === 0) {
      newErrors.commission = t("commission_required");
    } else {
      const schemeIds = validRows.map((r) => r.scheme_id);
      const hasDuplicates = new Set(schemeIds).size !== schemeIds.length;
      const hasNegative = validRows.some((r) => Number(r.commission) < 0);

      if (hasDuplicates) {
        newErrors.commission = t("commission_duplicate_scheme");
      } else if (hasNegative) {
        newErrors.commission = t("commission_invalid");
      }
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = t("password_min_6");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error(t("server_validation_failed"));
      return;
    }
    setLoading(true);
    try {
      const payload = new FormData();
      payload.append("_method", "PUT");
      payload.append("sub_agent_code", formData.sub_agent_code.trim());
      payload.append("name", formData.name.trim());
      payload.append("phone", formData.phone.trim());
      payload.append("village", formData.village.trim());
      payload.append("address", formData.address.trim());
      payload.append("is_active", formData.is_active ? "1" : "0");
      payload.append("agent_id", formData.agent_id);
      if (formData.password) payload.append("password", formData.password);
      if (formData.photo) payload.append("photo", formData.photo);

      const commissionsArr = commissionRows
        .filter((r) => r.scheme_id !== "" && r.commission !== "" && !isNaN(Number(r.commission)))
        .map((r) => ({ scheme_id: Number(r.scheme_id), commission: Number(r.commission) }));
      payload.append("commissions", JSON.stringify(commissionsArr));

      await api.create(`/api/admin/sub-agents/${id}`, payload);
      toast.success(t("sub_agent_updated_successfully"));
      setTimeout(() => navigate("/sub-agents"), 1500);
    } catch (err: any) {
      console.error("Update Error:", err?.response?.data || err);
      const serverErrors = err?.response?.data?.errors ?? {};
      const mapped: FormErrors = {};
      if (serverErrors.sub_agent_code) mapped.sub_agent_code = serverErrors.sub_agent_code[0];
      if (serverErrors.name) mapped.name = serverErrors.name[0];
      if (serverErrors.phone) mapped.phone = serverErrors.phone[0];
      if (serverErrors.village) mapped.village = serverErrors.village[0];
      if (serverErrors.address) mapped.address = serverErrors.address[0];
      if (serverErrors.agent_id) mapped.agent_id = serverErrors.agent_id[0];
      if (serverErrors.photo) mapped.photo = serverErrors.photo[0];
      if (serverErrors.password) mapped.password = serverErrors.password[0];
      if (serverErrors.commissions) mapped.commission = serverErrors.commissions[0];
      setErrors(mapped);
      if (Object.keys(mapped).length > 0) {
        toast.error(t("server_validation_failed"));
      } else {
        toast.error(err?.response?.data?.message || t("failed_to_update_sub_agent"));
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="page-content" style={{ backgroundColor: "#f4f6f9", minHeight: "100vh", paddingTop: "100px" }}>
        <Container fluid>
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: 300 }}>
            <Spinner color="primary" />
            <span className="ms-3 text-muted fw-medium" style={{ fontSize: "1.1rem" }}>{t("loading")}</span>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ backgroundColor: "#f4f6f9", minHeight: "100vh", paddingTop: "100px" }}>
      <Container fluid>
        <Row className="justify-content-center">
          <Col lg={12}>
            <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
              <CardBody className="p-4">

                <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
                  <Button color="light" className="btn-icon btn-sm me-3" onClick={() => navigate("/sub-agents")}
                    style={{ backgroundColor: "#f3f4f6", border: "none", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px" }}>
                    <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem", color: "#4b5563" }}></i>
                  </Button>
                  <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>{t("edit_sub_agent")}</h4>
                </div>

                {isPromoted && (
                  <div className="alert alert-secondary py-2 px-3 mb-3" style={{ fontSize: '13px', borderRadius: '8px', backgroundColor: '#e5e7eb', color: '#6b7280', border: '1px solid #d1d5db' }}>
                    <i className="ri-lock-line me-1"></i>
                    <strong>Read-Only:</strong> This record has been promoted/demoted and cannot be edited. All data is preserved for historical reference.
                  </div>
                )}

                <Form onSubmit={handleSubmit} encType="multipart/form-data">

                  <Row className="mb-3">
                    <Col md={6}>
                      <FormGroup>
                        <Label for="agent_id" className="fw-medium mb-2">
                          {t("main_agent")} <span className="text-danger">*</span>
                        </Label>
                        <Input type="select" id="agent_id" name="agent_id"
                          value={formData.agent_id} onChange={handleChange}
                          invalid={!!errors.agent_id} disabled={agentsLoading || isPromoted} className="py-2">
                          <option value="">{agentsLoading ? t("loading") : t("select_main_agent")}</option>
                          {agents.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.agent_code ? `${a.agent_code} — ` : ""}{a.name}
                            </option>
                          ))}
                        </Input>
                        <FormFeedback>{errors.agent_id}</FormFeedback>
                      </FormGroup>
                    </Col>
                    {selectedAgent && (
                      <Col md={6} className="d-flex align-items-center">
                        <div className="p-3 px-4 rounded w-100"
                          style={{ background: "#f0f7ff", border: "1px solid #cde1ff", fontSize: "0.85rem", lineHeight: "1.6", borderRadius: "8px" }}>
                          <i className="ri-user-star-line me-1 text-primary"></i>
                          <strong>{selectedAgent.name}</strong>
                          <span className="text-muted ms-2">({selectedAgent.agent_code})</span>
                          <br />
                          <i className="ri-phone-line me-1 text-muted"></i>
                          <span className="text-muted">{selectedAgent.phone || t("na")}</span>
                          <span className="ms-3">
                            <i className="ri-map-pin-line me-1 text-muted"></i>
                            <span className="text-muted">{selectedAgent.village || t("na")}</span>
                          </span>
                        </div>
                      </Col>
                    )}
                  </Row>

                  <Row>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="sub_agent_code" className="fw-medium mb-2">
                          {t("sub_agent_code")} <span className="text-danger">*</span>
                        </Label>
                        <Input type="text" id="sub_agent_code" name="sub_agent_code"
                          placeholder={t("enter_sub_agent_code")} value={formData.sub_agent_code} disabled={isPromoted}
                          onChange={handleChange} invalid={!!errors.sub_agent_code} className="py-2" />
                        <FormFeedback>{errors.sub_agent_code}</FormFeedback>
                      </FormGroup>
                    </Col>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="name" className="fw-medium mb-2">
                          {t("full_name")} <span className="text-danger">*</span>
                        </Label>
                        <Input type="text" id="name" name="name" placeholder={t("enter_full_name")} disabled={isPromoted}
                          value={formData.name} onChange={handleChange} invalid={!!errors.name} className="py-2" />
                        <FormFeedback>{errors.name}</FormFeedback>
                      </FormGroup>
                    </Col>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="phone" className="fw-medium mb-2">
                          {t("phone")} <span className="text-danger">*</span>
                        </Label>
                        <Input type="text" id="phone" name="phone" placeholder={t("enter_phone")} disabled={isPromoted}
                          value={formData.phone} onChange={handleChange} invalid={!!errors.phone}
                          className="py-2" maxLength={10}
                          onInput={(e: React.FormEvent<HTMLInputElement>) => {
                            e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                          }} />
                        <FormFeedback>{errors.phone}</FormFeedback>
                      </FormGroup>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-4">
                        <Label for="village" className="fw-medium mb-2">
                          {t("village")} <span className="text-danger">*</span>
                        </Label>
                        <Input type="text" id="village" name="village" placeholder={t("enter_village")} disabled={isPromoted}
                          value={formData.village} onChange={handleChange} invalid={!!errors.village} className="py-2" />
                        <FormFeedback>{errors.village}</FormFeedback>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-4">
                        <Label for="address" className="fw-medium mb-2">
                          {t("address")} <span className="text-danger">*</span>
                        </Label>
                        <Input type="text" id="address" name="address" placeholder={t("enter_address")} disabled={isPromoted}
                          value={formData.address} onChange={handleChange} invalid={!!errors.address} className="py-2" />
                        <FormFeedback>{errors.address}</FormFeedback>
                      </FormGroup>
                    </Col>
                  </Row>

                  {/* ✅ Scheme-wise Commission — Dropdown + Repeater */}
                  <Row>
                    <Col md={12}>
                      <FormGroup className="mb-4">
                        <Label className="fw-medium mb-2">
                          {t("commission")} ({t("scheme_wise")}) <span className="text-danger">*</span>
                        </Label>
                        <div className="p-3 rounded" style={{ background: "#fafafa", border: "1px solid #e5e7eb" }}>
                          {schemesLoading ? (
                            <div className="text-muted"><Spinner size="sm" className="me-2" />{t("loading")}</div>
                          ) : schemes.length === 0 ? (
                            <div className="text-muted">{t("no_schemes_found")}</div>
                          ) : (
                            <>
                              {commissionRows.map((row, idx) => (
                                <Row className="g-2 align-items-center mb-2" key={row.key}>
                                  <Col md={6}>
                                      <Input
                                        type="select"
                                        value={row.scheme_id} disabled={isPromoted}
                                        onChange={(e) => updateCommissionRow(row.key, "scheme_id", e.target.value)}
                                        className="py-2"
                                      >
                                      <option value="">{t("select_scheme")}</option>
                                      {schemes
                                        .filter((s) => Boolean(s.is_active) || String(s.id) === String(row.scheme_id))
                                        .map((s) => (
                                          <option
                                            key={s.id}
                                            value={String(s.id)}
                                            disabled={isSchemeUsedElsewhere(row.key, String(s.id))}
                                          >
                                            {s.scheme_name}
                                          </option>
                                        ))}
                                    </Input>
                                  </Col>
                                  <Col md={4}>
                                      <Input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder={t("auto_fetched")} disabled
                                        value={row.commission} readOnly
                                        onChange={(e) => updateCommissionRow(row.key, "commission", e.target.value)}
                                        className="py-2 bg-light"
                                      />
                                  </Col>
                                  <Col md={2} className="d-flex gap-2">
                                    {commissionRows.length > 1 && (
                                      <Button
                                        type="button"
                                        color="soft-danger"
                                        size="sm" disabled={isPromoted}
                                        onClick={() => removeCommissionRow(row.key)}
                                        style={{ borderRadius: "6px" }}
                                      >
                                        <i className="ri-close-line"></i>
                                      </Button>
                                    )}
                                    {idx === commissionRows.length - 1 && (
                                      <Button
                                        type="button"
                                        color="soft-success"
                                        size="sm" disabled={isPromoted}
                                        onClick={addCommissionRow}
                                        style={{ borderRadius: "6px" }}
                                      >
                                        <i className="ri-add-line me-1"></i>{t("add")}
                                      </Button>
                                    )}
                                  </Col>
                                </Row>
                              ))}
                            </>
                          )}
                        </div>
                        {errors.commission && <div className="text-danger small mt-1">{errors.commission}</div>}
                      </FormGroup>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="is_active" className="fw-medium mb-2">{t("status")}</Label>
                        <Input type="select" id="is_active" name="is_active" disabled={isPromoted}
                          value={formData.is_active ? "1" : "0"} onChange={handleChange} className="py-2">
                          <option value="1">{t("active")}</option>
                          <option value="0">{t("inactive")}</option>
                        </Input>
                      </FormGroup>
                    </Col>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="photo" className="fw-medium mb-2">{t("photo")}</Label>
                        <Input type="file" id="photo" name="photo" accept="image/*" disabled={isPromoted}
                          onChange={handlePhotoChange} invalid={!!errors.photo} className="py-2" />
                        <FormFeedback>{errors.photo}</FormFeedback>
                        <small className="text-muted mt-1 d-block">{t("photo_hint")}. {t("leave_empty_to_keep_existing")}</small>
                        <div className="mt-2 d-flex gap-3 align-items-center">
                          {photoPreview ? (
                            <div>
                              <div className="text-muted small mb-1">{t("new_photo")}:</div>
                              <img src={photoPreview} alt="New Preview" className="rounded shadow-sm"
                                style={{ width: 80, height: 80, objectFit: "cover", border: "3px solid #0ab39c", borderRadius: "50%" }} />
                            </div>
                          ) : existingPhoto ? (
                            <div>
                              <div className="text-muted small mb-1">{t("current_photo")}:</div>
                              <img src={existingPhoto} alt="Current" className="rounded shadow-sm"
                                style={{ width: 80, height: 80, objectFit: "cover", border: "3px solid #e5e7eb", borderRadius: "50%" }} />
                            </div>
                          ) : null}
                        </div>
                      </FormGroup>
                    </Col>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="password" className="fw-medium mb-2">
                          {t("login_password")} <span className="text-muted small">({t("optional")})</span>
                        </Label>
                        <Input type="password" id="password" name="password"
                          placeholder={t("enter_new_password")} disabled={isPromoted}
                          value={formData.password} onChange={handleChange}
                          invalid={!!errors.password} className="py-2" />
                        <FormFeedback>{errors.password}</FormFeedback>
                        <small className="text-muted mt-1 d-block">{t("only_enter_to_change_password")}</small>
                      </FormGroup>
                    </Col>
                  </Row>

                  <div className="d-flex gap-3 mt-2 pt-3 border-top">
                    <Button type="submit" className="px-5 py-2 fw-semibold"
                      style={{ backgroundColor: "#1f5b43", borderColor: "#1f5b43", borderRadius: "8px" }} disabled={loading || isPromoted}>
                      {loading ? (<><Spinner size="sm" className="me-2" />{t("updating")}</>) : t("update_sub_agent")}
                    </Button>
                    <Button type="button" color="light" className="px-4 py-2 fw-semibold"
                      onClick={() => navigate("/sub-agents")} disabled={loading}
                      style={{ backgroundColor: "#f3f4f6", border: "none", color: "#374151", borderRadius: "8px" }}>
                      {t("cancel")}
                    </Button>
                  </div>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default EditSubAgent;
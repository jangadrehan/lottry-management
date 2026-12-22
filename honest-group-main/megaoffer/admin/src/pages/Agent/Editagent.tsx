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

interface CommissionRow {
  scheme_id: string;
  commission: string;
}

interface FormData {
  agent_code: string;
  name: string;
  phone: string;
  village: string;
  address: string;
  field_master_id: string;
  photo: File | null;
  is_active: boolean;
  password: string;
}

interface FormErrors {
  agent_code?: string;
  name?: string;
  phone?: string;
  village?: string;
  address?: string;
  field_master_id?: string;
  photo?: string;
  password?: string;
  commissions?: string;
}

const EditAgent: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [formData, setFormData] = useState<FormData>({
    agent_code: "",
    name: "",
    phone: "",
    village: "",
    address: "",
    field_master_id: "",
    photo: null,
    is_active: true,
    password: "",
  });

  // ✅ scheme-wise commission rows
  const [commissionRows, setCommissionRows] = useState<CommissionRow[]>([
    { scheme_id: "", commission: "" },
  ]);

  const [schemes, setSchemes] = useState<any[]>([]);
  const [schemesLoading, setSchemesLoading] = useState(false);

  const [selectedFieldMaster, setSelectedFieldMaster] = useState<any>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [isPromoted, setIsPromoted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [existingPhoto, setExistingPhoto] = useState<string | null>(null);
  const [fieldMasters, setFieldMasters] = useState<Array<{
    id: number;
    name: string;
    fm_code: string;
    phone?: string;
    village?: string;
  }>>([]);
  const [fmLoading, setFmLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchAllData = async () => {
      setFetchLoading(true);
      setFmLoading(true);
      setSchemesLoading(true);

      try {
        const [schemesRes, fmRes, agentRes]: [any, any, any] = await Promise.all([
          api.get("/api/admin/schemes"),
          api.get("/api/admin/agents/field-masters/dropdown"),
          api.get(`/api/admin/agents/${id}`)
        ]);

        // Load Schemes
        const schemesData = Array.isArray(schemesRes) ? schemesRes : schemesRes.data?.data || schemesRes.data || [];
        setSchemes(schemesData.filter((s: any) => s.is_active));

        // Load Field Masters
        const fmData = fmRes?.data?.data ?? fmRes?.data ?? [];
        const sortedFm = (Array.isArray(fmData) ? fmData : []).sort((a: any, b: any) =>
          (a.fm_code || "").localeCompare(b.fm_code || "", undefined, { numeric: true, sensitivity: "base" })
        );
        setFieldMasters(sortedFm);

        // Load Agent Data
        const d = agentRes?.data?.data ?? agentRes?.data ?? {};
        setFormData({
          agent_code: d.agent_code ?? "",
          name: d.name ?? "",
          phone: d.phone ?? "",
          village: d.village ?? "",
          address: d.address ?? "",
          field_master_id: d.field_master_id != null ? String(d.field_master_id) : "",
          photo: null,
          is_active: d.is_active ?? true,
          password: "",
        });

        setIsPromoted(d.is_promoted === true);

        // ✅ pre-populate commission rows from existing agent.commissions
        const existingCommissions = Array.isArray(d.commissions) ? d.commissions : [];
        if (existingCommissions.length > 0) {
          setCommissionRows(
            existingCommissions.map((c: any) => ({
              scheme_id: String(c.scheme_id),
              commission: String(c.commission),
            }))
          );
        } else {
          // fallback: no commission rows saved yet, start with one blank row
          setCommissionRows([{ scheme_id: "", commission: d.commission != null ? String(d.commission) : "" }]);
        }

        if (d.field_master_id) {
          const fm = fmData.find((f: any) => String(f.id) === String(d.field_master_id));
          setSelectedFieldMaster(fm || null);
        }

        if (d.photo) setExistingPhoto(`${STORAGE_URL}/${d.photo}`);
        else if (d.photo_url) setExistingPhoto(d.photo_url);

      } catch (err) {
        console.error("Fetch Data Error:", err);
        toast.error(t("agent_not_found"));
        navigate("/agents");
      } finally {
        setFetchLoading(false);
        setFmLoading(false);
        setSchemesLoading(false);
      }
    };
    fetchAllData();
  }, [id, navigate, t]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "is_active") {
      setFormData((prev) => ({ ...prev, is_active: value === "1" }));
    } else if (name === "field_master_id") {
      setFormData((prev) => ({ ...prev, field_master_id: value }));
      const fm = fieldMasters.find((f) => String(f.id) === value);
      setSelectedFieldMaster(fm || null);
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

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

  // ✅ Commission row handlers
  const handleCommissionChange = (index: number, field: keyof CommissionRow, value: string) => {
    setCommissionRows((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      
      if (field === "scheme_id") {
        const selectedScheme = schemes.find((s) => String(s.id) === value);
        if (selectedScheme) {
          updated[index].commission = selectedScheme.commission || "0";
        }
      }
      return updated;
    });
    setErrors((prev) => ({ ...prev, commissions: "" }));
  };

  const addCommissionRow = () => {
    setCommissionRows((prev) => [...prev, { scheme_id: "", commission: "" }]);
  };

  const removeCommissionRow = (index: number) => {
    setCommissionRows((prev) => prev.length > 1 ? prev.filter((_, i) => i !== index) : prev);
  };

  const getAvailableSchemesForRow = (currentIndex: number) => {
    const usedElsewhere = commissionRows
      .filter((_, i) => i !== currentIndex)
      .map((r) => r.scheme_id)
      .filter(Boolean);
    return schemes.filter((s) => !usedElsewhere.includes(String(s.id)));
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.agent_code.trim()) newErrors.agent_code = t("agent_code_required");
    if (!formData.name.trim()) newErrors.name = t("name_required");
    if (!formData.phone.trim()) {
      newErrors.phone = t("phone_required");
    } else if (!/^[0-9]{10,15}$/.test(formData.phone.trim())) {
      newErrors.phone = t("phone_invalid");
    }
    if (!formData.village.trim()) newErrors.village = t("village_required");
    if (!formData.address.trim()) newErrors.address = t("address_required");
    if (!formData.field_master_id) newErrors.field_master_id = t("field_master_required");

    const validRows = commissionRows.filter((r) => r.scheme_id && r.commission !== "");
    if (validRows.length === 0) {
      newErrors.commissions = "At least one scheme commission is required.";
    } else {
      for (const row of validRows) {
        if (isNaN(Number(row.commission)) || Number(row.commission) < 0) {
          newErrors.commissions = "Commission must be a valid non-negative number.";
          break;
        }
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
      payload.append("agent_code", formData.agent_code.trim());
      payload.append("name", formData.name.trim());
      payload.append("phone", formData.phone.trim());
      payload.append("village", formData.village.trim());
      payload.append("address", formData.address.trim());
      payload.append("is_active", formData.is_active ? "1" : "0");
      payload.append("field_master_id", formData.field_master_id);
      if (formData.password) payload.append("password", formData.password);
      if (formData.photo) payload.append("photo", formData.photo);

      // ✅ send commissions as JSON string
      const validRows = commissionRows
        .filter((r) => r.scheme_id && r.commission !== "")
        .map((r) => ({ scheme_id: Number(r.scheme_id), commission: Number(r.commission) }));
      payload.append("commissions", JSON.stringify(validRows));

      await api.create(`/api/admin/agents/${id}`, payload);
      toast.success(t("agent_updated_successfully"));
      setTimeout(() => navigate("/agents"), 1500);
    } catch (err: any) {
      console.error("Update Error:", err?.response?.data || err);
      const serverErrors = err?.response?.data?.errors ?? {};
      const mapped: FormErrors = {};
      if (serverErrors.agent_code) mapped.agent_code = serverErrors.agent_code[0];
      if (serverErrors.name) mapped.name = serverErrors.name[0];
      if (serverErrors.phone) mapped.phone = serverErrors.phone[0];
      if (serverErrors.village) mapped.village = serverErrors.village[0];
      if (serverErrors.address) mapped.address = serverErrors.address[0];
      if (serverErrors.field_master_id) mapped.field_master_id = serverErrors.field_master_id[0];
      if (serverErrors.photo) mapped.photo = serverErrors.photo[0];
      if (serverErrors.password) mapped.password = serverErrors.password[0];
      if (serverErrors.commissions) mapped.commissions = serverErrors.commissions[0];
      setErrors(mapped);
      if (Object.keys(mapped).length > 0) {
        toast.error(t("server_validation_failed"));
      } else {
        toast.error(err?.response?.data?.message || t("failed_to_update_agent"));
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

                {/* Header */}
                <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
                  <Button color="light" className="btn-icon btn-sm me-3" onClick={() => navigate("/agents")}
                    style={{ backgroundColor: "#f3f4f6", border: "none", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px" }}>
                    <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem", color: "#4b5563" }}></i>
                  </Button>
                  <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>{t("edit_agent")}</h4>
                </div>

                {isPromoted && (
                  <div className="alert alert-secondary py-2 px-3 mb-3" style={{ fontSize: '13px', borderRadius: '8px', backgroundColor: '#e5e7eb', color: '#6b7280', border: '1px solid #d1d5db' }}>
                    <i className="ri-lock-line me-1"></i>
                    <strong>Read-Only:</strong> This record has been promoted/demoted and cannot be edited. All data is preserved for historical reference.
                  </div>
                )}

                <Form onSubmit={handleSubmit} encType="multipart/form-data">

                  {/* Row 1: Field Master, Info Card */}
                  <Row className="mb-3">
                    <Col md={4}>
                      <FormGroup>
                        <Label for="field_master_id" className="fw-medium mb-2">
                          {t("field_master")} <span className="text-danger">*</span>
                        </Label>
                        <Input type="select" id="field_master_id" name="field_master_id"
                          value={formData.field_master_id} onChange={handleChange}
                          invalid={!!errors.field_master_id} disabled={fmLoading || isPromoted} className="py-2">
                          <option value="">{fmLoading ? t("loading") : t("select_field_master")}</option>
                          {fieldMasters.map((fm: any) => (
                            <option key={fm.id} value={fm.id}>
                              {fm.fm_code ? `${fm.fm_code} — ` : ''}{fm.name}
                            </option>
                          ))}
                        </Input>
                        <FormFeedback>{errors.field_master_id}</FormFeedback>
                      </FormGroup>
                    </Col>

                    {selectedFieldMaster && (
                      <Col md={8} className="d-flex align-items-center mt-3 mt-md-0">
                        <div className="p-3 px-4 rounded w-100"
                          style={{ background: "#f0f7ff", border: "1px solid #cde1ff", fontSize: "0.85rem", lineHeight: "1.6", borderRadius: "8px" }}>
                          <i className="ri-user-star-line me-1 text-primary"></i>
                          <strong>{selectedFieldMaster.name}</strong>
                          <span className="text-muted ms-2">({selectedFieldMaster.fm_code})</span>
                          <br />
                          <i className="ri-phone-line me-1 text-muted"></i>
                          <span className="text-muted">{selectedFieldMaster.phone || t("na")}</span>
                          <span className="ms-3">
                            <i className="ri-map-pin-line me-1 text-muted"></i>
                            <span className="text-muted">{selectedFieldMaster.village || t("na")}</span>
                          </span>
                        </div>
                      </Col>
                    )}
                  </Row>

                  {/* Row 2: Agent Code, Name, Phone */}
                  <Row>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="agent_code" className="fw-medium mb-2">{t("agent_code")} <span className="text-danger">*</span></Label>
                        <Input type="text" id="agent_code" name="agent_code" placeholder={t("enter_agent_code")} disabled={isPromoted}
                          value={formData.agent_code} onChange={handleChange} invalid={!!errors.agent_code} className="py-2" />
                        <FormFeedback>{errors.agent_code}</FormFeedback>
                      </FormGroup>
                    </Col>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="name" className="fw-medium mb-2">{t("full_name")} <span className="text-danger">*</span></Label>
                        <Input type="text" id="name" name="name" placeholder={t("enter_full_name")} disabled={isPromoted}
                          value={formData.name} onChange={handleChange} invalid={!!errors.name} className="py-2" />
                        <FormFeedback>{errors.name}</FormFeedback>
                      </FormGroup>
                    </Col>
                    <Col md={4}>
                      <FormGroup className="mb-4">
                        <Label for="phone" className="fw-medium mb-2">{t("phone")} <span className="text-danger">*</span></Label>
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

                  {/* Row 3: Village, Address */}
                  <Row>
                    <Col md={6}>
                      <FormGroup className="mb-4">
                        <Label for="village" className="fw-medium mb-2">{t("village")} <span className="text-danger">*</span></Label>
                        <Input type="text" id="village" name="village" placeholder={t("enter_village")} disabled={isPromoted}
                          value={formData.village} onChange={handleChange} invalid={!!errors.village} className="py-2" />
                        <FormFeedback>{errors.village}</FormFeedback>
                      </FormGroup>
                    </Col>
                    <Col md={6}>
                      <FormGroup className="mb-4">
                        <Label for="address" className="fw-medium mb-2">{t("address")} <span className="text-danger">*</span></Label>
                        <Input type="text" id="address" name="address" placeholder={t("enter_address")} disabled={isPromoted}
                          value={formData.address} onChange={handleChange} invalid={!!errors.address} className="py-2" />
                        <FormFeedback>{errors.address}</FormFeedback>
                      </FormGroup>
                    </Col>
                  </Row>

                  {/* ✅ Row 4: Scheme-wise Commissions */}
                  <div className="mb-4">
                    <Label className="fw-medium mb-2">
                      {t("scheme_wise_commission") || "Scheme-wise Commission"} <span className="text-danger">*</span>
                    </Label>
                    <div className="border rounded p-3" style={{ background: "#fafafa" }}>
                      {commissionRows.map((row, index) => (
                        <Row key={index} className="align-items-center mb-2">
                          <Col md={5}>
                            <Input type="select" value={row.scheme_id} disabled={schemesLoading || isPromoted}
                              onChange={(e) => handleCommissionChange(index, "scheme_id", e.target.value)}
                              className="py-2">
                              <option value="">{schemesLoading ? t("loading") : "-- Select Scheme --"}</option>
                              {getAvailableSchemesForRow(index).map((s) => (
                                <option key={s.id} value={s.id}>{s.scheme_name}</option>
                              ))}
                            </Input>
                          </Col>
                          <Col md={5}>
                            <Input type="number" min="0" step="0.01" placeholder="Auto fetched" disabled
                              value={row.commission} readOnly
                              onChange={(e) => handleCommissionChange(index, "commission", e.target.value)}
                              className="py-2 bg-light" />
                          </Col>
                          <Col md={2}>
                            <Button type="button" color="danger" outline size="sm"
                              disabled={commissionRows.length === 1 || isPromoted}
                              onClick={() => removeCommissionRow(index)}>
                              <i className="ri-delete-bin-line"></i>
                            </Button>
                          </Col>
                        </Row>
                      ))}
                      <Button type="button" color="success" outline size="sm" className="mt-2" disabled={isPromoted}
                        onClick={addCommissionRow}>
                        <i className="ri-add-line me-1"></i> Add Scheme Commission
                      </Button>
                    </div>
                    {errors.commissions && (
                      <div className="text-danger small mt-1">{errors.commissions}</div>
                    )}
                  </div>

                  {/* Row 5: Status, Photo, Password */}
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
                        <Input type="password" id="password" name="password" disabled={isPromoted}
                          placeholder={t("enter_new_password")}
                          value={formData.password} onChange={handleChange}
                          invalid={!!errors.password} className="py-2" />
                        <FormFeedback>{errors.password}</FormFeedback>
                        <small className="text-muted mt-1 d-block">{t("only_enter_to_change_password")}</small>
                      </FormGroup>
                    </Col>
                  </Row>

                  {/* Action Buttons */}
                  <div className="d-flex gap-3 mt-2 pt-3 border-top">
                    <Button type="submit" className="px-5 py-2 fw-semibold"
                      style={{ backgroundColor: "#1f5b43", borderColor: "#1f5b43", borderRadius: "8px" }} disabled={loading || isPromoted}>
                      {loading ? (<><Spinner size="sm" className="me-2" />{t("updating")}</>) : t("update_agent")}
                    </Button>
                    <Button type="button" color="light" className="px-4 py-2 fw-semibold"
                      onClick={() => navigate("/agents")} disabled={loading}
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

export default EditAgent;
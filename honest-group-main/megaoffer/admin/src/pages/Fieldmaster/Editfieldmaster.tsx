import React, { useState, useEffect } from "react";
import {
    Card, CardBody, Col, Container, Row,
    Form, FormGroup, Label, Input, Button,
    FormFeedback, Spinner,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

const EditFieldMaster: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [isPromoted, setIsPromoted] = useState(false);

    // ✅ Added schemes state
    const [schemes, setSchemes] = useState<any[]>([]);
    const [schemesLoading, setSchemesLoading] = useState(false);

    interface CommissionRow {
        scheme_id: string;
        commission: string;
    }

    const [commissionRows, setCommissionRows] = useState<CommissionRow[]>([
        { scheme_id: "", commission: "" }
    ]);

    const [managements, setManagements] = useState<any[]>([]);
    const [managementsLoading, setManagementsLoading] = useState(false);
    const [selectedMgmt, setSelectedMgmt] = useState<any>(null);

    const [formData, setFormData] = useState({
        management_id: "",
        fm_code: "",
        name: "",
        phone: "",
        village: "",
        address: "",
        is_active: true,
        password: "",
    });

    const [existingPhoto, setExistingPhoto] = useState<string | null>(null);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loginInfo, setLoginInfo] = useState<{ hasAccount: boolean; email: string | null }>({ hasAccount: false, email: null });

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            try {
                setFetching(true);
                setManagementsLoading(true);
                setSchemesLoading(true);

                // Fetch Schemes, Managements, and Field Master Data in parallel
                const [mgmtRes, schemesRes, fmRes]: [any, any, any] = await Promise.all([
                    api.get("/api/admin/managements"),
                    api.get("/api/admin/schemes"),
                    api.get(`/api/admin/field-masters/${id}`)
                ]);

                // Load Schemes
                const schemesData = Array.isArray(schemesRes) ? schemesRes : schemesRes.data?.data || schemesRes.data || [];
                setSchemes(schemesData.filter((s: any) => s.is_active));

                // Load Managements
                const mgmtList = Array.isArray(mgmtRes) ? mgmtRes : mgmtRes?.data?.data ?? mgmtRes?.data ?? [];
                setManagements(mgmtList);

                // Load Field Master
                const fm = fmRes?.data?.data ?? fmRes?.data ?? fmRes;
                setFormData({
                    management_id: fm.management_id ? String(fm.management_id) : "",
                    fm_code: fm.fm_code || "",
                    name: fm.name || "",
                    phone: fm.phone || "",
                    village: fm.village || "",
                    address: fm.address || "",
                    is_active: fm.is_active ?? true,
                    password: "", 
                });

                setIsPromoted(fm.is_promoted === true);
                setLoginInfo({
                    hasAccount: fm.has_login_account === true || !!fm.login_email,
                    email: fm.login_email ?? null,
                });

                if (fm.commissions && fm.commissions.length > 0) {
                    setCommissionRows(
                        fm.commissions.map((c: any) => ({
                            scheme_id: String(c.scheme_id),
                            commission: String(c.commission)
                        }))
                    );
                } else if (fm.scheme_id && fm.commission) {
                    // Fallback for old data
                    setCommissionRows([
                        { scheme_id: String(fm.scheme_id), commission: String(fm.commission) }
                    ]);
                }

                setExistingPhoto(fm.photo || null);

                if (fm.management_id) {
                    const found = mgmtList.find((m: any) => String(m.id) === String(fm.management_id));
                    setSelectedMgmt(found || null);
                }

            } catch (error) {
                console.error(error);
                toast.error(t("failed_to_load_field_master"));
                navigate("/field-masters");
            } finally {
                setManagementsLoading(false);
                setSchemesLoading(false);
                setFetching(false);
            }
        };
        fetchData();
    }, [id, navigate, t]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        if (name === "management_id") {
            const found = managements.find((m) => String(m.id) === value);
            setSelectedMgmt(found || null);
            setFormData((prev) => ({ ...prev, [name]: value }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }

        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    // ✅ Commission row handlers
    const handleCommissionChange = (index: number, field: keyof CommissionRow, value: string) => {
        setCommissionRows((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            
            // Auto-fetch commission if scheme is selected
            if (field === "scheme_id") {
                const selectedScheme = schemes.find((s) => s.id.toString() === value);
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

    // Schemes already used in another row shouldn't be selectable again
    const getAvailableSchemesForRow = (currentIndex: number) => {
        const usedElsewhere = commissionRows
            .filter((_, i) => i !== currentIndex)
            .map((r) => r.scheme_id)
            .filter(Boolean);
        return schemes.filter((s) => !usedElsewhere.includes(String(s.id)));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 2 * 1024 * 1024) {
                toast.error(t("photo_must_be_under_2mb"));
                return;
            }
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
            setErrors((prev) => ({ ...prev, photo: "" }));
        }
    };

    const validate = () => {
        const temp: Record<string, string> = {};
        if (!formData.management_id) temp.management_id = t("management_required");
        if (!formData.fm_code.trim()) temp.fm_code = t("fm_code_required");
        if (!formData.name.trim()) temp.name = t("name_required");
        if (!formData.phone.trim()) {
            temp.phone = t("phone_required");
        } else if (!/^[6-9]\d{9}$/.test(formData.phone)) {
            temp.phone = t("phone_invalid");
        }
        if (!formData.address.trim()) temp.address = t("address_required");

        // ✅ commissions validation
        const validRows = commissionRows.filter((r) => r.scheme_id && r.commission !== "");
        if (validRows.length === 0) {
            temp.commissions = "At least one scheme commission is required.";
        } else {
            for (const row of validRows) {
                if (isNaN(Number(row.commission)) || Number(row.commission) < 0) {
                    temp.commissions = "Commission must be a valid non-negative number.";
                    break;
                }
            }
        }
        if (formData.password && formData.password.length < 6) {
            temp.password = t("password_min_6");
        }
        setErrors(temp);
        return Object.keys(temp).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) {
            toast.error(t("please_fix_errors"));
            return;
        }
        try {
            setLoading(true);
            const data = new FormData();
            data.append("_method", "PUT");
            data.append("management_id", formData.management_id);
            data.append("fm_code", formData.fm_code.trim());
            data.append("name", formData.name.trim());
            data.append("phone", formData.phone.trim());
            data.append("village", formData.village.trim());
            data.append("address", formData.address.trim());
            data.append("is_active", formData.is_active ? "1" : "0");
            if (formData.password) data.append("password", formData.password);
            if (photoFile) data.append("photo", photoFile);

            // ✅ send commissions as JSON string
            const validRows = commissionRows
                .filter((r) => r.scheme_id && r.commission !== "")
                .map((r) => ({ scheme_id: Number(r.scheme_id), commission: Number(r.commission) }));
            data.append("commissions", JSON.stringify(validRows));

            await api.create(`/api/admin/field-masters/${id}`, data);
            const res: any = await api.get(`/api/admin/field-masters/${id}`).catch(() => null);
            const freshFm = res?.data?.data ?? res?.data ?? null;
            if (freshFm?.login_email) {
                setLoginInfo({ hasAccount: true, email: freshFm.login_email });
                toast.success(`Login account ready — ID: ${freshFm.login_email}`);
            } else {
                toast.success(t("field_master_updated_successfully"));
            }
            setTimeout(() => navigate("/field-masters"), 2500);
        } catch (error: any) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                toast.error(t("server_validation_failed"));
            } else {
                toast.error(error.response?.data?.message || t("failed_to_update_field_master"));
            }
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="page-content" style={{ paddingTop: "100px" }}>
                <Container fluid>
                    <div className="text-center py-5"><Spinner color="primary" /></div>
                </Container>
            </div>
        );
    }

    // ✅ No scheme filter for managements needed here as requested
    const filteredManagements = managements;

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4">

                                <div className="d-flex align-items-center mb-4 border-bottom pb-3">
                                    <Button color="light" className="btn-icon btn-sm me-3" onClick={() => navigate("/field-masters")}>
                                        <i className="ri-arrow-left-line"></i>
                                    </Button>
                                    <h4 className="mb-0 text-primary fw-bold">{t("edit_field_master")}</h4>
                                </div>

                                {isPromoted && (
                                  <div className="alert alert-secondary py-2 px-3 mb-3" style={{ fontSize: '13px', borderRadius: '8px', backgroundColor: '#e5e7eb', color: '#6b7280', border: '1px solid #d1d5db' }}>
                                    <i className="ri-lock-line me-1"></i>
                                    <strong>Read-Only:</strong> This record has been promoted/demoted and cannot be edited. All data is preserved for historical reference.
                                  </div>
                                )}

                                <Form onSubmit={handleSubmit} noValidate>

                                    {/* ✅ Scheme & Commission Rows */}
                                    <Row className="mb-4">
                                        <Col md={12}>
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
                                                            <Input type="number" min="0" step="0.01" placeholder="Auto fetched from scheme" disabled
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
                                        </Col>
                                    </Row>

                                    <Row className="mb-3">

                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("management")} <span className="text-danger">*</span></Label>
                                                <Input type="select" name="management_id"
                                                    value={formData.management_id}
                                                    onChange={handleChange}
                                                    invalid={!!errors.management_id}
                                                    disabled={managementsLoading || isPromoted}
                                                    className="py-2">
                                                    <option value="">
                                                        {managementsLoading ? t("loading") : t("select_management")}
                                                    </option>
                                                    {filteredManagements.map((m) => (
                                                        <option key={m.id} value={String(m.id)}>
                                                            {m.management_code} — {m.name} ({m.city})
                                                        </option>
                                                    ))}
                                                </Input>
                                                <FormFeedback>{errors.management_id}</FormFeedback>
                                            </FormGroup>
                                        </Col>

                                        {selectedMgmt && (
                                            <Col md={4} className="d-flex align-items-center mt-3 mt-md-0">
                                                <div className="p-3 rounded w-100"
                                                    style={{ background: "#f0f7ff", border: "1px solid #cde1ff", fontSize: "0.85rem", lineHeight: "1.6", borderRadius: "8px" }}>
                                                    <i className="ri-building-line me-1 text-primary"></i>
                                                    <strong>{selectedMgmt.name}</strong>
                                                    <br />
                                                    <i className="ri-map-pin-line me-1 text-muted"></i>
                                                    <span className="text-muted">{selectedMgmt.city}</span>
                                                    <span className="ms-2">
                                                        <i className="ri-phone-line me-1 text-muted"></i>
                                                        <span className="text-muted">{selectedMgmt.mobile}</span>
                                                    </span>
                                                </div>
                                            </Col>
                                        )}
                                    </Row>

                                    {/* Row 1: FM Code, Name, Phone */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("fm_code")} <span className="text-danger">*</span></Label>
                                                <Input name="fm_code" placeholder={t("enter_fm_code")} disabled={isPromoted}
                                                    value={formData.fm_code} onChange={handleChange}
                                                    invalid={!!errors.fm_code} className="py-2" />
                                                <FormFeedback>{errors.fm_code}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("full_name")} <span className="text-danger">*</span></Label>
                                                <Input name="name" placeholder={t("enter_full_name")} disabled={isPromoted}
                                                    value={formData.name} onChange={handleChange}
                                                    invalid={!!errors.name} className="py-2" />
                                                <FormFeedback>{errors.name}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("phone")} <span className="text-danger">*</span></Label>
                                                <Input name="phone" placeholder={t("enter_phone")} disabled={isPromoted}
                                                    value={formData.phone} onChange={handleChange}
                                                    invalid={!!errors.phone} className="py-2" maxLength={10}
                                                    onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                                        e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                                                    }} />
                                                <FormFeedback>{errors.phone}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* Row 2: Village, Address, Commission */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("village")}</Label>
                                                <Input name="village" placeholder={t("enter_village")} disabled={isPromoted}
                                                    value={formData.village} onChange={handleChange} className="py-2" />
                                            </FormGroup>
                                        </Col>
                                        <Col md={8}>
                                            <FormGroup>
                                                <Label>{t("address")} <span className="text-danger">*</span></Label>
                                                <Input name="address" placeholder={t("enter_address")} disabled={isPromoted}
                                                    value={formData.address} onChange={handleChange}
                                                    invalid={!!errors.address} className="py-2" />
                                                <FormFeedback>{errors.address}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* Row 3: Status, Photo, Password */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("status")}</Label>
                                                <Input type="select" name="is_active" disabled={isPromoted}
                                                    value={formData.is_active ? "1" : "0"}
                                                    onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.value === "1" }))}
                                                    className="py-2">
                                                    <option value="1">{t("active")}</option>
                                                    <option value="0">{t("inactive")}</option>
                                                </Input>
                                            </FormGroup>
                                        </Col>

                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("photo")}</Label>
                                                <Input type="file" accept="image/*" disabled={isPromoted}
                                                    onChange={handlePhotoChange}
                                                    invalid={!!errors.photo} className="py-2" />
                                                <FormFeedback>{errors.photo}</FormFeedback>
                                                <small className="text-muted d-block mt-1">{t("photo_hint")}. {t("leave_empty_to_keep_existing")}</small>
                                            </FormGroup>
                                            {(photoPreview || existingPhoto) && (
                                                <div className="mt-2">
                                                    <img
                                                        src={photoPreview ?? `${STORAGE_URL}/${existingPhoto}`}
                                                        alt="Preview"
                                                        style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e5e7eb", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
                                                    />
                                                    {!photoPreview && existingPhoto && (
                                                        <small className="text-muted d-block mt-1">{t("current_photo")}</small>
                                                    )}
                                                </div>
                                            )}
                                        </Col>

                                        {/* ✅ Password field */}
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>
                                                    {t("login_password")} <span className="text-muted small">({t("optional")})</span>
                                                </Label>
                                                <Input type="password" name="password" disabled={isPromoted}
                                                    placeholder={t("min_6_characters")}
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    invalid={!!errors.password}
                                                    className="py-2" />
                                                <FormFeedback>{errors.password}</FormFeedback>
                                                <small className="text-muted d-block mt-1">{t("only_enter_to_change_password")}</small>
                                                {!isPromoted && (loginInfo.hasAccount ? (
                                                    <div className="alert alert-success py-1 px-2 mt-2 mb-0" style={{ fontSize: "12px", borderRadius: "6px" }}>
                                                        <i className="ri-user-follow-line me-1"></i>
                                                        Login ID: <strong>{loginInfo.email}</strong>
                                                    </div>
                                                ) : (
                                                    <div className="alert alert-warning py-1 px-2 mt-2 mb-0" style={{ fontSize: "12px", borderRadius: "6px" }}>
                                                        <i className="ri-user-add-line me-1"></i>
                                                        Is FM ka login account nahi hai. Password set karke Save karo — account ban jayega.
                                                    </div>
                                                ))}
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <div className="text-start mt-4 pt-3 border-top">
                                        <Button color="primary" type="submit" disabled={loading || isPromoted}
                                            className="px-5 py-2 me-3 fw-semibold" style={{ borderRadius: "8px" }}>
                                            {loading ? <Spinner size="sm" /> : t("update_field_master")}
                                        </Button>
                                        <Button color="light" type="button" onClick={() => navigate("/field-masters")}
                                            className="px-4 py-2 fw-semibold" style={{ borderRadius: "8px" }}>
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

export default EditFieldMaster;
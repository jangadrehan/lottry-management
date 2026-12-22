import React, { useState, useEffect } from "react";
import {
    Card, CardBody, Col, Container, Row,
    Form, FormGroup, Label, Input, Button,
    FormFeedback, Spinner,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

interface ManagementOption {
    id: number;
    scheme_id?: number;
    management_code: string;
    name: string;
    mobile: string;
    city: string;
    address?: string;
}

interface CommissionRow {
    scheme_id: string;
    commission: string;
}

const AddFieldMaster: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [schemes, setSchemes] = useState<any[]>([]);
    const [schemesLoading, setSchemesLoading] = useState(false);

    const [managements, setManagements] = useState<ManagementOption[]>([]);
    const [managementsLoading, setManagementsLoading] = useState(false);

    const getCookieUser = () => {
        try {
            const cookie = document.cookie.split('; ').find(row => row.startsWith('admin_user='));
            if (!cookie) return null;
            return JSON.parse(decodeURIComponent(cookie.split('=')[1]));
        } catch { return null; }
    };
    const authUser = getCookieUser();
    const loggedInRole = authUser?.role;
    const loggedInMgmtId = authUser?.management_id;

    const [lastAdded, setLastAdded] = useState<any>(null);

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

    // ✅ scheme-wise commission rows
    const [commissionRows, setCommissionRows] = useState<CommissionRow[]>([
        { scheme_id: "", commission: "" },
    ]);

    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        const fetchDropdownData = async () => {
            setManagementsLoading(true);
            setSchemesLoading(true);
            try {
                const [mgmtRes, schemesRes]: [any, any] = await Promise.all([
                    api.get("/api/admin/managements"),
                    api.get("/api/admin/schemes")
                ]);

                const schemesList = Array.isArray(schemesRes) ? schemesRes : schemesRes?.data?.data ?? schemesRes?.data ?? [];
                setSchemes(schemesList.filter((s: any) => s.is_active));

                const list: ManagementOption[] = Array.isArray(mgmtRes) ? mgmtRes : mgmtRes?.data?.data ?? mgmtRes?.data ?? [];

                if (loggedInRole === "management" && loggedInMgmtId) {
                    const filtered = list.filter((m) => String(m.id) === String(loggedInMgmtId));
                    setManagements(filtered);
                    if (filtered.length === 1) {
                        setFormData((prev) => ({
                            ...prev,
                            management_id: String(filtered[0].id),
                        }));
                    }
                } else {
                    // ✅ Always load the FULL management list — no scheme filtering
                    setManagements(list);
                }
            } catch {
                toast.error(t("failed_to_load_dropdown_data") || "Failed to load data");
            } finally {
                setManagementsLoading(false);
                setSchemesLoading(false);
            }
        };
        fetchDropdownData();
    }, [t, loggedInRole, loggedInMgmtId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;
        const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

        setFormData((prev) => ({ ...prev, [name]: val }));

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

            await api.create("/api/admin/field-masters", data);
            toast.success(t("field_master_added_successfully"));
            
            // Save temporary record to show
            setLastAdded({
                name: formData.name,
                code: formData.fm_code,
                phone: formData.phone,
                village: formData.village
            });

            // Clear form
            setFormData(prev => ({
                ...prev,
                fm_code: "",
                name: "",
                phone: "",
                village: "",
                address: "",
                password: "",
            }));
            setPhotoFile(null);
            setCommissionRows([{ scheme_id: "", commission: "" }]);
            setPhotoPreview(null);
            const photoInput = document.getElementById("photo") as HTMLInputElement;
            if (photoInput) photoInput.value = "";


            setErrors({});
        } catch (error: any) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                toast.error(t("server_validation_failed"));
            } else {
                toast.error(error.response?.data?.message || t("failed_to_add_field_master"));
            }
        } finally {
            setLoading(false);
        }
    };

    const selectedMgmt = managements.find((m) => String(m.id) === String(formData.management_id));
    const isManagementRole = loggedInRole === "management" && loggedInMgmtId;

    // ✅ REMOVED: no more scheme-wise filtering — dropdown always shows all managements
    // (isManagementRole still restricts to their own single management, handled in useEffect above)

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
                                    <h4 className="mb-0 text-primary fw-bold">{t("add_field_master")}</h4>
                                </div>

                                {lastAdded && (
                                    <div className="alert alert-success d-flex align-items-center mb-4 border-0 shadow-sm" role="alert" style={{ borderRadius: '10px' }}>
                                        <i className="ri-checkbox-circle-fill fs-3 me-3"></i>
                                        <div>
                                            <h5 className="alert-heading fw-bold mb-1">Successfully Added!</h5>
                                            <p className="mb-0">
                                                <strong>{lastAdded.name}</strong> (Code: {lastAdded.code}) has been created successfully. 
                                                {lastAdded.phone && <span> Phone: {lastAdded.phone}.</span>}
                                                {lastAdded.village && <span> Village: {lastAdded.village}.</span>}
                                            </p>
                                        </div>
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
                                                            <Input type="select" value={row.scheme_id} disabled={schemesLoading}
                                                                onChange={(e) => handleCommissionChange(index, "scheme_id", e.target.value)}
                                                                className="py-2">
                                                                <option value="">{schemesLoading ? t("loading") : "-- Select Scheme --"}</option>
                                                                {getAvailableSchemesForRow(index).map((s) => (
                                                                    <option key={s.id} value={s.id}>{s.scheme_name}</option>
                                                                ))}
                                                            </Input>
                                                        </Col>
                                                        <Col md={5}>
                                                            <Input type="number" min="0" step="0.01" placeholder="Auto fetched from scheme"
                                                                value={row.commission} readOnly disabled
                                                                onChange={(e) => handleCommissionChange(index, "commission", e.target.value)}
                                                                className="py-2 bg-light" />
                                                        </Col>
                                                        <Col md={2}>
                                                            <Button type="button" color="danger" outline size="sm"
                                                                disabled={commissionRows.length === 1}
                                                                onClick={() => removeCommissionRow(index)}>
                                                                <i className="ri-delete-bin-line"></i>
                                                            </Button>
                                                        </Col>
                                                    </Row>
                                                ))}
                                                <Button type="button" color="success" outline size="sm" className="mt-2"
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
                                                    disabled={managementsLoading || !!isManagementRole}
                                                    className="py-2">
                                                    <option value="">
                                                        {managementsLoading ? t("loading") : t("select_management")}
                                                    </option>
                                                    {/* ✅ Always shows the full managements list, no scheme filter */}
                                                    {managements.map((m) => (
                                                        <option key={m.id} value={m.id}>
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

                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("fm_code")} <span className="text-danger">*</span></Label>
                                                <Input name="fm_code" placeholder={t("enter_fm_code")}
                                                    value={formData.fm_code} onChange={handleChange}
                                                    invalid={!!errors.fm_code} className="py-2" />
                                                <FormFeedback>{errors.fm_code}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("full_name")} <span className="text-danger">*</span></Label>
                                                <Input name="name" placeholder={t("enter_full_name")}
                                                    value={formData.name} onChange={handleChange}
                                                    invalid={!!errors.name} className="py-2" />
                                                <FormFeedback>{errors.name}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("phone")} <span className="text-danger">*</span></Label>
                                                <Input name="phone" placeholder={t("enter_phone")}
                                                    value={formData.phone} onChange={handleChange}
                                                    invalid={!!errors.phone} className="py-2" maxLength={10}
                                                    onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                                        e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                                                    }} />
                                                <FormFeedback>{errors.phone}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("village")}</Label>
                                                <Input name="village" placeholder={t("enter_village")}
                                                    value={formData.village} onChange={handleChange} className="py-2" />
                                            </FormGroup>
                                        </Col>
                                        <Col md={8}>
                                            <FormGroup>
                                                <Label>{t("address")} <span className="text-danger">*</span></Label>
                                                <Input name="address" placeholder={t("enter_address")}
                                                    value={formData.address} onChange={handleChange}
                                                    invalid={!!errors.address} className="py-2" />
                                                <FormFeedback>{errors.address}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("status")}</Label>
                                                <Input type="select" name="is_active"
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
                                                <Input type="file" accept="image/*"
                                                    onChange={handlePhotoChange}
                                                    invalid={!!errors.photo} className="py-2" />
                                                <FormFeedback>{errors.photo}</FormFeedback>
                                                <small className="text-muted d-block mt-1">{t("photo_hint")}</small>
                                            </FormGroup>
                                            {photoPreview && (
                                                <div className="mt-2">
                                                    <img src={photoPreview} alt="Preview"
                                                        style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e5e7eb", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }} />
                                                </div>
                                            )}
                                        </Col>

                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>
                                                    {t("login_password")} <span className="text-muted small">({t("optional")})</span>
                                                </Label>
                                                <Input type="password" name="password"
                                                    placeholder={t("min_6_characters")}
                                                    value={formData.password}
                                                    onChange={handleChange}
                                                    invalid={!!errors.password}
                                                    className="py-2" />
                                                <FormFeedback>{errors.password}</FormFeedback>
                                                <small className="text-muted d-block mt-1">{t("password_creates_login_account")}</small>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <div className="text-start mt-4 pt-3 border-top">
                                        <Button color="primary" type="submit" disabled={loading}
                                            className="px-5 py-2 me-3 fw-semibold" style={{ borderRadius: "8px" }}>
                                            {loading ? <Spinner size="sm" /> : t("save_field_master")}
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

export default AddFieldMaster;
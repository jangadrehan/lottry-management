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

const EditManagement: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { t } = useTranslation();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [isPromoted, setIsPromoted] = useState(false);

    // ✅ Added schemes state
    const [schemes, setSchemes] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        scheme_id: "", // ✅ added
        management_code: "",
        name: "",
        mobile: "",
        city: "",
        address: "",
        commission: "",
        is_active: true,
        password: "",  
    });

    const [existingPhoto, setExistingPhoto] = useState<string | null>(null);
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    /* ── FETCH EXISTING DATA & SCHEMES SIMULTANEOUSLY ── */
    useEffect(() => {
        const fetchData = async () => {
            try {
                setFetching(true);
                // Fetch both Management Data & Schemes list in parallel
                const [manageRes, schemesRes]: [any, any] = await Promise.all([
                    api.get(`/api/admin/managements/${id}`),
                    api.get("/api/admin/schemes")
                ]);

                const m = manageRes?.data?.data ?? manageRes?.data ?? manageRes;
                
                setFormData({
                    scheme_id: m.scheme_id || "", // ✅ load existing scheme_id
                    management_code: m.management_code || m.code || "",
                    name: m.name || "",
                    mobile: m.mobile || m.phone || "",
                    city: m.city || "",
                    address: m.address || "",
                    commission: m.commission || "",
                    is_active: m.is_active ?? true,
                    password: "",  // always blank on load
                });

                setIsPromoted(m.is_promoted === true);
                setExistingPhoto(m.photo || null);

                // Load Schemes
                const schemesData = Array.isArray(schemesRes) ? schemesRes : schemesRes.data?.data || schemesRes.data || [];
                
                // Show active schemes OR the one currently assigned (in case it was made inactive)
                setSchemes(schemesData.filter((s: any) => s.is_active || s.id === m.scheme_id));

            } catch {
                toast.error(t("failed_to_load_record"));
                navigate("/management");
            } finally { setFetching(false); }
        };
        if (id) fetchData();
    }, [id, navigate, t]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === "scheme_id") {
            const selectedScheme = schemes.find((s) => s.id.toString() === value);
            setFormData((prev) => ({ 
                ...prev, 
                [name]: value,
                commission: selectedScheme ? (selectedScheme.commission || "0") : ""
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
        
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
        if (name === "scheme_id" && errors.commission) {
            setErrors((prev) => ({ ...prev, commission: "" }));
        }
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
        if (!formData.scheme_id) temp.scheme_id = t("scheme_required") || "Scheme is required"; // ✅ validation
        if (!formData.management_code.trim()) temp.management_code = t("management_code_required");
        if (!formData.name.trim()) temp.name = t("name_required");
        if (!formData.mobile.trim()) {
            temp.mobile = t("mobile_required");
        } else if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
            temp.mobile = t("mobile_invalid");
        }
        if (!formData.city.trim()) temp.city = t("city_required");
        if (!formData.address.trim()) temp.address = t("address_required");
        if (!formData.commission.toString().trim()) {
            temp.commission = t("commission_required");
        } else if (isNaN(Number(formData.commission)) || Number(formData.commission) < 0) {
            temp.commission = t("commission_invalid");
        }
        if (formData.password && formData.password.length < 6) {
            temp.password = t("min_6_characters");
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
            data.append("scheme_id", formData.scheme_id); // ✅ appended
            data.append("management_code", formData.management_code.trim());
            data.append("name", formData.name.trim());
            data.append("mobile", formData.mobile.trim());
            data.append("city", formData.city.trim());
            data.append("address", formData.address.trim());
            data.append("commission", formData.commission.toString());
            data.append("is_active", formData.is_active ? "1" : "0");
            if (formData.password) data.append("password", formData.password);  
            if (photoFile) data.append("photo", photoFile);

            await api.create(`/api/admin/managements/${id}`, data);
            toast.success(t("management_updated_successfully"));
            setTimeout(() => navigate("/management"), 1500);
        } catch (error: any) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                toast.error(t("server_validation_failed"));
            } else {
                toast.error(error.response?.data?.message || t("failed_to_update_record"));
            }
        } finally { setLoading(false); }
    };

    if (fetching) {
        return (
            <div className="page-content" style={{ paddingTop: "110px" }}>
                <Container fluid>
                    <div className="text-center py-5"><Spinner color="primary" /></div>
                </Container>
            </div>
        );
    }

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4 p-md-5">

                                {/* Header */}
                                <div className="d-flex align-items-center mb-4 border-bottom pb-3">
                                    <Button color="light" className="btn-icon btn-sm me-3" onClick={() => navigate("/management")}>
                                        <i className="ri-arrow-left-line"></i>
                                    </Button>
                                    <h4 className="mb-0 text-primary fw-bold">{t("edit_management")}</h4>
                                </div>

                                {isPromoted && (
                                  <div className="alert alert-secondary py-2 px-3 mb-3" style={{ fontSize: '13px', borderRadius: '8px', backgroundColor: '#e5e7eb', color: '#6b7280', border: '1px solid #d1d5db' }}>
                                    <i className="ri-lock-line me-1"></i>
                                    <strong>Read-Only:</strong> This record has been promoted/demoted and cannot be edited. All data is preserved for historical reference.
                                  </div>
                                )}

                                <Form onSubmit={handleSubmit} noValidate>

                                    {/* ✅ Row 1: Scheme, Management Code, Name */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("scheme") || "Scheme"} <span className="text-danger">*</span></Label>
                                                <Input type="select" name="scheme_id" disabled={isPromoted}
                                                    value={formData.scheme_id} onChange={handleChange}
                                                    invalid={!!errors.scheme_id} className="py-2">
                                                    <option value="">-- {t("select_scheme") || "Select Scheme"} --</option>
                                                    {schemes.map((s) => (
                                                        <option key={s.id} value={s.id}>{s.scheme_name}</option>
                                                    ))}
                                                </Input>
                                                <FormFeedback>{errors.scheme_id}</FormFeedback>
                                            </FormGroup>
                                        </Col>

                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("management_code")} <span className="text-danger">*</span></Label>
                                                <Input name="management_code" placeholder={t("management_code_placeholder")} disabled={isPromoted}
                                                    value={formData.management_code} onChange={handleChange}
                                                    invalid={!!errors.management_code} className="py-2" />
                                                <FormFeedback>{errors.management_code}</FormFeedback>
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
                                    </Row>

                                    {/* Row 2: Mobile, City, Address */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("mobile_number")} <span className="text-danger">*</span></Label>
                                                <Input name="mobile" placeholder={t("mobile_placeholder")} disabled={isPromoted}
                                                    value={formData.mobile} onChange={handleChange}
                                                    invalid={!!errors.mobile} className="py-2" maxLength={10}
                                                    onInput={(e: React.FormEvent<HTMLInputElement>) => {
                                                        e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                                                    }}
                                                />
                                                <FormFeedback>{errors.mobile}</FormFeedback>
                                            </FormGroup>
                                        </Col>

                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("city")} <span className="text-danger">*</span></Label>
                                                <Input name="city" placeholder={t("enter_city")} disabled={isPromoted}
                                                    value={formData.city} onChange={handleChange}
                                                    invalid={!!errors.city} className="py-2" />
                                                <FormFeedback>{errors.city}</FormFeedback>
                                            </FormGroup>
                                        </Col>

                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("address")} <span className="text-danger">*</span></Label>
                                                <Input name="address" placeholder={t("address_placeholder")} disabled={isPromoted}
                                                    value={formData.address} onChange={handleChange}
                                                    invalid={!!errors.address} className="py-2" />
                                                <FormFeedback>{errors.address}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* Row 3: Commission, Status, Password */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("commission_inr")} <span className="text-danger">*</span></Label>
                                                <Input name="commission" type="number" placeholder={t("auto_fetched") || "Auto fetched from scheme"}
                                                    value={formData.commission} readOnly disabled
                                                    invalid={!!errors.commission} className="py-2 bg-light" />
                                                <FormFeedback>{errors.commission}</FormFeedback>
                                            </FormGroup>
                                        </Col>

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
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* Row 4: Photo */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("photo")}</Label>
                                                <Input type="file" accept="image/*" disabled={isPromoted}
                                                    onChange={handlePhotoChange}
                                                    invalid={!!errors.photo} className="py-2" />
                                                <FormFeedback>{errors.photo}</FormFeedback>
                                                <small className="text-muted d-block mt-1">{t("photo_hint")}. {t("leave_empty_to_keep_existing")}</small>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* Preview — new or existing */}
                                    {(photoPreview || existingPhoto) && (
                                        <div className="mt-2 mb-4">
                                            <img
                                                src={photoPreview ?? `${STORAGE_URL}/${existingPhoto}`}
                                                alt="Preview"
                                                style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e5e7eb", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
                                            />
                                            {!photoPreview && existingPhoto && (
                                                <small className="text-muted d-block mt-1">{t("current_photo")}</small>
                                            )}
                                            {photoPreview && (
                                                <small className="text-primary d-block mt-1">{t("new_photo")}</small>
                                            )}
                                        </div>
                                    )}

                                    {/* Submit Buttons */}
                                    <div className="text-start mt-4 pt-3 border-top">
                                        <Button color="primary" type="submit" disabled={loading || isPromoted}
                                            className="px-5 py-2 me-3 fw-semibold" style={{ borderRadius: "8px" }}>
                                            {loading ? <Spinner size="sm" /> : t("update_management")}
                                        </Button>
                                        <Button color="light" type="button" onClick={() => navigate("/management")}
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

export default EditManagement;
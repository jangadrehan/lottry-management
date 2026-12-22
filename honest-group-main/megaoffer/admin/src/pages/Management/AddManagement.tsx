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

const AddManagement: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // ✅ Added schemes state
    const [schemes, setSchemes] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        management_code: "",
        name: "",
        mobile: "",
        city: "",
        address: "",
        commission: "",
        is_active: true,
        password: "",  
        scheme_id: "", // ✅ added
    });

    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // ✅ Fetch Schemes on component mount
    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res: any = await api.get("/api/admin/schemes");
                // Check standard API wrapper structure
                const data = Array.isArray(res) ? res : res.data?.data || res.data || [];
                // Only show active schemes if needed, or all of them
                setSchemes(data.filter((s: any) => s.is_active)); 
            } catch (error) {
                toast.error(t("failed_to_load_schemes") || "Failed to load schemes");
            }
        };
        fetchSchemes();
    }, [t]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        if (name === "scheme_id") {
            const selectedScheme = schemes.find((s) => s.id.toString() === value);
            console.log("Selected scheme value:", value);
            console.log("Found scheme object:", selectedScheme);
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
        
        if (!formData.scheme_id) temp.scheme_id = t("scheme_required") || "Scheme is required"; // ✅ Validate scheme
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
            data.append("scheme_id", formData.scheme_id); // ✅ append scheme_id
            data.append("management_code", formData.management_code.trim());
            data.append("name", formData.name.trim());
            data.append("mobile", formData.mobile.trim());
            data.append("city", formData.city.trim());
            data.append("address", formData.address.trim());
            data.append("commission", formData.commission.toString());
            data.append("is_active", formData.is_active ? "1" : "0");
            if (formData.password) data.append("password", formData.password);  
            if (photoFile) data.append("photo", photoFile);

            await api.create("/api/admin/managements", data);
            toast.success(t("management_added_successfully"));
            setTimeout(() => navigate("/management"), 1500);
        } catch (error: any) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                toast.error(t("server_validation_failed"));
            } else {
                toast.error(error.response?.data?.message || t("failed_to_add_record"));
            }
        } finally { setLoading(false); }
    };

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
                                    <h4 className="mb-0 text-primary fw-bold">{t("add_management")}</h4>
                                </div>

                                <Form onSubmit={handleSubmit} noValidate>

                                    {/* ✅ Row 1: Scheme, Management Code, Name */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("scheme") || "Scheme"} <span className="text-danger">*</span></Label>
                                                <Input type="select" name="scheme_id"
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
                                                <Input name="management_code" placeholder={t("management_code_placeholder")}
                                                    value={formData.management_code} onChange={handleChange}
                                                    invalid={!!errors.management_code} className="py-2" />
                                                <FormFeedback>{errors.management_code}</FormFeedback>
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
                                    </Row>

                                    {/* Row 2: Mobile, City, Address */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("mobile_number")} <span className="text-danger">*</span></Label>
                                                <Input name="mobile" placeholder={t("mobile_placeholder")}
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
                                                <Input name="city" placeholder={t("enter_city")}
                                                    value={formData.city} onChange={handleChange}
                                                    invalid={!!errors.city} className="py-2" />
                                                <FormFeedback>{errors.city}</FormFeedback>
                                            </FormGroup>
                                        </Col>

                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("address")} <span className="text-danger">*</span></Label>
                                                <Input name="address" placeholder={t("address_placeholder")}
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

                                    {/* Row 4: Photo */}
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>{t("photo")}</Label>
                                                <Input type="file" accept="image/*"
                                                    onChange={handlePhotoChange}
                                                    invalid={!!errors.photo} className="py-2" />
                                                <FormFeedback>{errors.photo}</FormFeedback>
                                                <small className="text-muted d-block mt-1">{t("photo_hint")}</small>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* Photo Preview */}
                                    {photoPreview && (
                                        <div className="mt-2 mb-4">
                                            <img src={photoPreview} alt="Preview"
                                                style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e5e7eb", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }} />
                                            <small className="text-primary d-block mt-1">{t("new_photo")}</small>
                                        </div>
                                    )}

                                    {/* Submit Buttons */}
                                    <div className="text-start mt-4 pt-3 border-top">
                                        <Button color="primary" type="submit" disabled={loading}
                                            className="px-5 py-2 me-3 fw-semibold" style={{ borderRadius: "8px" }}>
                                            {loading ? <Spinner size="sm" /> : t("save_management")}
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

export default AddManagement;
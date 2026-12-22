import React, { useState, useEffect } from "react";
import {
    Card, CardBody, Col, Container, Form, FormGroup,
    Input, Label, Button, Row, Spinner
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

const AddAllowedIp = () => {
    const navigate = useNavigate();
    const { id } = useParams(); // present = edit mode
    const isEdit = !!id;

    const [loading, setLoading] = useState(false);
    const [fetchingIp, setFetchingIp] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const [formData, setFormData] = useState({
        ip_address: "",
        label: "",
        added_by: "",
        is_active: false,
    });

    /* ── Fetch existing record in edit mode ── */
    useEffect(() => {
        if (!isEdit) return;
        const fetchRecord = async () => {
            try {
                setFetchingIp(true);
                const res: any = await api.get(`/api/admin/allowed-ips/${id}`);
                const data = res?.data || res;
                setFormData({
                    ip_address: data.ip_address || "",
                    label: data.label || "",
                    added_by: data.added_by || "",
                    is_active: data.is_active ?? false,
                });
            } catch {
                toast.error("Failed to load IP record ❌");
                navigate("/ip");
            } finally {
                setFetchingIp(false);
            }
        };
        fetchRecord();
    }, [id, isEdit, navigate]);

    /* ── Detect My IP helper ── */
    const detectMyIp = async () => {
        try {
            const res = await fetch("https://api.ipify.org?format=json");
            const data = await res.json();
            setFormData(prev => ({ ...prev, ip_address: data.ip }));
            if (errors.ip_address) setErrors(prev => { const u = { ...prev }; delete u.ip_address; return u; });
            toast.success(`Your IP detected: ${data.ip} ✅`);
        } catch {
            toast.error("Failed to detect IP ❌");
        }
    };

    /* ── Validation ── */
    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
        const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;

        if (!formData.ip_address.trim()) {
            newErrors.ip_address = "IP address is required";
        } else if (!ipv4Regex.test(formData.ip_address) && !ipv6Regex.test(formData.ip_address)) {
            newErrors.ip_address = "Enter a valid IPv4 or IPv6 address";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /* ── Input change ── */
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const target = e.target as HTMLInputElement;
        const { name, value, type } = target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? target.checked : value,
        }));
        if (errors[name]) setErrors(prev => { const u = { ...prev }; delete u[name]; return u; });
    };

    /* ── Submit ── */
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) {
            toast.error("Please fix the errors in the form ❌");
            return;
        }
        setLoading(true);
        try {
            if (isEdit) {
                await api.patch(`/api/admin/allowed-ips/${id}`, formData);
                toast.success("IP updated successfully ✅");
                 setTimeout(() => navigate("/ip"), 1000);
            } else {
                await api.create("/api/admin/allowed-ips", formData);
                toast.success("IP added successfully ✅");
                 setTimeout(() => navigate("/ip"), 1000);
            }
            setTimeout(() => navigate("/ip"), 1000);
        } catch (error: any) {
            const msg = error?.response?.data?.message
                || error?.response?.data?.errors?.ip_address?.[0]
                || error?.message
                || "Something went wrong ❌";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    if (fetchingIp) {
        return (
            <div className="page-content" style={{ paddingTop: "100px" }}>
                <div className="text-center py-5"><Spinner color="primary" /></div>
            </div>
        );
    }

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col xl={12} lg={10}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4">

                                {/* ── Header ── */}
                                <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
                                    <Button
                                        color="light"
                                        className="btn-icon btn-sm me-3"
                                        onClick={() => navigate("/ip")}
                                        style={{
                                            backgroundColor: "#f3f4f6", border: "none",
                                            width: "32px", height: "32px",
                                            display: "flex", alignItems: "center",
                                            justifyContent: "center", borderRadius: "8px",
                                        }}
                                    >
                                        <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem", color: "#4b5563" }}></i>
                                    </Button>
                                    <div>
                                        <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>
                                            <i className="ri-shield-check-line me-2"></i>
                                            {isEdit ? "Edit IP Address" : "Add IP Address"}
                                        </h4>
                                        <p className="mb-0 text-muted" style={{ fontSize: "13px" }}>
                                            {isEdit
                                                ? "Update the IP address whitelist record"
                                                : "Add a device IP to allow admin registration access"}
                                        </p>
                                    </div>
                                </div>

                                {/* ── Info Alert ── */}
                                <div className="alert alert-info py-2 px-3 mb-4" style={{ fontSize: "13px", borderRadius: "8px" }}>
                                    <i className="ri-information-line me-1"></i>
                                    Only devices with an <strong>Active</strong> IP in this list can access the admin register page.
                                    Unknown IPs are auto-logged when they attempt access.
                                </div>

                                <Form onSubmit={handleSubmit} noValidate>

                                    {/* ── Row 1: IP Address ── */}
                                    <Row>
                                        <Col md={12}>
                                            <FormGroup className="mb-4">
                                                <Label>
                                                    IP Address <span className="text-danger">*</span>
                                                </Label>
                                                <div className="d-flex gap-2">
                                                    <Input
                                                        name="ip_address"
                                                        placeholder="e.g. 192.168.1.1 or 203.x.x.x"
                                                        value={formData.ip_address}
                                                        onChange={handleChange}
                                                        invalid={!!errors.ip_address}
                                                        className="py-2"
                                                        style={{ fontFamily: "monospace", fontSize: "14px" }}
                                                    />
                                                    <Button
                                                        type="button"
                                                        color="light"
                                                        onClick={detectMyIp}
                                                        style={{ borderRadius: "8px", whiteSpace: "nowrap", border: "1px solid #dee2e6" }}
                                                        title="Auto-detect your current IP"
                                                    >
                                                        <i className="ri-crosshair-2-line me-1"></i> Detect My IP
                                                    </Button>
                                                </div>
                                                {errors.ip_address && (
                                                    <div className="text-danger mt-1" style={{ fontSize: "13px" }}>
                                                        {errors.ip_address}
                                                    </div>
                                                )}
                                                <small className="text-muted d-block mt-1">
                                                    Enter the device's public IP or click "Detect My IP" to auto-fill
                                                </small>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* ── Row 2: Label + Added By ── */}
                                    <Row>
                                        <Col md={6}>
                                            <FormGroup className="mb-4">
                                                <Label>Label <span className="text-muted">(optional)</span></Label>
                                                <Input
                                                    name="label"
                                                    placeholder="e.g. Office PC - John"
                                                    value={formData.label}
                                                    onChange={handleChange}
                                                    className="py-2"
                                                />
                                                <small className="text-muted d-block mt-1">
                                                    A friendly name to identify this device
                                                </small>
                                            </FormGroup>
                                        </Col>
                                        <Col md={6}>
                                            <FormGroup className="mb-4">
                                                <Label>Added By <span className="text-muted">(optional)</span></Label>
                                                <Input
                                                    name="added_by"
                                                    placeholder="e.g. Rehan"
                                                    value={formData.added_by}
                                                    onChange={handleChange}
                                                    className="py-2"
                                                />
                                                <small className="text-muted d-block mt-1">
                                                    Person responsible for this IP entry
                                                </small>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* ── Row 3: Status Toggle ── */}
                                    <Row>
                                        <Col md={12}>
                                            <FormGroup className="mb-4">
                                                <div
                                                    className="d-flex align-items-center justify-content-between p-3"
                                                    style={{
                                                        border: `1.5px solid ${formData.is_active ? "#19875440" : "#dee2e6"}`,
                                                        borderRadius: "10px",
                                                        background: formData.is_active ? "#f0fdf4" : "#f9fafb",
                                                        transition: "all 0.2s",
                                                        cursor: "pointer",
                                                    }}
                                                    onClick={() => setFormData(prev => ({ ...prev, is_active: !prev.is_active }))}
                                                >
                                                    <div>
                                                        <div className="fw-semibold" style={{ color: formData.is_active ? "#166534" : "#374151" }}>
                                                            <i className={`me-2 ${formData.is_active ? "ri-checkbox-circle-line text-success" : "ri-time-line text-warning"}`}></i>
                                                            {formData.is_active ? "Active — Access Granted" : "Inactive — Access Blocked"}
                                                        </div>
                                                        <small className="text-muted">
                                                            {formData.is_active
                                                                ? "This IP can access the admin register page"
                                                                : "This IP is logged but cannot register yet"}
                                                        </small>
                                                    </div>
                                                    <div className="form-check form-switch mb-0" onClick={e => e.stopPropagation()}>
                                                        <Input
                                                            type="checkbox"
                                                            role="switch"
                                                            name="is_active"
                                                            checked={formData.is_active}
                                                            onChange={handleChange}
                                                            style={{ width: "44px", height: "22px", cursor: "pointer" }}
                                                        />
                                                    </div>
                                                </div>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* ── Submit ── */}
                                    <div className="text-start mt-4 pt-3 border-top">
                                        <Button
                                            color="primary"
                                            disabled={loading}
                                            className="px-5 py-2 fw-semibold me-2"
                                            style={{ backgroundColor: "#1f5b43", borderColor: "#1f5b43", borderRadius: "8px" }}
                                        >
                                            {loading
                                                ? <><Spinner size="sm" className="me-2" />{isEdit ? "Updating..." : "Adding..."}</>
                                                : <><i className={`me-2 ${isEdit ? "ri-save-line" : "ri-add-line"}`}></i>{isEdit ? "Update IP" : "Add IP"}</>}
                                        </Button>
                                        <Button
                                            type="button"
                                            color="light"
                                            className="px-4 py-2"
                                            style={{ borderRadius: "8px" }}
                                            onClick={() => navigate("/ip")}
                                        >
                                            Cancel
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

export default AddAllowedIp;
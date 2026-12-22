import React, { useState } from "react";
import {
    Card,
    CardBody,
    Col,
    Container,
    Row,
    Form,
    FormGroup,
    Label,
    Input,
    Button,
    FormFeedback,
    Spinner,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
//  No ToastContainer here — lives in App.tsx globally

const api = new APIClient();

const AddRegistration: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        mobile: "",
        surname: "",
        name: "",
        dob: "",
        gender: "male",
        email: "",
        password: "",
        address: "",
        state: "",
        city: "",
        pincode: "",
        ciap: "",
        // status: "pending",
    });

    const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
    const [panFile, setPanFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<any>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev: any) => ({ ...prev, [name]: null }));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "aadhaar" | "pan") => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 2 * 1024 * 1024) {
                toast.error(`${type.toUpperCase()} file is too large. Max 2MB ❌`);
                return;
            }
            if (type === "aadhaar") {
                setAadhaarFile(file);
                setErrors((prev: any) => ({ ...prev, aadhaar_image: null }));
            } else {
                setPanFile(file);
                setErrors((prev: any) => ({ ...prev, pan_image: null }));
            }
        }
    };

    const validateForm = () => {
        let tempErrors: any = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^[6-9]\d{9}$/;
        const pincodeRegex = /^\d{6}$/;

        if (!formData.name.trim()) tempErrors.name = "First name is required";
        if (!formData.surname.trim()) tempErrors.surname = "Surname is required";
        if (!formData.email.trim()) {
            tempErrors.email = "Email is required";
        } else if (!emailRegex.test(formData.email)) {
            tempErrors.email = "Please enter a valid email address";
        }
        if (!formData.password) {
            tempErrors.password = "Password is required";
        } else if (formData.password.length < 8) {
            tempErrors.password = "Password must be at least 8 characters";
        }
        if (!formData.mobile) {
            tempErrors.mobile = "Mobile number is required";
        } else if (!mobileRegex.test(formData.mobile)) {
            tempErrors.mobile = "Enter a valid 10-digit mobile number";
        }
        if (!formData.dob) tempErrors.dob = "Date of Birth is required";
        if (!formData.address.trim()) tempErrors.address = "Complete address is required";
        if (!formData.city.trim()) tempErrors.city = "City name is required";
        if (!formData.state.trim()) tempErrors.state = "State name is required";
        if (!formData.pincode) {
            tempErrors.pincode = "Pincode is required";
        } else if (!pincodeRegex.test(formData.pincode)) {
            tempErrors.pincode = "Pincode must be exactly 6 digits";
        }
        if (!aadhaarFile) tempErrors.aadhaar_image = "Aadhaar image is required";
        if (!panFile) tempErrors.pan_image = "PAN card image is required";

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error("Please fill all mandatory fields correctly ❌");
            return;
        }

        try {
            setLoading(true);
            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, typeof value === "string" ? value.trim() : value);
            });

            if (aadhaarFile) data.append("aadhaar_image", aadhaarFile);
            if (panFile) data.append("pan_image", panFile);

            await api.create("/api/registration", data);

            toast.success("User registered successfully 🎉");
            setTimeout(() => navigate("/users"), 1500);

        } catch (error: any) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                toast.error("Server validation failed ❌");
            } else {
                toast.error(error.response?.data?.message || "Registration failed ❌");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardBody className="p-4">
                                <div className="d-flex align-items-center mb-4 border-bottom pb-3">
                                    <Button
                                        color="light"
                                        className="btn-icon btn-sm me-3"
                                        onClick={() => navigate("/users")}
                                    >
                                        <i className="ri-arrow-left-line"></i>
                                    </Button>
                                    <h4 className="mb-0 text-primary">Member Registration</h4>
                                </div>

                                <Form onSubmit={handleSubmit} noValidate>
                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>First Name <span className="star">*</span></Label>
                                                <Input name="name" placeholder="Enter first name" value={formData.name} onChange={handleChange} invalid={!!errors.name} />
                                                <FormFeedback>{errors.name}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>Surname <span className="star">*</span></Label>
                                                <Input name="surname" placeholder="Enter surname" value={formData.surname} onChange={handleChange} invalid={!!errors.surname} />
                                                <FormFeedback>{errors.surname}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>Mobile <span className="star">*</span></Label>
                                                <Input name="mobile" placeholder="10-digit number" value={formData.mobile} onChange={handleChange} invalid={!!errors.mobile} />
                                                <FormFeedback>{errors.mobile}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>DOB <span className="star">*</span></Label>
                                                <Input type="date" name="dob" value={formData.dob} onChange={handleChange} invalid={!!errors.dob} />
                                                <FormFeedback>{errors.dob}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>Gender</Label>
                                                <Input type="select" name="gender" value={formData.gender} onChange={handleChange}>
                                                    <option value="male">Male</option>
                                                    <option value="female">Female</option>
                                                    <option value="other">Other</option>
                                                </Input>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup>
                                                <Label>Pincode <span className="star">*</span></Label>
                                                <Input name="pincode" placeholder="6 digits" value={formData.pincode} onChange={handleChange} invalid={!!errors.pincode} />
                                                <FormFeedback>{errors.pincode}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={6}>
                                            <FormGroup>
                                                <Label>Email <span className="star">*</span></Label>
                                                <Input type="email" name="email" placeholder="example@mail.com" value={formData.email} onChange={handleChange} invalid={!!errors.email} />
                                                <FormFeedback>{errors.email}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={6}>
                                            <FormGroup>
                                                <Label>Password <span className="star">*</span></Label>
                                                <Input type="password" name="password" placeholder="Min. 8 characters" value={formData.password} onChange={handleChange} invalid={!!errors.password} />
                                                <FormFeedback>{errors.password}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <FormGroup>
                                        <Label>Address <span className="star">*</span></Label>
                                        <Input type="textarea" name="address" placeholder="House No, Building, Area..." value={formData.address} onChange={handleChange} invalid={!!errors.address} />
                                        <FormFeedback>{errors.address}</FormFeedback>
                                    </FormGroup>

                                    <Row>
                                        <Col md={6}>
                                            <FormGroup>
                                                <Label>City <span className="star">*</span></Label>
                                                <Input name="city" value={formData.city} onChange={handleChange} invalid={!!errors.city} />
                                                <FormFeedback>{errors.city}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={6}>
                                            <FormGroup>
                                                <Label>State <span className="star">*</span></Label>
                                                <Input name="state" value={formData.state} onChange={handleChange} invalid={!!errors.state} />
                                                <FormFeedback>{errors.state}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <Row className="mt-3">
                                        <Col md={6}>
                                            <FormGroup>
                                                <Label>Aadhaar Image <span className="star">*</span></Label>
                                                <Input type="file" accept="image/*" onChange={(e) => handleFileChange(e, "aadhaar")} invalid={!!errors.aadhaar_image} />
                                                <FormFeedback>{errors.aadhaar_image}</FormFeedback>
                                                <small className="text-muted d-block mt-1">Front/Back (Max 2MB)</small>
                                            </FormGroup>
                                        </Col>
                                        <Col md={6}>
                                            <FormGroup>
                                                <Label>PAN Image <span className="star">*</span></Label>
                                                <Input type="file" accept="image/*" onChange={(e) => handleFileChange(e, "pan")} invalid={!!errors.pan_image} />
                                                <FormFeedback>{errors.pan_image}</FormFeedback>
                                                <small className="text-muted d-block mt-1">PAN Card Copy (Max 2MB)</small>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    <div className="text-start mt-4">
                                        <Button color="primary" type="submit" disabled={loading} className="px-4">
                                            {loading ? <Spinner size="sm" /> : "Save Member Registration"}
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

export default AddRegistration;
import React, { useEffect, useState } from "react";
import {
    Card, CardBody, Col, Container, Row,
    Form, FormGroup, Label, Input, Button,
    FormFeedback, Spinner, Table,
    Modal, ModalHeader, ModalBody, ModalFooter
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const api = new APIClient();

const Complaint: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [complaints, setComplaints] = useState<any[]>([]);
    const [schemes, setSchemes] = useState<any[]>([]);
    const [schemesLoading, setSchemesLoading] = useState(true);

    const [formData, setFormData] = useState({
        subject: "",
        phone: "",
        scheme_id: "",
        message: "",
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    // ── Delete Modal State ──
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchComplaints();
        fetchSchemes();
    }, []);

    const fetchSchemes = async () => {
        try {
            const res = await api.get("/api/admin/schemes");
            setSchemes(res?.data?.data ?? res?.data ?? []);
        } catch (error) {
            toast.error("Failed to load schemes");
        } finally {
            setSchemesLoading(false);
        }
    };

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const res = await api.get("/api/complaints");
            setComplaints(res?.data?.data ?? res?.data ?? []);
        } catch (error) {
            toast.error("Failed to load complaints");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const validate = () => {
        const temp: Record<string, string> = {};
        if (!formData.message.trim()) temp.message = "Message is required";
        setErrors(temp);
        return Object.keys(temp).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setSubmitting(true);
        try {
            await api.create("/api/complaints", {
                subject: formData.subject,
                phone: formData.phone,
                scheme_id: formData.scheme_id,
                message: formData.message,
            });
            toast.success("Complaint submitted successfully! ✅");
            setFormData({ subject: "", phone: "", scheme_id: "", message: "" });
            fetchComplaints();
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to submit complaint");
        } finally {
            setSubmitting(false);
        }
    };

    // ── Delete Handler ──
    const handleDeleteClick = (id: number) => {
        setDeleteTargetId(id);
        setDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (deleteTargetId === null) return;

        setDeleting(true);
        try {
            await api.delete(`/api/complaints/${deleteTargetId}`);
            toast.success("Complaint deleted successfully! 🗑️");
            fetchComplaints();
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to delete complaint");
        } finally {
            setDeleting(false);
            setDeleteModal(false);
            setDeleteTargetId(null);
        }
    };

    return (
        <div className="page-content" style={{ backgroundColor: "#f4f6f9", minHeight: "100vh", paddingTop: "80px" }}>
            <Container fluid>
                {/* ─── COMPLAINT FORM ─── */}
                {/* <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: "12px" }}>
                    <CardBody className="p-4">
                        <h5 className="fw-bold mb-4 text-secondary">New Complaint</h5>
                        <Form onSubmit={handleSubmit}>
                            <Row>
                                <Col lg={12}>
                                    <FormGroup className="mb-4">
                                        <Label for="subject" className="fw-medium">Subject</Label>
                                        <Input
                                            type="text"
                                            id="subject"
                                            name="subject"
                                            placeholder="Enter subject..."
                                            value={formData.subject}
                                            onChange={handleChange}
                                            className="py-2"
                                        />
                                    </FormGroup>
                                </Col>
                                <Col lg={12}>
                                    <FormGroup className="mb-4">
                                        <Label for="scheme_id" className="fw-medium">Scheme (Optional)</Label>
                                        <Input
                                            type="select"
                                            id="scheme_id"
                                            name="scheme_id"
                                            value={formData.scheme_id}
                                            onChange={handleChange}
                                            disabled={schemesLoading}
                                            className="py-2"
                                        >
                                            <option value="">-- Select Scheme --</option>
                                            {schemes.map((sch: any) => (
                                                <option key={sch.id} value={sch.id}>{sch.scheme_name ?? sch.name}</option>
                                            ))}
                                        </Input>
                                    </FormGroup>
                                </Col>
                                <Col lg={12}>
                                    <FormGroup className="mb-4">
                                        <Label for="phone" className="fw-medium">Phone Number</Label>
                                        <Input
                                            type="text"
                                            id="phone"
                                            name="phone"
                                            placeholder="Phone Number"
                                            value={formData.phone}
                                            onChange={(e) => {
                                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                                                handleChange(e);
                                            }}
                                            className="py-2"
                                            maxLength={10}
                                        />
                                    </FormGroup>
                                </Col>
                                <Col lg={12}>
                                    <FormGroup className="mb-4">
                                        <Label for="message" className="fw-medium">Message</Label>
                                        <Input
                                            type="textarea"
                                            id="message"
                                            name="message"
                                            rows={5}
                                            placeholder="Write your complaint here..."
                                            value={formData.message}
                                            onChange={handleChange}
                                            invalid={!!errors.message}
                                            className="py-2"
                                            style={{ minHeight: "120px", resize: "vertical" }}
                                        />
                                        <FormFeedback>{errors.message}</FormFeedback>
                                    </FormGroup>
                                </Col>
                                <Col lg={12} className="text-end">
                                    <Button 
                                        type="submit" 
                                        color="success" 
                                        className="px-5 py-2 fw-bold" 
                                        disabled={submitting}
                                    >
                                        {submitting ? <Spinner size="sm" className="me-2" /> : "મોકલો (Submit)"}
                                    </Button>
                                </Col>
                            </Row>
                        </Form>
                    </CardBody>
                </Card> */}

                {/* ─── COMPLAINT LIST TABLE ─── */}
                <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                    <CardBody className="p-4">
                        <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                            <h5 className="fw-bold mb-0 text-secondary">Complaint History</h5>
                        </div>
                        <div className="table-responsive">
                            <Table bordered hover className="align-middle bg-white-dark mb-0" style={{ fontSize: "0.9rem" }}>
                                <thead className="bg-light text-uppercase fw-bold text-muted small">
                                    <tr>
                                        <th style={{ width: "60px" }}>Sr.</th>
                                        <th style={{ width: "100px" }}>User</th>
                                        <th style={{ width: "150px" }}>Subject</th>
                                        <th>Message</th>
                                        <th style={{ width: "180px" }}>Time</th>
                                        <th style={{ width: "80px" }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={6} className="text-center py-4"><Spinner color="success" /></td></tr>
                                    ) : complaints.length === 0 ? (
                                        <tr><td colSpan={6} className="text-center py-4 text-muted">No complaints found</td></tr>
                                    ) : (
                                        complaints.map((c, idx) => (
                                            <tr key={c.id}>
                                                <td className="fw-bold text-center">{idx + 1}</td>
                                                <td className="fw-medium text-truncate" style={{ maxWidth: "120px" }}>{c.user_name}</td>
                                                <td className="fw-medium">{c.subject || "—"}</td>
                                                <td>
                                                    <div style={{ maxWidth: "400px", wordBreak: "break-word" }}>
                                                        {c.message}
                                                        {c.phone && <div className="text-muted small mt-1"><strong>Phone:</strong> {c.phone}</div>}
                                                    </div>
                                                </td>
                                                <td className="text-muted small">
                                                    {new Date(c.created_at).toLocaleString("en-IN", {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </td>
                                                <td>
                                                    <Button 
                                                        color="danger" 
                                                        size="sm" 
                                                        className="fw-bold"
                                                        onClick={() => handleDeleteClick(c.id)}
                                                    >
                                                        🗑️
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </Table>
                        </div>
                    </CardBody>
                </Card>
            </Container>

            {/* ─── DELETE CONFIRMATION MODAL ─── */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered>
                <ModalHeader toggle={() => setDeleteModal(false)} className="text-danger">
                    Delete Complaint
                </ModalHeader>
                <ModalBody>
                    <p>Are you sure you want to delete this complaint? This action cannot be undone.</p>
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={() => setDeleteModal(false)}>Cancel</Button>
                    <Button color="danger" onClick={confirmDelete} disabled={deleting}>
                        {deleting ? <Spinner size="sm" /> : "Delete"}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default Complaint;
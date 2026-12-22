import React, { useEffect, useState } from "react";
import {
    Card, CardBody, Container, Table,
    Input, Button, Badge, Modal, ModalHeader,
    ModalBody, Form, FormGroup, Label, Spinner
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const ManageMessages: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState<any[]>([]);
    const [filteredMessages, setFilteredMessages] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});
    const TEXT_LIMIT = 80;

    const [modalOpen, setModalOpen] = useState(false);
    const [editingMessage, setEditingMessage] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [messageToDelete, setMessageToDelete] = useState<any>(null);
    const [deleting, setDeleting] = useState(false);

    const [formData, setFormData] = useState({
        target_group: "",
        message: "",
    });
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const res = await api.get("/api/messages");
            const fetchedData = res?.data?.data || res?.data || [];
            setMessages(fetchedData);
            setFilteredMessages(fetchedData);
        } catch (error) {
            toast.error(t("message_save_failed"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const filtered = messages.filter((msg) =>
            msg.target_group?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            msg.message?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredMessages(filtered);
        setCurrentPage(1);
    }, [searchTerm, messages]);

    const totalPages = Math.ceil(filteredMessages.length / entriesPerPage);
    const paginatedMessages = filteredMessages.slice(
        (currentPage - 1) * entriesPerPage,
        currentPage * entriesPerPage
    );

    const toggleReadMore = (id: number) => {
        setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const openCreateModal = () => {
        setEditingMessage(null);
        setFormData({ target_group: "", message: "" });
        setFormErrors({});
        setModalOpen(true);
    };

    const openEditModal = (msg: any) => {
        setEditingMessage(msg);
        setFormData({ target_group: msg.target_group, message: msg.message });
        setFormErrors({});
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingMessage(null);
        setFormData({ target_group: "", message: "" });
        setFormErrors({});
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const validateForm = () => {
        const errors: Record<string, string> = {};
        if (!formData.target_group) errors.target_group = t("target_group_required");
        if (!formData.message.trim()) errors.message = t("message_required");
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            if (editingMessage) {
                await api.put(`/api/messages/${editingMessage.id}`, formData);
                toast.success(t("message_updated"));
            } else {
                await api.post("/api/messages", formData);
                toast.success(t("message_sent"));
            }
            closeModal();
            fetchMessages();
        } catch (err: any) {
            toast.error(err.response?.data?.message || t("message_save_failed"));
        } finally {
            setSubmitting(false);
        }
    };

    const initiateDelete = (msg: any) => {
        setMessageToDelete(msg);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!messageToDelete) return;

        setDeleting(true);
        try {
            await api.delete(`/api/messages/${messageToDelete.id}`);
            toast.success(t("message_deleted"));
            setDeleteModalOpen(false);
            setMessageToDelete(null);
            fetchMessages();
        } catch (err: any) {
            toast.error(err.response?.data?.message || t("delete_failed"));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="page-content" style={{ minHeight: "100vh", paddingTop: "80px" }}>
            <Container fluid>
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                    <h4 className="fw-bold text-dark mb-0">{t("manage_messages_title")}</h4>
                    <Button color="success" onClick={openCreateModal} className="fw-bold px-4 shadow-sm d-flex align-items-center gap-2">
                        <i className="ri-add-line fs-5"></i> {t("add_message")}
                    </Button>
                </div>

                <Card className="border-0 shadow-sm" style={{ borderRadius: "12px", overflow: "hidden" }}>
                    <CardBody className="p-4">
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                            <div className="d-flex align-items-center gap-2">
                                <span className="text-muted small fw-bold">{t("show")}</span>
                                <Input
                                    type="select"
                                    className="form-select-sm border-light shadow-none"
                                    style={{ width: "75px" }}
                                    value={entriesPerPage}
                                    onChange={(e) => setEntriesPerPage(Number(e.target.value))}
                                >
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </Input>
                                <span className="text-muted small fw-bold">{t("entries")}</span>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                                <Input
                                    type="text"
                                    placeholder={t("search_messages")}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ width: "280px", borderRadius: "8px" }}
                                    className="py-2 border-light shadow-none bg-light"
                                />
                            </div>
                        </div>

                        <div className="table-responsive">
                            <Table hover className="align-middle mb-0" style={{ fontSize: "0.95rem" }}>
                                <thead className="text-muted small text-uppercase" style={{ letterSpacing: "0.5px" }}>
                                    <tr>
                                        <th style={{ width: "60px", borderBottom: "none" }} className="py-3">{t("sr_no")}</th>
                                        <th style={{ width: "220px", borderBottom: "none" }} className="py-3">{t("target_group")}</th>
                                        <th style={{ borderBottom: "none" }} className="py-3">{t("message")}</th>
                                        <th style={{ width: "180px", borderBottom: "none" }} className="py-3">{t("created_at")}</th>
                                        <th style={{ width: "160px", borderBottom: "none" }} className="py-3 text-center">{t("actions")}</th>
                                    </tr>
                                </thead>
                                <tbody className="border-top-0">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-5">
                                                <Spinner color="primary" />
                                                <div className="text-muted mt-2 small">{t("loading_messages")}</div>
                                            </td>
                                        </tr>
                                    ) : paginatedMessages.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-5">
                                                <div className="text-muted mb-2"><i className="ri-inbox-2-line fs-1"></i></div>
                                                <h6 className="text-muted fw-medium">{t("no_messages_found")}</h6>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedMessages.map((msg, idx) => {
                                            const isExpanded = !!expandedRows[msg.id];
                                            const needsReadMore = msg.message?.length > TEXT_LIMIT;
                                            const displayMessage = (isExpanded || !needsReadMore)
                                                ? msg.message
                                                : `${msg.message.substring(0, TEXT_LIMIT)}...`;

                                            return (
                                                <tr key={msg.id} className="border-bottom">
                                                    <td className="fw-bold text-muted">
                                                        {(currentPage - 1) * entriesPerPage + idx + 1}
                                                    </td>
                                                    <td>
                                                        <Badge color="info" className="fw-medium px-3 py-2 bg-info bg-opacity-10 text-info border border-info border-opacity-25" style={{ borderRadius: "6px" }}>
                                                            {msg.target_group}
                                                        </Badge>
                                                    </td>
                                                    <td>
                                                        <div style={{ maxWidth: "450px", whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: "1.5" }} className="text-dark">
                                                            {displayMessage}
                                                            {needsReadMore && (
                                                                <span
                                                                    onClick={() => toggleReadMore(msg.id)}
                                                                    className="text-primary fw-bold ms-1"
                                                                    style={{ cursor: "pointer", fontSize: "0.85rem" }}
                                                                >
                                                                    {isExpanded ? t("read_less") : t("read_more")}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="d-flex flex-column">
                                                            <span className="text-dark fw-medium">
                                                                {new Date(msg.created_at).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}
                                                            </span>
                                                            <span className="text-muted small">
                                                                {new Date(msg.created_at).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="d-flex justify-content-center gap-2">
                                                            <Button
                                                                color="soft-primary"
                                                                size="sm"
                                                                onClick={() => openEditModal(msg)}
                                                                style={{ borderRadius: "6px" }}
                                                                className="px-3 border-0 shadow-none"
                                                            >
                                                                <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                            </Button>
                                                            <Button
                                                                color="soft-danger"
                                                                size="sm"
                                                                onClick={() => initiateDelete(msg)}
                                                                style={{ borderRadius: "6px" }}
                                                                className="px-3 border-0 shadow-none"
                                                            >
                                                                <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </Table>
                        </div>

                        {totalPages > 1 && (
                            <div className="d-flex justify-content-between align-items-center mt-4 border-top pt-3">
                                <div className="text-muted small">
                                    {t("showing_entries", {
                                        first: (currentPage - 1) * entriesPerPage + 1,
                                        last: Math.min(currentPage * entriesPerPage, filteredMessages.length),
                                        total: filteredMessages.length
                                    })}
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <Button
                                        color="light"
                                        size="sm"
                                        className="shadow-none border-light px-3"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    >
                                        {t("previous")}
                                    </Button>
                                    <span className="fw-bold text-primary small px-2">
                                        {t("page_of", { current: currentPage, total: totalPages })}
                                    </span>
                                    <Button
                                        color="light"
                                        size="sm"
                                        className="shadow-none border-light px-3"
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    >
                                        {t("next")}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardBody>
                </Card>
            </Container>

            {/* ─── Compose / Edit Message Modal ─── */}
            <Modal isOpen={modalOpen} toggle={closeModal} size="lg" centered backdrop="static">
                <ModalHeader toggle={closeModal} className="fw-bold border-bottom-0 pb-0 pt-4 px-4">
                    <h5 className="mb-0 fw-bold">{editingMessage ? t("edit_message") : t("compose_new_message")}</h5>
                </ModalHeader>
                <ModalBody className="p-4">
                    <Form onSubmit={handleSubmit}>
                        <FormGroup className="mb-4">
                            <Label for="target_group" className="fw-medium text-secondary mb-2">
                                {t("target_group_label")} <span className="text-danger">*</span>
                            </Label>
                            <Input
                                type="select"
                                id="target_group"
                                name="target_group"
                                value={formData.target_group}
                                onChange={handleChange}
                                invalid={!!formErrors.target_group}
                                className="py-2 shadow-none border-light bg-light"
                                style={{ borderRadius: "8px" }}
                            >
                                <option value="">{t("select_target_group")}</option>
                                <option value="All Main Agents">{t("all_main_agents")}</option>
                                <option value="Paid Customers Only">{t("paid_customers_only")}</option>
                                <option value="Deposit Message">Deposit Message</option>
                                <option value="Ticket Notice">Ticket Notice</option>
                                <option value="Ledger Notice">Ledger Notice</option>
                            </Input>
                            {formErrors.target_group && (
                                <div className="text-danger small mt-1 fw-medium">{formErrors.target_group}</div>
                            )}
                        </FormGroup>

                        <FormGroup className="mb-4">
                            <Label for="message" className="fw-medium text-secondary mb-2">
                                {t("message_label")} <span className="text-danger">*</span>
                            </Label>
                            <Input
                                type="textarea"
                                id="message"
                                name="message"
                                rows={6}
                                placeholder={t("message_placeholder")}
                                value={formData.message}
                                onChange={handleChange}
                                invalid={!!formErrors.message}
                                className="py-3 shadow-none border-light bg-light"
                                style={{ minHeight: "150px", resize: "vertical", borderRadius: "8px" }}
                            />
                            {formErrors.message && (
                                <div className="text-danger small mt-1 fw-medium">{formErrors.message}</div>
                            )}
                        </FormGroup>

                        <div className="d-flex justify-content-end gap-3 mt-5 pt-3 border-top">
                            <Button type="button" color="light" onClick={closeModal} className="px-4 fw-medium shadow-none border-0 text-muted hover-dark">
                                {t("cancel")}
                            </Button>
                            <Button type="submit" color="success" className="fw-bold px-5 shadow-sm" disabled={submitting} style={{ borderRadius: "6px" }}>
                                {submitting ? <Spinner size="sm" /> : (editingMessage ? t("update_message") : t("send_message"))}
                            </Button>
                        </div>
                    </Form>
                </ModalBody>
            </Modal>

            {/* ─── Confirm Delete Modal ─── */}
            <Modal isOpen={deleteModalOpen} toggle={() => setDeleteModalOpen(false)} centered className="modal-sm">
                <ModalHeader
                    toggle={() => setDeleteModalOpen(false)}
                    className="border-bottom-0 pb-0"
                    close={<button className="btn-close shadow-none" onClick={() => setDeleteModalOpen(false)}></button>}
                >
                    <span className="text-danger fw-bold d-flex align-items-center gap-2">
                        <i className="ri-error-warning-fill fs-5"></i> {t("confirm_delete")}
                    </span>
                </ModalHeader>
                <ModalBody className="text-center pt-0 px-4 pb-4">
                    <div className="mb-4 mt-2">
                        <div className="d-inline-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger rounded-circle" style={{ width: '85px', height: '85px' }}>
                            <i className="ri-delete-bin-line" style={{ fontSize: '45px' }}></i>
                        </div>
                    </div>
                    <h5 className="fw-bold mb-2 text-dark">{t("delete_message_confirm")}</h5>
                    <p className="text-muted mb-1" style={{ fontSize: "0.95rem" }}>
                        {t("delete_message_text", { target: messageToDelete?.target_group })}
                    </p>
                    <p className="text-muted small mb-4">
                        {t("delete_warning")}
                    </p>
                    <div className="d-flex justify-content-center gap-3">
                        <Button
                            color="danger"
                            className="fw-bold px-4 d-flex align-items-center justify-content-center gap-2 shadow-sm"
                            onClick={confirmDelete}
                            disabled={deleting}
                            style={{ minWidth: "120px" }}
                        >
                            {deleting ? <Spinner size="sm" /> : <><i className="ri-delete-bin-line"></i> {t("yes_delete")}</>}
                        </Button>
                        <Button
                            color="light"
                            className="fw-bold px-4 shadow-none text-dark border"
                            onClick={() => setDeleteModalOpen(false)}
                            disabled={deleting}
                        >
                            {t("cancel")}
                        </Button>
                    </div>
                </ModalBody>
            </Modal>
        </div>
    );
};

export default ManageMessages;
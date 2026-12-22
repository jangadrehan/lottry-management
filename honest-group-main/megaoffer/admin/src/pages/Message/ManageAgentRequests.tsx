import React, { useEffect, useState } from "react";
import {
    Card, CardBody, Container, Table,
    Input, Button, Badge, Modal, ModalHeader,
    ModalBody, Spinner, UncontrolledDropdown, DropdownToggle, DropdownMenu, DropdownItem
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper"; // Adjust path if needed
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

interface AgentRequest {
    id: number;
    name: string;
    mobile: string;
    gam: string;
    taluka: string;
    district: string;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
}

const ManageAgentRequests: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(false);
    const [requests, setRequests] = useState<AgentRequest[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<AgentRequest[]>([]);
    
    const [searchTerm, setSearchTerm] = useState("");
    const [entriesPerPage, setEntriesPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);

    // ── Delete Modal States ──
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [requestToDelete, setRequestToDelete] = useState<AgentRequest | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [statusUpdating, setStatusUpdating] = useState<number | null>(null);

    // ── Fetch Requests ──
    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await api.get("/api/admin/agent-requests");
            const fetchedData = res?.data?.data || res?.data || [];
            setRequests(fetchedData);
            setFilteredRequests(fetchedData);
        } catch (error) {
            toast.error("Failed to load agent requests.");
        } finally {
            setLoading(false);
        }
    };

    // ── Search & Pagination ──
    useEffect(() => {
        const filtered = requests.filter((req) =>
            req.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.mobile?.includes(searchTerm) ||
            req.gam?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.district?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredRequests(filtered);
        setCurrentPage(1);
    }, [searchTerm, requests]);

    const totalPages = Math.ceil(filteredRequests.length / entriesPerPage);
    const paginatedRequests = filteredRequests.slice(
        (currentPage - 1) * entriesPerPage,
        currentPage * entriesPerPage
    );

    // ── Update Status Handler ──
    const handleStatusUpdate = async (id: number, newStatus: string) => {
        setStatusUpdating(id);
        try {
            await api.put(`/api/admin/agent-requests/${id}/status`, { status: newStatus });
            toast.success(`Status updated to ${newStatus.toUpperCase()} ✅`);
            fetchRequests(); // Refresh the list
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to update status");
        } finally {
            setStatusUpdating(null);
        }
    };

    // ── Delete Handlers ──
    const initiateDelete = (req: AgentRequest) => {
        setRequestToDelete(req);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!requestToDelete) return;

        setDeleting(true);
        try {
            await api.delete(`/api/admin/agent-requests/${requestToDelete.id}`);
            toast.success("Request deleted successfully! 🗑️");
            setDeleteModalOpen(false);
            setRequestToDelete(null);
            fetchRequests();
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to delete request");
        } finally {
            setDeleting(false);
        }
    };

    // ── Helper for Status Badges ──
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return <Badge color="success" className="px-3 py-2 bg-success bg-opacity-10 text-success border border-success border-opacity-25" style={{ borderRadius: "6px" }}>Approved</Badge>;
            case 'rejected':
                return <Badge color="danger" className="px-3 py-2 bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25" style={{ borderRadius: "6px" }}>Rejected</Badge>;
            default:
                return <Badge color="warning" className="px-3 py-2 bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25" style={{ borderRadius: "6px" }}>Pending</Badge>;
        }
    };

    return (
        <div className="page-content" style={{ minHeight: "100vh", paddingTop: "80px" }}>
            <Container fluid>
                {/* ─── Header ─── */}
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                    <h4 className="fw-bold text-dark mb-0">એજન્ટની અરજીઓ (Agent Requests)</h4>
                </div>

                {/* ─── Main Card ─── */}
                <Card className="border-0 shadow-sm" style={{ borderRadius: "12px", overflow: "hidden" }}>
                    <CardBody className="p-4">
                        {/* Table Controls */}
                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
                            <div className="d-flex align-items-center gap-2">
                                <span className="text-muted small fw-bold">Show</span>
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
                                <span className="text-muted small fw-bold">entries</span>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                                <Input
                                    type="text"
                                    placeholder="Search name, mobile, location..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ width: "280px", borderRadius: "8px" }}
                                    className="py-2 border-light shadow-none bg-light"
                                />
                            </div>
                        </div>

                        {/* Table */}
                        <div className="table-responsive">
                            <Table hover className="align-middle mb-0" style={{ fontSize: "0.95rem" }}>
                                <thead className="text-muted small text-uppercase" style={{ letterSpacing: "0.5px" }}>
                                    <tr>
                                        <th style={{ width: "60px", borderBottom: "none" }} className="py-3">Sr. No.</th>
                                        <th style={{ borderBottom: "none" }} className="py-3">Applicant Details</th>
                                        <th style={{ borderBottom: "none" }} className="py-3">Location</th>
                                        <th style={{ borderBottom: "none" }} className="py-3">Date</th>
                                        <th style={{ width: "120px", borderBottom: "none" }} className="py-3">Status</th>
                                        <th style={{ width: "160px", borderBottom: "none" }} className="py-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="border-top-0">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-5">
                                                <Spinner color="primary" />
                                                <div className="text-muted mt-2 small">Loading requests...</div>
                                            </td>
                                        </tr>
                                    ) : paginatedRequests.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-5">
                                                <div className="text-muted mb-2"><i className="ri-inbox-2-line fs-1"></i></div>
                                                <h6 className="text-muted fw-medium">No agent requests found</h6>
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedRequests.map((req, idx) => (
                                            <tr key={req.id} className="border-bottom">
                                                <td className="fw-bold text-muted">
                                                    {(currentPage - 1) * entriesPerPage + idx + 1}
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column">
                                                        <span className="text-dark fw-bold">{req.name}</span>
                                                        <span className="text-muted small"><i className="ri-phone-line me-1"></i>{req.mobile}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column">
                                                        <span className="text-dark fw-medium">{req.gam}</span>
                                                        <span className="text-muted small">{req.taluka}, {req.district}</span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column">
                                                        <span className="text-dark fw-medium">
                                                            {new Date(req.created_at).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}
                                                        </span>
                                                        <span className="text-muted small">
                                                            {new Date(req.created_at).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    {statusUpdating === req.id ? <Spinner size="sm" color="primary" /> : getStatusBadge(req.status)}
                                                </td>
                                                <td>
                                                    <div className="d-flex justify-content-center gap-2">
                                                        <UncontrolledDropdown direction="start">
                                                            <DropdownToggle
                                                                color="soft-primary"
                                                                size="sm"
                                                                className="px-3 border-0 shadow-none d-flex align-items-center"
                                                                style={{ borderRadius: "6px" }}
                                                                disabled={statusUpdating === req.id}
                                                            >
                                                                <i className="ri-settings-4-line me-1"></i> Action
                                                            </DropdownToggle>
                                                            <DropdownMenu className="shadow-lg border-0" style={{ borderRadius: "8px" }}>
                                                                <DropdownItem onClick={() => handleStatusUpdate(req.id, 'approved')} className="text-success fw-medium">
                                                                    <i className="ri-check-line me-2 align-middle"></i> Approve
                                                                </DropdownItem>
                                                                <DropdownItem onClick={() => handleStatusUpdate(req.id, 'rejected')} className="text-danger fw-medium">
                                                                    <i className="ri-close-line me-2 align-middle"></i> Reject
                                                                </DropdownItem>
                                                                <DropdownItem divider />
                                                                <DropdownItem onClick={() => handleStatusUpdate(req.id, 'pending')} className="text-warning fw-medium">
                                                                    <i className="ri-time-line me-2 align-middle"></i> Mark Pending
                                                                </DropdownItem>
                                                            </DropdownMenu>
                                                        </UncontrolledDropdown>

                                                        <Button
                                                            color="soft-danger"
                                                            size="sm"
                                                            onClick={() => initiateDelete(req)}
                                                            style={{ borderRadius: "6px" }}
                                                            className="px-2 border-0 shadow-none"
                                                            title="Delete Request"
                                                        >
                                                            <i className="ri-delete-bin-line"></i>
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="d-flex justify-content-between align-items-center mt-4 border-top pt-3">
                                <div className="text-muted small">
                                    Showing {(currentPage - 1) * entriesPerPage + 1} to {Math.min(currentPage * entriesPerPage, filteredRequests.length)} of {filteredRequests.length} entries
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <Button
                                        color="light" size="sm" className="shadow-none border-light px-3"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    >
                                        Previous
                                    </Button>
                                    <span className="fw-bold text-primary small px-2">
                                        Page {currentPage} of {totalPages}
                                    </span>
                                    <Button
                                        color="light" size="sm" className="shadow-none border-light px-3"
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardBody>
                </Card>
            </Container>

            {/* ─── Confirm Delete Modal ─── */}
            <Modal isOpen={deleteModalOpen} toggle={() => setDeleteModalOpen(false)} centered className="modal-sm">
                <ModalHeader
                    toggle={() => setDeleteModalOpen(false)}
                    className="border-bottom-0 pb-0"
                    close={<button className="btn-close shadow-none" onClick={() => setDeleteModalOpen(false)}></button>}
                >
                    <span className="text-danger fw-bold d-flex align-items-center gap-2">
                        <i className="ri-error-warning-fill fs-5"></i> Confirm Delete
                    </span>
                </ModalHeader>
                <ModalBody className="text-center pt-0 px-4 pb-4">
                    <div className="mb-4 mt-2">
                        <div className="d-inline-flex align-items-center justify-content-center bg-danger bg-opacity-10 text-danger rounded-circle" style={{ width: '85px', height: '85px' }}>
                            <i className="ri-delete-bin-line" style={{ fontSize: '45px' }}></i>
                        </div>
                    </div>
                    <h5 className="fw-bold mb-2 text-dark">Delete Request?</h5>
                    <p className="text-muted mb-1" style={{ fontSize: "0.95rem" }}>
                        You are about to delete the request from <span className="text-danger fw-bold">{requestToDelete?.name}</span>.
                    </p>
                    <p className="text-muted small mb-4">
                        This action cannot be undone.
                    </p>
                    <div className="d-flex justify-content-center gap-3">
                        <Button
                            color="danger"
                            className="fw-bold px-4 d-flex align-items-center justify-content-center gap-2 shadow-sm"
                            onClick={confirmDelete}
                            disabled={deleting}
                            style={{ minWidth: "120px" }}
                        >
                            {deleting ? <Spinner size="sm" /> : <><i className="ri-delete-bin-line"></i> Yes, Delete</>}
                        </Button>
                        <Button
                            color="light"
                            className="fw-bold px-4 shadow-none text-dark border"
                            onClick={() => setDeleteModalOpen(false)}
                            disabled={deleting}
                        >
                            Cancel
                        </Button>
                    </div>
                </ModalBody>
            </Modal>
        </div>
    );
};

export default ManageAgentRequests;
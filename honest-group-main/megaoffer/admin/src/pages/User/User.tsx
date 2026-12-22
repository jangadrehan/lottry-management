import React, { useEffect, useState, useCallback, useMemo } from "react";
import { APIClient } from "../../helpers/api_helper";
import {
    Card, CardBody, Col, Container, Row, Table, Badge,
    Spinner, Button, Modal, ModalHeader, ModalBody, ModalFooter, Input,
} from "reactstrap";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string | null;
    phone: number;
    created_at?: string;
    deleted_at?: string | null; // ✅ soft delete field
}

/* ================= AVATAR COMPONENT ================= */
const UserAvatar: React.FC<{ user: User; size?: number; isDeleted?: boolean }> = ({ user, size = 36, isDeleted = false }) => {
    const avatarUrl = user.avatar ? `${STORAGE_URL}/${user.avatar}` : null;
    const initials = user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    const colors = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#db2777", "#2563eb"];
    const color = isDeleted ? "#9ca3af" : colors[user.id % colors.length]; // ✅ grey if deleted

    if (avatarUrl) {
        return (
            <img src={avatarUrl} alt={user.name}
                style={{
                    width: size, height: size, borderRadius: "50%", objectFit: "cover",
                    border: "2px solid #e5e7eb",
                    filter: isDeleted ? "grayscale(100%) opacity(0.5)" : "none", // ✅ greyscale
                }}
            />
        );
    }
    return (
        <div style={{
            width: size, height: size, borderRadius: "50%",
            background: color, color: "#fff",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontWeight: 700, fontSize: size * 0.38, flexShrink: 0,
            opacity: isDeleted ? 0.5 : 1, // ✅ dim if deleted
        }}>
            {initials}
        </div>
    );
};

/* ================= MAIN COMPONENT ================= */
const UsersList: React.FC = () => {
    const [data, setData] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [showDeleted, setShowDeleted] = useState(false); // ✅ toggle
    const [restoring, setRestoring] = useState<number | null>(null); // ✅ restore loading
    const itemsPerPage = 10;

    const [viewModal, setViewModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [selectedUserSrNo, setSelectedUserSrNo] = useState<number>(0);
    const [viewLoading, setViewLoading] = useState(false);
    const [lightboxImg, setLightboxImg] = useState<string | null>(null);

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleteTargetName, setDeleteTargetName] = useState<string>("");
    const [deleting, setDeleting] = useState(false);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    // ✅ Hard Delete States
    const [hardDeleteModal, setHardDeleteModal] = useState(false);
    const [hardDeleteTargetId, setHardDeleteTargetId] = useState<number | null>(null);
    const [hardDeleteTargetName, setHardDeleteTargetName] = useState<string>("");
    const [hardDeleting, setHardDeleting] = useState(false);

    /* ================= FETCH DATA ================= */
    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            const url = showDeleted
                ? "/api/admin/catalog/users?trashed=1"
                : "/api/admin/catalog/users";
            const res: any = await api.get(url);
            const fetchedData = res?.data || res;
            setData(Array.isArray(fetchedData) ? fetchedData : []);
        } catch {
            toast.error("Failed to load users.");
        } finally {
            setLoading(false);
        }
    }, [showDeleted]);

    useEffect(() => {
        fetchUsers();
        setSelectedIds([]);
        setCurrentPage(1);
    }, [fetchUsers]);

    /* ================= FILTER ================= */
    const filteredData = useMemo(() => {
        if (!search) return data;
        const q = search.toLowerCase();
        return data.filter((item) =>
            item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q)
        );
    }, [data, search]);

    /* ================= SELECT ================= */
    const toggleSelectAll = (e: any) => {
        setSelectedIds(e.target.checked && filteredData.length > 0 ? filteredData.map((i) => i.id) : []);
    };
    const toggleSelectOne = (id: number) => {
        setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    };

    /* ================= EXPORT ================= */
    const exportToExcel = () => {
        const rows = filteredData.map((item, i) => ({
            "No.": i + 1, "Name": item.name, "Email": item.email,
            "Phone": item.phone || "-",
            "Joined": item.created_at ? new Date(item.created_at).toLocaleDateString("en-IN") : "-",
            "Status": item.deleted_at ? "Deleted" : "Active",
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Users");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), "Users_List.xlsx");
        toast.success("Excel exported");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Users List", 14, 15);
        autoTable(doc, {
            startY: 20,
            head: [["No.", "Name", "Email", "Phone", "Joined"]],
            body: filteredData.map((item, i) => [
                i + 1, item.name, item.email,
                item.phone || "-",
                item.created_at ? new Date(item.created_at).toLocaleDateString("en-IN") : "-"
            ]),
        });
        doc.save("Users_List.pdf");
        toast.success("PDF exported");
    };

    /* ================= DELETE (Soft) ================= */
    const confirmDelete = (id: number, name: string) => {
        setDeleteTargetId(id); setDeleteTargetName(name); setDeleteModal(true);
    };

    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/catalog/users/${deleteTargetId}`);
            toast.success("User deleted successfully.");
            setData((prev) => prev.filter((item) => item.id !== deleteTargetId));
            setSelectedIds((prev) => prev.filter((id) => id !== deleteTargetId));
        } catch { toast.error("Failed to delete."); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); setDeleteTargetName(""); }
    };

    const confirmBulkDelete = () => setBulkDeleteModal(true);

    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/catalog/users/${id}`)));
            toast.success("Bulk delete successful.");
            setData((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
            setSelectedIds([]);
        } catch { toast.error("Bulk delete failed."); fetchUsers(); }
        finally { setBulkDeleting(false); setBulkDeleteModal(false); }
    };

    /* ================= RESTORE ================= */
    const handleRestore = async (id: number) => {
        try {
            setRestoring(id);
            await api.post(`/api/admin/catalog/users/${id}/restore`);
            toast.success("User restored successfully.");
            setData((prev) => prev.filter((item) => item.id !== id));
        } catch { toast.error("Failed to restore."); }
        finally { setRestoring(null); }
    };

    /* ================= DELETE (Hard / Permanent) ================= */
    const confirmHardDelete = (id: number, name: string) => {
        setHardDeleteTargetId(id); setHardDeleteTargetName(name); setHardDeleteModal(true);
    };

    const handleConfirmedHardDelete = async () => {
        if (!hardDeleteTargetId) return;
        try {
            setHardDeleting(true);
            // ✅ Force delete endpoint - adjust if your backend route differs
            await api.delete(`/api/admin/catalog/users/${hardDeleteTargetId}/force-delete`);
            toast.success("User permanently deleted.");
            setData((prev) => prev.filter((item) => item.id !== hardDeleteTargetId));
        } catch { toast.error("Failed to permanently delete."); }
        finally { setHardDeleting(false); setHardDeleteModal(false); setHardDeleteTargetId(null); setHardDeleteTargetName(""); }
    };

    /* ================= VIEW ================= */
    const viewUser = async (id: number, srNo: number) => {
        try {
            setViewLoading(true); setSelectedUserSrNo(srNo);
            const res: any = await api.get(`/api/admin/catalog/users/${id}`);
            setSelectedUser(res?.data || res);
            setViewModal(true);
        } catch { toast.error("Failed to fetch user details."); }
        finally { setViewLoading(false); }
    };

    /* ================= PAGINATION ================= */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    /* ================= RENDER ================= */
    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardBody>
                                {/* ── HEADER ── */}
                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0">{showDeleted ? "Deleted Users" : "Users"}</h4>
                                        <Badge color={showDeleted ? "danger" : "info"} pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            Total: {filteredData.length}
                                        </Badge>
                                    </div>
                                    <div className="d-flex flex-wrap gap-2 align-items-center">
                                        <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-excel-2-line align-bottom me-1"></i> Excel
                                        </Button>
                                        <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-pdf-line align-bottom me-1"></i> PDF
                                        </Button>

                                        {/* ✅ Toggle Active / Deleted */}
                                        <Button
                                            color={showDeleted ? "warning" : "secondary"}
                                            outline size="sm" className="px-3 py-2"
                                            style={{ fontSize: "15px" }}
                                            onClick={() => { setShowDeleted((p) => !p); setSearch(""); }}
                                        >
                                            <i className={`ri-${showDeleted ? "user-line" : "delete-bin-line"} align-bottom me-1`}></i>
                                            {showDeleted ? "Active Users" : "Deleted Users"}
                                        </Button>

                                        {selectedIds.length > 0 && !showDeleted && (
                                            <Button color="danger" size="sm" className="px-3 py-2" disabled={bulkDeleting} onClick={confirmBulkDelete} style={{ fontSize: "15px" }}>
                                                {bulkDeleting ? <><Spinner size="sm" className="me-1" /> Deleting...</> : <><i className="ri-delete-bin-line align-bottom me-1"></i> Delete ({selectedIds.length})</>}
                                            </Button>
                                        )}
                                        <Input type="text" placeholder="Search users..." value={search}
                                            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                            style={{ width: "300px", height: "42px" }}
                                        />
                                    </div>
                                </div>

                                {/* ── TABLE ── */}
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="table-nowrap align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        {!showDeleted && (
                                                            <th style={{ width: "40px" }}>
                                                                <Input type="checkbox" onChange={toggleSelectAll}
                                                                    checked={selectedIds.length === filteredData.length && filteredData.length > 0}
                                                                />
                                                            </th>
                                                        )}
                                                        <th>Sr. No.</th>
                                                        <th>User</th>
                                                        <th>Email</th>
                                                        <th>Mobile No.</th> {/* ✅ Added Mobile No. Column Header */}
                                                        <th>Joined</th>
                                                        {showDeleted && <th>Deleted At</th>}
                                                        <th className="text-end" style={{ paddingRight: "30px" }}>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? currentItems.map((item, index) => {
                                                        const isDeleted = !!item.deleted_at;
                                                        return (
                                                            <tr key={item.id} style={{
                                                                // ✅ Deleted row = grey background (works in light & dark mode)
                                                                background: isDeleted ? "var(--bs-secondary-bg, #f3f4f6)" : undefined,
                                                                opacity: isDeleted ? 0.65 : 1,
                                                                transition: "all 0.2s",
                                                            }}>
                                                                {!showDeleted && (
                                                                    <td>
                                                                        <Input type="checkbox" checked={selectedIds.includes(item.id)}
                                                                            onChange={() => toggleSelectOne(item.id)}
                                                                        />
                                                                    </td>
                                                                )}
                                                                <td>{indexOfFirst + index + 1}</td>
                                                                <td>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <UserAvatar user={item} size={36} isDeleted={isDeleted} />
                                                                        <strong style={{ color: isDeleted ? "#9ca3af" : undefined }}>
                                                                            {item.name}
                                                                            {isDeleted && (
                                                                                <Badge color="danger" className="ms-2" style={{ fontSize: "10px" }}>Deleted</Badge>
                                                                            )}
                                                                        </strong>
                                                                    </div>
                                                                </td>
                                                                <td><small className="text-muted">{item.email}</small></td>
                                                                <td><small className="text-muted">{item.phone ? item.phone : "—"}</small></td> {/* ✅ Added Mobile No. Data */}
                                                                <td>
                                                                    <small className="text-muted">
                                                                        {item.created_at
                                                                            ? new Date(item.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                                                                            : "—"}
                                                                    </small>
                                                                </td>
                                                                {showDeleted && (
                                                                    <td>
                                                                        <small className="text-danger">
                                                                            {item.deleted_at
                                                                                ? new Date(item.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                                                                                : "—"}
                                                                        </small>
                                                                    </td>
                                                                )}
                                                                <td className="text-end">
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        {!showDeleted ? (
                                                                            <>
                                                                                <Button color="soft-info" size="sm" onClick={() => viewUser(item.id, indexOfFirst + index + 1)}>
                                                                                    <i className="ri-eye-line me-1"></i>View
                                                                                </Button>
                                                                                <Button color="soft-danger" size="sm" onClick={() => confirmDelete(item.id, item.name)}>
                                                                                    <i className="ri-delete-bin-line me-1"></i>Delete
                                                                                </Button>
                                                                            </>
                                                                        ) : (
                                                                            // ✅ Restore & Permanent Delete buttons
                                                                            <>
                                                                                <Button
                                                                                    color="soft-success"
                                                                                    size="sm"
                                                                                    disabled={restoring === item.id || hardDeleting}
                                                                                    onClick={() => handleRestore(item.id)}
                                                                                >
                                                                                    {restoring === item.id
                                                                                        ? <><Spinner size="sm" className="me-1" />Restoring...</>
                                                                                        : <><i className="ri-refresh-line me-1"></i>Restore</>
                                                                                    }
                                                                                </Button>

                                                                                <Button
                                                                                    color="danger"
                                                                                    size="sm"
                                                                                    disabled={restoring === item.id || hardDeleting}
                                                                                    onClick={() => confirmHardDelete(item.id, item.name)}
                                                                                >
                                                                                    <i className="ri-delete-bin-fill me-1"></i>Permanent Delete
                                                                                </Button>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    }) : (
                                                        <tr>
                                                            <td colSpan={showDeleted ? 7 : 8} className="text-center py-5"> {/* ✅ Updated colSpan */}
                                                                <div className="text-muted">
                                                                    <i className="ri-user-line" style={{ fontSize: "40px", opacity: 0.3 }}></i>
                                                                    <p className="mt-2 mb-0">{showDeleted ? "No deleted users found." : "No users found."}</p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* ── PAGINATION ── */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    Showing <b>{indexOfFirst + 1}</b> to{" "}
                                                    <b>{Math.min(indexOfLast, filteredData.length)}</b> of{" "}
                                                    <b>{filteredData.length}</b> entries
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>Previous</button>
                                                    </li>
                                                    {(() => {
                                                        const maxVisiblePages = 10;
                                                        const startPage = Math.floor((currentPage - 1) / maxVisiblePages) * maxVisiblePages + 1;
                                                        const endPage = Math.min(startPage + maxVisiblePages - 1, totalPages);
                                                        return Array.from({ length: endPage - startPage + 1 }, (_, i) => {
                                                            const page = startPage + i;
                                                            return (
                                                                <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                                                                    <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
                                                                </li>
                                                            );
                                                        });
                                                    })()}
                                                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>Next</button>
                                                    </li>
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* ── VIEW MODAL ── */}
                                <Modal isOpen={viewModal} toggle={() => setViewModal(false)} centered size="md">
                                    <ModalHeader toggle={() => setViewModal(false)}>User Details</ModalHeader>
                                    <ModalBody>
                                        {viewLoading ? (
                                            <div className="text-center py-4"><Spinner /></div>
                                        ) : selectedUser ? (
                                            <>
                                                <div className="text-center mb-4">
                                                    <UserAvatar user={selectedUser} size={80} isDeleted={!!selectedUser.deleted_at} />
                                                    <h5 className="fw-bold mt-3 mb-1">{selectedUser.name}</h5>
                                                    <small className="text-muted">{selectedUser.email}</small>
                                                    {selectedUser.deleted_at && (
                                                        <div className="mt-1">
                                                            <Badge color="danger">Account Deleted</Badge>
                                                        </div>
                                                    )}
                                                    {selectedUser.phone && (
                                                        <div>
                                                            <small className="text-muted">
                                                                <i className="ri-phone-line me-1"></i>{selectedUser.phone}
                                                            </small>
                                                        </div>
                                                    )}
                                                </div>
                                                <Table bordered responsive className="mb-0">
                                                    <tbody>
                                                        <tr><th style={{ width: "40%" }}>Sr. No.</th><td>{selectedUserSrNo}</td></tr>
                                                        <tr><th>Full Name</th><td>{selectedUser.name}</td></tr>
                                                        <tr><th>Email</th><td>{selectedUser.email}</td></tr>
                                                        <tr>
                                                            <th>Phone</th>
                                                            <td>
                                                                {selectedUser.phone
                                                                    ? <a href={`tel:${selectedUser.phone}`} className="text-decoration-none">{selectedUser.phone}</a>
                                                                    : <span className="text-muted">—</span>}
                                                            </td>
                                                        </tr>
                                                        {selectedUser.created_at && (
                                                            <tr>
                                                                <th>Joined</th>
                                                                <td>{new Date(selectedUser.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td>
                                                            </tr>
                                                        )}
                                                        {selectedUser.deleted_at && (
                                                            <tr>
                                                                <th className="text-danger">Deleted At</th>
                                                                <td className="text-danger">{new Date(selectedUser.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </Table>
                                            </>
                                        ) : <p className="text-center">No user data found</p>}
                                    </ModalBody>
                                    <ModalFooter>
                                        <Button color="secondary" onClick={() => setViewModal(false)}>Close</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── DELETE MODAL (Soft Delete) ── */}
                                <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>Confirm Delete</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">Delete User?</h5>
                                        {deleteTargetName && <p className="mb-2">You are about to delete <strong className="text-danger">{deleteTargetName}</strong>.</p>}
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>Data will be kept safely. You can restore it later.</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px" }}>
                                            {deleting ? <><Spinner size="sm" className="me-1" />Deleting...</> : <><i className="ri-delete-bin-line me-1"></i>Yes, Delete</>}
                                        </Button>
                                        <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: "90px" }}>Cancel</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── HARD DELETE MODAL (Permanent) ── */}
                                <Modal isOpen={hardDeleteModal} toggle={() => setHardDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setHardDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>Permanent Delete</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-fill text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">Are you sure?</h5>
                                        {hardDeleteTargetName && <p className="mb-2">You are about to permanently delete <strong className="text-danger">{hardDeleteTargetName}</strong>.</p>}
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>This action cannot be undone!</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={hardDeleting} onClick={handleConfirmedHardDelete} style={{ minWidth: "130px" }}>
                                            {hardDeleting ? <><Spinner size="sm" className="me-1" />Deleting...</> : <><i className="ri-delete-bin-fill me-1"></i>Permanently Delete</>}
                                        </Button>
                                        <Button color="light" onClick={() => setHardDeleteModal(false)} style={{ minWidth: "90px" }}>Cancel</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── BULK DELETE MODAL ── */}
                                <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>Confirm Bulk Delete</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">Delete {selectedIds.length} Users?</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>Data will be kept safely. You can restore them later.</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>
                                            {bulkDeleting ? <><Spinner size="sm" className="me-1" />Deleting...</> : <><i className="ri-delete-bin-line me-1"></i>Yes, Delete All</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: "90px" }}>Cancel</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── LIGHTBOX ── */}
                                {lightboxImg && (
                                    <div onClick={() => setLightboxImg(null)}
                                        style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "zoom-out" }}>
                                        <img src={lightboxImg} alt="Avatar" style={{ maxWidth: "90vw", maxHeight: "90vh", borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,0.6)" }} />
                                        <span style={{ position: "absolute", top: "20px", right: "28px", color: "#fff", fontSize: "28px", cursor: "pointer" }}>✕</span>
                                    </div>
                                )}

                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default UsersList;
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    Card, CardBody, CardHeader, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

const AllowedIpList: React.FC = () => {

    /* ── Data States ── */
    const [ips, setIps] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    /* ── UI States ── */
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
    const itemsPerPage = 10;

    /* ── Loading States ── */
    const [deleting, setDeleting] = useState(false);
    const [toggling, setToggling] = useState<number | null>(null);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [viewLoading, setViewLoading] = useState(false);

    /* ── Modal States ── */
    const [viewModal, setViewModal] = useState(false);
    const [selectedIp, setSelectedIp] = useState<any>(null);
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    /* ── Fetch ── */
    const fetchIps = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/allowed-ips");
            const data = res?.data?.data || res?.data || res;
            setIps(Array.isArray(data) ? data : []);
        } catch {
            toast.error("Failed to load allowed IPs ❌");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchIps(); }, [fetchIps]);

    /* ── Filter / Search ── */
    const filteredIps = useMemo(() => {
        let list = ips;
        if (statusFilter === "active") list = list.filter(ip => ip.is_active);
        if (statusFilter === "inactive") list = list.filter(ip => !ip.is_active);
        if (!search) return list;
        const q = search.toLowerCase().trim();
        return list.filter(ip =>
            ip.ip_address.toLowerCase().includes(q) ||
            (ip.label && ip.label.toLowerCase().includes(q)) ||
            (ip.added_by && ip.added_by.toLowerCase().includes(q))
        );
    }, [ips, search, statusFilter]);

    /* ── Pagination ── */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredIps.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredIps.length / itemsPerPage);

    const getPaginationPages = (): (number | "...")[] => {
        const pages: (number | "...")[] = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (currentPage > 4) pages.push("...");
            const start = Math.max(2, currentPage - 2);
            const end = Math.min(totalPages - 1, currentPage + 2);
            for (let i = start; i <= end; i++) pages.push(i);
            if (currentPage < totalPages - 3) pages.push("...");
            pages.push(totalPages);
        }
        return pages;
    };

    /* ── Checkbox ── */
    const toggleSelectAll = (e: any) => {
        if (e.target.checked) setSelectedIds(currentItems.map(ip => ip.id));
        else setSelectedIds([]);
    };
    const toggleSelectOne = (id: number) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    /* ── Toggle Active/Inactive ── */
    const handleToggle = async (ip: any) => {
        try {
            setToggling(ip.id);
            const endpoint = ip.is_active
                ? `/api/admin/allowed-ips/${ip.id}/deactivate`
                : `/api/admin/allowed-ips/${ip.id}/activate`;
            await api.patch(endpoint, {});
            setIps(prev => prev.map(item =>
                item.id === ip.id ? { ...item, is_active: !item.is_active } : item
            ));
            toast.success(ip.is_active ? "IP deactivated ✅" : "IP activated ✅");
        } catch {
            toast.error("Failed to update IP status ❌");
        } finally {
            setToggling(null);
        }
    };

    /* ── View ── */
    const viewIp = async (ip: any) => {
        setViewLoading(true);
        setSelectedIp(ip);
        setViewModal(true);
        setViewLoading(false);
    };

    /* ── Delete ── */
    const confirmDelete = (ip: any) => {
        setDeleteTarget(ip);
        setDeleteModal(true);
    };

    const handleConfirmedDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/allowed-ips/${deleteTarget.id}`);
            toast.success("IP removed successfully 🗑️");
            setIps(prev => prev.filter(ip => ip.id !== deleteTarget.id));
            setSelectedIds(prev => prev.filter(id => id !== deleteTarget.id));
        } catch {
            toast.error("Delete failed ❌");
        } finally {
            setDeleting(false);
            setDeleteModal(false);
            setDeleteTarget(null);
        }
    };

    /* ── Bulk Delete ── */
    const confirmBulkDelete = () => { if (selectedIds.length) setBulkDeleteModal(true); };
    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map(id => api.delete(`/api/admin/allowed-ips/${id}`)));
            toast.success(`${selectedIds.length} IPs removed 🗑️`);
            setIps(prev => prev.filter(ip => !selectedIds.includes(ip.id)));
            setSelectedIds([]);
        } catch {
            toast.error("Bulk delete failed ❌");
            fetchIps();
        } finally {
            setBulkDeleting(false);
            setBulkDeleteModal(false);
        }
    };

    /* ════════════════════════════════════════
       RENDER
    ════════════════════════════════════════ */
    return (
        <>
            <style>{`
                /* ── Mobile Responsive: AllowedIpList ── */

                @media (max-width: 576px) {

                    /* Header */
                    .ip-list-header {
                        flex-direction: column !important;
                        align-items: flex-start !important;
                        gap: 12px !important;
                    }
                    .ip-list-title-group {
                        flex-wrap: wrap;
                        gap: 6px !important;
                    }
                    .ip-list-title-group h4 {
                        font-size: 15px !important;
                    }
                    .ip-list-title-group .badge {
                        font-size: 11px !important;
                        padding: 3px 8px !important;
                    }
                    .ip-list-actions {
                        width: 100%;
                        flex-direction: column !important;
                        align-items: stretch !important;
                        gap: 8px !important;
                    }
                    .ip-list-actions .btn,
                    .ip-list-actions a .btn {
                        width: 100% !important;
                        justify-content: center !important;
                    }
                    .ip-list-actions input[type="text"] {
                        width: 100% !important;
                        max-width: 100% !important;
                    }

                    /* Filter tabs — shrink font on very small screens */
                    .ip-filter-tabs button {
                        font-size: 12px !important;
                        padding: 4px 10px !important;
                    }

                    /* Mobile card layout — hide table, show cards instead */
                    .ip-desktop-table { display: none !important; }
                    .ip-mobile-cards  { display: block !important; }

                    /* Pagination */
                    .ip-pagination-wrap {
                        flex-direction: column !important;
                        align-items: flex-start !important;
                        gap: 10px !important;
                    }
                    .ip-pagination-wrap .pagination {
                        flex-wrap: wrap;
                        gap: 4px !important;
                    }
                }

                /* Show desktop table, hide mobile cards by default */
                .ip-mobile-cards { display: none; }
                .ip-desktop-table { display: block; }

                /* ── Mobile card styles ── */
                .ip-card-item {
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    padding: 14px;
                    margin-bottom: 10px;
                    background: #fff;
                }
                .ip-card-item .ip-badge {
                    font-family: monospace;
                    font-weight: 600;
                    font-size: 13px;
                    background: #f1f5f9;
                    padding: 3px 8px;
                    border-radius: 6px;
                    color: #334155;
                    word-break: break-all;
                }
                .ip-card-item .ip-meta {
                    font-size: 12px;
                    color: #64748b;
                    margin-top: 6px;
                }
                .ip-card-item .ip-status {
                    font-weight: 600;
                    font-size: 11px;
                    text-transform: uppercase;
                    padding: 2px 10px;
                    border-radius: 4px;
                }
                .ip-card-item .ip-actions {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 6px;
                    margin-top: 10px;
                }
                .ip-card-item .ip-actions .btn {
                    flex: 1 1 auto;
                    font-size: 12px !important;
                    padding: 5px 8px !important;
                    text-align: center;
                    justify-content: center;
                }
            `}</style>

            <div className="page-content" style={{ paddingTop: "100px" }}>
                <Container fluid>
                    <Row className="justify-content-center">
                        <Col lg={12}>
                            <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>

                                {/* ── Header ── */}
                                <CardHeader className="border-bottom-0 pt-4 px-4" style={{ borderRadius: "12px 12px 0 0" }}>
                                    <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center ip-list-header">

                                        {/* Title */}
                                        <div className="d-flex align-items-center gap-2 flex-wrap ip-list-title-group">
                                            <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>
                                                <i className="ri-shield-check-line me-2"></i>Allowed IPs
                                            </h4>
                                            <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 12px", fontWeight: 600 }}>
                                                Total: {filteredIps.length}
                                            </Badge>
                                            <Badge color="success" pill style={{ fontSize: "13px", padding: "4px 10px", fontWeight: 600 }}>
                                                Active: {ips.filter(ip => ip.is_active).length}
                                            </Badge>
                                            <Badge color="warning" pill style={{ fontSize: "13px", padding: "4px 10px", fontWeight: 600 }}>
                                                Pending: {ips.filter(ip => !ip.is_active).length}
                                            </Badge>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="d-flex gap-2 flex-wrap align-items-center justify-content-sm-end ip-list-actions">
                                            <Link to="/ip/create">
                                                <Button color="primary" size="sm" className="px-4 py-2 fw-semibold"
                                                    style={{ borderRadius: "8px", fontSize: "15px", backgroundColor: "#1f5b43", borderColor: "#1f5b43" }}>
                                                    <i className="ri-add-line me-1"></i> Add IP
                                                </Button>
                                            </Link>

                                            {selectedIds.length > 0 && (
                                                <Button color="danger" size="sm" className="px-3 py-2 fw-semibold"
                                                    onClick={confirmBulkDelete} disabled={bulkDeleting}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkDeleting
                                                        ? <><Spinner size="sm" className="me-1" />Deleting...</>
                                                        : <><i className="ri-delete-bin-line me-1"></i>Delete ({selectedIds.length})</>}
                                                </Button>
                                            )}

                                            <Input type="text" placeholder="Search IP, label..."
                                                value={search}
                                                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                                                style={{ width: "230px", maxWidth: "100%", height: "42px", borderRadius: "8px" }}
                                            />
                                        </div>
                                    </div>
                                </CardHeader>

                                {/* ── Status Filter Tabs ── */}
                                <div className="px-4 pb-3 pt-2">
                                    <div className="d-flex flex-wrap align-items-center gap-2 ip-filter-tabs">
                                        {[
                                            { key: "all", label: "All", icon: "ri-list-check-2", color: "#4f46e5", count: ips.length },
                                            { key: "active", label: "Active", icon: "ri-checkbox-circle-line", color: "#198754", count: ips.filter(ip => ip.is_active).length },
                                            { key: "inactive", label: "Pending", icon: "ri-time-line", color: "#fd7e14", count: ips.filter(ip => !ip.is_active).length },
                                        ].map(tab => (
                                            <button key={tab.key} type="button"
                                                onClick={() => { setStatusFilter(tab.key as any); setCurrentPage(1); }}
                                                style={{
                                                    border: `1.5px solid ${statusFilter === tab.key ? tab.color : "#dbe2ea"}`,
                                                    background: statusFilter === tab.key ? `${tab.color}15` : "white",
                                                    color: statusFilter === tab.key ? tab.color : "#64748b",
                                                    display: "inline-flex", alignItems: "center", gap: "6px",
                                                    padding: "5px 14px", borderRadius: "999px",
                                                    fontWeight: 500, fontSize: "13.5px", cursor: "pointer",
                                                    whiteSpace: "nowrap", transition: "all 0.2s",
                                                }}>
                                                <i className={tab.icon}></i>
                                                <span>{tab.label}</span>
                                                <span style={{ background: "#eef2f7", fontSize: "12px", fontWeight: 600, borderRadius: "999px", padding: "0 8px" }}>
                                                    {tab.count}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* ── Table / Cards ── */}
                                <CardBody className="p-4" style={{ borderRadius: "0 0 12px 12px" }}>
                                    {loading ? (
                                        <div className="text-center py-5"><Spinner color="primary" /></div>
                                    ) : (
                                        <>
                                            {/* ── Desktop Table ── */}
                                            <div className="table-responsive ip-desktop-table">
                                                <Table hover className="align-middle mb-0">
                                                    <thead className="table-light" style={{ fontSize: "15px" }}>
                                                        <tr>
                                                            <th style={{ width: "40px" }}>
                                                                <Input type="checkbox"
                                                                    onChange={toggleSelectAll}
                                                                    checked={selectedIds.length > 0 && selectedIds.length === currentItems.length}
                                                                    style={{ borderRadius: "4px" }}
                                                                />
                                                            </th>
                                                            <th style={{ minWidth: "70px" }}>Sr No.</th>
                                                            <th style={{ minWidth: "160px" }}>IP Address</th>
                                                            <th style={{ minWidth: "120px" }}>Label</th>
                                                            <th style={{ minWidth: "120px" }}>Added By</th>
                                                            <th style={{ minWidth: "110px" }}>Status</th>
                                                            <th style={{ minWidth: "140px" }}>Last Accessed</th>
                                                            <th style={{ minWidth: "100px" }}>Added On</th>
                                                            <th className="text-end" style={{ paddingRight: "20px", minWidth: "180px" }}>Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {currentItems.length > 0 ? currentItems.map((ip, index) => (
                                                            <tr key={ip.id} style={{ transition: "all 0.2s" }}>
                                                                <td>
                                                                    <Input type="checkbox"
                                                                        checked={selectedIds.includes(ip.id)}
                                                                        onChange={() => toggleSelectOne(ip.id)}
                                                                        style={{ borderRadius: "4px" }}
                                                                    />
                                                                </td>
                                                                <td>{index + indexOfFirst + 1}</td>
                                                                <td>
                                                                    <span style={{
                                                                        fontFamily: "monospace", fontWeight: 600,
                                                                        fontSize: "13px", background: "#f1f5f9",
                                                                        padding: "3px 8px", borderRadius: "6px",
                                                                        color: "#334155", display: "inline-block",
                                                                        wordBreak: "break-all"
                                                                    }}>
                                                                        {ip.ip_address}
                                                                    </span>
                                                                </td>
                                                                <td className="text-muted" style={{ fontSize: "14px" }}>
                                                                    {ip.label || <span style={{ color: "#cbd5e1" }}>—</span>}
                                                                </td>
                                                                <td className="text-muted" style={{ fontSize: "14px" }}>
                                                                    {ip.added_by || <span style={{ color: "#cbd5e1" }}>—</span>}
                                                                </td>
                                                                <td>
                                                                    <span style={{
                                                                        color: ip.is_active ? "#198754" : "#fd7e14",
                                                                        fontWeight: 600, fontSize: "12px",
                                                                        textTransform: "uppercase",
                                                                        padding: "2px 10px", borderRadius: "4px",
                                                                        background: ip.is_active ? "#19875420" : "#fd7e1420",
                                                                    }}>
                                                                        {ip.is_active ? "Active" : "Pending"}
                                                                    </span>
                                                                </td>
                                                                <td style={{ fontSize: "13px", color: "#64748b" }}>
                                                                    {ip.last_accessed_at
                                                                        ? new Date(ip.last_accessed_at).toLocaleString()
                                                                        : <span style={{ color: "#cbd5e1" }}>Never</span>}
                                                                </td>
                                                                <td style={{ fontSize: "13px", color: "#64748b" }}>
                                                                    {new Date(ip.created_at).toLocaleDateString()}
                                                                </td>
                                                                <td className="text-end">
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        <Button color="soft-info" size="sm"
                                                                            onClick={() => viewIp(ip)}
                                                                            style={{ borderRadius: "6px" }}>
                                                                            <i className="ri-eye-line me-1"></i>View
                                                                        </Button>
                                                                        <Link to={`/ip/edit/${ip.id}`}
                                                                            className="btn btn-soft-primary btn-sm"
                                                                            style={{ borderRadius: "6px" }}>
                                                                            <i className="ri-pencil-line me-1"></i>Edit
                                                                        </Link>
                                                                        <Button
                                                                            color={ip.is_active ? "soft-warning" : "soft-success"}
                                                                            size="sm"
                                                                            onClick={() => handleToggle(ip)}
                                                                            disabled={toggling === ip.id}
                                                                            style={{ borderRadius: "6px" }}>
                                                                            {toggling === ip.id
                                                                                ? <Spinner size="sm" />
                                                                                : ip.is_active
                                                                                    ? <><i className="ri-forbid-line me-1"></i>Deactivate</>
                                                                                    : <><i className="ri-checkbox-circle-line me-1"></i>Activate</>}
                                                                        </Button>
                                                                        <Button color="soft-danger" size="sm"
                                                                            onClick={() => confirmDelete(ip)}
                                                                            style={{ borderRadius: "6px" }}>
                                                                            <i className="ri-delete-bin-line me-1"></i>Delete
                                                                        </Button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        )) : (
                                                            <tr>
                                                                <td colSpan={9} className="text-center py-5 text-muted">
                                                                    <i className="ri-shield-cross-line me-2" style={{ fontSize: "20px" }}></i>
                                                                    No IP addresses found
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </Table>
                                            </div>

                                            {/* ── Mobile Cards (visible only on ≤576px) ── */}
                                            <div className="ip-mobile-cards">
                                                {currentItems.length > 0 ? (
                                                    <>
                                                        {/* Select All row */}
                                                        <div className="d-flex align-items-center gap-2 mb-2 px-1">
                                                            <Input type="checkbox"
                                                                onChange={toggleSelectAll}
                                                                checked={selectedIds.length > 0 && selectedIds.length === currentItems.length}
                                                                style={{ borderRadius: "4px" }}
                                                            />
                                                            <span style={{ fontSize: "13px", color: "#64748b" }}>Select All</span>
                                                        </div>

                                                        {currentItems.map((ip, index) => (
                                                            <div key={ip.id} className="ip-card-item">
                                                                {/* Top row: checkbox + IP + status */}
                                                                <div className="d-flex align-items-start gap-2">
                                                                    <Input type="checkbox"
                                                                        checked={selectedIds.includes(ip.id)}
                                                                        onChange={() => toggleSelectOne(ip.id)}
                                                                        style={{ borderRadius: "4px", marginTop: "3px", flexShrink: 0 }}
                                                                    />
                                                                    <div className="flex-grow-1">
                                                                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-1">
                                                                            <span className="ip-badge">{ip.ip_address}</span>
                                                                            <span className="ip-status" style={{
                                                                                color: ip.is_active ? "#198754" : "#fd7e14",
                                                                                background: ip.is_active ? "#19875420" : "#fd7e1420",
                                                                            }}>
                                                                                {ip.is_active ? "Active" : "Pending"}
                                                                            </span>
                                                                        </div>
                                                                        <div className="ip-meta">
                                                                            <span className="me-3">
                                                                                <i className="ri-price-tag-3-line me-1"></i>
                                                                                {ip.label || "—"}
                                                                            </span>
                                                                            <span className="me-3">
                                                                                <i className="ri-user-line me-1"></i>
                                                                                {ip.added_by || "—"}
                                                                            </span>
                                                                        </div>
                                                                        <div className="ip-meta">
                                                                            <span className="me-3">
                                                                                <i className="ri-calendar-line me-1"></i>
                                                                                {new Date(ip.created_at).toLocaleDateString()}
                                                                            </span>
                                                                            <span>
                                                                                <i className="ri-time-line me-1"></i>
                                                                                {ip.last_accessed_at
                                                                                    ? new Date(ip.last_accessed_at).toLocaleString()
                                                                                    : "Never accessed"}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Action buttons */}
                                                                <div className="ip-actions">
                                                                    <Button color="soft-info" size="sm"
                                                                        onClick={() => viewIp(ip)}
                                                                        style={{ borderRadius: "6px" }}>
                                                                        <i className="ri-eye-line me-1"></i>View
                                                                    </Button>
                                                                    <Link to={`/ip/edit/${ip.id}`}
                                                                        className="btn btn-soft-primary btn-sm"
                                                                        style={{ borderRadius: "6px", flex: "1 1 auto", textAlign: "center" }}>
                                                                        <i className="ri-pencil-line me-1"></i>Edit
                                                                    </Link>
                                                                    <Button
                                                                        color={ip.is_active ? "soft-warning" : "soft-success"}
                                                                        size="sm"
                                                                        onClick={() => handleToggle(ip)}
                                                                        disabled={toggling === ip.id}
                                                                        style={{ borderRadius: "6px" }}>
                                                                        {toggling === ip.id
                                                                            ? <Spinner size="sm" />
                                                                            : ip.is_active
                                                                                ? <><i className="ri-forbid-line me-1"></i>Deactivate</>
                                                                                : <><i className="ri-checkbox-circle-line me-1"></i>Activate</>}
                                                                    </Button>
                                                                    <Button color="soft-danger" size="sm"
                                                                        onClick={() => confirmDelete(ip)}
                                                                        style={{ borderRadius: "6px" }}>
                                                                        <i className="ri-delete-bin-line me-1"></i>Delete
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </>
                                                ) : (
                                                    <div className="text-center py-5 text-muted">
                                                        <i className="ri-shield-cross-line me-2" style={{ fontSize: "20px" }}></i>
                                                        No IP addresses found
                                                    </div>
                                                )}
                                            </div>

                                            {/* ── Pagination ── */}
                                            {totalPages > 1 && (
                                                <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3 ip-pagination-wrap">
                                                    <div className="text-muted small">
                                                        Showing <b>{indexOfFirst + 1}</b> to <b>{Math.min(indexOfLast, filteredIps.length)}</b> of <b>{filteredIps.length}</b> entries
                                                    </div>
                                                    <ul className="pagination pagination-md mb-0 gap-2">
                                                        <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                            <button className="page-link" onClick={() => setCurrentPage(p => p - 1)} style={{ borderRadius: "6px" }}>Previous</button>
                                                        </li>
                                                        {getPaginationPages().map((page, idx) =>
                                                            page === "..." ? (
                                                                <li key={`e-${idx}`} className="page-item disabled">
                                                                    <span className="page-link" style={{ borderRadius: "6px" }}>...</span>
                                                                </li>
                                                            ) : (
                                                                <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                                                                    <button className="page-link" onClick={() => setCurrentPage(page as number)} style={{ borderRadius: "6px" }}>{page}</button>
                                                                </li>
                                                            )
                                                        )}
                                                        <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                            <button className="page-link" onClick={() => setCurrentPage(p => p + 1)} style={{ borderRadius: "6px" }}>Next</button>
                                                        </li>
                                                    </ul>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                </Container>

                {/* ════════ MODALS ════════ */}

                {/* View */}
                <Modal isOpen={viewModal} toggle={() => setViewModal(!viewModal)} centered size="md">
                    <ModalHeader toggle={() => setViewModal(!viewModal)} className="fw-bold">
                        <i className="ri-shield-check-line me-2 text-success"></i>IP Details
                    </ModalHeader>
                    <ModalBody>
                        {viewLoading ? <div className="text-center p-4"><Spinner /></div>
                            : selectedIp && (
                                <Table bordered responsive className="mb-0">
                                    <tbody>
                                        <tr>
                                            <th style={{ width: "35%" }}>IP Address</th>
                                            <td>
                                                <span style={{ fontFamily: "monospace", fontWeight: 600, background: "#f1f5f9", padding: "2px 8px", borderRadius: "4px", wordBreak: "break-all" }}>
                                                    {selectedIp.ip_address}
                                                </span>
                                            </td>
                                        </tr>
                                        <tr><th>Label</th><td>{selectedIp.label || "—"}</td></tr>
                                        <tr><th>Added By</th><td>{selectedIp.added_by || "—"}</td></tr>
                                        <tr>
                                            <th>Status</th>
                                            <td>
                                                <span style={{
                                                    color: selectedIp.is_active ? "#198754" : "#fd7e14",
                                                    fontWeight: 600, fontSize: "12px", textTransform: "uppercase",
                                                    padding: "2px 10px", borderRadius: "4px",
                                                    background: selectedIp.is_active ? "#19875420" : "#fd7e1420",
                                                }}>
                                                    {selectedIp.is_active ? "Active" : "Pending Approval"}
                                                </span>
                                            </td>
                                        </tr>
                                        <tr>
                                            <th>Last Accessed</th>
                                            <td>{selectedIp.last_accessed_at ? new Date(selectedIp.last_accessed_at).toLocaleString() : "Never"}</td>
                                        </tr>
                                        <tr>
                                            <th>Added On</th>
                                            <td>{new Date(selectedIp.created_at).toLocaleString()}</td>
                                        </tr>
                                    </tbody>
                                </Table>
                            )}
                    </ModalBody>
                    <ModalFooter>
                        <Button color="secondary" onClick={() => setViewModal(false)} style={{ borderRadius: "8px" }}>Close</Button>
                    </ModalFooter>
                </Modal>

                {/* Delete Confirm */}
                <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                    <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>Confirm Delete</span>
                    </ModalHeader>
                    <ModalBody className="text-center pt-2 pb-2">
                        <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                        </div>
                        <h5 className="fw-bold mb-2">Remove IP Address</h5>
                        {deleteTarget && (
                            <p className="mb-2">
                                Remove <strong className="text-danger" style={{ fontFamily: "monospace" }}>{deleteTarget.ip_address}</strong> from whitelist?
                            </p>
                        )}
                        <p className="text-muted mb-0" style={{ fontSize: 13 }}>This device will no longer be able to access the register page.</p>
                    </ModalBody>
                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                        <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: 110, borderRadius: 8 }}>
                            {deleting ? <><Spinner size="sm" className="me-1" />Deleting...</> : <><i className="ri-delete-bin-line me-1"></i>Yes, Remove</>}
                        </Button>
                        <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>Cancel</Button>
                    </ModalFooter>
                </Modal>

                {/* Bulk Delete Confirm */}
                <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                    <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>Confirm Bulk Delete</span>
                    </ModalHeader>
                    <ModalBody className="text-center pt-2 pb-2">
                        <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                        </div>
                        <h5 className="fw-bold mb-2">Remove {selectedIds.length} IPs</h5>
                        <p className="text-muted mb-0" style={{ fontSize: 13 }}>These devices will lose access to the register page.</p>
                    </ModalBody>
                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                        <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: 130, borderRadius: 8 }}>
                            {bulkDeleting ? <><Spinner size="sm" className="me-1" />Deleting...</> : <><i className="ri-delete-bin-line me-1"></i>Yes, Remove All</>}
                        </Button>
                        <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>Cancel</Button>
                    </ModalFooter>
                </Modal>

            </div>
        </>
    );
};

export default AllowedIpList;
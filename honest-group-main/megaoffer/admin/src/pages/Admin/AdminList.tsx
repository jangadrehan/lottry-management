import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    Card, CardBody, CardHeader, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const getRoleDetails = (id: number, t: Function) => {
    switch (id) {
        case 1: return { text: t("admin").toUpperCase(), color: "#dc3545" };
        case 2: return { text: t("staff").toUpperCase(), color: "#0dcaf0" };
        case 3: return { text: t("management").toUpperCase(), color: "#198754" };
        case 4: return { text: t("fieldmaster").toUpperCase(), color: "#6f42c1" };
        case 5: return { text: t("main_agent").toUpperCase(), color: "#fd7e14" };
        case 6: return { text: t("sub_agent").toUpperCase(), color: "#20c997" };
        default: return { text: t("unknown").toUpperCase(), color: "#6c757d" };
    }
};

const AdminList: React.FC = () => {
    const { t } = useTranslation();

    const selectUser = createSelector(
        (state: any) => state.Profile,
        (profile) => profile?.user,
    );
    const reduxUser = useSelector(selectUser);
    const sessionUser = (() => {
        try { return JSON.parse(sessionStorage.getItem("authUser") || "{}")?.user; } catch { return null; }
    })();
    const currentUser = reduxUser || sessionUser;
    const currentUserId = currentUser?.id;

    const [admins, setAdmins] = useState<any[]>([]);
    const [trashedAdmins, setTrashedAdmins] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [roleFilter, setRoleFilter] = useState<number | "all">("all");
    const [showTrash, setShowTrash] = useState(false);
    const itemsPerPage = 10;

    const [visibleFilters, setVisibleFilters] = useState(true);
    const [filterAnim, setFilterAnim] = useState<"entering" | "exiting">("entering");

    const toggleFilters = () => {
        if (visibleFilters) {
            setFilterAnim("exiting");
            const totalDuration = (6 - 1) * 45 + 220;
            setTimeout(() => setVisibleFilters(false), totalDuration);
        } else {
            setVisibleFilters(true);
            setFilterAnim("entering");
        }
    };

    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [bulkRestoring, setBulkRestoring] = useState(false);
    const [bulkForceDeleting, setBulkForceDeleting] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [restoring, setRestoring] = useState(false);
    const [forceDeleting, setForceDeleting] = useState(false);
    const [viewLoading, setViewLoading] = useState(false);

    const [viewModal, setViewModal] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleteTargetName, setDeleteTargetName] = useState("");
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);
    const [bulkRestoreModal, setBulkRestoreModal] = useState(false);
    const [bulkForceDeleteModal, setBulkForceDeleteModal] = useState(false);
    const [restoreModal, setRestoreModal] = useState(false);
    const [restoreTarget, setRestoreTarget] = useState<any>(null);
    const [forceDeleteModal, setForceDeleteModal] = useState(false);
    const [forceDeleteTarget, setForceDeleteTarget] = useState<any>(null);

    const roleTabs = useMemo(() => [
        { id: 1, label: t("admin"), icon: "ri-shield-user-line", color: "#dc3545" },
        { id: 2, label: t("staff"), icon: "ri-team-line", color: "#0dcaf0" },
        { id: 3, label: t("management"), icon: "ri-briefcase-4-line", color: "#198754" },
        { id: 4, label: t("fieldmaster"), icon: "ri-map-pin-user-line", color: "#6f42c1" },
        { id: 5, label: t("main_agent"), icon: "ri-user-star-line", color: "#fd7e14" },
        { id: 6, label: t("sub_agent"), icon: "ri-user-shared-line", color: "#20c997" },
    ], [t]);

    const fetchAdmins = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/admins");
            setAdmins(Array.isArray(res) ? res : res.data || []);
        } catch {
            toast.error(t("failed_to_load_admins", "Failed to load admins ❌"));
        } finally { setLoading(false); }
    }, [t]);

    const fetchTrash = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/admins/trash/list");
            setTrashedAdmins(Array.isArray(res) ? res : res.data || []);
        } catch {
            toast.error(t("failed_to_load_trash", "Failed to load trash ❌"));
        } finally { setLoading(false); }
    }, [t]);

    useEffect(() => {
        if (showTrash) fetchTrash(); else fetchAdmins();
    }, [showTrash, fetchTrash, fetchAdmins]);

    const filteredAdmins = useMemo(() => {
        let list = roleFilter === "all" ? admins : admins.filter(a => a.role_id === roleFilter);
        if (!search) return list;
        const q = search.toLowerCase().trim();
        return list.filter((a, i) =>
            !isNaN(Number(q)) ? (i + 1) === Number(q)
                : a.name?.toLowerCase().includes(q) || a.email?.toLowerCase().includes(q)
        );
    }, [admins, search, roleFilter]);

    const filteredTrash = useMemo(() => {
        if (!search) return trashedAdmins;
        const q = search.toLowerCase().trim();
        return trashedAdmins.filter(a =>
            a.name?.toLowerCase().includes(q) || a.email?.toLowerCase().includes(q)
        );
    }, [trashedAdmins, search]);

    const activeList = showTrash ? filteredTrash : filteredAdmins;
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = activeList.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(activeList.length / itemsPerPage);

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

    const toggleSelectAll = (e: any) => {
        if (e.target.checked) {
            setSelectedIds(currentItems.filter(a => a.id !== currentUserId).map(a => a.id));
        } else {
            setSelectedIds([]);
        }
    };
    const toggleSelectOne = (id: number) => {
        if (id === currentUserId) return;
        setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const exportToExcel = () => {
        const data = filteredAdmins.map((a, i) => ({
            [t("sr_no")]: i + 1,
            [t("member")]: a.name,
            [t("email")]: a.email,
            [t("role")]: getRoleDetails(a.role_id, t).text,
            [t("created_date")]: new Date(a.created_at).toLocaleDateString(),
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Admins");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Admin_List.xlsx");
        toast.success(t("excel_exported", "Excel Exported ✅"));
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        const rows = filteredAdmins.map((a, i) => [
            i + 1, a.name, a.email,
            getRoleDetails(a.role_id, t).text,
            new Date(a.created_at).toLocaleDateString(),
        ]);
        doc.text(t("system_administrators_list", "System Administrators List"), 14, 15);
        autoTable(doc, {
            head: [[t("sr_no"), t("member"), t("email"), t("role"), t("created_date")]],
            body: rows, startY: 20
        });
        doc.save("Admin_List.pdf");
        toast.success(t("pdf_exported", "PDF Exported ✅"));
    };

    const handlePrint = () => {
        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(`<html><head><title>Admin List</title>
            <style>body{font-family:Arial,sans-serif;font-size:13px;padding:20px}h2{margin-bottom:6px}p{margin:0 0 14px;color:#666;font-size:12px}table{width:100%;border-collapse:collapse}th{background:#f3f4f6;padding:8px 10px;text-align:left;border:1px solid #ddd;font-size:12px}td{padding:7px 10px;border:1px solid #ddd;font-size:12px}tr:nth-child(even){background:#f9fafb}</style></head><body>
            <h2>${t("system_administrators_list", "System Administrators List")}</h2>
            <p>${t("printed_on", "Printed on:")} ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} | ${t("total")}: ${filteredAdmins.length}</p>
            <table><thead><tr><th>${t("sr_no")}</th><th>${t("member")}</th><th>${t("email")}</th><th>${t("role")}</th><th>${t("created_date")}</th></tr></thead>
            <tbody>${filteredAdmins.map((a, i) => `<tr><td>${i + 1}</td><td><b>${a.name}</b></td><td>${a.email}</td><td style="color:${getRoleDetails(a.role_id, t).color};font-weight:600">${getRoleDetails(a.role_id, t).text}</td><td>${new Date(a.created_at).toLocaleDateString()}</td></tr>`).join("")}</tbody></table></body></html>`);
        win.document.close();
        win.focus();
        setTimeout(() => { win.print(); win.close(); }, 300);
    };

    const confirmDelete = (id: number, name: string) => {
        if (id === currentUserId) { toast.error(t("cannot_delete_self", "You cannot delete your own account ❌")); return; }
        setDeleteTargetId(id); setDeleteTargetName(name); setDeleteModal(true);
    };

    const handleConfirmedDelete = async () => {
        if (!deleteTargetId || deleteTargetId === currentUserId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/admins/${deleteTargetId}`);
            toast.success(t("admin_moved_to_trash", "Admin moved to trash 🗑️"));
            setAdmins(prev => prev.filter(a => a.id !== deleteTargetId));
            setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
        } catch { toast.error(t("delete_failed", "Delete failed ❌")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); setDeleteTargetName(""); }
    };

    const confirmBulkDelete = () => { if (selectedIds.length) setBulkDeleteModal(true); };
    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            const safe = selectedIds.filter(id => id !== currentUserId);
            if (!safe.length) { toast.error(t("no_valid_admins_selected")); setBulkDeleteModal(false); return; }
            await Promise.all(safe.map(id => api.delete(`/api/admin/admins/${id}`)));
            toast.success(t("admins_moved_to_trash", `${safe.length} admins moved to trash 🗑️`));
            setAdmins(prev => prev.filter(a => !safe.includes(a.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_delete_failed")); fetchAdmins(); }
        finally { setBulkDeleting(false); setBulkDeleteModal(false); }
    };

    const confirmBulkRestore = () => { if (selectedIds.length) setBulkRestoreModal(true); };
    const handleConfirmedBulkRestore = async () => {
        try {
            setBulkRestoring(true);
            await Promise.all(selectedIds.map(id => api.post(`/api/admin/admins/${id}/restore`)));
            toast.success(t("admins_restored", `${selectedIds.length} admins restored ✅`));
            setTrashedAdmins(prev => prev.filter(a => !selectedIds.includes(a.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_restore_failed")); fetchTrash(); }
        finally { setBulkRestoring(false); setBulkRestoreModal(false); }
    };

    const confirmBulkForceDelete = () => { if (selectedIds.length) setBulkForceDeleteModal(true); };
    const handleConfirmedBulkForceDelete = async () => {
        try {
            setBulkForceDeleting(true);
            await Promise.all(selectedIds.map(id => api.delete(`/api/admin/admins/${id}/force-delete`)));
            toast.success(t("admins_permanently_deleted", `${selectedIds.length} admins permanently deleted 🗑️`));
            setTrashedAdmins(prev => prev.filter(a => !selectedIds.includes(a.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_permanent_delete_failed")); fetchTrash(); }
        finally { setBulkForceDeleting(false); setBulkForceDeleteModal(false); }
    };

    const viewAdmin = async (id: number) => {
        try {
            setViewLoading(true);
            const res: any = await api.get(`/api/admin/admins/${id}`);
            setSelectedAdmin(res.data || res); setViewModal(true);
        } catch { toast.error(t("failed_to_fetch_details")); }
        finally { setViewLoading(false); }
    };

    const confirmRestore = (admin: any) => { setRestoreTarget(admin); setRestoreModal(true); };
    const handleRestore = async () => {
        try {
            setRestoring(true);
            await api.post(`/api/admin/admins/${restoreTarget.id}/restore`);
            toast.success(t("admin_restored", "Admin restored ✅"));
            setTrashedAdmins(prev => prev.filter(a => a.id !== restoreTarget.id));
        } catch { toast.error(t("restore_failed")); }
        finally { setRestoring(false); setRestoreModal(false); setRestoreTarget(null); }
    };

    const confirmForceDelete = (admin: any) => { setForceDeleteTarget(admin); setForceDeleteModal(true); };
    const handleForceDelete = async () => {
        try {
            setForceDeleting(true);
            await api.delete(`/api/admin/admins/${forceDeleteTarget.id}/force-delete`);
            toast.success(t("admin_permanently_deleted", "Admin permanently deleted 🗑️"));
            setTrashedAdmins(prev => prev.filter(a => a.id !== forceDeleteTarget.id));
        } catch { toast.error(t("permanent_delete_failed")); }
        finally { setForceDeleting(false); setForceDeleteModal(false); setForceDeleteTarget(null); }
    };

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <style>{`
                @keyframes slideInLeft {
                    from { opacity: 0; transform: translateX(-20px); }
                    to   { opacity: 1; transform: translateX(0); }
                }
                @keyframes slideOutLeft {
                    from { opacity: 1; transform: translateX(0); }
                    to   { opacity: 0; transform: translateX(-20px); }
                }
                .filter-tab-enter { animation: slideInLeft 0.28s cubic-bezier(0.4,0,0.2,1) both; }
                .filter-tab-exit  { animation: slideOutLeft 0.20s cubic-bezier(0.4,0,0.2,1) both; pointer-events: none; }
                .role-filter-tab {
                    border: 1.5px solid #dbe2ea; background: white;
                    display: inline-flex; align-items: center; gap: 6px;
                    padding: 5px 14px; border-radius: 999px;
                    font-weight: 500; font-size: 13.5px; color: #64748b;
                    cursor: pointer; white-space: nowrap; flex-shrink: 0;
                    transition: border-color 0.2s, color 0.2s, background 0.2s;
                }
                .role-filter-tab:hover { border-color: #a0aec0; background: #f8fafc; }
                .toggle-eye-btn {
                    border: 1.5px solid #dbe2ea; background: white; border-radius: 8px;
                    width: 34px; height: 34px; display: inline-flex;
                    align-items: center; justify-content: center; cursor: pointer;
                    flex-shrink: 0; transition: background 0.2s, border-color 0.2s;
                }
                .toggle-eye-btn:hover  { background: #f1f5f9; border-color: #a0aec0; }
                .toggle-eye-btn.active { background: #eef2ff; border-color: #4f46e5; }

                /* ── Mobile Card-style rows ── */
                .admin-mobile-card {
                    background: #fff;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    padding: 12px 14px;
                    margin-bottom: 10px;
                    transition: box-shadow 0.2s;
                }
                .admin-mobile-card.is-me { background: #fffbeb; border-color: #fde68a; }
                .admin-mobile-card-top {
                    display: flex; align-items: center; gap: 10px; margin-bottom: 8px;
                }
                .admin-mobile-card-actions {
                    display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px;
                }
                .admin-mobile-card-actions .btn { flex: 1; min-width: 70px; font-size: 12px; padding: 5px 8px; }

                /* Header responsive */
                @media (max-width: 768px) {
                    .admin-header-wrap {
                        flex-direction: column !important;
                        align-items: flex-start !important;
                        gap: 12px !important;
                    }
                    .admin-header-actions {
                        width: 100%;
                        display: flex;
                        flex-wrap: wrap;
                        gap: 6px !important;
                    }
                    .admin-header-actions .btn { font-size: 13px !important; padding: 6px 10px !important; }
                    .admin-search-input { width: 100% !important; }
                    .admin-filter-scroll {
                        overflow-x: auto;
                        -webkit-overflow-scrolling: touch;
                        padding-bottom: 4px;
                    }
                    .admin-filter-scroll::-webkit-scrollbar { height: 3px; }
                    .admin-filter-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
                    .admin-desktop-table { display: none !important; }
                    .admin-mobile-list { display: block !important; }
                    .admin-pagination-wrap {
                        flex-direction: column !important;
                        align-items: center !important;
                        text-align: center;
                    }
                }
                @media (min-width: 769px) {
                    .admin-mobile-list { display: none !important; }
                    .admin-desktop-table { display: block !important; }
                }
            `}</style>

            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>

                            {/* ── Header ── */}
                            <CardHeader className="border-bottom-0 pt-4 px-4" style={{ borderRadius: "12px 12px 0 0" }}>
                                <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center admin-header-wrap">

                                    {/* Title */}
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-bold" style={{ fontSize: "clamp(15px, 3vw, 18px)" }}>
                                            {showTrash ? t("admin_trash_title") : t("admin_list_title")}
                                        </h4>
                                        <Badge color={showTrash ? "warning" : "info"} pill
                                            style={{ fontSize: "13px", padding: "4px 10px", fontWeight: 600 }}>
                                            {showTrash
                                                ? `${t("deleted")} ${filteredTrash.length}`
                                                : `${t("total")}: ${filteredAdmins.length}`}
                                        </Badge>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="admin-header-actions d-flex gap-2 flex-wrap align-items-center">
                                        {!showTrash && (
                                            <Link to="/admins/create">
                                                <Button color="primary" size="sm" className="px-3 py-2 fw-semibold" style={{ borderRadius: "8px", fontSize: "13px" }}>
                                                    <i className="ri-add-line me-1"></i>{t("add_new")}
                                                </Button>
                                            </Link>
                                        )}
                                        {!showTrash && (<>
                                            <Button color="success" outline size="sm" className="px-2 py-2" onClick={exportToExcel} style={{ borderRadius: "8px", fontSize: "13px" }}>
                                                <i className="ri-file-excel-2-line me-1"></i>{t("excel")}
                                            </Button>
                                            <Button color="danger" outline size="sm" className="px-2 py-2" onClick={exportToPDF} style={{ borderRadius: "8px", fontSize: "13px" }}>
                                                <i className="ri-file-pdf-line me-1"></i>{t("pdf")}
                                            </Button>
                                            <Button color="secondary" outline size="sm" className="px-2 py-2" onClick={handlePrint} style={{ borderRadius: "8px", fontSize: "13px" }}>
                                                <i className="ri-printer-line me-1"></i>{t("print")}
                                            </Button>
                                        </>)}

                                        {!showTrash && selectedIds.length > 0 && (
                                            <Button color="danger" size="sm" className="px-2 py-2 fw-semibold"
                                                onClick={confirmBulkDelete} disabled={bulkDeleting}
                                                style={{ borderRadius: "8px", fontSize: "13px" }}>
                                                {bulkDeleting
                                                    ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                    : <><i className="ri-delete-bin-line me-1"></i>{t("delete")} ({selectedIds.length})</>}
                                            </Button>
                                        )}

                                        {showTrash && selectedIds.length > 0 && (<>
                                            <Button color="success" size="sm" className="px-2 py-2 fw-semibold"
                                                onClick={confirmBulkRestore} disabled={bulkRestoring}
                                                style={{ borderRadius: "8px", fontSize: "13px" }}>
                                                {bulkRestoring
                                                    ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</>
                                                    : <><i className="ri-refresh-line me-1"></i>{t("restore")} ({selectedIds.length})</>}
                                            </Button>
                                            <Button color="danger" size="sm" className="px-2 py-2 fw-semibold"
                                                onClick={confirmBulkForceDelete} disabled={bulkForceDeleting}
                                                style={{ borderRadius: "8px", fontSize: "13px" }}>
                                                {bulkForceDeleting
                                                    ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                    : <><i className="ri-delete-bin-line me-1"></i>{t("delete_forever")} ({selectedIds.length})</>}
                                            </Button>
                                        </>)}

                                        <Button
                                            color={showTrash ? "secondary" : "warning"}
                                            outline={!showTrash} size="sm"
                                            className="px-2 py-2 fw-semibold"
                                            style={{ borderRadius: "8px", fontSize: "13px" }}
                                            onClick={() => { setShowTrash(!showTrash); setSearch(""); setCurrentPage(1); setSelectedIds([]); }}>
                                            {showTrash
                                                ? <><i className="ri-arrow-left-line me-1"></i>{t("back_to_list")}</>
                                                : <><i className="ri-delete-bin-2-line me-1"></i>{t("deleted")} {trashedAdmins.length > 0 && `(${trashedAdmins.length})`}</>}
                                        </Button>

                                        <Input type="text" placeholder={t("search_placeholder")}
                                            value={search}
                                            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                                            className="admin-search-input"
                                            style={{ width: "200px", height: "36px", borderRadius: "8px" }}
                                        />
                                    </div>
                                </div>
                            </CardHeader>

                            {/* ── Role Filter Row ── */}
                            {!showTrash && (
                                <div className="px-4 pb-3 pt-2">
                                    <div className="admin-filter-scroll d-flex align-items-center gap-2">
                                        <button type="button" className="role-filter-tab"
                                            onClick={() => { setRoleFilter("all"); setCurrentPage(1); }}
                                            style={{
                                                borderColor: roleFilter === "all" ? "#4f46e5" : "#dbe2ea",
                                                color: roleFilter === "all" ? "#4f46e5" : "#64748b",
                                                background: roleFilter === "all" ? "#eef2ff" : "white",
                                            }}>
                                            <i className="ri-list-check-2"></i>
                                            <span>{t("all")}</span>
                                            <span className="rounded-pill px-2" style={{ background: "#eef2f7", fontSize: "12px", fontWeight: 600 }}>
                                                {admins.length}
                                            </span>
                                        </button>

                                        <button type="button"
                                            className={`toggle-eye-btn ${visibleFilters ? "active" : ""}`}
                                            onClick={toggleFilters}
                                            title={visibleFilters ? t("hide_role_filters") : t("show_role_filters")}>
                                            <i className={visibleFilters ? "ri-eye-off-line" : "ri-eye-line"}
                                                style={{ fontSize: "15px", color: visibleFilters ? "#4f46e5" : "#64748b" }}></i>
                                        </button>

                                        {visibleFilters && roleTabs.map((tab, index) => (
                                            <div key={tab.id}
                                                className={filterAnim === "exiting" ? "filter-tab-exit" : "filter-tab-enter"}
                                                style={{
                                                    display: "inline-flex", flexShrink: 0,
                                                    animationDelay: filterAnim === "exiting"
                                                        ? `${(roleTabs.length - 1 - index) * 45}ms`
                                                        : `${index * 45}ms`,
                                                }}>
                                                <button type="button" className="role-filter-tab"
                                                    onClick={() => { setRoleFilter(tab.id as any); setCurrentPage(1); }}
                                                    style={{
                                                        borderColor: roleFilter === tab.id ? tab.color : "#dbe2ea",
                                                        color: roleFilter === tab.id ? tab.color : "#64748b",
                                                        background: roleFilter === tab.id ? `${tab.color}12` : "white",
                                                    }}>
                                                    <i className={tab.icon}></i>
                                                    <span>{tab.label}</span>
                                                    <span className="rounded-pill px-2" style={{ background: "#eef2f7", fontSize: "12px", fontWeight: 600 }}>
                                                        {admins.filter(a => a.role_id === tab.id).length}
                                                    </span>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <CardBody className="p-0 p-md-4" style={{ borderRadius: "0 0 12px 12px" }}>
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        {/* ── DESKTOP TABLE ── */}
                                        <div className="admin-desktop-table px-4 px-md-0">
                                            <div className="table-responsive">
                                                <Table hover className="align-middle mb-0">
                                                    <thead className="table-light" style={{ fontSize: "14px" }}>
                                                        <tr>
                                                            <th style={{ width: "40px" }}>
                                                                <Input type="checkbox"
                                                                    onChange={toggleSelectAll}
                                                                    checked={selectedIds.length > 0 && selectedIds.length === currentItems.filter(a => a.id !== currentUserId).length}
                                                                    style={{ borderRadius: "4px" }}
                                                                />
                                                            </th>
                                                            <th>{t("sr_no")}</th>
                                                            <th>{t("member")}</th>
                                                            <th>{t("email")}</th>
                                                            <th>{t("role")}</th>
                                                            <th>{showTrash ? t("deleted_at") : t("created_date")}</th>
                                                            <th className="text-end" style={{ paddingRight: "65px" }}>{t("actions")}</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {currentItems.length > 0 ? currentItems.map((a, index) => {
                                                            const role = getRoleDetails(a.role_id, t);
                                                            const isCurrentUser = a.id === currentUserId;
                                                            return (
                                                                <tr key={a.id} style={{ backgroundColor: isCurrentUser ? "#fffbeb" : undefined, transition: "all 0.2s" }}>
                                                                    <td>
                                                                        <Input type="checkbox"
                                                                            checked={selectedIds.includes(a.id)}
                                                                            onChange={() => toggleSelectOne(a.id)}
                                                                            disabled={isCurrentUser}
                                                                            style={{ borderRadius: "4px" }}
                                                                        />
                                                                    </td>
                                                                    <td>{index + indexOfFirst + 1}</td>
                                                                    <td className="fw-medium">
                                                                        {a.name}
                                                                        {isCurrentUser && (
                                                                            <Badge color="dark" className="ms-2" pill style={{ fontSize: "10px", padding: "3px 8px" }}>
                                                                                {t("you")}
                                                                            </Badge>
                                                                        )}
                                                                    </td>
                                                                    <td>{a.email}</td>
                                                                    <td>
                                                                        <span style={{ color: role.color, fontWeight: 600, fontSize: "12px", textTransform: "uppercase", padding: "2px 8px", borderRadius: "4px", background: `${role.color}15` }}>
                                                                            {role.text}
                                                                        </span>
                                                                    </td>
                                                                    <td>{showTrash ? new Date(a.deleted_at).toLocaleString() : new Date(a.created_at).toLocaleDateString()}</td>
                                                                    <td className="text-end">
                                                                        <div className="d-flex justify-content-end gap-2">
                                                                            {showTrash ? (<>
                                                                                <Button color="soft-success" size="sm" onClick={() => confirmRestore(a)} style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-refresh-line me-1"></i>{t("restore")}
                                                                                </Button>
                                                                                <Button color="soft-danger" size="sm" onClick={() => confirmForceDelete(a)} style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-delete-bin-line me-1"></i>{t("delete_forever")}
                                                                                </Button>
                                                                            </>) : (<>
                                                                                <Button color="soft-info" size="sm" onClick={() => viewAdmin(a.id)} style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-eye-line me-1"></i>{t("view")}
                                                                                </Button>
                                                                                <Link to={`/admins/edit/${a.id}`} className="btn btn-soft-primary btn-sm" style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                                                </Link>
                                                                                <Button color="soft-danger" size="sm"
                                                                                    onClick={() => confirmDelete(a.id, a.name)}
                                                                                    disabled={isCurrentUser}
                                                                                    style={isCurrentUser ? { opacity: 0.5, cursor: "not-allowed", borderRadius: "6px" } : { borderRadius: "6px" }}>
                                                                                    <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                                                </Button>
                                                                            </>)}
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        }) : (
                                                            <tr>
                                                                <td colSpan={7} className="text-center py-4 text-muted">
                                                                    <i className={`${showTrash ? "ri-delete-bin-2-line" : "ri-inbox-line"} me-2`}></i>
                                                                    {showTrash ? t("trash_empty") : t("no_members_found")}
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </Table>
                                            </div>
                                        </div>

                                        {/* ── MOBILE CARD LIST ── */}
                                        <div className="admin-mobile-list px-3">
                                            {currentItems.length > 0 ? currentItems.map((a, index) => {
                                                const role = getRoleDetails(a.role_id, t);
                                                const isCurrentUser = a.id === currentUserId;
                                                return (
                                                    <div key={a.id} className={`admin-mobile-card ${isCurrentUser ? "is-me" : ""}`}>
                                                        <div className="admin-mobile-card-top">
                                                            <Input type="checkbox"
                                                                checked={selectedIds.includes(a.id)}
                                                                onChange={() => toggleSelectOne(a.id)}
                                                                disabled={isCurrentUser}
                                                                style={{ borderRadius: "4px", flexShrink: 0, marginTop: 2 }}
                                                            />
                                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                                <div className="fw-semibold d-flex align-items-center gap-1 flex-wrap" style={{ fontSize: "14px" }}>
                                                                    <span>{index + indexOfFirst + 1}. {a.name}</span>
                                                                    {isCurrentUser && (
                                                                        <Badge color="dark" pill style={{ fontSize: "10px", padding: "2px 7px" }}>{t("you")}</Badge>
                                                                    )}
                                                                </div>
                                                                <div style={{ fontSize: "12px", color: "#64748b", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                                    {a.email}
                                                                </div>
                                                            </div>
                                                            <span style={{ color: role.color, fontWeight: 600, fontSize: "11px", textTransform: "uppercase", padding: "2px 8px", borderRadius: "4px", background: `${role.color}15`, flexShrink: 0 }}>
                                                                {role.text}
                                                            </span>
                                                        </div>
                                                        <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: 8 }}>
                                                            {showTrash ? new Date(a.deleted_at).toLocaleString() : new Date(a.created_at).toLocaleDateString()}
                                                        </div>
                                                        <div className="admin-mobile-card-actions">
                                                            {showTrash ? (<>
                                                                <Button color="soft-success" size="sm" onClick={() => confirmRestore(a)} style={{ borderRadius: "6px" }}>
                                                                    <i className="ri-refresh-line me-1"></i>{t("restore")}
                                                                </Button>
                                                                <Button color="soft-danger" size="sm" onClick={() => confirmForceDelete(a)} style={{ borderRadius: "6px" }}>
                                                                    <i className="ri-delete-bin-line me-1"></i>{t("delete_forever")}
                                                                </Button>
                                                            </>) : (<>
                                                                <Button color="soft-info" size="sm" onClick={() => viewAdmin(a.id)} style={{ borderRadius: "6px" }}>
                                                                    <i className="ri-eye-line me-1"></i>{t("view")}
                                                                </Button>
                                                                <Link to={`/admins/edit/${a.id}`} className="btn btn-soft-primary btn-sm" style={{ borderRadius: "6px" }}>
                                                                    <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                                </Link>
                                                                <Button color="soft-danger" size="sm"
                                                                    onClick={() => confirmDelete(a.id, a.name)}
                                                                    disabled={isCurrentUser}
                                                                    style={isCurrentUser ? { opacity: 0.5, cursor: "not-allowed", borderRadius: "6px" } : { borderRadius: "6px" }}>
                                                                    <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                                </Button>
                                                            </>)}
                                                        </div>
                                                    </div>
                                                );
                                            }) : (
                                                <div className="text-center py-4 text-muted">
                                                    <i className={`${showTrash ? "ri-delete-bin-2-line" : "ri-inbox-line"} me-2`}></i>
                                                    {showTrash ? t("trash_empty") : t("no_members_found")}
                                                </div>
                                            )}
                                        </div>

                                        {/* ── PAGINATION ── */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3 admin-pagination-wrap">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, activeList.length)}</b> {t("of")} <b>{activeList.length}</b> {t("entries")}
                                                </div>
                                                <ul className="pagination pagination-sm mb-0 gap-1 flex-wrap justify-content-center">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage(p => p - 1)} style={{ borderRadius: "6px" }}>{t("previous")}</button>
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
                                                        <button className="page-link" onClick={() => setCurrentPage(p => p + 1)} style={{ borderRadius: "6px" }}>{t("next")}</button>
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
                <ModalHeader toggle={() => setViewModal(!viewModal)} className="fw-bold">{t("admin_details")}</ModalHeader>
                <ModalBody>
                    {viewLoading ? <div className="text-center p-4"><Spinner /></div>
                        : selectedAdmin && (
                            <Table bordered responsive className="mb-0">
                                <tbody>
                                    <tr><th style={{ width: "35%" }}>{t("full_name")}</th><td>{selectedAdmin.name}</td></tr>
                                    <tr><th>{t("email")}</th><td style={{ wordBreak: "break-all" }}>{selectedAdmin.email}</td></tr>
                                    <tr><th>{t("role")}</th><td>
                                        <span style={{ color: getRoleDetails(selectedAdmin.role_id, t).color, fontWeight: 600, fontSize: "12px", textTransform: "uppercase" }}>
                                            {getRoleDetails(selectedAdmin.role_id, t).text}
                                        </span>
                                    </td></tr>
                                    <tr><th>{t("created_date")}</th><td>{new Date(selectedAdmin.created_at).toLocaleString()}</td></tr>
                                </tbody>
                            </Table>
                        )}
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={() => setViewModal(false)} style={{ borderRadius: "8px" }}>{t("close")}</Button>
                </ModalFooter>
            </Modal>

            {/* Soft Delete */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("move_to_trash")}</h5>
                    {deleteTargetName && <p className="mb-2">{t("about_to_trash")} <strong className="text-danger">{deleteTargetName}</strong>.</p>}
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("can_restore_later")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: 110, borderRadius: 8 }}>
                        {deleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_trash_it")}</>}
                    </Button>
                    <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            {/* Bulk Delete */}
            <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_bulk_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("trash_n_admins", { count: selectedIds.length })}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("records_moved_to_trash", { count: selectedIds.length })}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: 130, borderRadius: 8 }}>
                        {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_trash_all")}</>}
                    </Button>
                    <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            {/* Bulk Restore */}
            <Modal isOpen={bulkRestoreModal} toggle={() => setBulkRestoreModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkRestoreModal(false)} className="border-0 pb-0">
                    <span className="text-success fw-bold"><i className="ri-refresh-line me-2"></i>{t("confirm_bulk_restore")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#f0fff4,#d4edda)", border: "2px solid #c3e6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-refresh-line text-success" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("restore_n_admins", { count: selectedIds.length })}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("records_restored", { count: selectedIds.length })}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="success" disabled={bulkRestoring} onClick={handleConfirmedBulkRestore} style={{ minWidth: 130, borderRadius: 8 }}>
                        {bulkRestoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("yes_restore_all")}</>}
                    </Button>
                    <Button color="light" onClick={() => setBulkRestoreModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            {/* Bulk Force Delete */}
            <Modal isOpen={bulkForceDeleteModal} toggle={() => setBulkForceDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkForceDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("bulk_permanent_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("delete_n_admins_forever", { count: selectedIds.length })}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("action_cannot_be_undone")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkForceDeleting} onClick={handleConfirmedBulkForceDelete} style={{ minWidth: 130, borderRadius: 8 }}>
                        {bulkForceDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("delete_forever_confirm")}</>}
                    </Button>
                    <Button color="light" onClick={() => setBulkForceDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            {/* Restore */}
            <Modal isOpen={restoreModal} toggle={() => setRestoreModal(false)} centered size="sm">
                <ModalHeader toggle={() => setRestoreModal(false)} className="border-0 pb-0">
                    <span className="text-success fw-bold"><i className="ri-refresh-line me-2"></i>{t("confirm_restore")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#f0fff4,#d4edda)", border: "2px solid #c3e6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-refresh-line text-success" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("restore_admin")}</h5>
                    {restoreTarget && <p className="mb-2">{t("restore_name", { name: restoreTarget.name })}</p>}
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="success" disabled={restoring} onClick={handleRestore} style={{ minWidth: 110, borderRadius: 8 }}>
                        {restoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("yes_restore")}</>}
                    </Button>
                    <Button color="light" onClick={() => setRestoreModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            {/* Force Delete */}
            <Modal isOpen={forceDeleteModal} toggle={() => setForceDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setForceDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("permanent_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("delete_forever_question")}</h5>
                    {forceDeleteTarget && <p className="mb-2">{t("permanently_delete", { name: forceDeleteTarget.name })}</p>}
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("action_cannot_be_undone")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={forceDeleting} onClick={handleForceDelete} style={{ minWidth: 130, borderRadius: 8 }}>
                        {forceDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("delete_forever_confirm")}</>}
                    </Button>
                    <Button color="light" onClick={() => setForceDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

        </div>
    );
};

export default AdminList;
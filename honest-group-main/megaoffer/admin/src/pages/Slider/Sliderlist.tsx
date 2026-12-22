import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Card, CardBody, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const SliderList: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [sliders, setSliders] = useState<any[]>([]);
    const [trashedSliders, setTrashedSliders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [showTrash, setShowTrash] = useState(false);
    const itemsPerPage = 10;
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [bulkRestoring, setBulkRestoring] = useState(false);
    const [bulkForceDeleting, setBulkForceDeleting] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [restoring, setRestoring] = useState(false);
    const [forceDeleting, setForceDeleting] = useState(false);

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

    const fetchSliders = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/sliders");
            setSliders(Array.isArray(res) ? res : res.data || []);
        } catch { toast.error(t("failed_to_load")); }
        finally { setLoading(false); }
    }, [t]);

    const fetchTrash = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/sliders/trash");
            setTrashedSliders(Array.isArray(res) ? res : res.data || []);
        } catch {
            setTrashedSliders([]);
        }
        finally { setLoading(false); }
    }, []);

    useEffect(() => {
        if (showTrash) fetchTrash(); else fetchSliders();
    }, [showTrash, fetchSliders, fetchTrash]);

    const filteredSliders = useMemo(() => {
        let list = sliders;
        if (!search) return list;
        const q = search.toLowerCase().trim();
        return list.filter((s, i) =>
            !isNaN(Number(q)) ? (i + 1) === Number(q) : s.name.toLowerCase().includes(q)
        );
    }, [sliders, search]);

    const filteredTrash = useMemo(() => {
        if (!search) return trashedSliders;
        const q = search.toLowerCase().trim();
        return trashedSliders.filter(s => s.name.toLowerCase().includes(q));
    }, [trashedSliders, search]);

    const activeList = showTrash ? filteredTrash : filteredSliders;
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
            setSelectedIds(currentItems.map(s => s.id));
        } else {
            setSelectedIds([]);
        }
    };

    const toggleSelectOne = (id: number) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const exportToExcel = () => {
        const data = filteredSliders.map((s, i) => ({
            "No.": i + 1,
            [t("slider")]: s.name,
            [t("slides_count")]: s?.slides?.length ?? 0,
            [t("status")]: s.is_active ? t("active") : t("inactive"),
            [t("created_at")]: new Date(s.created_at).toLocaleDateString(),
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sliders");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Slider_List.xlsx");
        toast.success(t("export_excel_success"));
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        const rows = filteredSliders.map((s, i) => [
            i + 1,
            s.name,
            s?.slides?.length ?? 0,
            s.is_active ? t("active") : t("inactive"),
            new Date(s.created_at).toLocaleDateString(),
        ]);
        doc.text(t("slider_list"), 14, 15);
        autoTable(doc, { head: [[t("sr_no"), t("slider"), t("slides_count"), t("status"), t("created_at")]], body: rows, startY: 20 });
        doc.save("Slider_List.pdf");
        toast.success(t("export_pdf_success"));
    };

    const handlePrint = () => {
        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(`
            <html><head><title>${t("slider_list")}</title>
            <style>
                body{font-family:Arial,sans-serif;font-size:13px;padding:20px}
                h2{margin-bottom:6px}p{margin:0 0 14px;color:#666;font-size:12px}
                table{width:100%;border-collapse:collapse}
                th{background:#f3f4f6;padding:8px 10px;text-align:left;border:1px solid #ddd;font-size:12px}
                td{padding:7px 10px;border:1px solid #ddd;font-size:12px}
                tr:nth-child(even){background:#f9fafb}
            </style></head><body>
            <h2>${t("slider_list")}</h2>
            <p>${t("showing_entries", { first: 1, last: filteredSliders.length, total: filteredSliders.length })}</p>
            <table>
                <thead><tr><th>${t("sr_no")}</th><th>${t("slider")}</th><th>${t("slides_count")}</th><th>${t("status")}</th><th>${t("created_at")}</th></tr></thead>
                <tbody>
                ${filteredSliders.map((s, i) => `<tr>
                    <td>${i + 1}</td><td><b>${s.name}</b></td><td>${s?.slides?.length ?? 0}</td>
                    <td style="color:${s.is_active ? '#28a745' : '#6c757d'};font-weight:600">${s.is_active ? t("active") : t("inactive")}</td>
                    <td>${new Date(s.created_at).toLocaleDateString()}</td>
                </tr>`).join("")}
                </tbody>
            </table></body></html>`);
        win.document.close();
        win.focus();
        setTimeout(() => { win.print(); win.close(); }, 300);
    };

    const confirmDelete = (id: number, name: string) => {
        setDeleteTargetId(id);
        setDeleteTargetName(name);
        setDeleteModal(true);
    };

    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/sliders/${deleteTargetId}`);
            toast.success(t("deleted_success"));
            setSliders(prev => prev.filter(s => s.id !== deleteTargetId));
            setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
        } catch { toast.error(t("delete_failed")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); setDeleteTargetName(""); }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        setBulkDeleteModal(true);
    };

    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map(id => api.delete(`/api/admin/sliders/${id}`)));
            toast.success(t("bulk_delete_success", { count: selectedIds.length }));
            setSliders(prev => prev.filter(s => !selectedIds.includes(s.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_delete_failed")); fetchSliders(); }
        finally { setBulkDeleting(false); setBulkDeleteModal(false); }
    };

    const handleBulkRestore = async () => {
        if (selectedIds.length === 0) return;
        setBulkRestoreModal(true);
    };

    const handleConfirmedBulkRestore = async () => {
        try {
            setBulkRestoring(true);
            await Promise.all(selectedIds.map(id => api.post(`/api/admin/sliders/${id}/restore`)));
            toast.success(t("bulk_restore_success", { count: selectedIds.length }));
            setTrashedSliders(prev => prev.filter(s => !selectedIds.includes(s.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_restore_failed")); fetchTrash(); }
        finally { setBulkRestoring(false); setBulkRestoreModal(false); }
    };

    const handleBulkForceDelete = async () => {
        if (selectedIds.length === 0) return;
        setBulkForceDeleteModal(true);
    };

    const handleConfirmedBulkForceDelete = async () => {
        try {
            setBulkForceDeleting(true);
            await Promise.all(selectedIds.map(id => api.delete(`/api/admin/sliders/${id}/force-delete`)));
            toast.success(t("bulk_permanent_delete_success", { count: selectedIds.length }));
            setTrashedSliders(prev => prev.filter(s => !selectedIds.includes(s.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_permanent_delete_failed")); fetchTrash(); }
        finally { setBulkForceDeleting(false); setBulkForceDeleteModal(false); }
    };

    const confirmRestore = (slider: any) => {
        setRestoreTarget(slider);
        setRestoreModal(true);
    };

    const handleRestore = async () => {
        try {
            setRestoring(true);
            await api.post(`/api/admin/sliders/${restoreTarget.id}/restore`);
            toast.success(t("restored_success"));
            setTrashedSliders(prev => prev.filter(s => s.id !== restoreTarget.id));
        } catch { toast.error(t("restore_failed")); }
        finally { setRestoring(false); setRestoreModal(false); setRestoreTarget(null); }
    };

    const confirmForceDelete = (slider: any) => {
        setForceDeleteTarget(slider);
        setForceDeleteModal(true);
    };

    const handleForceDelete = async () => {
        try {
            setForceDeleting(true);
            await api.delete(`/api/admin/sliders/${forceDeleteTarget.id}/force-delete`);
            toast.success(t("permanent_deleted_success"));
            setTrashedSliders(prev => prev.filter(s => s.id !== forceDeleteTarget.id));
        } catch { toast.error(t("permanent_delete_failed")); }
        finally { setForceDeleting(false); setForceDeleteModal(false); setForceDeleteTarget(null); }
    };

    const handleToggleActive = async (slider: any) => {
        const newState = !slider.is_active;
        setSliders(prev =>
            prev.map(s => (s.id === slider.id ? { ...s, is_active: newState } : s))
        );
        try {
            await api.update(`/api/admin/sliders/${slider.id}`, { is_active: newState });
            toast.success(`Slider ${newState ? t("activate") : t("deactivate")} ✅`);
        } catch {
            toast.error(t("failed_to_load"));
            setSliders(prev =>
                prev.map(s => (s.id === slider.id ? { ...s, is_active: slider.is_active } : s))
            );
        }
    };

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4">

                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 border-bottom pb-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-bold">
                                            {showTrash ? t("deleted_sliders") : t("slider_list")}
                                        </h4>
                                        <Badge color={showTrash ? "danger" : "info"} pill
                                            style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total", { count: filteredSliders.length })}
                                        </Badge>
                                    </div>
                                    <div className="d-flex flex-wrap gap-2 align-items-center">

                                        {!showTrash && (
                                            <Button color="primary" size="sm" className="px-4 py-2 fw-semibold"
                                                style={{ borderRadius: "8px", fontSize: "15px" }}
                                                onClick={() => navigate("/sliders/create")}>
                                                <i className="ri-add-line align-bottom me-1"></i> {t("add_new")}
                                            </Button>
                                        )}

                                        {!showTrash && (
                                            <>
                                                <Button color="success" outline size="sm" className="px-3 py-2"
                                                    onClick={exportToExcel}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    <i className="ri-file-excel-2-line align-bottom me-1"></i> {t("excel")}
                                                </Button>
                                                <Button color="danger" outline size="sm" className="px-3 py-2"
                                                    onClick={exportToPDF}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    <i className="ri-file-pdf-line align-bottom me-1"></i> {t("pdf")}
                                                </Button>
                                                <Button color="secondary" outline size="sm" className="px-3 py-2"
                                                    onClick={handlePrint}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    <i className="ri-printer-line align-bottom me-1"></i> {t("print")}
                                                </Button>
                                            </>
                                        )}

                                        <Button
                                            color={showTrash ? "secondary" : "warning"}
                                            outline size="sm"
                                            className="px-3 py-2"
                                            style={{ borderRadius: "8px", fontSize: "15px" }}
                                            onClick={() => { setShowTrash((p) => !p); setSearch(""); setCurrentPage(1); setSelectedIds([]); }}>
                                            <i className={`ri-${showTrash ? "user-line" : "delete-bin-line"} align-bottom me-1`}></i>
                                            {showTrash ? t("active_sliders") : t("deleted_sliders")}
                                        </Button>

                                        {selectedIds.length > 0 && !showTrash && (
                                            <Button color="danger" size="sm" className="px-3 py-2 fw-semibold"
                                                disabled={bulkDeleting}
                                                onClick={handleBulkDelete}
                                                style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                {bulkDeleting ? (
                                                    <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                ) : (
                                                    <><i className="ri-delete-bin-line align-bottom me-1"></i>{t("delete_selected", { count: selectedIds.length })}</>
                                                )}
                                            </Button>
                                        )}

                                        {selectedIds.length > 0 && showTrash && (
                                            <>
                                                <Button color="success" size="sm" className="px-3 py-2 fw-semibold"
                                                    disabled={bulkRestoring}
                                                    onClick={handleBulkRestore}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkRestoring ? (
                                                        <><Spinner size="sm" className="me-1" />{t("restoring")}...</>
                                                    ) : (
                                                        <><i className="ri-refresh-line align-bottom me-1"></i>{t("restore_selected", { count: selectedIds.length })}</>
                                                    )}
                                                </Button>
                                                <Button color="danger" size="sm" className="px-3 py-2 fw-semibold"
                                                    disabled={bulkForceDeleting}
                                                    onClick={handleBulkForceDelete}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkForceDeleting ? (
                                                        <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                    ) : (
                                                        <><i className="ri-delete-bin-fill align-bottom me-1"></i>{t("delete_forever_selected", { count: selectedIds.length })}</>
                                                    )}
                                                </Button>
                                            </>
                                        )}

                                        <Input
                                            type="text"
                                            placeholder={t("search_sliders")}
                                            value={search}
                                            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                            style={{ width: "260px", height: "42px", borderRadius: "8px" }}
                                        />
                                    </div>
                                </div>

                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="align-middle mb-0 table-sm">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}>
                                                            <Input type="checkbox"
                                                                onChange={toggleSelectAll}
                                                                checked={selectedIds.length > 0 && selectedIds.length === currentItems.length}
                                                                style={{ borderRadius: "4px" }}
                                                            />
                                                        </th>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("slider")}</th>
                                                        <th>{t("slides_count")}</th>
                                                        <th>{t("status")}</th>
                                                        <th>{showTrash ? t("deleted_at") : t("created_at")}</th>
                                                        <th className="text-end" style={{ paddingRight: "30px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? currentItems.map((s, index) => {
                                                        const isDeleted = !!s.deleted_at;
                                                        return (
                                                            <React.Fragment key={s.id}>
                                                                <tr style={{
                                                                    background: isDeleted ? "var(--bs-secondary-bg, #f3f4f6)" : undefined,
                                                                    opacity: isDeleted ? 0.65 : 1,
                                                                    transition: "all 0.2s",
                                                                }}>
                                                                    <td>
                                                                        <Input type="checkbox"
                                                                            checked={selectedIds.includes(s.id)}
                                                                            onChange={() => toggleSelectOne(s.id)}
                                                                            style={{ borderRadius: "4px" }}
                                                                        />
                                                                    </td>
                                                                    <td>{index + indexOfFirst + 1}</td>
                                                                    <td className="fw-medium">
                                                                        <div className="d-flex align-items-center gap-2">
                                                                            <div
                                                                                className="d-flex align-items-center justify-content-center rounded-circle text-white fw-bold"
                                                                                style={{
                                                                                    width: "36px",
                                                                                    height: "36px",
                                                                                    backgroundColor: s.is_active ? "#0ab39c" : "#878a99",
                                                                                    fontSize: "14px",
                                                                                }}
                                                                            >
                                                                                {s.name.charAt(0).toUpperCase()}
                                                                            </div>
                                                                            <span className="text-primary">{s.name}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td>
                                                                        <Badge color="info" pill>
                                                                            {s?.slides?.length ?? 0}
                                                                        </Badge>
                                                                    </td>
                                                                    <td>
                                                                        <Badge color={s.is_active ? "success" : "secondary"} pill>
                                                                            {s.is_active ? t("active") : t("inactive")}
                                                                        </Badge>
                                                                    </td>
                                                                    <td style={{ fontSize: "12px", whiteSpace: "nowrap" }}>
                                                                        {showTrash
                                                                            ? new Date(s.deleted_at).toLocaleString()
                                                                            : new Date(s.created_at).toLocaleDateString()
                                                                        }
                                                                    </td>
                                                                    <td className="text-end">
                                                                        <div className="d-flex justify-content-end gap-2">
                                                                            {showTrash ? (
                                                                                <>
                                                                                    <Button color="soft-success" size="sm"
                                                                                        onClick={() => confirmRestore(s)}
                                                                                        style={{ borderRadius: "6px" }}>
                                                                                        <i className="ri-refresh-line me-1"></i>{t("restore")}
                                                                                    </Button>
                                                                                    <Button color="danger" size="sm"
                                                                                        onClick={() => confirmForceDelete(s)}
                                                                                        style={{ borderRadius: "6px" }}>
                                                                                        <i className="ri-delete-bin-fill me-1"></i>{t("permanent_delete")}
                                                                                    </Button>
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <Button color="soft-info" size="sm"
                                                                                        onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                                                                                        style={{ borderRadius: "6px" }}>
                                                                                        <i className="ri-eye-line me-1"></i>{t("view")}
                                                                                    </Button>
                                                                                    <Button color="soft-primary" size="sm"
                                                                                        onClick={() => navigate(`/sliders/edit/${s.id}`)}
                                                                                        style={{ borderRadius: "6px" }}>
                                                                                        <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                                                    </Button>
                                                                                    <Button color={s.is_active ? "soft-warning" : "soft-success"} size="sm"
                                                                                        onClick={() => handleToggleActive(s)}
                                                                                        style={{ borderRadius: "6px" }}>
                                                                                        <i className={s.is_active ? "ri-pause-circle-line" : "ri-play-circle-line"} me-1></i>
                                                                                        {s.is_active ? t("deactivate") : t("activate")}
                                                                                    </Button>
                                                                                    <Button color="soft-danger" size="sm"
                                                                                        onClick={() => confirmDelete(s.id, s.name)}
                                                                                        style={{ borderRadius: "6px" }}>
                                                                                        <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                                                    </Button>
                                                                                </>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                </tr>

                                                                {!showTrash && expandedId === s.id && (
                                                                    <tr>
                                                                        <td colSpan={7} className="p-0">
                                                                            <div className="p-3 bg-light border-top">
                                                                                <h6 className="mb-2 text-muted small fw-bold text-uppercase">
                                                                                    <i className="ri-image-line me-1"></i> {t("slides_preview", { name: s.name })}
                                                                                </h6>
                                                                                {!s?.slides?.length ? (
                                                                                    <p className="text-muted fst-italic small mb-0">
                                                                                        {t("no_slides")}
                                                                                    </p>
                                                                                ) : (
                                                                                    <Row className="g-2">
                                                                                        {s.slides
                                                                                            .sort((a: any, b: any) => a.sort_order - b.sort_order)
                                                                                            .map((slide: any) => (
                                                                                                <Col key={slide.id} xs={6} sm={4} md={3} lg={2}>
                                                                                                    <div
                                                                                                        className="border rounded overflow-hidden shadow-sm"
                                                                                                        style={{ opacity: slide.is_active ? 1 : 0.5 }}
                                                                                                    >
                                                                                                        <div
                                                                                                            style={{
                                                                                                                height: "80px",
                                                                                                                background: "#e9ecef",
                                                                                                                overflow: "hidden",
                                                                                                                position: "relative",
                                                                                                            }}
                                                                                                        >
                                                                                                            {slide.image_url ? (
                                                                                                                <img
                                                                                                                    src={slide.image_url}
                                                                                                                    alt={slide.title_en}
                                                                                                                    style={{
                                                                                                                        width: "100%",
                                                                                                                        height: "100%",
                                                                                                                        objectFit: "cover",
                                                                                                                    }}
                                                                                                                />
                                                                                                            ) : (
                                                                                                                <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                                                                                                                    <i className="ri-image-line" style={{ fontSize: "24px" }}></i>
                                                                                                                </div>
                                                                                                            )}
                                                                                                            <span className="position-absolute top-0 start-0 badge bg-dark m-1" style={{ fontSize: "8px" }}>
                                                                                                                #{slide.sort_order}
                                                                                                            </span>
                                                                                                            {!slide.is_active && (
                                                                                                                <span className="position-absolute top-0 end-0 badge bg-secondary m-1" style={{ fontSize: "8px" }}>
                                                                                                                    {t("inactive")}
                                                                                                                </span>
                                                                                                            )}
                                                                                                        </div>
                                                                                                        <div className="p-1 text-truncate small" style={{ fontSize: "11px" }}>
                                                                                                            {slide.title_en || t("no_slides")}
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </Col>
                                                                                            ))}
                                                                                    </Row>
                                                                                )}
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </React.Fragment>
                                                        );
                                                    }) : (
                                                        <tr>
                                                            <td colSpan={7} className="text-center py-4 text-muted">
                                                                <i className={`${showTrash ? "ri-delete-bin-2-line" : "ri-inbox-line"} me-2`}></i>
                                                                {showTrash ? t("deleted_sliders") : t("no_slides")}
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing_entries", {
                                                        first: indexOfFirst + 1,
                                                        last: Math.min(indexOfLast, activeList.length),
                                                        total: activeList.length
                                                    })}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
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

            {/* ── MODALS ── */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("move_to_trash")}</h5>
                    {deleteTargetName && <p className="mb-2">{t("about_to_trash", { name: deleteTargetName })}</p>}
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("restore_warning")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: 110, borderRadius: 8 }}>
                        {deleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete")}</>}
                    </Button>
                    <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("bulk_delete_confirm", { count: selectedIds.length })}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("bulk_delete_warning")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: 130, borderRadius: 8 }}>
                        {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete")} All</>}
                    </Button>
                    <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={bulkRestoreModal} toggle={() => setBulkRestoreModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkRestoreModal(false)} className="border-0 pb-0">
                    <span className="text-success fw-bold"><i className="ri-refresh-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#f0fff4,#d4edda)", border: "2px solid #c3e6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-refresh-line text-success" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("bulk_restore_confirm", { count: selectedIds.length })}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: 13 }}>{t("restore_warning")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="success" disabled={bulkRestoring} onClick={handleConfirmedBulkRestore} style={{ minWidth: 130, borderRadius: 8 }}>
                        {bulkRestoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("yes_restore")} All</>}
                    </Button>
                    <Button color="light" onClick={() => setBulkRestoreModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={bulkForceDeleteModal} toggle={() => setBulkForceDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkForceDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-fill text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("bulk_permanent_delete_confirm", { count: selectedIds.length })}</h5>
                    <p className="text-danger fw-bold mb-0" style={{ fontSize: 13 }}>{t("bulk_permanent_warning")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkForceDeleting} onClick={handleConfirmedBulkForceDelete} style={{ minWidth: 130, borderRadius: 8 }}>
                        {bulkForceDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("yes_permanent_delete")}</>}
                    </Button>
                    <Button color="light" onClick={() => setBulkForceDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={restoreModal} toggle={() => setRestoreModal(false)} centered size="sm">
                <ModalHeader toggle={() => setRestoreModal(false)} className="border-0 pb-0">
                    <span className="text-success fw-bold"><i className="ri-refresh-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#f0fff4,#d4edda)", border: "2px solid #c3e6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-refresh-line text-success" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("restore_slider")}</h5>
                    {restoreTarget && <p className="mb-2">{t("restore_slider")} <strong className="text-success">{restoreTarget.name}</strong> {t("restore_slider")}?</p>}
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="success" disabled={restoring} onClick={handleRestore} style={{ minWidth: 110, borderRadius: 8 }}>
                        {restoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("yes_restore")}</>}
                    </Button>
                    <Button color="light" onClick={() => setRestoreModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={forceDeleteModal} toggle={() => setForceDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setForceDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: 65, height: 65, borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                        <i className="ri-delete-bin-fill text-danger" style={{ fontSize: 30 }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("permanent_delete_slider")}</h5>
                    {forceDeleteTarget && <p className="mb-2">{t("permanent_delete_slider")} <strong className="text-danger">{forceDeleteTarget.name}</strong>?</p>}
                    <p className="text-danger fw-bold mb-0" style={{ fontSize: 13 }}>{t("bulk_permanent_warning")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={forceDeleting} onClick={handleForceDelete} style={{ minWidth: 130, borderRadius: 8 }}>
                        {forceDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("yes_permanent_delete")}</>}
                    </Button>
                    <Button color="light" onClick={() => setForceDeleteModal(false)} style={{ minWidth: 90, borderRadius: 8 }}>{t("cancel")}</Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default SliderList;
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { APIClient } from "../../helpers/api_helper";
import {
    Card, CardBody, Col, Container, Row, Table, Badge,
    Spinner, Button, Modal, ModalHeader, ModalBody, ModalFooter, Input,
} from "reactstrap";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

/* ================= INTERFACE ================= */
interface Management {
    promoted_from_type: string;
    id: number;
    management_code: string;
    name: string;
    mobile: string;
    city: string;
    address?: string;
    commission?: number;
    photo: string | null;
    is_active: boolean;
    email?: string;
    created_at?: string;
    deleted_at?: string | null;
    promoted_from_id?: number | null;
    total_tickets?: number;
    paid_tickets?: number;
    is_promoted?: boolean;
    promoted_to_type?: string | null;
}

/* ================= AVATAR ================= */
const MgmtAvatar: React.FC<{ item: Management; size?: number; isDeleted?: boolean }> = ({ item, size = 36, isDeleted = false }) => {
    const avatarUrl = item.photo ? `${STORAGE_URL}/${item.photo}` : null;
    const initials = item.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    const colors = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#db2777", "#2563eb"];
    const color = isDeleted ? "#9ca3af" : colors[item.id % colors.length];

    if (avatarUrl) {
        return (
            <img src={avatarUrl} alt={item.name}
                style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: "2px solid #e5e7eb", filter: isDeleted ? "grayscale(100%) opacity(0.5)" : "none" }}
            />
        );
    }
    return (
        <div style={{ width: size, height: size, borderRadius: "50%", background: color, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: size * 0.38, flexShrink: 0, opacity: isDeleted ? 0.5 : 1 }}>
            {initials}
        </div>
    );
};

/* ================= MAIN COMPONENT ================= */
const ManagementList: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [totalAllCount, setTotalAllCount] = useState(0);
    const [data, setData] = useState<Management[]>([]);
    const [loading, setLoading] = useState(true);
    const [codeSearch, setCodeSearch] = useState("");
    const [mobileSearch, setMobileSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [showDeleted, setShowDeleted] = useState(false);
    const [restoring, setRestoring] = useState<number | null>(null);
    const itemsPerPage = 10;

    const [schemes, setSchemes] = useState<any[]>([]);
    const [selectedScheme, setSelectedScheme] = useState<string>("");

    const [viewModal, setViewModal] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Management | null>(null);
    const [selectedSrNo, setSelectedSrNo] = useState(0);
    const [viewLoading, setViewLoading] = useState(false);
    const [lightboxImg, setLightboxImg] = useState<string | null>(null);

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleteTargetName, setDeleteTargetName] = useState("");
    const [deleting, setDeleting] = useState(false);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    const [bulkRestoreModal, setBulkRestoreModal] = useState(false);
    const [bulkRestoring, setBulkRestoring] = useState(false);
    const [bulkHardDeleteModal, setBulkHardDeleteModal] = useState(false);
    const [bulkHardDeleting, setBulkHardDeleting] = useState(false);

    const [hardDeleteModal, setHardDeleteModal] = useState(false);
    const [hardDeleteTargetId, setHardDeleteTargetId] = useState<number | null>(null);
    const [hardDeleteTargetName, setHardDeleteTargetName] = useState("");
    const [hardDeleting, setHardDeleting] = useState(false);

    /* ── FETCH SCHEMES FOR FILTER ── */
    const fetchSchemes = useCallback(async () => {
        try {
            const res: any = await api.get("/api/admin/schemes");
            setSchemes(Array.isArray(res) ? res : res?.data || []);
        } catch {
            toast.error(t("fetch_failed") || "Failed to load schemes");
        }
    }, [t]);

    useEffect(() => { fetchSchemes(); }, [fetchSchemes]);

    /* ── FETCH MANAGEMENT DATA ── */
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            let url = showDeleted ? "/api/admin/managements?trashed=1" : "/api/admin/managements";

            if (selectedScheme) {
                url += (url.includes("?") ? "&" : "?") + `scheme_id=${selectedScheme}`;
            }

            const res: any = await api.get(url);
            const d = res?.data?.data ?? res?.data ?? res;

            if (!selectedScheme && Array.isArray(d)) {
                setTotalAllCount(d.length);
            }

            setData(Array.isArray(d) ? d : []);
        } catch {
            toast.error(t("mgmt_failed_to_load"));
        } finally {
            setLoading(false);
        }
    }, [showDeleted, selectedScheme, t]);

    useEffect(() => { fetchData(); setSelectedIds([]); setCurrentPage(1); }, [fetchData]);

    /* ── FILTER & SORT ── */
    const filteredData = useMemo(() => {
        let result = [...data];

        if (codeSearch) {
            const qCode = codeSearch.trim().toLowerCase();
            result = result.filter((item) =>
                (item.management_code || "").trim().toLowerCase() === qCode ||
                (Number(qCode) && Number(item.management_code) === Number(qCode))
            );
        }

        if (mobileSearch) {
            const rawMobile = mobileSearch.trim();
            const cleanSearchMobile = rawMobile.replace(/[^0-9]/g, "");
            const searchLast10 = cleanSearchMobile.length >= 10 ? cleanSearchMobile.slice(-10) : cleanSearchMobile;

            result = result.filter((item) => {
                const itemMobile = String(item.mobile || "").trim();
                const cleanItemMobile = itemMobile.replace(/[^0-9]/g, "");
                const itemLast10 = cleanItemMobile.length >= 10 ? cleanItemMobile.slice(-10) : cleanItemMobile;

                return (
                    itemMobile === rawMobile ||
                    cleanItemMobile === cleanSearchMobile ||
                    (searchLast10 && itemLast10 === searchLast10)
                );
            });
        }

        // ✅ Default Sort: Small to Big by management_code
        result.sort((a, b) => {
            const codeA = parseInt(a.management_code, 10) || 0;
            const codeB = parseInt(b.management_code, 10) || 0;
            return codeA - codeB;
        });

        return result;
    }, [data, codeSearch, mobileSearch]);

    /* ── SELECT ── */
    const toggleSelectAll = (e: any) => setSelectedIds(e.target.checked ? filteredData.map((i) => i.id) : []);
    const toggleSelectOne = (id: number) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

    /* ── EXPORT EXCEL ── */
    const exportToExcel = () => {
        const rows = filteredData.map((item, i) => ({
            [t("sr_no")]: i + 1,
            [t("management_code")]: item.management_code,
            [t("full_name")]: item.name,
            [t("mobile_number")]: item.mobile,
            [t("city")]: item.city,
            "Total Tickets": `${item.total_tickets || 0}`,
            [t("status")]: item.is_active ? t("active") : t("inactive"),
            [t("created_date")]: item.created_at ? new Date(item.created_at).toLocaleDateString("en-IN") : "-",
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Management");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), "Management_List.xlsx");
        toast.success(t("excel_exported"));
    };

    /* ── EXPORT PDF ── */
    const exportToPDF = async () => {
    const toastId = toast.loading("Preparing PDF Document... Please wait.");
    try {
        const html2canvas = (await import("html2canvas")).default;
 
        const schemeObj = schemes.find((s: any) => s.id.toString() === selectedScheme);
        const schemeName = schemeObj ? schemeObj.scheme_name : (t("all_schemes") || "All");
        const totalPaid = filteredData.reduce((sum, item) => sum + (item.paid_tickets || 0), 0);
        const totalTickets = filteredData.reduce((sum, item) => sum + (item.total_tickets || 0), 0);
 
        const ROWS_PER_PAGE = 25;
        const chunks: Management[][] = [];
        for (let i = 0; i < filteredData.length; i += ROWS_PER_PAGE) {
            chunks.push(filteredData.slice(i, i + ROWS_PER_PAGE));
        }
        if (chunks.length === 0) chunks.push([]);
 
        const doc = new jsPDF("landscape", "pt", "a4");
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 15;
 
        const headerHtml = `
<tr style="background:#f3f4f6;">
<th style="padding:6px 8px;border:1px solid #ddd;text-align:left;">${t("sr_no")}</th>
<th style="padding:6px 8px;border:1px solid #ddd;text-align:left;">${t("management_code")}</th>
<th style="padding:6px 8px;border:1px solid #ddd;text-align:left;">${t("full_name")}</th>
<th style="padding:6px 8px;border:1px solid #ddd;text-align:left;">${t("mobile_number")}</th>
<th style="padding:6px 8px;border:1px solid #ddd;text-align:left;">${t("city")}</th>
<th style="padding:6px 8px;border:1px solid #ddd;text-align:left;">Total Tickets</th>
<th style="padding:6px 8px;border:1px solid #ddd;text-align:left;">${t("status")}</th>
</tr>`;
 
        const buildRowsHtml = (rows: Management[], startIndex: number) =>
            rows.map((item, idx) => `
<tr>
<td style="padding:5px 8px;border:1px solid #ddd;">${startIndex + idx + 1}</td>
<td style="padding:5px 8px;border:1px solid #ddd;">${item.management_code}</td>
<td style="padding:5px 8px;border:1px solid #ddd;font-weight:bold;">${item.name}</td>
<td style="padding:5px 8px;border:1px solid #ddd;">${item.mobile}</td>
<td style="padding:5px 8px;border:1px solid #ddd;">${item.city}</td>
<td style="padding:5px 8px;border:1px solid #ddd;">${item.total_tickets || 0}</td>
<td style="padding:5px 8px;border:1px solid #ddd;">${item.is_active ? t("active") : t("inactive")}</td>
</tr>`).join("");
 
        for (let pageIdx = 0; pageIdx < chunks.length; pageIdx++) {
            const chunk = chunks[pageIdx];
            const startIndex = pageIdx * ROWS_PER_PAGE;
            const isLastPage = pageIdx === chunks.length - 1;
 
            const container = document.createElement("div");
            container.style.position = "fixed";
            container.style.top = "-99999px";
            container.style.left = "0";
            container.style.width = "1400px";
            container.style.background = "#ffffff";
            container.style.padding = "16px";
            container.style.fontFamily = "'Noto Sans Gujarati', 'Hind Vadodara', Arial, sans-serif";
            container.style.color = "#000";
 
            container.innerHTML = `
                ${pageIdx === 0 ? `
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:10px;">
<h2 style="margin:0;font-size:20px;">${t("management_list_title")}</h2>
<div style="font-size:15px;font-weight:bold;">Offer: ${schemeName}</div>
</div>` : ""}
<table style="width:100%;border-collapse:collapse;font-size:12px;">
<thead>${headerHtml}</thead>
<tbody>${buildRowsHtml(chunk, startIndex)}</tbody>
                    ${isLastPage ? `
<tfoot>
<tr style="background:#f3f4f6;font-weight:bold;">
<td colspan="5" style="padding:8px;border:1px solid #ddd;text-align:right;">Total Tickets:</td>
<td style="padding:8px;border:1px solid #ddd;color:#15803d;">${totalPaid} / ${totalTickets}</td>
<td style="padding:8px;border:1px solid #ddd;"></td>
</tr>
</tfoot>` : ""}
</table>
            `;
 
            document.body.appendChild(container);
 
            try {
                const canvas = await html2canvas(container, {
                    scale: 1.5,
                    useCORS: true,
                    backgroundColor: "#ffffff",
                });
 
                const imgData = canvas.toDataURL("image/jpeg", 0.92);
                const imgWidth = pageWidth - margin * 2;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
 
                if (pageIdx > 0) doc.addPage();
                doc.addImage(imgData, "JPEG", margin, margin, imgWidth, Math.min(imgHeight, pageHeight - margin * 2));
            } finally {
                document.body.removeChild(container);
            }
        }
 
        doc.save("Management_List.pdf");
        toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
    } catch (e) {
        console.error(e);
        toast.update(toastId, { render: "Failed to export PDF.", type: "error", isLoading: false, autoClose: 3000 });
    }
};
    /* ── PRINT ── */
    const handlePrint = () => {
        const schemeObj = schemes.find((s: any) => s.id.toString() === selectedScheme);
        const schemeName = schemeObj ? schemeObj.scheme_name : (t("all_schemes") || "All");
        const totalPaid = filteredData.reduce((sum, item) => sum + (item.paid_tickets || 0), 0);
        const totalTickets = filteredData.reduce((sum, item) => sum + (item.total_tickets || 0), 0);

        const printContent = `
            <html><head><title>${t("management_list_title")}</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; color: #333; }
                .header-flex { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 14px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
                .header-left h2 { margin: 0 0 5px 0; font-size: 20px; }
                .header-left p { margin: 0; color: #6b7280; font-size: 12px; }
                .header-right { text-align: left; }
                .offer-badge { font-size: 16px; font-weight: bold; color: #000000; padding: 4px 12px;}
                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                th { background: #f9fafb; padding: 10px 10px; text-align: left; border: 1px solid #e5e7eb; font-size: 13px; font-weight: 600; color: #374151; }
                td { padding: 8px 10px; border: 1px solid #e5e7eb; font-size: 13px; }
                tr:nth-child(even) { background: #f9fafb; }
                .badge-active { color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
                .badge-inactive { color: #b91c1c; background: #fee2e2; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
                tfoot td { background: #f3f4f6; font-weight: bold; font-size: 14px; padding: 12px 10px; }
            </style></head><body>
            
            <div class="header-flex">
                <div class="header-left">
                    <h2>${t("management_list_title")}</h2>
                    <p>${t("printed_on")} ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} &nbsp;|&nbsp; ${t("total")}: ${filteredData.length}</p>
                </div>
                <div class="header-right">
                    <div class="offer-badge">Offer: ${schemeName}</div>
                </div>
            </div>

            <table><thead><tr>
                <th>${t("sr_no")}</th><th>${t("management_code")}</th><th>${t("full_name")}</th><th>${t("mobile_number")}</th><th>Total Tickets</th><th>${t("status")}</th>
            </tr></thead><tbody>
            ${filteredData.map((item, i) => `<tr>
                <td>${i + 1}</td>
                <td>${item.management_code}</td>
                <td>${item.name}</td>
                <td>${item.mobile}</td>
                <td><strong>${item.total_tickets || 0}</strong></td>
                <td><span class="${item.is_active ? "badge-active" : "badge-inactive"}">${item.is_active ? t("active") : t("inactive")}</span></td>
            </tr>`).join("")}
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4" style="text-align: right;">Total Tickets:</td>
                    <td style="color: #15803d;">${totalTickets}</td>
                    <td></td>
                </tr>
            </tfoot>
            </table></body></html>`;
        const win = window.open("", "_blank");
        if (win) { win.document.write(printContent); win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 300); }
    };

    /* ── SOFT DELETE ── */
    const confirmDelete = (id: number, name: string) => { setDeleteTargetId(id); setDeleteTargetName(name); setDeleteModal(true); };
    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/managements/${deleteTargetId}`);
            toast.success(t("mgmt_record_deleted"));
            setData((prev) => prev.filter((i) => i.id !== deleteTargetId));
            setSelectedIds((prev) => prev.filter((id) => id !== deleteTargetId));
        } catch { toast.error(t("mgmt_delete_failed")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); setDeleteTargetName(""); }
    };

    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/managements/${id}`)));
            toast.success(t("mgmt_bulk_delete_success"));
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch { toast.error(t("mgmt_bulk_delete_failed")); fetchData(); }
        finally { setBulkDeleting(false); setBulkDeleteModal(false); }
    };

    /* ── RESTORE ── */
    const handleRestore = async (id: number) => {
        try {
            setRestoring(id);
            await api.post(`/api/admin/managements/${id}/restore`);
            toast.success(t("mgmt_record_restored"));
            setData((prev) => prev.filter((i) => i.id !== id));
        } catch { toast.error(t("mgmt_restore_failed")); }
        finally { setRestoring(null); }
    };

    const confirmBulkRestore = () => { if (selectedIds.length === 0) return; setBulkRestoreModal(true); };
    const handleConfirmedBulkRestore = async () => {
        try {
            setBulkRestoring(true);
            await Promise.all(selectedIds.map((id) => api.post(`/api/admin/managements/${id}/restore`)));
            toast.success(t("mgmt_bulk_restore_success", { count: selectedIds.length }));
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch { toast.error(t("mgmt_bulk_restore_failed")); fetchData(); }
        finally { setBulkRestoring(false); setBulkRestoreModal(false); }
    };

    /* ── HARD DELETE ── */
    const confirmHardDelete = (id: number, name: string) => { setHardDeleteTargetId(id); setHardDeleteTargetName(name); setHardDeleteModal(true); };
    const handleConfirmedHardDelete = async () => {
        if (!hardDeleteTargetId) return;
        try {
            setHardDeleting(true);
            await api.delete(`/api/admin/managements/${hardDeleteTargetId}/force-delete`);
            toast.success(t("mgmt_permanently_deleted"));
            setData((prev) => prev.filter((i) => i.id !== hardDeleteTargetId));
        } catch { toast.error(t("mgmt_permanent_delete_failed")); }
        finally { setHardDeleting(false); setHardDeleteModal(false); setHardDeleteTargetId(null); setHardDeleteTargetName(""); }
    };

    const confirmBulkHardDelete = () => { if (selectedIds.length === 0) return; setBulkHardDeleteModal(true); };
    const handleConfirmedBulkHardDelete = async () => {
        try {
            setBulkHardDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/managements/${id}/force-delete`)));
            toast.success(t("mgmt_bulk_permanent_delete_success", { count: selectedIds.length }));
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch { toast.error(t("mgmt_bulk_permanent_delete_failed")); fetchData(); }
        finally { setBulkHardDeleting(false); setBulkHardDeleteModal(false); }
    };

    /* ── VIEW ── */
    const viewItem = async (id: number, srNo: number) => {
        try {
            setViewLoading(true); setSelectedSrNo(srNo);
            const res: any = await api.get(`/api/admin/managements/${id}`);
            setSelectedItem(res?.data || res);
            setViewModal(true);
        } catch { toast.error(t("failed_to_fetch_details")); }
        finally { setViewLoading(false); }
    };

    /* ── PAGINATION ── */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4">

                                {/* ── HEADER ── */}
                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-bold">
                                            {showDeleted ? t("deleted_management") : t("management")}
                                        </h4>
                                        <Badge color={showDeleted ? "danger" : "info"} pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {filteredData.length}
                                        </Badge>
                                    </div>
                                    <div className="d-flex flex-wrap gap-2 align-items-center">
                                        {!showDeleted && (
                                            <Button color="primary" size="sm" className="px-4 py-2 fw-semibold" style={{ borderRadius: "8px", fontSize: "15px" }} onClick={() => navigate("/management/create")}>
                                                <i className="ri-add-line align-bottom me-1"></i> {t("add_management")}
                                            </Button>
                                        )}
                                        <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                            <i className="ri-file-excel-2-line align-bottom me-1"></i> {t("excel")}
                                        </Button>
                                        <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                            <i className="ri-file-pdf-line align-bottom me-1"></i> {t("pdf")}
                                        </Button>
                                        <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                            <i className="ri-printer-line align-bottom me-1"></i> {t("print")}
                                        </Button>
                                        <Button color={showDeleted ? "secondary" : "warning"} outline size="sm" className="px-3 py-2" style={{ borderRadius: "8px", fontSize: "15px" }} onClick={() => { setShowDeleted((p) => !p); setCodeSearch(""); setMobileSearch(""); }}>
                                            <i className={`ri-${showDeleted ? "user-line" : "delete-bin-line"} align-bottom me-1`}></i>
                                            {showDeleted ? t("active") : t("deleted")}
                                        </Button>

                                        {/* Active List Bulk Action */}
                                        {selectedIds.length > 0 && !showDeleted && (
                                            <Button color="danger" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkDeleting} onClick={() => setBulkDeleteModal(true)} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                {bulkDeleting
                                                    ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                    : <><i className="ri-delete-bin-line align-bottom me-1"></i>{t("delete")} ({selectedIds.length})</>}
                                            </Button>
                                        )}

                                        {/* Trash List Bulk Actions */}
                                        {selectedIds.length > 0 && showDeleted && (
                                            <>
                                                <Button color="success" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkRestoring} onClick={confirmBulkRestore} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkRestoring
                                                        ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</>
                                                        : <><i className="ri-refresh-line align-bottom me-1"></i>{t("restore")} ({selectedIds.length})</>}
                                                </Button>
                                                <Button color="danger" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkHardDeleting} onClick={confirmBulkHardDelete} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkHardDeleting
                                                        ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                        : <><i className="ri-delete-bin-fill align-bottom me-1"></i>{t("delete_forever")} ({selectedIds.length})</>}
                                                </Button>
                                            </>
                                        )}

                                        {/* ── CODE SEARCH ── */}
                                        <div className="position-relative" style={{ width: "165px" }}>
                                            <Input
                                                type="text"
                                                placeholder={t("search_code", "Search Code...")}
                                                value={codeSearch}
                                                onChange={(e) => { setCodeSearch(e.target.value); setCurrentPage(1); }}
                                                style={{ height: "42px", borderRadius: "8px", paddingRight: codeSearch ? "28px" : "12px" }}
                                            />
                                            {codeSearch && (
                                                <i
                                                    className="ri-close-circle-fill position-absolute text-muted"
                                                    style={{ right: "8px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "16px", zIndex: 5 }}
                                                    onClick={() => { setCodeSearch(""); setCurrentPage(1); }}
                                                />
                                            )}
                                        </div>

                                        {/* ── MOBILE SEARCH ── */}
                                        <div className="position-relative" style={{ width: "165px" }}>
                                            <Input
                                                type="text"
                                                placeholder={t("search_mobile", "Search Mobile...")}
                                                value={mobileSearch}
                                                onChange={(e) => { setMobileSearch(e.target.value); setCurrentPage(1); }}
                                                style={{ height: "42px", borderRadius: "8px", paddingRight: mobileSearch ? "28px" : "12px" }}
                                            />
                                            {mobileSearch && (
                                                <i
                                                    className="ri-close-circle-fill position-absolute text-muted"
                                                    style={{ right: "8px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "16px", zIndex: 5 }}
                                                    onClick={() => { setMobileSearch(""); setCurrentPage(1); }}
                                                />
                                            )}
                                        </div>

                                    </div>
                                </div>

                                {/* ── DYNAMIC SCHEME PILL TABS ── */}
                                <div className="d-flex flex-wrap gap-2 mb-4">
                                    {/* "All" Tab (Count Removed) */}
                                    <button
                                        type="button"
                                        onClick={() => { setSelectedScheme(""); setCurrentPage(1); }}
                                        className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${selectedScheme === "" ? 'btn-success text-white' : 'btn-soft-secondary'}`}
                                        style={{ transition: 'all 0.2s ease-in-out' }}
                                    >
                                        <i className="ri-layout-grid-line"></i>
                                        <span className="fw-medium">{t("all_schemes") || "All"}</span>
                                    </button>

                                    {/* Dynamically Generated Scheme Tabs (Count Removed) */}
                                    {schemes.map((s) => {
                                        const isActive = selectedScheme === s.id.toString();
                                        return (
                                            <button
                                                key={s.id}
                                                type="button"
                                                onClick={() => { setSelectedScheme(s.id.toString()); setCurrentPage(1); }}
                                                className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${isActive ? 'btn-success text-white' : 'btn-soft-secondary'}`}
                                                style={{ transition: 'all 0.2s ease-in-out' }}
                                            >
                                                <i className="ri-layout-grid-line"></i>
                                                <span className="fw-medium">{s.scheme_name}</span>
                                            </button>
                                        );
                                    })}
                                </div>

                                
                                


                                {/* ── TABLE ── */}
                                {loading ? <div className="text-center py-5"><Spinner color="primary" /></div> : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="table-nowrap align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}>
                                                            <Input type="checkbox" onChange={toggleSelectAll}
                                                                checked={selectedIds.length === filteredData.length && filteredData.length > 0}
                                                                style={{ borderRadius: "4px" }}
                                                            />
                                                        </th>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("management")}</th>
                                                        <th>{t("management_code")}</th>
                                                        <th>{t("mobile_number")}</th>
                                                        <th>{t("city")}</th>
                                                        <th className="text-center">Total Tickets</th>
                                                        <th>{t("commission_inr")}</th>
                                                        <th>{t("status")}</th>
                                                        {showDeleted && <th>{t("deleted_at")}</th>}
                                                        <th className="text-end" style={{ paddingRight: "30px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? currentItems.map((item, index) => {
                                                        const isDeleted = !!item.deleted_at;
                                                        return (
                                                            <tr key={item.id} style={{ background: isDeleted ? "var(--bs-secondary-bg, #f3f4f6)" : item.is_promoted ? "#f9fafb" : undefined, opacity: isDeleted ? 0.65 : item.is_promoted ? 0.55 : 1, transition: "all 0.2s" }}>
                                                                <td><Input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelectOne(item.id)} style={{ borderRadius: "4px" }} /></td>
                                                                <td>{indexOfFirst + index + 1}</td>
                                                                <td>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <MgmtAvatar item={item} size={36} isDeleted={isDeleted} />
                                                                        <div>
                                                                            <strong style={{ color: isDeleted ? "#9ca3af" : undefined }}>
                                                                                {item.name}

                                                                                {item.promoted_from_type === 'FieldMaster' && !isDeleted && !item.is_promoted && item.is_promoted !== false && (
                                                                                    <Badge color="success" pill className="ms-2"
                                                                                        style={{ fontSize: "10px", padding: "3px 10px", fontWeight: 600, background: "linear-gradient(135deg, #34d399, #10b981)", border: "1px solid #059669" }}
                                                                                        title="Promoted from Field Master"
                                                                                    >
                                                                                        ⬆ FM → MGT
                                                                                    </Badge>
                                                                                )}

                                                                                {isDeleted && (
                                                                                    <Badge color="danger" className="ms-2" style={{ fontSize: "10px", padding: "2px 8px" }}>
                                                                                        {t("deleted")}
                                                                                    </Badge>
                                                                                )}
                                                                                {item.is_promoted === true && item.promoted_to_type && (
                                                                                    <Badge className="ms-2" style={{ backgroundColor: '#e5e7eb', color: '#6b7280', fontSize: '10px', fontWeight: 600, padding: '2px 6px', borderRadius: '4px', marginLeft: '6px', display: 'inline-block' }}>
                                                                                        ⬆ PROMOTED TO {item.promoted_to_type.toUpperCase()}
                                                                                    </Badge>
                                                                                )}
                                                                                {item.is_promoted === false && item.promoted_from_type && (
                                                                                    <Badge className="ms-2" style={{ backgroundColor: '#e5e7eb', color: '#6b7280', fontSize: '10px', fontWeight: 600, padding: '2px 6px', borderRadius: '4px', marginLeft: '6px', display: 'inline-block' }}>
                                                                                        ⬇ DEMOTED FROM {item.promoted_from_type.toUpperCase()}
                                                                                    </Badge>
                                                                                )}
                                                                            </strong>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td><span className="font-monospace">{item.management_code}</span></td>
                                                                <td>
                                                                    <small className="text-muted">
                                                                        <a href={`tel:${item.mobile}`} className="text-decoration-none text-muted">{item.mobile}</a>
                                                                    </small>
                                                                </td>
                                                                <td><small className="text-muted">{item.city}</small></td>

                                                                <td className="text-center">
                                                                    <Badge color="info" pill className="px-3" style={{ fontSize: "12px" }}>
                                                                        {item.total_tickets || 0}
                                                                    </Badge>
                                                                </td>

                                                                <td><small className="text-muted">₹{item.commission ?? "-"}</small></td>
                                                                <td>
                                                                    <Badge color={item.is_active ? "success" : "secondary"} style={{ fontSize: "12px", padding: "4px 10px", borderRadius: "20px" }}>
                                                                        {item.is_active ? t("active") : t("inactive")}
                                                                    </Badge>
                                                                </td>
                                                                {showDeleted && (
                                                                    <td>
                                                                        <small className="text-danger">
                                                                            {item.deleted_at ? new Date(item.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                                                                        </small>
                                                                    </td>
                                                                )}
                                                                <td className="text-end">
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        {!showDeleted ? (
                                                                            <>
                                                                                <Button color="soft-info" size="sm" onClick={() => viewItem(item.id, indexOfFirst + index + 1)} style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-eye-line me-1"></i>{t("view")}
                                                                                </Button>
                                                                                <Button color="btn btn-soft-primary" size="sm" onClick={() => navigate(`/management/edit/${item.id}`)} style={{ borderRadius: "6px", ...(item.is_promoted ? { opacity: 0.4, pointerEvents: 'none' as const } : {}) }} disabled={item.is_promoted}>
                                                                                    <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                                                </Button>
                                                                                <Button color="soft-danger" size="sm" onClick={() => confirmDelete(item.id, item.name)} style={{ borderRadius: "6px", ...(item.is_promoted ? { opacity: 0.4, pointerEvents: 'none' as const } : {}) }} disabled={item.is_promoted}>
                                                                                    <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                                                </Button>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <Button color="soft-success" size="sm" disabled={restoring === item.id} onClick={() => handleRestore(item.id)} style={{ borderRadius: "6px" }}>
                                                                                    {restoring === item.id
                                                                                        ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</>
                                                                                        : <><i className="ri-refresh-line me-1"></i>{t("restore")}</>}
                                                                                </Button>
                                                                                <Button color="danger" size="sm" disabled={hardDeleting} onClick={() => confirmHardDelete(item.id, item.name)} style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-delete-bin-fill me-1"></i>{t("permanent_delete")}
                                                                                </Button>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    }) : (
                                                        <tr><td colSpan={showDeleted ? 11 : 10} className="text-center py-5">
                                                            <div className="text-muted">
                                                                <i className="ri-shield-user-line" style={{ fontSize: "40px", opacity: 0.3 }}></i>
                                                                <p className="mt-2 mb-0">{showDeleted ? t("mgmt_no_deleted_records") : t("mgmt_no_records")}</p>
                                                            </div>
                                                        </td></tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* ── PAGINATION ── */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, filteredData.length)}</b> {t("of")} <b>{filteredData.length}</b> {t("entries")}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)} style={{ borderRadius: "6px" }}>{t("previous")}</button>
                                                    </li>
                                                    {(() => {
                                                        const s = Math.floor((currentPage - 1) / 10) * 10 + 1;
                                                        const e = Math.min(s + 9, totalPages);
                                                        return Array.from({ length: e - s + 1 }, (_, i) => {
                                                            const page = s + i;
                                                            return (
                                                                <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                                                                    <button className="page-link" onClick={() => setCurrentPage(page)} style={{ borderRadius: "6px" }}>{page}</button>
                                                                </li>
                                                            );
                                                        });
                                                    })()}
                                                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)} style={{ borderRadius: "6px" }}>{t("next")}</button>
                                                    </li>
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* ── VIEW MODAL ── */}
                                <Modal isOpen={viewModal} toggle={() => setViewModal(false)} centered size="lg">
                                    <ModalHeader toggle={() => setViewModal(false)} className="fw-bold">{t("mgmt_details")}</ModalHeader>
                                    <ModalBody>
                                        {viewLoading ? <div className="text-center py-4"><Spinner /></div> : selectedItem ? (
                                            <>
                                                <div className="text-center mb-4">
                                                    {selectedItem.photo ? (
                                                        <img src={`${STORAGE_URL}/${selectedItem.photo}`} alt={selectedItem.name}
                                                            onClick={() => setLightboxImg(`${STORAGE_URL}/${selectedItem.photo}`)}
                                                            style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e5e7eb", cursor: "zoom-in" }}
                                                        />
                                                    ) : <MgmtAvatar item={selectedItem} size={80} isDeleted={!!selectedItem.deleted_at} />}
                                                    <h5 className="fw-bold mt-3 mb-1">{selectedItem.name}</h5>
                                                    <small className="text-muted font-monospace">{selectedItem.management_code}</small>
                                                    {selectedItem.deleted_at && <div className="mt-1"><Badge color="danger">{t("deleted")}</Badge></div>}
                                                </div>
                                                <Table bordered responsive className="mb-0">
                                                    <tbody>
                                                        <tr><th style={{ width: "35%" }}>{t("sr_no")}</th><td>{selectedSrNo}</td></tr>
                                                        <tr><th>{t("management_code")}</th><td className="font-monospace">{selectedItem.management_code}</td></tr>
                                                        <tr><th>{t("full_name")}</th><td>{selectedItem.name}</td></tr>
                                                        <tr>
                                                            <th>{t("mobile_number")}</th>
                                                            <td><a href={`tel:${selectedItem.mobile}`} className="text-decoration-none">{selectedItem.mobile}</a></td>
                                                        </tr>
                                                        <tr><th>{t("city")}</th><td>{selectedItem.city}</td></tr>
                                                        <tr><th>Total Tickets</th><td>{selectedItem.total_tickets || 0}</td></tr>
                                                        <tr><th>{t("address")}</th><td>{selectedItem.address || "-"}</td></tr>
                                                        <tr><th>{t("commission_inr")}</th><td>₹{selectedItem.commission ?? "-"}</td></tr>
                                                        <tr>
                                                            <th>{t("status")}</th>
                                                            <td><Badge color={selectedItem.is_active ? "success" : "secondary"}>{selectedItem.is_active ? t("active") : t("inactive")}</Badge></td>
                                                        </tr>
                                                        {selectedItem.created_at && (
                                                            <tr>
                                                                <th>{t("created_date")}</th>
                                                                <td>{new Date(selectedItem.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td>
                                                            </tr>
                                                        )}
                                                        {selectedItem.deleted_at && (
                                                            <tr>
                                                                <th className="text-danger">{t("deleted_at")}</th>
                                                                <td className="text-danger">{new Date(selectedItem.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </Table>
                                            </>
                                        ) : <p className="text-center">{t("no_data_found")}</p>}
                                    </ModalBody>
                                    <ModalFooter><Button color="secondary" onClick={() => setViewModal(false)}>{t("close")}</Button></ModalFooter>
                                </Modal>

                                {/* ── SOFT DELETE MODAL ── */}
                                <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("mgmt_delete_record")}</h5>
                                        {deleteTargetName && <p className="mb-2">{t("about_to_trash")} <strong className="text-danger">{deleteTargetName}</strong>.</p>}
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("can_restore_later")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px", borderRadius: "8px" }}>
                                            {deleting
                                                ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── HARD DELETE MODAL ── */}
                                <Modal isOpen={hardDeleteModal} toggle={() => setHardDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setHardDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>{t("permanent_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-fill text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("mgmt_are_you_sure")}</h5>
                                        {hardDeleteTargetName && <p className="mb-2">{t("permanently_delete", { name: hardDeleteTargetName })}</p>}
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>{t("action_cannot_be_undone")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={hardDeleting} onClick={handleConfirmedHardDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {hardDeleting
                                                ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                : <><i className="ri-delete-bin-fill me-1"></i>{t("delete_forever_confirm")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setHardDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── BULK DELETE MODAL ── */}
                                <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_bulk_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("mgmt_delete_n_records", { count: selectedIds.length })}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("can_restore_later")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkDeleting
                                                ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                : <><i className="ri-delete-bin-line me-1"></i>{t("yes_trash_all")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── BULK RESTORE MODAL ── */}
                                <Modal isOpen={bulkRestoreModal} toggle={() => setBulkRestoreModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkRestoreModal(false)} className="border-0 pb-0">
                                        <span className="text-success fw-bold"><i className="ri-refresh-line me-2"></i>{t("confirm_bulk_restore")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #f0fff4, #d4edda)", border: "2px solid #c3e6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-refresh-line text-success" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("mgmt_restore_n_records", { count: selectedIds.length })}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("records_restored", { count: selectedIds.length })}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="success" disabled={bulkRestoring} onClick={handleConfirmedBulkRestore} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkRestoring
                                                ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</>
                                                : <><i className="ri-refresh-line me-1"></i>{t("yes_restore_all")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkRestoreModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── BULK HARD DELETE MODAL ── */}
                                <Modal isOpen={bulkHardDeleteModal} toggle={() => setBulkHardDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkHardDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>{t("bulk_permanent_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-fill text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("mgmt_delete_n_forever", { count: selectedIds.length })}</h5>
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>{t("action_cannot_be_undone")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={bulkHardDeleting} onClick={handleConfirmedBulkHardDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkHardDeleting
                                                ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                : <><i className="ri-delete-bin-fill me-1"></i>{t("delete_forever_confirm")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkHardDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── LIGHTBOX ── */}
                                {lightboxImg && (
                                    <div onClick={() => setLightboxImg(null)} style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "zoom-out" }}>
                                        <img src={lightboxImg} alt="" style={{ maxWidth: "90vw", maxHeight: "90vh", borderRadius: "10px", boxShadow: "0 8px 40px rgba(0,0,0,0.6)" }} />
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

export default ManagementList;
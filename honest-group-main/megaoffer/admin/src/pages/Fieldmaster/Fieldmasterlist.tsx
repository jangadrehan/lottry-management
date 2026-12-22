import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { APIClient, getRoleId } from "../../helpers/api_helper";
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
interface FieldMaster {
    id: number;
    fm_code: string;
    name: string;
    phone: string;
    village: string | null;
    address: string | null;
    commission: number;
    photo: string | null;
    is_active: boolean;
    is_promoted?: boolean | number;
    promoted_to_type?: string;
    promoted_to_management_id?: number | null;
    promoted_from_type?: string;                        
    promoted_from_id?: number;
    created_at?: string;
    deleted_at?: string | null;
    total_tickets?: number; // ✅ ADDED
    paid_tickets?: number;  // ✅ ADDED
}

interface Agent {
    id: number;
    name: string;
    phone: string;
    village: string | null;
    address: string | null;
    commission: number;
    is_active: boolean;
}

/* ================= AVATAR COMPONENT ================= */
const FMAvatar: React.FC<{ fm: FieldMaster; size?: number; isDeleted?: boolean; isPromoted?: boolean }> = ({
    fm, size = 36, isDeleted = false, isPromoted = false,
}) => {
    const avatarUrl = fm.photo ? `${STORAGE_URL}/${fm.photo}` : null;
    const initials = fm.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    const colors = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#db2777", "#2563eb"];

    const color = isDeleted
        ? "#9ca3af"
        : isPromoted
            ? "#b0b8c1"
            : colors[fm.id % colors.length];

    if (avatarUrl) {
        return (
            <img
                src={avatarUrl}
                alt={fm.name}
                style={{
                    width: size, height: size, borderRadius: "50%", objectFit: "cover",
                    border: "2px solid #e5e7eb",
                    filter: isDeleted || isPromoted ? "grayscale(80%) opacity(0.6)" : "none",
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
            opacity: isDeleted ? 0.5 : isPromoted ? 0.65 : 1,
        }}>
            {initials}
        </div>
    );
};

/* ================= MAIN COMPONENT ================= */
const FieldMasterList: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const printRef = useRef<HTMLDivElement>(null);

    const roleId = getRoleId();
    const isManagement = roleId === 3;

    const [data, setData] = useState<FieldMaster[]>([]);
    const [loading, setLoading] = useState(true);
    const [codeSearch, setCodeSearch] = useState("");
    const [phoneSearch, setPhoneSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [showDeleted, setShowDeleted] = useState(false);
    const [restoring, setRestoring] = useState<number | null>(null);
    const itemsPerPage = 10;

    const [viewType, setViewType] = useState<"regular" | "promoted">("regular");
    const [sortConfig, setSortConfig] = useState<{ key: keyof FieldMaster; direction: "asc" | "desc" } | null>(null);

    const [viewModal, setViewModal] = useState(false);
    const [selectedFM, setSelectedFM] = useState<FieldMaster | null>(null);
    const [selectedFMSrNo, setSelectedFMSrNo] = useState<number>(0);
    const [viewLoading, setViewLoading] = useState(false);
    const [lightboxImg, setLightboxImg] = useState<string | null>(null);

    const [agentsModal, setAgentsModal] = useState(false);
    const [selectedFieldMaster, setSelectedFieldMaster] = useState<FieldMaster | null>(null);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [agentsLoading, setAgentsLoading] = useState(false);

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleteTargetName, setDeleteTargetName] = useState<string>("");
    const [deleting, setDeleting] = useState(false);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    const [bulkRestoreModal, setBulkRestoreModal] = useState(false);
    const [bulkRestoring, setBulkRestoring] = useState(false);
    const [bulkHardDeleteModal, setBulkHardDeleteModal] = useState(false);
    const [bulkHardDeleting, setBulkHardDeleting] = useState(false);

    const [hardDeleteModal, setHardDeleteModal] = useState(false);
    const [hardDeleteTargetId, setHardDeleteTargetId] = useState<number | null>(null);
    const [hardDeleteTargetName, setHardDeleteTargetName] = useState<string>("");
    const [hardDeleting, setHardDeleting] = useState(false);

    const [schemes, setSchemes] = useState<{ id: number; scheme_name: string }[]>([]);
    const [schemeFilter, setSchemeFilter] = useState<number | null>(null);

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res: any = await api.get("/api/admin/schemes");
                let data = [];
                if (res?.data?.data && Array.isArray(res.data.data)) data = res.data.data;
                else if (res?.data && Array.isArray(res.data)) data = res.data;
                else if (Array.isArray(res)) data = res;
                setSchemes(data);
            } catch {
                // tabs just won't show — silent fail
            }
        };
        fetchSchemes();
    }, []);

    /* ================= FETCH ================= */
    const fetchFieldMasters = useCallback(async () => {
        try {
            setLoading(true);

            let url = "/api/admin/field-masters";
            const params: string[] = [];

            if (showDeleted) params.push("trashed=1");
            if (schemeFilter) params.push(`scheme_id=${schemeFilter}`);
            if (params.length) url += "?" + params.join("&");

            const res: any = await api.get(url);

            let fetchedData = [];
            if (res?.data?.data && Array.isArray(res.data.data)) fetchedData = res.data.data;
            else if (res?.data && Array.isArray(res.data)) fetchedData = res.data;
            else if (Array.isArray(res)) fetchedData = res;
            else if (res?.data && typeof res.data === "object") fetchedData = [res.data];

            setData(fetchedData);
        } catch {
            toast.error(t("failed_to_load_field_masters") || "Failed to load field masters");
        } finally {
            setLoading(false);
        }
    }, [showDeleted, schemeFilter, t]);

    useEffect(() => {
        fetchFieldMasters();
        setSelectedIds([]);
        setCurrentPage(1);
    }, [fetchFieldMasters]);

    /* ================= VIEW AGENTS ================= */
    const handleViewAgents = async (fieldMaster: FieldMaster) => {
        try {
            setSelectedFieldMaster(fieldMaster);
            setAgentsModal(true);
            setAgentsLoading(true);
            const response = await api.get(`/api/admin/agents?field_master_id=${fieldMaster.id}`);
            let agentsData = [];
            if (response?.data?.data) agentsData = response.data.data;
            else if (Array.isArray(response?.data)) agentsData = response.data;
            else if (Array.isArray(response)) agentsData = response;
            setAgents(agentsData);
        } catch {
            toast.error(t("failed_to_fetch_agents"));
            setAgents([]);
        } finally {
            setAgentsLoading(false);
        }
    };

    /* ================= SORT ================= */
    const requestSort = (key: keyof FieldMaster) => {
        let direction: "asc" | "desc" = "asc";
        if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: keyof FieldMaster) => {
        if (sortConfig?.key === key)
            return sortConfig.direction === "asc" ? "ri-arrow-up-s-line" : "ri-arrow-down-s-line";
        return "ri-expand-up-down-line";
    };

    /* ================= FILTER & SORT ================= */
    const filteredData = useMemo(() => {
        let processableData = [...data];

        // ✅ Default Sort: Small to Big by fm_code
        processableData.sort((a, b) => {
            const codeA = parseInt(a.fm_code, 10) || 0;
            const codeB = parseInt(b.fm_code, 10) || 0;
            return codeA - codeB;
        });

        if (viewType === "regular") {
            processableData = processableData.filter((item) => !item.is_promoted);
        } else if (viewType === "promoted") {
            processableData = processableData.filter((item) => item.is_promoted);
        }

        if (codeSearch) {
            const qCode = codeSearch.trim().toLowerCase();
            processableData = processableData.filter((item) =>
                (item.fm_code || "").trim().toLowerCase() === qCode ||
                (Number(qCode) && Number(item.fm_code) === Number(qCode))
            );
        }

        if (phoneSearch) {
            const rawPhone = phoneSearch.trim();
            const cleanSearchPhone = rawPhone.replace(/[^0-9]/g, "");
            const searchLast10 = cleanSearchPhone.length >= 10 ? cleanSearchPhone.slice(-10) : cleanSearchPhone;

            processableData = processableData.filter((item) => {
                const itemPhone = String(item.phone || "").trim();
                const cleanItemPhone = itemPhone.replace(/[^0-9]/g, "");
                const itemLast10 = cleanItemPhone.length >= 10 ? cleanItemPhone.slice(-10) : cleanItemPhone;

                return (
                    itemPhone === rawPhone ||
                    cleanItemPhone === cleanSearchPhone ||
                    (searchLast10 && itemLast10 === searchLast10)
                );
            });
        }

        if (sortConfig !== null) {
            processableData = [...processableData].sort((a, b) => {
                let aValue: any = a[sortConfig.key];
                let bValue: any = b[sortConfig.key];
                if (aValue === null || aValue === undefined) aValue = "";
                if (bValue === null || bValue === undefined) bValue = "";
                if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
                return 0;
            });
        }
        return processableData;
    }, [data, codeSearch, phoneSearch, sortConfig, viewType]);

    /* ================= TABS ================= */
    const filterTabs = useMemo(() => [
        {
            id: "regular",
            label: t("regular") || "Regular",
            count: data.filter(d => !d.is_promoted).length,
            icon: "ri-user-line",
        },
        {
            id: "promoted",
            label: t("promoted") || "Promoted",
            count: data.filter(d => d.is_promoted).length,
            icon: "ri-star-line",
        },
    ], [data, t]);

    /* ================= SELECT ================= */
    const toggleSelectAll = (e: any) => {
        const selectableIds = filteredData.filter((i) => !i.is_promoted).map((i) => i.id);
        setSelectedIds(e.target.checked && selectableIds.length > 0 ? selectableIds : []);
    };
    const toggleSelectOne = (id: number) =>
        setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

    /* ================= EXPORT EXCEL ================= */
    const exportToExcel = () => {
        const rows = filteredData.map((item, i) => ({
            "No.": i + 1,
            "FM Code": item.fm_code,
            "Name": item.name,
            "Phone": item.phone || "-",
            "Village": item.village || "-",
            "Address": item.address || "-",
            "Total Tickets": `${item.total_tickets || 0}`,
            "Commission (₹)": item.commission,
            "Status": item.is_active ? "Active" : "Inactive",
            "Promoted": item.is_promoted ? "Yes" : "No",
            "Joined": item.created_at ? new Date(item.created_at).toLocaleDateString("en-IN") : "-",
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "FieldMasters");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), "FieldMasters_List.xlsx");
        toast.success(t("excel_exported"));
    };

    /* ================= EXPORT PDF ================= */
    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document... Please wait.");
        try {
            const html2canvas = (await import("html2canvas")).default;

            const schemeObj = schemes.find((s: any) => s.id === schemeFilter);
            const schemeName = schemeObj ? schemeObj.scheme_name : (t("all_schemes") || "All");
            const totalPaid = filteredData.reduce((sum, item) => sum + (item.paid_tickets || 0), 0);
            const totalTickets = filteredData.reduce((sum, item) => sum + (item.total_tickets || 0), 0);

            const ROWS_PER_PAGE = 25;
            const chunks: FieldMaster[][] = [];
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
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Sr.No</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">FM Code</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Full Name</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Phone</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Village</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Address</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:center;">Total Tickets</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Status</th>
                </tr>`;

            const buildRowsHtml = (rows: FieldMaster[], startIndex: number) =>
                rows.map((item, idx) => `
                    <tr>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${startIndex + idx + 1}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.fm_code}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;font-weight:bold;">${item.name}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.phone || "-"}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.village || "-"}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.address || "-"}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;text-align:center;">${item.total_tickets || 0}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.is_active ? "Active" : "Inactive"}</td>
                    </tr>`).join("");

            const footerHtml = `
                <tr style="background:#f3f4f6;font-weight:bold;">
                    <td colspan="6" style="padding:6px 7px;border:1px solid #ddd;text-align:right;">Total Tickets:</td>
                    <td style="padding:6px 7px;border:1px solid #ddd;text-align:center;color:#15803d;">${totalPaid} / ${totalTickets}</td>
                    <td style="padding:6px 7px;border:1px solid #ddd;"></td>
                </tr>`;

            for (let pageIdx = 0; pageIdx < chunks.length; pageIdx++) {
                const chunk = chunks[pageIdx];
                const isLastPage = pageIdx === chunks.length - 1;
                const startIndex = pageIdx * ROWS_PER_PAGE;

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
                        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;">
                            <h2 style="margin:0;font-size:20px;">${t("field_masters_list_title")}</h2>
                            <div style="font-size:14px;font-weight:bold;color:#15803d;">Offer: ${schemeName}</div>
                        </div>` : ""}
                    <table style="width:100%;border-collapse:collapse;font-size:12px;">
                        <thead>${headerHtml}</thead>
                        <tbody>${buildRowsHtml(chunk, startIndex)}</tbody>
                        ${isLastPage ? `<tfoot>${footerHtml}</tfoot>` : ""}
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

            doc.save("FieldMasters_List.pdf");
            toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            console.error(e);
            toast.update(toastId, { render: "Failed to export PDF.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };
    
    /* ================= PRINT ================= */
    const handlePrint = () => {
        const schemeObj = schemes.find((s: any) => s.id === schemeFilter);
        const schemeName = schemeObj ? schemeObj.scheme_name : (t("all_schemes") || "All");
        const totalPaid = filteredData.reduce((sum, item) => sum + (item.paid_tickets || 0), 0);
        const totalTickets = filteredData.reduce((sum, item) => sum + (item.total_tickets || 0), 0);

        const printContent = `
            <html><head><title>${t("field_masters_list_title")}</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; color: #333; }
                .header-flex { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 14px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
                .header-left h2 { margin: 0 0 5px 0; font-size: 20px; }
                .header-left p { margin: 0; color: #6b7280; font-size: 12px; }
                .header-right { text-align: right; }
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
                    <h2>${t("field_masters_list_title")}</h2>
                    <p>${t("printed_on")} ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} &nbsp;|&nbsp; ${t("total")}: ${filteredData.length}</p>
                </div>
                <div class="header-right">
                    <div class="offer-badge">Offer: ${schemeName}</div>
                </div>
            </div>

            <table><thead><tr>
                <th>${t("sr_no")}</th><th>${t("fm_code")}</th><th>${t("full_name")}</th><th>${t("phone")}</th><th>${t("village")}</th><th>${t("address")}</th><th>Total Tickets</th><th>${t("status")}</th>
            </tr></thead><tbody>
            ${filteredData.map((item, i) => `<tr>
                <td>${i + 1}</td>
                <td>${item.fm_code}</td>
                <td>${item.name}</td>
                <td>${item.phone || "-"}</td>
                <td>${item.village || "-"}</td>
                <td>${item.address || "-"}</td>
                <td><strong>${item.total_tickets || 0}</strong></td>
                <td><span class="${item.is_active ? "badge-active" : "badge-inactive"}">${item.is_active ? t("active") : t("inactive")}</span></td>
            </tr>`).join("")}
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="6" style="text-align: right;">Total Tickets:</td>
                    <td style="color: #15803d;">${totalTickets}</td>
                    <td></td>
                </tr>
            </tfoot>
            </table></body></html>`;
        const win = window.open("", "_blank");
        if (win) { win.document.write(printContent); win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 300); }
    };

    /* ================= SOFT DELETE ================= */
    const confirmDelete = (id: number, name: string) => {
        setDeleteTargetId(id); setDeleteTargetName(name); setDeleteModal(true);
    };
    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/field-masters/${deleteTargetId}`);
            toast.success(t("field_master_deleted_successfully"));
            setData((prev) => prev.filter((item) => item.id !== deleteTargetId));
            setSelectedIds((prev) => prev.filter((id) => id !== deleteTargetId));
        } catch { toast.error(t("failed_to_delete_field_master")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); setDeleteTargetName(""); }
    };

    const confirmBulkDelete = () => { setBulkDeleteModal(true); };
    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/field-masters/${id}`)));
            toast.success(t("bulk_delete_successful"));
            setData((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_delete_failed")); fetchFieldMasters(); }
        finally { setBulkDeleting(false); setBulkDeleteModal(false); }
    };

    /* ================= RESTORE ================= */
    const handleRestore = async (id: number) => {
        try {
            setRestoring(id);
            await api.post(`/api/admin/field-masters/${id}/restore`);
            toast.success(t("field_master_restored_successfully"));
            setData((prev) => prev.filter((item) => item.id !== id));
        } catch { toast.error(t("failed_to_restore_field_master")); }
        finally { setRestoring(null); }
    };

    const confirmBulkRestore = () => { if (selectedIds.length === 0) return; setBulkRestoreModal(true); };
    const handleConfirmedBulkRestore = async () => {
        try {
            setBulkRestoring(true);
            await Promise.all(selectedIds.map((id) => api.post(`/api/admin/field-masters/${id}/restore`)));
            toast.success(`${selectedIds.length} ${t("bulk_restore_successful")}`);
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_restore_failed")); fetchFieldMasters(); }
        finally { setBulkRestoring(false); setBulkRestoreModal(false); }
    };

    /* ================= HARD DELETE ================= */
    const confirmHardDelete = (id: number, name: string) => {
        setHardDeleteTargetId(id); setHardDeleteTargetName(name); setHardDeleteModal(true);
    };
    const handleConfirmedHardDelete = async () => {
        if (!hardDeleteTargetId) return;
        try {
            setHardDeleting(true);
            await api.delete(`/api/admin/field-masters/${hardDeleteTargetId}/force-delete`);
            toast.success(t("field_master_permanently_deleted"));
            setData((prev) => prev.filter((item) => item.id !== hardDeleteTargetId));
        } catch { toast.error(t("failed_to_permanently_delete_field_master")); }
        finally { setHardDeleting(false); setHardDeleteModal(false); setHardDeleteTargetId(null); setHardDeleteTargetName(""); }
    };

    const confirmBulkHardDelete = () => { if (selectedIds.length === 0) return; setBulkHardDeleteModal(true); };
    const handleConfirmedBulkHardDelete = async () => {
        try {
            setBulkHardDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/field-masters/${id}/force-delete`)));
            toast.success(`${selectedIds.length} ${t("bulk_permanent_delete_successful")}`);
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_permanent_delete_failed")); fetchFieldMasters(); }
        finally { setBulkHardDeleting(false); setBulkHardDeleteModal(false); }
    };

    /* ================= VIEW ================= */
    const viewFM = async (id: number, srNo: number) => {
        try {
            setViewLoading(true); setSelectedFMSrNo(srNo);
            const res: any = await api.get(`/api/admin/field-masters/${id}`);
            setSelectedFM(res?.data || res);
            setViewModal(true);
        } catch { toast.error(t("failed_to_fetch_field_master_details")); }
        finally { setViewLoading(false); }
    };

    /* ================= PAGINATION ================= */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    /* ================= RENDER ================= */
    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <style>{`
                .custom-filter-tab { transition: all 0.2s ease-in-out; border: none !important; }
                .custom-filter-tab.inactive-tab { background-color: #e0e7ff !important; color: #3b82f6 !important; }
                .custom-filter-tab.inactive-tab .badge { background-color: #3b82f6 !important; color: #ffffff !important; }
                .custom-filter-tab.active-tab { background-color: #10b981 !important; color: #ffffff !important; }
                .custom-filter-tab.active-tab .badge { background-color: #ffffff !important; color: #10b981 !important; }
                .custom-filter-tab:hover { background-color: #2563eb !important; color: #ffffff !important; }
                .custom-filter-tab:hover .badge { background-color: #ffffff !important; color: #2563eb !important; }
                .custom-filter-tab:hover i { color: #ffffff !important; }
            `}</style>

            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4">

                                {/* ── HEADER ── */}
                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 border-bottom pb-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-bold">
                                            {showDeleted ? t("deleted_field_masters") : t("field_masters_list_title")}
                                        </h4>
                                        <Badge color={showDeleted ? "danger" : "info"} pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {filteredData.length}
                                        </Badge>
                                    </div>
                                    <div className="d-flex flex-wrap gap-2 align-items-center">
                                        {!showDeleted && (
                                            <Button color="primary" size="sm" className="px-4 py-2 fw-semibold"
                                                style={{ borderRadius: "8px", fontSize: "15px" }}
                                                onClick={() => navigate("/field-masters/create")}>
                                                <i className="ri-add-line align-bottom me-1"></i> {t("add_field_master")}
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
                                        <Button color={showDeleted ? "secondary" : "warning"} outline size="sm"
                                            className="px-3 py-2" style={{ borderRadius: "8px", fontSize: "15px" }}
                                            onClick={() => { setShowDeleted((p) => !p); setCodeSearch(""); setPhoneSearch(""); }}>
                                            <i className={`ri-${showDeleted ? "user-line" : "delete-bin-line"} align-bottom me-1`}></i>
                                            {showDeleted ? t("active") : t("deleted")}
                                        </Button>
                                        {selectedIds.length > 0 && !showDeleted && (
                                            <Button color="danger" size="sm" className="px-3 py-2 fw-semibold"
                                                disabled={bulkDeleting} onClick={confirmBulkDelete}
                                                style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                {bulkDeleting
                                                    ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</>
                                                    : <><i className="ri-delete-bin-line align-bottom me-1"></i>{t("delete")} ({selectedIds.length})</>}
                                            </Button>
                                        )}
                                        {selectedIds.length > 0 && showDeleted && (
                                            <>
                                                <Button color="success" size="sm" className="px-3 py-2 fw-semibold"
                                                    disabled={bulkRestoring} onClick={confirmBulkRestore}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkRestoring
                                                        ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</>
                                                        : <><i className="ri-refresh-line align-bottom me-1"></i>{t("restore")} ({selectedIds.length})</>}
                                                </Button>
                                                <Button color="danger" size="sm" className="px-3 py-2 fw-semibold"
                                                    disabled={bulkHardDeleting} onClick={confirmBulkHardDelete}
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}>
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
                                                value={phoneSearch}
                                                onChange={(e) => { setPhoneSearch(e.target.value); setCurrentPage(1); }}
                                                style={{ height: "42px", borderRadius: "8px", paddingRight: phoneSearch ? "28px" : "12px" }}
                                            />
                                            {phoneSearch && (
                                                <i
                                                    className="ri-close-circle-fill position-absolute text-muted"
                                                    style={{ right: "8px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "16px", zIndex: 5 }}
                                                    onClick={() => { setPhoneSearch(""); setCurrentPage(1); }}
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                
                                


                                {/* ── SCHEME FILTER TABS ── */}
                                {schemes.length > 0 && !showDeleted && (
                                    <div className="pb-3 mb-3 border-bottom d-flex flex-wrap align-items-center gap-2">
                                        {/* All Schemes tab */}
                                        <button
                                            type="button"
                                            onClick={() => { setSchemeFilter(null); setCurrentPage(1); }}
                                            className={`btn rounded-pill custom-filter-tab d-flex align-items-center gap-2 px-3 py-2 shadow-none ${schemeFilter === null ? "active-tab" : "inactive-tab"
                                                }`}
                                        >
                                            <i className="ri-layout-grid-line"></i>
                                            <span className="fw-medium">{t("all_schemes") || "All Schemes"}</span>
                                            <span className="badge rounded-pill" style={{ fontSize: "11px" }}>
                                                {data.length}
                                            </span>
                                        </button>

                                        {/* One tab per scheme */}
                                        {schemes.map((scheme) => (
                                            <button
                                                key={scheme.id}
                                                type="button"
                                                onClick={() => { setSchemeFilter(scheme.id); setCurrentPage(1); }}
                                                className={`btn rounded-pill custom-filter-tab d-flex align-items-center gap-2 px-3 py-2 shadow-none ${schemeFilter === scheme.id ? "active-tab" : "inactive-tab"
                                                    }`}
                                            >
                                                <i className="ri-file-list-3-line"></i>
                                                <span className="fw-medium">{scheme.scheme_name}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* ── TABS (HIDDEN AS PER REQUEST) ── */}
                                {/* <div className="pb-3 mb-3 border-bottom d-flex flex-wrap align-items-center gap-3">
                                    <div className="d-flex flex-wrap gap-2">
                                        {filterTabs.map((tab) => {
                                            const isActive = viewType === tab.id;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    onClick={() => { setViewType(tab.id as any); setCurrentPage(1); }}
                                                    className={`btn rounded-pill custom-filter-tab d-flex align-items-center gap-2 px-3 py-2 shadow-none ${isActive ? "active-tab" : "inactive-tab"}`}
                                                >
                                                    <i className={tab.icon}></i>
                                                    <span className="fw-medium text-capitalize">{tab.label}</span>
                                                    <span className="badge rounded-pill" style={{ fontSize: "11px" }}>{tab.count}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div> 
                                */}

                                {/* ── TABLE ── */}
                                {loading ? <div className="text-center py-5"><Spinner color="primary" /></div> : (
                                    <>
                                        <div className="table-responsive" ref={printRef}>
                                            <Table hover className="table-nowrap align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}>
                                                            <Input type="checkbox" onChange={toggleSelectAll}
                                                                checked={
                                                                    selectedIds.length > 0 &&
                                                                    selectedIds.length === filteredData.filter((i) => !i.is_promoted).length &&
                                                                    filteredData.filter((i) => !i.is_promoted).length > 0
                                                                }
                                                                style={{ borderRadius: "4px" }}
                                                            />
                                                        </th>
                                                        <th>{t("sr_no")}</th>
                                                        <th style={{ cursor: "pointer" }} onClick={() => requestSort("name")}>
                                                            {t("field_master")} <i className={`${getSortIcon("name")} text-muted`}></i>
                                                        </th>
                                                        <th style={{ cursor: "pointer" }} onClick={() => requestSort("fm_code")}>
                                                            {t("fm_code")} <i className={`${getSortIcon("fm_code")} text-muted`}></i>
                                                        </th>
                                                        <th style={{ cursor: "pointer" }} onClick={() => requestSort("phone")}>
                                                            {t("phone")} <i className={`${getSortIcon("phone")} text-muted`}></i>
                                                        </th>
                                                        <th style={{ cursor: "pointer" }} onClick={() => requestSort("village")}>
                                                            {t("village")} <i className={`${getSortIcon("village")} text-muted`}></i>
                                                        </th>
                                                        <th style={{ cursor: "pointer" }} onClick={() => requestSort("address")}>
                                                            {t("address")} <i className={`${getSortIcon("address")} text-muted`}></i>
                                                        </th>
                                                        <th className="text-center">Total Tickets</th> {/* ✅ ADDED */}
                                                        <th style={{ cursor: "pointer" }} onClick={() => requestSort("commission")}>
                                                            {t("commission")} <i className={`${getSortIcon("commission")} text-muted`}></i>
                                                        </th>
                                                        <th style={{ cursor: "pointer" }} onClick={() => requestSort("is_active")}>
                                                            {t("status")} <i className={`${getSortIcon("is_active")} text-muted`}></i>
                                                        </th>
                                                        {showDeleted && (
                                                            <th style={{ cursor: "pointer" }} onClick={() => requestSort("deleted_at")}>
                                                                {t("deleted_at")} <i className={`${getSortIcon("deleted_at")} text-muted`}></i>
                                                            </th>
                                                        )}
                                                        <th className="text-end" style={{ paddingRight: "30px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? currentItems.map((item, index) => {
                                                        const isDeleted = !!item.deleted_at;
                                                        const isPromoted = !!item.is_promoted;
                                                        const isFromAgent = item.promoted_from_type === "Agent";

                                                        return (
                                                            <tr
                                                                key={item.id}
                                                                onClick={() => handleViewAgents(item)}
                                                                style={{
                                                                    background: isDeleted
                                                                        ? "var(--bs-secondary-bg, #f3f4f6)"
                                                                        : item.is_promoted ? "#f9fafb" : undefined,
                                                                    opacity: isDeleted ? 0.65 : item.is_promoted ? 0.55 : 1,
                                                                    cursor: "pointer",
                                                                    transition: "all 0.2s"
                                                                }}
                                                            >
                                                                <td onClick={(e) => e.stopPropagation()}>
                                                                    {isPromoted ? (
                                                                        <Input type="checkbox" disabled style={{ borderRadius: "4px", opacity: 0.4, cursor: "not-allowed" }} />
                                                                    ) : (
                                                                        <Input type="checkbox"
                                                                            checked={selectedIds.includes(item.id)}
                                                                            onChange={() => toggleSelectOne(item.id)}
                                                                            style={{ borderRadius: "4px" }}
                                                                        />
                                                                    )}
                                                                </td>
                                                                <td style={{ color: isPromoted ? "#9ca3af" : undefined }}>{indexOfFirst + index + 1}</td>

                                                                {/* ── NAME CELL ── */}
                                                                <td>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <FMAvatar fm={item} size={36} isDeleted={isDeleted} isPromoted={isPromoted} />
                                                                        <div>
                                                                            <strong style={{ color: isDeleted ? "#9ca3af" : undefined }}>
                                                                                {item.name}

                                                                                {isFromAgent && !isDeleted && !item.is_promoted && item.is_promoted !== false && (
                                                                                    <Badge
                                                                                        color="success"
                                                                                        pill
                                                                                        className="ms-2"
                                                                                        style={{
                                                                                            fontSize: "10px",
                                                                                            padding: "3px 10px",
                                                                                            fontWeight: 600,
                                                                                            background: "linear-gradient(135deg, #34d399, #10b981)",
                                                                                            border: "1px solid #059669",
                                                                                        }}
                                                                                        title="Promoted from Agent"
                                                                                    >
                                                                                        ⬆ AGT → FM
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

                                                                <td><span className="font-monospace">{item.fm_code}</span></td>
                                                                <td><small className="text-muted">{item.phone || "—"}</small></td>
                                                                <td><small className="text-muted">{item.village || "—"}</small></td>
                                                                <td><small className="text-muted">{item.address || "—"}</small></td>

                                                                <td className="text-center">
                                                                    <Badge color="info" pill className="px-3" style={{ fontSize: "12px" }}>
                                                                        {item.total_tickets || 0}
                                                                    </Badge>
                                                                </td>

                                                                <td>
                                                                    <Badge pill
                                                                        style={{ fontSize: "12px" }}
                                                                        color="info">
                                                                        ₹{item.commission}
                                                                    </Badge>
                                                                </td>
                                                                <td>
                                                                    <Badge
                                                                        color={item.is_active ? "success" : "secondary"}
                                                                        style={{ fontSize: "12px", padding: "4px 10px", borderRadius: "20px" }}>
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
                                                                <td className="text-end" onClick={(e) => e.stopPropagation()}>
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        {!showDeleted ? (
                                                                            <>
                                                                                <Button size="sm" onClick={() => viewFM(item.id, indexOfFirst + index + 1)} color="light"
                                                                                    style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-eye-line me-1"></i>{t("view")}
                                                                                </Button>
                                                                                <Button color="soft-primary" size="sm" onClick={() => navigate(`/field-masters/edit/${item.id}`)} style={{ borderRadius: "6px", ...(item.is_promoted ? { opacity: 0.4, pointerEvents: 'none' as const } : {}) }} disabled={!!item.is_promoted}>
                                                                                    <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                                                </Button>
                                                                                <Button color="soft-danger" size="sm" onClick={() => confirmDelete(item.id, item.name)} style={{ borderRadius: "6px", ...(item.is_promoted ? { opacity: 0.4, pointerEvents: 'none' as const } : {}) }} disabled={!!item.is_promoted}>
                                                                                    <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                                                </Button>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <Button color="soft-success" size="sm" disabled={restoring === item.id} onClick={() => handleRestore(item.id)} style={{ borderRadius: "6px" }}>
                                                                                    {restoring === item.id ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("restore")}</>}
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
                                                        <tr>
                                                            <td colSpan={showDeleted ? 12 : 11} className="text-center py-5">
                                                                <div className="text-muted">
                                                                    <i className="ri-user-settings-line" style={{ fontSize: "40px", opacity: 0.3 }}></i>
                                                                    <p className="mt-2 mb-0">
                                                                        {showDeleted ? t("no_deleted_field_masters_found") : t("no_field_masters_found")}
                                                                    </p>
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
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, filteredData.length)}</b> {t("of")} <b>{filteredData.length}</b> {t("entries")}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)} style={{ borderRadius: "6px" }}>{t("previous")}</button>
                                                    </li>
                                                    {(() => {
                                                        const maxVisiblePages = 10;
                                                        const startPage = Math.floor((currentPage - 1) / maxVisiblePages) * maxVisiblePages + 1;
                                                        const endPage = Math.min(startPage + maxVisiblePages - 1, totalPages);
                                                        return Array.from({ length: endPage - startPage + 1 }, (_, i) => {
                                                            const page = startPage + i;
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
                                    <ModalHeader toggle={() => setViewModal(false)} className="fw-bold">{t("field_master_details")}</ModalHeader>
                                    <ModalBody>
                                        {viewLoading ? <div className="text-center py-4"><Spinner /></div> : selectedFM ? (
                                            <>
                                                <div className="text-center mb-4">
                                                    {selectedFM.photo ? (
                                                        <img src={`${STORAGE_URL}/${selectedFM.photo}`} alt={selectedFM.name}
                                                            onClick={() => setLightboxImg(`${STORAGE_URL}/${selectedFM.photo}`)}
                                                            style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e5e7eb", cursor: "zoom-in" }}
                                                        />
                                                    ) : <FMAvatar fm={selectedFM} size={80} />}
                                                    <h5 className="fw-bold mt-3 mb-1">{selectedFM.name}</h5>
                                                    <small className="text-muted font-monospace">{selectedFM.fm_code}</small>
                                                    {selectedFM.promoted_from_type === "Agent" && (
                                                        <div className="mt-2">
                                                            <Badge color="success" pill style={{ fontSize: "11px", padding: "4px 12px", background: "linear-gradient(135deg, #34d399, #10b981)", border: "1px solid #059669" }}>
                                                                ⬆ Promoted from Agent
                                                            </Badge>
                                                        </div>
                                                    )}
                                                    {selectedFM.is_promoted && (
                                                        <div className="mt-1"><Badge color="secondary" pill style={{ fontSize: "11px" }}>↑ Promoted to Management</Badge></div>
                                                    )}
                                                    {selectedFM.deleted_at && <div className="mt-1"><Badge color="danger">{t("deleted")}</Badge></div>}
                                                </div>
                                                <Table bordered responsive className="mb-0">
                                                    <tbody>
                                                        <tr><th style={{ width: "35%" }}>{t("sr_no")}</th><td>{selectedFMSrNo}</td></tr>
                                                        <tr><th>{t("fm_code")}</th><td className="font-monospace">{selectedFM.fm_code}</td></tr>
                                                        <tr><th>{t("full_name")}</th><td>{selectedFM.name}</td></tr>
                                                        <tr><th>{t("phone")}</th><td><a href={`tel:${selectedFM.phone}`} className="text-decoration-none">{selectedFM.phone}</a></td></tr>
                                                        <tr><th>{t("village")}</th><td>{selectedFM.village || "—"}</td></tr>
                                                        <tr><th>{t("address")}</th><td>{selectedFM.address || "—"}</td></tr>
                                                        <tr><th>Total Tickets</th><td><b>{selectedFM.total_tickets || 0}</b></td></tr> {/* ✅ ADDED */}
                                                        <tr><th>{t("commission_inr")}</th><td>₹{selectedFM.commission}</td></tr>
                                                        <tr>
                                                            <th>{t("status")}</th>
                                                            <td><Badge color={selectedFM.is_active ? "success" : "secondary"}>{selectedFM.is_active ? t("active") : t("inactive")}</Badge></td>
                                                        </tr>
                                                        {selectedFM.created_at && (
                                                            <tr>
                                                                <th>{t("created_date")}</th>
                                                                <td>{new Date(selectedFM.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td>
                                                            </tr>
                                                        )}
                                                        {selectedFM.deleted_at && (
                                                            <tr>
                                                                <th className="text-danger">{t("deleted_at")}</th>
                                                                <td className="text-danger">{new Date(selectedFM.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </Table>
                                            </>
                                        ) : <p className="text-center">{t("no_data_found")}</p>}
                                    </ModalBody>
                                    <ModalFooter><Button color="secondary" onClick={() => setViewModal(false)}>{t("close")}</Button></ModalFooter>
                                </Modal>

                                {/* ── AGENTS MODAL ── */}
                                <Modal isOpen={agentsModal} toggle={() => setAgentsModal(false)} centered size="lg">
                                    <ModalHeader toggle={() => setAgentsModal(false)} className="fw-bold">
                                        {t("agents_under")} {selectedFieldMaster?.name}
                                    </ModalHeader>
                                    <ModalBody>
                                        {agentsLoading ? <div className="text-center py-4"><Spinner /></div> : agents.length > 0 ? (
                                            <Table bordered responsive className="mb-0">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("full_name")}</th>
                                                        <th>{t("phone")}</th>
                                                        <th>{t("village")}</th>
                                                        <th>{t("commission_inr")}</th>
                                                        <th>{t("status")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {agents.map((agent, i) => (
                                                        <tr key={agent.id}>
                                                            <td>{i + 1}</td>
                                                            <td>{agent.name}</td>
                                                            <td>{agent.phone || "—"}</td>
                                                            <td>{agent.village || "—"}</td>
                                                            <td>₹{agent.commission}</td>
                                                            <td><Badge color={agent.is_active ? "success" : "secondary"}>{agent.is_active ? t("active") : t("inactive")}</Badge></td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        ) : (
                                            <div className="text-center py-4 text-muted">
                                                <i className="ri-user-line" style={{ fontSize: "36px", opacity: 0.3 }}></i>
                                                <p className="mt-2">{t("no_agents_found")}</p>
                                            </div>
                                        )}
                                    </ModalBody>
                                    <ModalFooter><Button color="secondary" onClick={() => setAgentsModal(false)}>{t("close")}</Button></ModalFooter>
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
                                        <h5 className="fw-bold mb-2">{t("fm_delete_record")}</h5>
                                        {deleteTargetName && <p className="mb-2">{t("about_to_trash")} <strong className="text-danger">{deleteTargetName}</strong>.</p>}
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("can_restore_later")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px", borderRadius: "8px" }}>
                                            {deleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete")}</>}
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
                                        <h5 className="fw-bold mb-2">{t("fm_are_you_sure")}</h5>
                                        {hardDeleteTargetName && <p className="mb-2">{t("permanently_delete", { name: hardDeleteTargetName })}</p>}
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>{t("action_cannot_be_undone")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={hardDeleting} onClick={handleConfirmedHardDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {hardDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("delete_forever_confirm")}</>}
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
                                        <h5 className="fw-bold mb-2">{t("fm_delete_n_records", { count: selectedIds.length })}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("can_restore_later")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_trash_all")}</>}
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
                                        <h5 className="fw-bold mb-2">{t("fm_restore_n_records", { count: selectedIds.length })}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("records_restored", { count: selectedIds.length })}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="success" disabled={bulkRestoring} onClick={handleConfirmedBulkRestore} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkRestoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("yes_restore_all")}</>}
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
                                        <h5 className="fw-bold mb-2">{t("fm_delete_n_forever", { count: selectedIds.length })}</h5>
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>{t("action_cannot_be_undone")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={bulkHardDeleting} onClick={handleConfirmedBulkHardDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkHardDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("delete_forever_confirm")}</>}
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

export default FieldMasterList;
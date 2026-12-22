import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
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

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

/* ================= INTERFACES ================= */
interface FieldMasterRef {
    id: number;
    name: string;
    fm_code: string;
    phone?: string;
}

interface Agent {
    id: number;
    field_master_id: number;
    field_master?: FieldMasterRef;
    agent_code: string;
    name: string;
    phone: string;
    village: string | null;
    address: string | null;
    commission: number;
    commissions?: any[];
    photo: string | null;
    is_active: boolean;
    created_at?: string;
    deleted_at?: string | null;
    is_promoted?: boolean;
    promoted_from_type?: string | null;
    promoted_from_id?: number | null;
    total_tickets?: number;
    paid_tickets?: number;
    promoted_to_type?: string | null;
}

/* ================= AVATAR ================= */
const AgentAvatar: React.FC<{ agent: Agent; size?: number; isDeleted?: boolean }> = ({ agent, size = 36, isDeleted = false }) => {
    const avatarUrl = agent.photo ? `${STORAGE_URL}/${agent.photo}` : null;
    const initials = agent.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    const colors = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#db2777", "#2563eb"];
    const color = isDeleted ? "#9ca3af" : colors[agent.id % colors.length];

    if (avatarUrl) {
        return (
            <img src={avatarUrl} alt={agent.name}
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
const AgentList: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    // ── ROLE CHECK & BYPASS ──
    const sessionUser = (() => {
        try { return JSON.parse(sessionStorage.getItem("authUser") || "{}")?.user; }
        catch { return null; }
    })();
    const roleId = Number(sessionUser?.role_id ?? getRoleId() ?? 1);
    const isManagement = roleId === 3;
    const isFieldMaster = roleId === 4;

    const [isDualRole, setIsDualRole] = useState(false);

    useEffect(() => {
        if (isManagement) {
            api.get(`/api/admin/field-masters?search=${sessionUser?.phone}`)
                .then((res: any) => {
                    const fms = res?.data?.data || res?.data || [];
                    if (Array.isArray(fms) && fms.some((f: any) => f.phone === sessionUser?.phone)) {
                        setIsDualRole(true);
                    }
                })
                .catch(() => { });
        }
    }, [isManagement, sessionUser?.phone]);

    // ── STATE ──
    const [data, setData] = useState<Agent[]>([]);

    const hasMatchingPhone = useMemo(() => {
        return data.some((item: any) => item.field_master?.phone === sessionUser?.phone);
    }, [data, sessionUser?.phone]);

    // Field Master (role 4) can ONLY view Main Agents, no CRUD. Management (role 3) uses legacy logic.
    const isRestricted = isFieldMaster || (isManagement && !hasMatchingPhone && !isDualRole);

    const [loading, setLoading] = useState(true);
    const [codeSearch, setCodeSearch] = useState("");
    const [phoneSearch, setPhoneSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [showDeleted, setShowDeleted] = useState(false);
    const [restoring, setRestoring] = useState<number | null>(null);
    const itemsPerPage = 10;

    const [subAgentsModal, setSubAgentsModal] = useState(false);
    const [selectedAgentForSubAgents, setSelectedAgentForSubAgents] = useState<Agent | null>(null);
    const [subAgents, setSubAgents] = useState<any[]>([]);
    const [subAgentsLoading, setSubAgentsLoading] = useState(false);

    const [viewModal, setViewModal] = useState(false);
    const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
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

    const [schemes, setSchemes] = useState<{ id: number; scheme_name: string }[]>([]);
    const [schemeFilter, setSchemeFilter] = useState<number | null>(null);

    /* ── FETCH SCHEMES FOR FILTER ── */
    const fetchSchemes = useCallback(async () => {
        try {
            const res: any = await api.get("/api/admin/schemes");
            const d = res?.data || res;
            setSchemes(Array.isArray(d) ? d : []);
        } catch {
            toast.error(t("fetch_schemes_failed"));
        }
    }, [t]);

    useEffect(() => { fetchSchemes(); }, [fetchSchemes]);

    /* ── FETCH AGENTS ── */
    const fetchAgents = useCallback(async () => {
        try {
            setLoading(true);
            let url = showDeleted ? "/api/admin/agents?trashed=1" : "/api/admin/agents";
            if (schemeFilter) {
                url += (url.includes("?") ? "&" : "?") + `scheme_id=${schemeFilter}`;
            }
            const res: any = await api.get(url);
            const d = res?.data || res;
            setData(Array.isArray(d) ? d : []);
        } catch {
            toast.error(t("load_agents_failed"));
        } finally {
            setLoading(false);
        }
    }, [showDeleted, schemeFilter, t]);

    useEffect(() => { fetchAgents(); setSelectedIds([]); setCurrentPage(1); }, [fetchAgents]);

    const handleViewSubAgents = async (agent: Agent) => {
        try {
            setSelectedAgentForSubAgents(agent);
            setSubAgentsModal(true);
            setSubAgentsLoading(true);
            const response = await api.get(`/api/admin/sub-agents?agent_id=${agent.id}`);
            let subAgentsData = [];
            if (response?.data?.data) subAgentsData = response.data.data;
            else if (Array.isArray(response?.data)) subAgentsData = response.data;
            else if (Array.isArray(response)) subAgentsData = response;
            setSubAgents(subAgentsData);
        } catch {
            toast.error(t("sub_agents_fetch_failed"));
            setSubAgents([]);
        } finally {
            setSubAgentsLoading(false);
        }
    };

    /* ── FILTER & SORT ──
       ✅ Scheme filtering is now handled server-side (matching SubAgentList pattern).
       Client-side only does search text filtering and sorting. */
    const filteredData = useMemo(() => {
        let result = [...data];

        if (codeSearch) {
            const qCode = codeSearch.trim().toLowerCase();
            result = result.filter((item) =>
                (item.agent_code || "").trim().toLowerCase() === qCode ||
                (Number(qCode) && Number(item.agent_code) === Number(qCode))
            );
        }

        if (phoneSearch) {
            const rawPhone = phoneSearch.trim();
            const cleanSearchPhone = rawPhone.replace(/[^0-9]/g, "");
            const searchLast10 = cleanSearchPhone.length >= 10 ? cleanSearchPhone.slice(-10) : cleanSearchPhone;

            result = result.filter((item) => {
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

        // Sort: Small to Big by agent_code (numeric)
        result.sort((a, b) => {
            const codeA = parseInt(a.agent_code, 10) || 0;
            const codeB = parseInt(b.agent_code, 10) || 0;
            return codeA - codeB;
        });

        return result;
    }, [data, codeSearch, phoneSearch]);

    /* ── SELECT ── */
    const toggleSelectAll = (e: any) => {
        if (isRestricted) return;
        setSelectedIds(e.target.checked ? filteredData.map((i) => i.id) : []);
    };
    const toggleSelectOne = (id: number) => {
        if (isRestricted) return;
        setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    };

    /* ── HELPER: GET SCHEME COMMISSION ── */
    const getCommissionForScheme = (item: Agent | any) => {
        // If no tab is selected, return the base commission
        if (!schemeFilter) return item.commission;

        // ✅ MATCHES SubAgentList pattern: item.commissions from the resource
        if (item.commissions && Array.isArray(item.commissions)) {
            const rel = item.commissions.find((c: any) => Number(c.scheme_id) === Number(schemeFilter));
            if (rel && rel.commission !== undefined) {
                return rel.commission;
            }
        }

        // Fallback if the array doesn't exist or isn't populated
        return item.commission;
    };

    /* ── EXPORT EXCEL ── */
    const exportToExcel = () => {
        const rows = filteredData.map((item, i) => ({
            [t("sr_no")]: i + 1,
            [t("agent_code")]: item.agent_code,
            [t("full_name")]: item.name,
            [t("field_master")]: item.field_master?.name ?? "-",
            [t("phone")]: item.phone || "-",
            [t("village")]: item.village || "-",
            [t("address")]: item.address || "-",
            [t("commission")]: getCommissionForScheme(item),
            [t("status")]: item.is_active ? t("active") : t("inactive"),
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Agents");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), "Agents_List.xlsx");
        toast.success(t("excel_exported"));
    };

/* ── EXPORT PDF ── */
    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document... Please wait.");
        try {
            const html2canvas = (await import("html2canvas")).default;

            const schemeObj = schemes.find((s) => s.id === schemeFilter);
            const schemeName = schemeObj ? schemeObj.scheme_name : (t("all_schemes") || "All");

            const ROWS_PER_PAGE = 25;
            const chunks: Agent[][] = [];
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
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Agent Code</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Full Name</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Field Master</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Phone</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Village</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Commission</th>
                    <th style="padding:5px 7px;border:1px solid #ddd;text-align:left;">Status</th>
                </tr>`;

            const buildRowsHtml = (rows: Agent[], startIndex: number) =>
                rows.map((item, idx) => `
                    <tr>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${startIndex + idx + 1}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.agent_code}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;font-weight:bold;">${item.name}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.field_master?.name ?? "-"}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.phone || "-"}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.village || "-"}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">Rs. ${getCommissionForScheme(item)}</td>
                        <td style="padding:5px 7px;border:1px solid #ddd;">${item.is_active ? "Active" : "Inactive"}</td>
                    </tr>`).join("");

            for (let pageIdx = 0; pageIdx < chunks.length; pageIdx++) {
                const chunk = chunks[pageIdx];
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
                            <h2 style="margin:0;font-size:20px;">${t("agent_list_title")}</h2>
                            <div style="font-size:14px;font-weight:bold;color:#15803d;">Offer: ${schemeName}</div>
                        </div>` : ""}
                    <table style="width:100%;border-collapse:collapse;font-size:12px;">
                        <thead>${headerHtml}</thead>
                        <tbody>${buildRowsHtml(chunk, startIndex)}</tbody>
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

            doc.save("Agents_List.pdf");
            toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            console.error(e);
            toast.update(toastId, { render: "Failed to export PDF.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };

    /* ── PRINT ── */
    const handlePrint = () => {
        const schemeObj = schemes.find((s) => s.id === schemeFilter);
        const schemeName = schemeObj ? schemeObj.scheme_name : (t("all_schemes") || "All");

        const printContent = `
            <html><head><title>${t("agent_list_title")}</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; color: #333; }
                .header-flex { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 14px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
                .header-left h2 { margin: 0 0 5px 0; font-size: 20px; }
                .header-left p { margin: 0; color: #6b7280; font-size: 12px; }
                .offer-badge { font-size: 16px; font-weight: bold; color: #000000; padding: 4px 12px; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                th { background: #f9fafb; padding: 10px 10px; text-align: left; border: 1px solid #e5e7eb; font-size: 13px; font-weight: 600; color: #374151; }
                td { padding: 8px 10px; border: 1px solid #e5e7eb; font-size: 13px; }
                tr:nth-child(even) { background: #f9fafb; }
                .badge-active { color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
                .badge-inactive { color: #b91c1c; background: #fee2e2; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
            </style></head><body>

            <div class="header-flex">
                <div class="header-left">
                    <h2>${t("agent_list_title")}</h2>
                    <p>${t("printed_on")} ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} &nbsp;|&nbsp; ${t("total")}: ${filteredData.length}</p>
                </div>
                <div class="header-right">
                    <div class="offer-badge">Offer: ${schemeName}</div>
                </div>
            </div>

            <table><thead><tr>
                <th>${t("sr_no")}</th>
                <th>${t("agent_code")}</th>
                <th>${t("full_name")}</th>
                <th>${t("field_master")}</th>
                <th>${t("phone")}</th>
                <th>${t("village")}</th>
                <th>${t("commission")}</th>
                <th>${t("status")}</th>
            </tr></thead><tbody>
            ${filteredData.map((item, i) => `<tr>
                <td>${i + 1}</td>
                <td>${item.agent_code}</td>
                <td>${item.name}</td>
                <td>${item.field_master?.name ?? "-"}</td>
                <td>${item.phone || "-"}</td>
                <td>${item.village || "-"}</td>
                <td>₹${getCommissionForScheme(item)}</td>
                <td><span class="${item.is_active ? "badge-active" : "badge-inactive"}">${item.is_active ? t("active") : t("inactive")}</span></td>
            </tr>`).join("")}
            </tbody></table></body></html>`;

        const win = window.open("", "_blank");
        if (win) { win.document.write(printContent); win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 300); }
    };

    /* ── SOFT DELETE ── */
    const confirmDelete = (id: number, name: string) => {
        if (isRestricted) return;
        setDeleteTargetId(id); setDeleteTargetName(name); setDeleteModal(true);
    };

    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/agents/${deleteTargetId}`);
            toast.success(t("agent_deleted"));
            setData((prev) => prev.filter((i) => i.id !== deleteTargetId));
            setSelectedIds((prev) => prev.filter((id) => id !== deleteTargetId));
        } catch {
            toast.error(t("agent_delete_failed"));
        } finally {
            setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); setDeleteTargetName("");
        }
    };

    const confirmBulkDelete = () => { if (isRestricted) return; setBulkDeleteModal(true); };

    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/agents/${id}`)));
            toast.success(t("bulk_delete_successful"));
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch {
            toast.error(t("bulk_delete_failed")); fetchAgents();
        } finally {
            setBulkDeleting(false); setBulkDeleteModal(false);
        }
    };

    /* ── RESTORE ── */
    const handleRestore = async (id: number) => {
        if (isRestricted) return;
        try {
            setRestoring(id);
            await api.post(`/api/admin/agents/${id}/restore`);
            toast.success(t("agent_restored"));
            setData((prev) => prev.filter((i) => i.id !== id));
        } catch {
            toast.error(t("agent_restore_failed"));
        } finally { setRestoring(null); }
    };

    const confirmBulkRestore = () => { if (isRestricted || selectedIds.length === 0) return; setBulkRestoreModal(true); };

    const handleConfirmedBulkRestore = async () => {
        try {
            setBulkRestoring(true);
            await Promise.all(selectedIds.map((id) => api.post(`/api/admin/agents/${id}/restore`)));
            toast.success(`${selectedIds.length} ${t("bulk_restore_successful")}`);
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch {
            toast.error(t("bulk_restore_failed")); fetchAgents();
        } finally {
            setBulkRestoring(false); setBulkRestoreModal(false);
        }
    };

    /* ── HARD DELETE ── */
    const confirmHardDelete = (id: number, name: string) => {
        if (isRestricted) return;
        setHardDeleteTargetId(id); setHardDeleteTargetName(name); setHardDeleteModal(true);
    };

    const handleConfirmedHardDelete = async () => {
        if (!hardDeleteTargetId) return;
        try {
            setHardDeleting(true);
            await api.delete(`/api/admin/agents/${hardDeleteTargetId}/force-delete`);
            toast.success(t("agent_permanently_deleted"));
            setData((prev) => prev.filter((i) => i.id !== hardDeleteTargetId));
        } catch {
            toast.error(t("agent_permanent_delete_failed"));
        } finally {
            setHardDeleting(false); setHardDeleteModal(false); setHardDeleteTargetId(null); setHardDeleteTargetName("");
        }
    };

    const confirmBulkHardDelete = () => { if (isRestricted || selectedIds.length === 0) return; setBulkHardDeleteModal(true); };

    const handleConfirmedBulkHardDelete = async () => {
        try {
            setBulkHardDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/agents/${id}/force-delete`)));
            toast.success(`${selectedIds.length} ${t("bulk_permanent_delete_successful")}`);
            setData((prev) => prev.filter((i) => !selectedIds.includes(i.id)));
            setSelectedIds([]);
        } catch {
            toast.error(t("bulk_permanent_delete_failed")); fetchAgents();
        } finally {
            setBulkHardDeleting(false); setBulkHardDeleteModal(false);
        }
    };

    /* ── VIEW ── */
    const viewAgent = async (id: number, srNo: number) => {
        try {
            setViewLoading(true); setSelectedSrNo(srNo);
            const res: any = await api.get(`/api/admin/agents/${id}`);
            setSelectedAgent(res?.data || res);
            setViewModal(true);
        } catch {
            toast.error(t("fetch_agent_failed"));
        } finally { setViewLoading(false); }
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
                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 border-bottom pb-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-bold">{showDeleted ? t("deleted_agents") : t("agent_list_title")}</h4>
                                        <Badge color={showDeleted ? "danger" : "info"} pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {filteredData.length}
                                        </Badge>
                                        {(hasMatchingPhone || isDualRole) && isManagement && (
                                            <Badge color="warning" pill style={{ fontSize: "13px", padding: "4px 10px", fontWeight: 600, color: "#fff", backgroundColor: "#f5b849" }}>
                                                Management + FM Access
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="d-flex flex-wrap gap-2 align-items-center">
                                        {!showDeleted && !isRestricted && (
                                            <Button color="primary" size="sm" className="px-4 py-2 fw-semibold" style={{ borderRadius: "8px", fontSize: "15px" }} onClick={() => navigate("/agents/create")}>
                                                <i className="ri-add-line align-bottom me-1"></i> {t("add_agent")}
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
                                        {!isRestricted && (
                                            <Button color={showDeleted ? "secondary" : "warning"} outline size="sm" className="px-3 py-2" style={{ borderRadius: "8px", fontSize: "15px" }}
                                                onClick={() => { setShowDeleted((p) => !p); setCodeSearch(""); setPhoneSearch(""); }}>
                                                <i className={`ri-${showDeleted ? "user-line" : "delete-bin-line"} align-bottom me-1`}></i>
                                                {showDeleted ? t("active") : t("deleted")}
                                            </Button>
                                        )}
                                        {selectedIds.length > 0 && !showDeleted && !isRestricted && (
                                            <Button color="danger" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkDeleting} onClick={confirmBulkDelete} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line align-bottom me-1"></i>{t("delete")} ({selectedIds.length})</>}
                                            </Button>
                                        )}
                                        {selectedIds.length > 0 && showDeleted && !isRestricted && (
                                            <>
                                                <Button color="success" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkRestoring} onClick={confirmBulkRestore} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkRestoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line align-bottom me-1"></i>{t("restore")} ({selectedIds.length})</>}
                                                </Button>
                                                <Button color="danger" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkHardDeleting} onClick={confirmBulkHardDelete} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkHardDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill align-bottom me-1"></i>{t("delete_forever")} ({selectedIds.length})</>}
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
                                        <button
                                            type="button"
                                            onClick={() => { setSchemeFilter(null); setCurrentPage(1); }}
                                            className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${schemeFilter === null ? "btn-success text-white" : "btn-soft-secondary"}`}
                                            style={{ transition: "all 0.2s ease-in-out" }}
                                        >
                                            <i className="ri-layout-grid-line"></i>
                                            <span className="fw-medium">{t("all_schemes") || "All"}</span>
                                        </button>
                                        {schemes.map((scheme) => (
                                            <button
                                                key={scheme.id}
                                                type="button"
                                                onClick={() => { setSchemeFilter(scheme.id); setCurrentPage(1); }}
                                                className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${schemeFilter === scheme.id ? "btn-success text-white" : "btn-soft-secondary"}`}
                                                style={{ transition: "all 0.2s ease-in-out" }}
                                            >
                                                <i className="ri-file-list-3-line"></i>
                                                <span className="fw-medium">{scheme.scheme_name}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* ── TABLE ── */}
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="table-nowrap align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        {!isRestricted && (
                                                            <th style={{ width: "40px" }}>
                                                                <Input type="checkbox" onChange={toggleSelectAll}
                                                                    checked={selectedIds.length === filteredData.length && filteredData.length > 0}
                                                                    style={{ borderRadius: "4px" }}
                                                                />
                                                            </th>
                                                        )}
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("agent")}</th>
                                                        <th>{t("agent_code")}</th>
                                                        <th>{t("field_master")}</th>
                                                        <th>{t("phone")}</th>
                                                        <th>{t("village")}</th>
                                                        <th>{t("address")}</th>
                                                        <th>{t("commission")}</th>
                                                        <th>{t("status")}</th>
                                                        {showDeleted && <th>{t("deleted_at")}</th>}
                                                        <th className="text-end" style={{ paddingRight: "30px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? currentItems.map((item, index) => {
                                                        const isDeleted = !!item.deleted_at;
                                                        return (
                                                            <tr onClick={() => handleViewSubAgents(item)} className="fw-semibold text-info" key={item.id}
                                                                style={{ cursor: "pointer", background: isDeleted ? "var(--bs-secondary-bg, #f3f4f6)" : item.is_promoted ? "#f9fafb" : undefined, opacity: isDeleted ? 0.65 : item.is_promoted ? 0.55 : 1, transition: "all 0.2s" }}>
                                                                {!isRestricted && (
                                                                    <td onClick={(e) => e.stopPropagation()}>
                                                                        <Input type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => toggleSelectOne(item.id)} style={{ borderRadius: "4px" }} />
                                                                    </td>
                                                                )}
                                                                <td>{indexOfFirst + index + 1}</td>
                                                                <td>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <AgentAvatar agent={item} size={36} isDeleted={isDeleted} />
                                                                        <strong style={{ color: isDeleted ? "#9ca3af" : undefined }}>
                                                                            {item.name}
                                                                            {isDeleted && (
                                                                                <Badge color="danger" className="ms-2" style={{ fontSize: "10px", padding: "2px 8px" }}>{t("deleted")}</Badge>
                                                                            )}
                                                                            {item.promoted_from_type === "SubAgent" && !isDeleted && !item.is_promoted && item.is_promoted !== false && (
                                                                                <Badge className="ms-2" style={{ fontSize: "10px", padding: "2px 8px", background: "#f59e0b", color: "#fff", borderRadius: "4px" }}>
                                                                                    ↑ SA→AGT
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
                                                                </td>
                                                                <td><span className="font-monospace">{item.agent_code}</span></td>
                                                                <td>
                                                                    {item.field_master ? (
                                                                        <span>
                                                                            <span className="font-monospace text-muted" style={{ fontSize: "11px" }}>{item.field_master.fm_code}</span>
                                                                            <br /><small>{item.field_master.name}</small>
                                                                        </span>
                                                                    ) : <span className="text-muted">—</span>}
                                                                </td>
                                                                <td><small className="text-muted">{item.phone || "—"}</small></td>
                                                                <td><small className="text-muted">{item.village || "—"}</small></td>
                                                                <td><small className="text-muted">{item.address || "—"}</small></td>
                                                                <td><Badge color="info" pill style={{ fontSize: "12px" }}>₹{getCommissionForScheme(item)}</Badge></td>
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
                                                                <td className="text-end" onClick={(e) => e.stopPropagation()}>
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        {!showDeleted ? (
                                                                            <>
                                                                                <Button color="soft-info" size="sm" onClick={() => viewAgent(item.id, indexOfFirst + index + 1)} style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-eye-line me-1"></i>{t("view")}
                                                                                </Button>
                                                                                {!isRestricted && (
                                                                                    <>
                                                                                        <Button color="soft-primary" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/agents/edit/${item.id}`); }} style={{ borderRadius: "6px", ...(item.is_promoted ? { opacity: 0.4, pointerEvents: 'none' as const } : {}) }} disabled={item.is_promoted}>
                                                                                            <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                                                        </Button>
                                                                                        <Button color="soft-danger" size="sm" onClick={(e) => { e.stopPropagation(); confirmDelete(item.id, item.name); }} style={{ borderRadius: "6px", ...(item.is_promoted ? { opacity: 0.4, pointerEvents: 'none' as const } : {}) }} disabled={item.is_promoted}>
                                                                                            <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                                                        </Button>
                                                                                    </>
                                                                                )}
                                                                            </>
                                                                        ) : (
                                                                            !isRestricted && (
                                                                                <>
                                                                                    <Button color="soft-success" size="sm" disabled={restoring === item.id} onClick={() => handleRestore(item.id)} style={{ borderRadius: "6px" }}>
                                                                                        {restoring === item.id ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("restore")}</>}
                                                                                    </Button>
                                                                                    <Button color="danger" size="sm" disabled={hardDeleting} onClick={() => confirmHardDelete(item.id, item.name)} style={{ borderRadius: "6px" }}>
                                                                                        <i className="ri-delete-bin-fill me-1"></i>{t("permanent_delete")}
                                                                                    </Button>
                                                                                </>
                                                                            )
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    }) : (
                                                        <tr>
                                                            <td colSpan={showDeleted ? (isRestricted ? 11 : 12) : (isRestricted ? 10 : 11)} className="text-center py-5">
                                                                <div className="text-muted">
                                                                    <i className="ri-group-line" style={{ fontSize: "40px", opacity: 0.3 }}></i>
                                                                    <p className="mt-2 mb-0">{showDeleted ? t("no_deleted_agents_found") : t("no_agents_found")}</p>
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

                                {/* ── SUB AGENTS MODAL ── */}
                                <Modal isOpen={subAgentsModal} toggle={() => setSubAgentsModal(false)} size="xl" centered>
                                    <ModalHeader toggle={() => setSubAgentsModal(false)} className="bg-light border-bottom fw-bold">
                                        <div className="d-flex align-items-center gap-2">
                                            <i className="ri-user-heart-line text-info"></i>
                                            {t("sub_agents_under")} <strong className="text-info">{selectedAgentForSubAgents?.name}</strong>
                                        </div>
                                    </ModalHeader>
                                    <ModalBody>
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h6 className="mb-0">{t("total_sub_agents")}: {subAgents.length}</h6>
                                            <Badge color="info" pill>{selectedAgentForSubAgents?.agent_code}</Badge>
                                        </div>
                                        <div className="table-responsive">
                                            <Table className="align-middle table-nowrap mb-0">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("sub_agent")}</th>
                                                        <th>{t("sub_agent_code")}</th>
                                                        <th>{t("phone")}</th>
                                                        <th>{t("village")}</th>
                                                        <th>{t("address")}</th>
                                                        <th>{t("commission")}</th>
                                                        <th>{t("status")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {subAgentsLoading ? (
                                                        <tr><td colSpan={8} className="text-center py-4"><Spinner size="sm" className="me-2" />{t("loading_sub_agents")}</td></tr>
                                                    ) : subAgents.length === 0 ? (
                                                        <tr>
                                                            <td colSpan={8} className="text-center text-muted py-4">
                                                                <i className="ri-user-settings-line" style={{ fontSize: "30px", opacity: 0.3 }}></i>
                                                                <p className="mt-2 mb-0">{t("no_sub_agents_found")}</p>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        subAgents.map((subAgent, index) => (
                                                            <tr key={subAgent.id}>
                                                                <td>{index + 1}</td>
                                                                <td>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#db2777", "#2563eb"][subAgent.id % 8], color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 12, flexShrink: 0 }}>
                                                                            {subAgent.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
                                                                        </div>
                                                                        <span className="fw-semibold">{subAgent.name}</span>
                                                                    </div>
                                                                </td>
                                                                <td><span className="font-monospace text-muted" style={{ fontSize: "12px" }}>{subAgent.sub_agent_code || "-"}</span></td>
                                                                <td><a href={`tel:${subAgent.phone}`} className="text-decoration-none text-success"><i className="ri-phone-line me-1"></i>{subAgent.phone || "-"}</a></td>
                                                                <td><small className="text-muted"><i className="ri-map-pin-line me-1"></i>{subAgent.village || "-"}</small></td>
                                                                <td><small className="text-muted"><i className="ri-home-line me-1"></i>{subAgent.address || "-"}</small></td>
                                                                <td><Badge color="info" pill>₹{Number(subAgent.commission || 0).toFixed(2)}</Badge></td>
                                                                <td><Badge color={subAgent.is_active ? "success" : "danger"} style={{ fontSize: "12px", padding: "4px 10px", borderRadius: "20px" }}>{subAgent.is_active ? t("active") : t("inactive")}</Badge></td>
                                                            </tr>
                                                        ))
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>
                                    </ModalBody>
                                    <ModalFooter>
                                        <Button color="light" onClick={() => setSubAgentsModal(false)}>{t("close")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── VIEW MODAL ── */}
                                <Modal isOpen={viewModal} toggle={() => setViewModal(false)} centered size="md">
                                    <ModalHeader toggle={() => setViewModal(false)} className="fw-bold">{t("agent_details")}</ModalHeader>
                                    <ModalBody>
                                        {viewLoading ? (
                                            <div className="text-center py-4"><Spinner /></div>
                                        ) : selectedAgent ? (
                                            <>
                                                <div className="text-center mb-4">
                                                    {selectedAgent.photo ? (
                                                        <img src={`${STORAGE_URL}/${selectedAgent.photo}`} alt={selectedAgent.name}
                                                            onClick={() => setLightboxImg(`${STORAGE_URL}/${selectedAgent.photo}`)}
                                                            style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "3px solid #e5e7eb", cursor: "zoom-in" }}
                                                        />
                                                    ) : (
                                                        <AgentAvatar agent={selectedAgent} size={80} isDeleted={!!selectedAgent.deleted_at} />
                                                    )}
                                                    <h5 className="fw-bold mt-3 mb-1">{selectedAgent.name}</h5>
                                                    <small className="text-muted font-monospace">{selectedAgent.agent_code}</small>
                                                    {selectedAgent.promoted_from_type === "SubAgent" && (
                                                        <div className="mt-2">
                                                            <Badge style={{ fontSize: "11px", padding: "4px 12px", background: "#f59e0b", color: "#fff", borderRadius: "20px" }}>
                                                                ↑ Promoted from Sub Agent
                                                            </Badge>
                                                        </div>
                                                    )}
                                                    {selectedAgent.deleted_at && (
                                                        <div className="mt-1"><Badge color="danger">{t("deleted")}</Badge></div>
                                                    )}
                                                </div>
                                                <Table bordered responsive className="mb-0">
                                                    <tbody>
                                                        <tr><th style={{ width: "35%" }}>{t("sr_no")}</th><td>{selectedSrNo}</td></tr>
                                                        <tr><th>{t("agent_code")}</th><td className="font-monospace">{selectedAgent.agent_code}</td></tr>
                                                        <tr><th>{t("full_name")}</th><td>{selectedAgent.name}</td></tr>
                                                        <tr><th>{t("field_master")}</th><td>{selectedAgent.field_master ? `${selectedAgent.field_master.fm_code} — ${selectedAgent.field_master.name}` : "—"}</td></tr>
                                                        <tr><th>{t("phone")}</th><td>{selectedAgent.phone ? <a href={`tel:${selectedAgent.phone}`} className="text-decoration-none">{selectedAgent.phone}</a> : <span className="text-muted">—</span>}</td></tr>
                                                        <tr><th>{t("village")}</th><td>{selectedAgent.village || <span className="text-muted">—</span>}</td></tr>
                                                        <tr><th>{t("address")}</th><td>{selectedAgent.address || <span className="text-muted">—</span>}</td></tr>
                                                        <tr><th>{t("commission")}</th><td><Badge color="info" pill>₹{getCommissionForScheme(selectedAgent)}</Badge></td></tr>
                                                        <tr><th>{t("status")}</th><td><Badge color={selectedAgent.is_active ? "success" : "secondary"}>{selectedAgent.is_active ? t("active") : t("inactive")}</Badge></td></tr>
                                                        {selectedAgent.created_at && (
                                                            <tr><th>{t("joined")}</th><td>{new Date(selectedAgent.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td></tr>
                                                        )}
                                                        {selectedAgent.deleted_at && (
                                                            <tr><th className="text-danger">{t("deleted_at")}</th><td className="text-danger">{new Date(selectedAgent.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td></tr>
                                                        )}
                                                    </tbody>
                                                </Table>
                                            </>
                                        ) : (
                                            <p className="text-center">{t("no_data_found")}</p>
                                        )}
                                    </ModalBody>
                                    <ModalFooter>
                                        <Button color="secondary" onClick={() => setViewModal(false)}>{t("close")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── DELETE MODALS ── */}
                                <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("delete_agent_question")}</h5>
                                        {deleteTargetName && <p className="mb-2">{t("about_to_delete")} <strong className="text-danger">{deleteTargetName}</strong>.</p>}
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("can_restore_later")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px", borderRadius: "8px" }}>
                                            {deleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                <Modal isOpen={hardDeleteModal} toggle={() => setHardDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setHardDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>{t("permanent_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-fill text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("are_you_sure")}</h5>
                                        {hardDeleteTargetName && <p className="mb-2">{t("permanently_delete_record")} <strong className="text-danger">{hardDeleteTargetName}</strong>?</p>}
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>{t("action_cannot_be_undone")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={hardDeleting} onClick={handleConfirmedHardDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {hardDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("permanently_delete")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setHardDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_bulk_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("delete_n_records", { count: selectedIds.length })}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("can_restore_later")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_trash_all")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                <Modal isOpen={bulkRestoreModal} toggle={() => setBulkRestoreModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkRestoreModal(false)} className="border-0 pb-0">
                                        <span className="text-success fw-bold"><i className="ri-refresh-line me-2"></i>{t("confirm_bulk_restore")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #f0fff4, #d4edda)", border: "2px solid #c3e6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-refresh-line text-success" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("restore_n_records", { count: selectedIds.length })}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("records_will_be_restored")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="success" disabled={bulkRestoring} onClick={handleConfirmedBulkRestore} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkRestoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("yes_restore_all")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkRestoreModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                <Modal isOpen={bulkHardDeleteModal} toggle={() => setBulkHardDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkHardDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>{t("bulk_permanent_delete_title")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-fill text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("delete_n_records_forever", { count: selectedIds.length })}</h5>
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>{t("action_cannot_be_undone")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={bulkHardDeleting} onClick={handleConfirmedBulkHardDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkHardDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("delete_forever")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkHardDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                {/* ── LIGHTBOX ── */}
                                {lightboxImg && (
                                    <div onClick={() => setLightboxImg(null)}
                                        style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "zoom-out" }}>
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

export default AgentList;
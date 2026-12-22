import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { APIClient, getRoleId, checkSchemeStarted } from "../../helpers/api_helper";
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

/* ================= INTERFACES ================= */
interface SubAgentRef {
    id: number;
    name: string;
    sub_agent_code: string;
    phone?: string;
    village?: string;
}

interface Customer {
    id: number;
    sub_agent_id: number;
    series: string;
    ticket_number: string;
    name: string;
    village: string;
    address: string;
    phone: string;
    gift_choice: string;
    sub_agent: SubAgentRef | null;
    deleted_at: string | null;
    is_paid?: boolean;
    payment_status?: string;
    is_winner?: boolean;
    member_id?: string | number; // ID No. printed on offer card (adjust to your actual backend field)
}

interface Meta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

/* ================= HELPERS FOR TICKET MATCHING ================= */
const normalizeTicket = (str: string | undefined | null) =>
    String(str || "").replace(/[-\s]/g, "").toUpperCase();

const checkIsWinner = (c: Customer, winnerSet: Set<string>, schemeId: number | null) => {
    if (c.is_winner) return true;
    if (!schemeId) return false;
    const t = normalizeTicket(c.ticket_number);
    const s = normalizeTicket(c.series);
    if (winnerSet.has(`${schemeId}-${t}`)) return true;
    if (s && t && winnerSet.has(`${schemeId}-${s}${t}`)) return true;
    return false;
};

/* ================= OFFER POSTER LAYOUT CONFIG =================
   Each scheme's poster template has a DIFFERENT design, so each
   scheme id needs its own set of x/y coordinates (as a fraction
   of the image width/height) for where each field should be
   drawn on the canvas.

   HOW TO GET EXACT COORDINATES FOR A NEW SCHEME:
   1. Open the scheme's blank thumbnail image in an editor at full resolution.
   2. Hover over each field's text baseline and note the pixel X/Y.
   3. x_fraction = pixelX / imageWidth,  y_fraction = pixelY / imageHeight
   4. Add a new entry below keyed by that scheme's `id`.

   If a scheme id has no entry here, `default` is used — which
   matches the ORIGINAL poster this feature was first built for.
   That means new schemes will look wrong until you add a real
   entry for them, so always add one before launching a scheme.
================================================================= */
type FieldLayout = {
    x: number;
    y: number;
    align: "left" | "center";
    isPhone?: boolean;
    stepX?: number;
};

type OfferLayout = Partial<Record<
    | "agent_code"
    | "card_date"
    | "member_id"
    | "ticket"
    | "name"
    | "address"
    | "village"
    | "phone"
    | "agent_name"
    | "agent_village"
    | "agent_phone",
    FieldLayout
>>;

const OFFER_LAYOUTS: Record<number | "default", OfferLayout> = {
    // Scheme id 21 => scheme_name "42" => "Mega Offer 42 / SN Highway Food Mall" poster
    // NOTE: coordinates below are estimated from a screenshot, not pixel-measured.
    // Render one test image and nudge these by ±0.005-0.02 until it lines up exactly.
    21: {
        agent_code: { x: 0.340, y: 0.804, align: "left" },
        card_date: { x: 0.540, y: 0.802, align: "left" },
        member_id: { x: 0.750, y: 0.802, align: "left" },
        name: { x: 0.340, y: 0.830, align: "left" },
        address: { x: 0.310, y: 0.853, align: "left" },
        village: { x: 0.290, y: 0.880, align: "left" },
        phone: { x: 0.595, y: 0.880, align: "center", isPhone: true, stepX: 0.0283 },
        agent_name: { x: 0.340, y: 0.906, align: "left" },
        agent_village: { x: 0.534, y: 0.904, align: "left" },
        agent_phone: { x: 0.690, y: 0.906, align: "center", isPhone: true, stepX: 0.0208 },
    },

    // Fallback layout — matches the ORIGINAL poster template this feature
    // was first built against. Used for any scheme id not listed above.
    default: {
        agent_code: { x: 0.320, y: 0.799, align: "center" },
        card_date: { x: 0.555, y: 0.799, align: "center" },
        ticket: { x: 0.850, y: 0.799, align: "center" },
        name: { x: 0.340, y: 0.828, align: "left" },
        address: { x: 0.340, y: 0.857, align: "left" },
        village: { x: 0.340, y: 0.885, align: "left" },
        phone: { x: 0.595, y: 0.885, align: "center", isPhone: true, stepX: 0.0258 },
        agent_name: { x: 0.340, y: 0.913, align: "left" },
        agent_village: { x: 0.450, y: 0.913, align: "left" },
        agent_phone: { x: 0.770, y: 0.913, align: "left" },
    },
};

/* ================= AVATAR ================= */
const AVATAR_COLORS = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#db2777", "#2563eb"];
const getColor = (id: number) => AVATAR_COLORS[id % AVATAR_COLORS.length];

const CustomerAvatar: React.FC<{ name: string; id: number; size?: number; isDeleted?: boolean }> = ({
    name, id, size = 36, isDeleted = false
}) => {
    const safeName = name || "Unknown";
    const initials = safeName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    const color = isDeleted ? "#9ca3af" : getColor(id);
    return (
        <div style={{
            width: size, height: size, borderRadius: "50%", background: color, color: "#fff",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontWeight: 700, fontSize: size * 0.38, flexShrink: 0, opacity: isDeleted ? 0.5 : 1
        }}>
            {initials}
        </div>
    );
};

/* ================= EXPANDABLE TEXT ================= */
const ExpandableText: React.FC<{ text: string; maxLength?: number }> = ({ text, maxLength = 25 }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    if (!text) return <small className="text-muted">—</small>;
    if (text.length <= maxLength) return <small className="text-muted">{text}</small>;
    return (
        <small className="text-muted">
            {isExpanded ? text : `${text.substring(0, maxLength)}...`}
            <span
                onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
                style={{ color: "#2563eb", cursor: "pointer", marginLeft: "4px", fontWeight: 600, whiteSpace: "nowrap" }}
            >
                {isExpanded ? " Read Less" : " Read More"}
            </span>
        </small>
    );
};

/* ================= MAIN COMPONENT ================= */
const CustomerList: React.FC<{ defaultFilter?: "all" | "winner" | "loser", customTitle?: string }> = ({ defaultFilter = "all", customTitle }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    // ── SESSION & ROLE ──
    const sessionUser = (() => {
        try { return JSON.parse(sessionStorage.getItem("authUser") || "{}")?.user; }
        catch { return null; }
    })();

    const roleId = Number(sessionUser?.role_id ?? getRoleId() ?? 1);

    const isSuperAdmin = roleId === 1 || roleId === 2;
    const isManagement = roleId === 3;
    const isFieldMaster = roleId === 4;
    const isAgent = roleId === 5;
    const isSubAgent = roleId === 6;
    const isAdminOrStaff = roleId === 1 || roleId === 2 || roleId === 3;

    let userPhone = sessionUser?.phone || sessionUser?.mobile || "";
    if (!userPhone && sessionUser?.email?.includes("@")) {
        userPhone = sessionUser.email.split("@")[0];
    }

    // ── DUAL ROLE STATE ──
    const [activeSubAgentId, setActiveSubAgentId] = useState<number | null>(null);
    const [dualRoleChecked, setDualRoleChecked] = useState(false);

    useEffect(() => {
        if (isSubAgent && sessionUser?.role_record?.id) {
            setActiveSubAgentId(sessionUser.role_record.id);
            setDualRoleChecked(true);
            return;
        }

        // Only Management or Agent check sub-agents by phone for dual role.
        // Field Master (FM) manages their full hierarchy (all agents and sub-agents).
        if ((isManagement || isAgent) && userPhone) {
            api.get("/api/admin/sub-agents", { params: { search: userPhone } })
                .then((res: any) => {
                    const list: any[] = res?.data?.data || res?.data || res || [];
                    if (Array.isArray(list)) {
                        const match = list.find((s: any) => String(s.phone) === String(userPhone));
                        if (match) setActiveSubAgentId(match.id);
                    }
                })
                .catch(() => { })
                .finally(() => setDualRoleChecked(true));
            return;
        }

        setDualRoleChecked(true);
    }, [roleId]);

    const isActingAsSubAgent = !!activeSubAgentId;
    const isRestricted = !isSuperAdmin && !isSubAgent && !isActingAsSubAgent && !isFieldMaster;
    const isSubAgentUser = isSubAgent || isActingAsSubAgent;

    // ── STATE ──
    const [data, setData] = useState<Customer[]>([]);
    const [meta, setMeta] = useState<Meta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
    const [loading, setLoading] = useState(true);
    const [ticketSearch, setTicketSearch] = useState("");
    const [debouncedTicketSearch, setDebouncedTicketSearch] = useState("");
    const [phoneSearch, setPhoneSearch] = useState("");
    const [debouncedPhoneSearch, setDebouncedPhoneSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [showDeleted, setShowDeleted] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // Sub Agent Filter for FM / Admin
    const [subAgentFilter, setSubAgentFilter] = useState<number | null>(null);
    const [subAgentOptions, setSubAgentOptions] = useState<any[]>([]);

    useEffect(() => {
        if (!isSubAgent) {
            api.get("/api/admin/sub-agents?per_page=1000")
                .then((res: any) => {
                    const list = res?.data?.data ?? res?.data ?? [];
                    setSubAgentOptions(Array.isArray(list) ? list : []);
                })
                .catch(() => { });
        }
    }, [isSubAgent]);

    // Winner Filter State
    const [winnerFilter, setWinnerFilter] = useState<"all" | "winner" | "loser">(defaultFilter);
    const [winnerTickets, setWinnerTickets] = useState<Set<string>>(new Set());

    // PAGINATION STATE
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage] = useState(10);

    // ── SCHEME STATE ──
    const [schemes, setSchemes] = useState<any[]>([]);
    const [schemeFilter, setSchemeFilter] = useState<number | null>(null);
    const [schemesLoaded, setSchemesLoaded] = useState(false);

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const [res, instRes]: [any, any] = await Promise.all([
                    api.get("/api/admin/schemes"),
                    api.get("/api/admin/installments").catch(() => null)
                ]);

                let schemeData: any[] = [];
                if (res?.data?.data && Array.isArray(res.data.data)) schemeData = res.data.data;
                else if (res?.data && Array.isArray(res.data)) schemeData = res.data;
                else if (Array.isArray(res)) schemeData = res;

                const rawInstallments = instRes?.data?.data ?? instRes?.data ?? [];
                let mappedSchemes = schemeData.map((s: any) => {
                    const sInst = rawInstallments.filter((i: any) => String(i.scheme_id) === String(s.id));
                    return { ...s, installments: sInst.length > 0 ? sInst : (s.installments || []) };
                });

                if (isFieldMaster || isAgent || isSubAgentUser) {
                    mappedSchemes = mappedSchemes.filter((s: any) => s.is_active === 1 || s.is_active === true);
                }

                setSchemes(mappedSchemes);

                if (mappedSchemes.length > 0) {
                    setSchemeFilter((prev) => (prev && mappedSchemes.some((s: any) => s.id === prev) ? prev : mappedSchemes[0].id));
                }
            } catch {
                // silent fail
            } finally {
                setSchemesLoaded(true);
            }
        };
        fetchSchemes();
    }, [isFieldMaster, isAgent, isSubAgentUser]);

    const isCurrentSchemeStarted = useMemo(() => {
        if (isAdminOrStaff) return false;
        const current = schemes.find((s) => s.id === schemeFilter);
        if (!current) return false;
        return checkSchemeStarted(current);
    }, [schemes, schemeFilter, isAdminOrStaff]);

    const canEditOrDelete = !isRestricted && !isSubAgentUser && !isCurrentSchemeStarted;

    // ── FETCH WINNER TICKETS ONCE (Normalized) ──
    useEffect(() => {
        const fetchWinnersForHighlight = async () => {
            try {
                const res: any = await api.get("/api/admin/winners");
                let winData = [];
                if (res?.data?.data && Array.isArray(res.data.data)) winData = res.data.data;
                else if (res?.data && Array.isArray(res.data)) winData = res.data;
                else if (Array.isArray(res)) winData = res;
                else if (res?.winners && Array.isArray(res.winners)) winData = res.winners;

                const tickets = new Set<string>();
                winData.forEach((w: any) => {
                    const sId = w.scheme_id || w.scheme?.id;
                    if (w.ticket_number && sId) tickets.add(`${sId}-${normalizeTicket(w.ticket_number)}`);
                });
                setWinnerTickets(tickets);
            } catch (err) {
                console.warn("Could not fetch winners for highlighting");
            }
        };
        fetchWinnersForHighlight();
    }, []);

    // Modals state...
    const [viewModal, setViewModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [selectedSrNo, setSelectedSrNo] = useState(0);
    const [viewLoading, setViewLoading] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [deleteTargetName, setDeleteTargetName] = useState("");
    const [restoreModal, setRestoreModal] = useState(false);
    const [restoreId, setRestoreId] = useState<number | null>(null);
    const [forceModal, setForceModal] = useState(false);
    const [forceId, setForceId] = useState<number | null>(null);
    const [forceTargetName, setForceTargetName] = useState("");
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [bulkRestoreModal, setBulkRestoreModal] = useState(false);
    const [bulkRestoring, setBulkRestoring] = useState(false);
    const [bulkForceDeleteModal, setBulkForceDeleteModal] = useState(false);
    const [bulkForceDeleting, setBulkForceDeleting] = useState(false);

    /* ── DEBOUNCE ── */
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedTicketSearch(ticketSearch);
        }, 400);
        return () => clearTimeout(timer);
    }, [ticketSearch]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedPhoneSearch(phoneSearch);
        }, 400);
        return () => clearTimeout(timer);
    }, [phoneSearch]);

    /* ── FETCH CUSTOMERS (PAGINATED FOR UI) ── */
    const fetchCustomers = useCallback(async (pageToFetch = 1) => {
        if (!dualRoleChecked || !schemesLoaded) return;
        try {
            setLoading(true);
            const params: Record<string, any> = {
                page: pageToFetch,
                per_page: winnerFilter !== "all" ? 100000 : perPage,
                ticket: debouncedTicketSearch || undefined,
                phone: debouncedPhoneSearch || undefined,
            };

            if (showDeleted) params.trashed = 1;
            if (activeSubAgentId) params.sub_agent_id = activeSubAgentId;
            else if (subAgentFilter) params.sub_agent_id = subAgentFilter;
            if (schemeFilter) params.scheme_id = schemeFilter;

            const res: any = await api.get("/api/admin/customers", { params });
            const payload = res?.data ?? res;
            const items = Array.isArray(payload?.data)
                ? payload.data
                : (Array.isArray(payload) ? payload : []);

            setData(items);
            setMeta({
                current_page: payload?.meta?.current_page ?? payload?.current_page ?? 1,
                last_page: payload?.meta?.last_page ?? payload?.last_page ?? 1,
                per_page: payload?.meta?.per_page ?? payload?.per_page ?? perPage,
                total: payload?.meta?.total ?? payload?.total ?? 0,
            });
            setSelectedIds([]);
        } catch {
            toast.error(t("load_customers_failed"));
        } finally {
            setLoading(false);
        }
    }, [debouncedTicketSearch, debouncedPhoneSearch, showDeleted, perPage, t, activeSubAgentId, dualRoleChecked, schemesLoaded, schemeFilter, subAgentFilter, winnerFilter]);

    useEffect(() => {
        if (dualRoleChecked && schemesLoaded) {
            setCurrentPage(1);
            fetchCustomers(1);
        }
    }, [fetchCustomers, dualRoleChecked, schemesLoaded]);

    /* ── HYBRID PAGINATION & FILTER LOGIC ── */
    const isFlatDump = data.length > perPage;

    const stats = useMemo(() => {
        const baseData = showDeleted ? data.filter(c => c.deleted_at !== null) : data.filter(c => c.deleted_at === null);
        let winnersCount = 0;
        let losersCount = 0;
        baseData.forEach(c => {
            if (checkIsWinner(c, winnerTickets, schemeFilter)) winnersCount++;
            else losersCount++;
        });
        return { total: baseData.length, winnersCount, losersCount };
    }, [data, showDeleted, winnerTickets, schemeFilter]);

    const filteredData = useMemo(() => {
        let filtered = data;

        if (isFlatDump) {
            if (ticketSearch) {
                const trimmed = ticketSearch.trim();
                const cleanCombo = trimmed.toUpperCase().replace(/[-\s]/g, "");
                const match = cleanCombo.match(/^([A-Z]+)(\d+)$/);

                filtered = filtered.filter((item) => {
                    const itemSeries = (item.series || "").trim().toUpperCase();
                    const itemTicket = (item.ticket_number || "").trim();
                    const itemCombo = `${itemSeries}${itemTicket}`.replace(/[-\s]/g, "");

                    if (match) {
                        const [, s, n] = match;
                        return (
                            (itemSeries === s && (itemTicket === n || Number(itemTicket) === Number(n))) ||
                            itemCombo === cleanCombo ||
                            itemTicket === trimmed
                        );
                    }

                    if (/^\d+$/.test(cleanCombo)) {
                        return (
                            itemTicket === trimmed ||
                            itemTicket === cleanCombo ||
                            Number(itemTicket) === Number(cleanCombo) ||
                            itemSeries === trimmed
                        );
                    }

                    return (
                        itemSeries === trimmed ||
                        itemSeries === cleanCombo ||
                        itemTicket === trimmed ||
                        itemCombo === cleanCombo
                    );
                });
            }

            if (phoneSearch) {
                const rawPhone = phoneSearch.trim();
                const cleanSearchPhone = rawPhone.replace(/[^0-9]/g, "");
                const searchLast10 = cleanSearchPhone.length >= 10 ? cleanSearchPhone.slice(-10) : cleanSearchPhone;

                filtered = filtered.filter((item) => {
                    const custPhone = String(item.phone || "").trim();
                    const cleanCustPhone = custPhone.replace(/[^0-9]/g, "");
                    const custLast10 = cleanCustPhone.length >= 10 ? cleanCustPhone.slice(-10) : cleanCustPhone;

                    return (
                        custPhone === rawPhone ||
                        cleanCustPhone === cleanSearchPhone ||
                        (searchLast10 && custLast10 === searchLast10)
                    );
                });
            }
        }
        filtered = showDeleted ? filtered.filter((item) => item.deleted_at !== null) : filtered.filter((item) => item.deleted_at === null);

        if (winnerFilter === "winner") {
            filtered = filtered.filter(c => checkIsWinner(c, winnerTickets, schemeFilter));
        } else if (winnerFilter === "loser") {
            filtered = filtered.filter(c => !checkIsWinner(c, winnerTickets, schemeFilter));
        }

        return filtered;
    }, [data, ticketSearch, phoneSearch, showDeleted, isFlatDump, winnerFilter, winnerTickets, schemeFilter]);

    const displayData = isFlatDump
        ? filteredData.slice((currentPage - 1) * perPage, currentPage * perPage)
        : filteredData;

    const displayTotal = isFlatDump ? filteredData.length : meta.total;
    const displayLastPage = isFlatDump ? Math.ceil(filteredData.length / perPage) || 1 : meta.last_page;

    const handlePageChange = (newPage: number) => {
        if (newPage < 1 || newPage > displayLastPage) return;
        setCurrentPage(newPage);
        if (!isFlatDump && meta.last_page > 1) {
            fetchCustomers(newPage);
        }
    };

    /* ── SELECT ── */
    const toggleSelectAll = (e: any) => {
        if (!canEditOrDelete) return;
        setSelectedIds(e.target.checked ? displayData.map((c) => c.id) : []);
    };
    const toggleSelectOne = (id: number) => {
        if (!canEditOrDelete) return;
        setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    };

    /* ── CRUD ACTIONS ── */
    const confirmDelete = (id: number, name: string) => {
        if (!canEditOrDelete) return;
        setDeleteId(id); setDeleteTargetName(name); setDeleteModal(true);
    };

    const handleDelete = async () => {
        if (!deleteId || !canEditOrDelete) return;
        setActionLoading(true);
        try {
            await api.delete(`/api/admin/customers/${deleteId}`);
            toast.success(t("customer_deleted"));
            setDeleteModal(false);
            fetchCustomers(currentPage);
        } catch {
            toast.error(t("customer_delete_failed"));
        } finally {
            setActionLoading(false); setDeleteId(null); setDeleteTargetName("");
        }
    };

    const confirmRestore = (id: number) => {
        if (!canEditOrDelete) return;
        setRestoreId(id); setRestoreModal(true);
    };

    const handleRestore = async () => {
        if (!restoreId || !canEditOrDelete) return;
        setActionLoading(true);
        try {
            await api.post(`/api/admin/customers/${restoreId}/restore`);
            toast.success(t("customer_restored"));
            setRestoreModal(false);
            fetchCustomers(currentPage);
        } catch {
            toast.error(t("customer_restore_failed"));
        } finally {
            setActionLoading(false); setRestoreId(null);
        }
    };

    const confirmForceDelete = (id: number, name: string) => {
        if (!canEditOrDelete) return;
        setForceId(id); setForceTargetName(name); setForceModal(true);
    };

    const handleForceDelete = async () => {
        if (!forceId || !canEditOrDelete) return;
        setActionLoading(true);
        try {
            await api.delete(`/api/admin/customers/${forceId}/force-delete`);
            toast.success(t("customer_permanently_deleted"));
            setForceModal(false);
            fetchCustomers(currentPage);
        } catch {
            toast.error(t("customer_permanent_delete_failed"));
        } finally {
            setActionLoading(false); setForceId(null); setForceTargetName("");
        }
    };

    const viewCustomer = async (id: number, srNo: number) => {
        try {
            setViewLoading(true);
            setSelectedSrNo(srNo);
            const res: any = await api.get(`/api/admin/customers/${id}`);
            setSelectedCustomer(res?.data?.data || res?.data || res);
            setViewModal(true);
        } catch {
            toast.error(t("fetch_customer_failed"));
        } finally {
            setViewLoading(false);
        }
    };

    const handleBulkDelete = async () => {
        if (!selectedIds.length || isCurrentSchemeStarted) return;
        setBulkDeleting(true);
        try {
            await api.create("/api/admin/customers/bulk-delete", { ids: selectedIds });
            toast.success(t("bulk_delete_successful"));
            setBulkDeleteModal(false);
            fetchCustomers(currentPage);
        } catch {
            toast.error(t("bulk_delete_failed"));
            fetchCustomers(currentPage);
        } finally {
            setBulkDeleting(false);
        }
    };

    const handleConfirmedBulkRestore = async () => {
        setBulkRestoring(true);
        try {
            await Promise.all(selectedIds.map((id) => api.post(`/api/admin/customers/${id}/restore`)));
            toast.success(`${selectedIds.length} ${t("bulk_restore_successful")}`);
            setBulkRestoreModal(false);
            setSelectedIds([]);
            fetchCustomers(currentPage);
        } catch {
            toast.error(t("bulk_restore_failed"));
            fetchCustomers(currentPage);
        } finally {
            setBulkRestoring(false);
        }
    };

    const handleConfirmedBulkForceDelete = async () => {
        setBulkForceDeleting(true);
        try {
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/customers/${id}/force-delete`)));
            toast.success(`${selectedIds.length} ${t("bulk_permanent_delete_successful")}`);
            setBulkForceDeleteModal(false);
            setSelectedIds([]);
            fetchCustomers(currentPage);
        } catch {
            toast.error(t("bulk_permanent_delete_failed"));
            fetchCustomers(currentPage);
        } finally {
            setBulkForceDeleting(false);
        }
    };

    /* ── FETCH ALL FILTERED DATA FOR EXPORT (SOLVES 10 RECORDS ISSUE) ── */
    const fetchAllFilteredData = async () => {
        const params: Record<string, any> = {
            per_page: 100000,
            ticket: debouncedTicketSearch || undefined,
            phone: debouncedPhoneSearch || undefined,
        };

        if (showDeleted) params.trashed = 1;
        if (activeSubAgentId) params.sub_agent_id = activeSubAgentId;
        else if (subAgentFilter) params.sub_agent_id = subAgentFilter;
        if (schemeFilter) params.scheme_id = schemeFilter;

        const res: any = await api.get("/api/admin/customers", { params });
        const payload = res?.data ?? res;
        let items = Array.isArray(payload?.data) ? payload.data : (Array.isArray(payload) ? payload : []);

        // Apply Winner/Loser filter manually to the massive list
        if (winnerFilter === "winner") {
            items = items.filter((c: Customer) => checkIsWinner(c, winnerTickets, schemeFilter));
        } else if (winnerFilter === "loser") {
            items = items.filter((c: Customer) => !checkIsWinner(c, winnerTickets, schemeFilter));
        }

        return items;
    };

    /* ── EXPORTS ── */
    const exportToExcel = async () => {
        const toastId = toast.loading("Preparing Excel Document... Please wait.");
        try {
            const allData = await fetchAllFilteredData();
            const rows = allData.map((item: any, i: number) => ({
                "No.": i + 1,
                "Series": item.series,
                "Ticket No": item.ticket_number,
                "Name": item.name,
                "Sub Agent": item.sub_agent?.name ?? "-",
                "Phone": item.phone || "-",
                "Village": item.village || "-",
                "Address": item.address || "-",
                "Gift Choice": item.gift_choice || "-",
                "Draw Status": checkIsWinner(item, winnerTickets, schemeFilter) ? "Winner" : "Loser",
                "Status": item.deleted_at ? "Inactive" : "Active",
            }));
            const ws = XLSX.utils.json_to_sheet(rows);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Customers");
            saveAs(
                new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })],
                    { type: "application/octet-stream" }),
                "Customers_List.xlsx"
            );
            toast.update(toastId, { render: "Excel Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            toast.update(toastId, { render: "Failed to export Excel.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };

    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document... Please wait.");
        const doc = new jsPDF();
        let fontName = "helvetica";

        try {
            // LOAD GUJARATI FONT FOR PDF
            const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
            const fontRes = await fetch(fontUrl);

            if (fontRes.ok) {
                const buffer = await fontRes.arrayBuffer();
                const bytes = new Uint8Array(buffer);
                let binary = '';
                for (let i = 0; i < bytes.byteLength; i++) {
                    binary += String.fromCharCode(bytes[i]);
                }
                const base64Font = window.btoa(binary);
                doc.addFileToVFS("GujaratiFont.ttf", base64Font);
                doc.addFont("GujaratiFont.ttf", "GujaratiFont", "normal");
                fontName = "GujaratiFont";
            }
        } catch (e) {
            console.warn("Could not load Gujarati Font.", e);
        }

        try {
            const allData = await fetchAllFilteredData();

            doc.setFont(fontName, "normal");
            doc.text(t("customer_list_title"), 14, 15);

            autoTable(doc, {
                startY: 20,
                theme: 'grid',
                styles: { font: fontName },
                head: [[t("sr_no"), t("series"), t("ticket_number"), t("full_name"), t("sub_agent"),
                t("phone"), t("village"), "Draw Status", t("status")]],
                body: allData.map((item: any, i: number) => [
                    i + 1,
                    item.series, item.ticket_number, item.name,
                    item.sub_agent?.name ?? "-", item.phone || "-",
                    item.village || "-",
                    checkIsWinner(item, winnerTickets, schemeFilter) ? "Winner" : "Loser",
                    item.deleted_at ? t("inactive") : t("active"),
                ]),
            });
            doc.save("Customers_List.pdf");
            toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            toast.update(toastId, { render: "Failed to export PDF.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };

    const handlePrint = async () => {
        const toastId = toast.loading("Preparing Print View... Please wait.");
        try {
            const allData = await fetchAllFilteredData();
            const printContent = `
                <html><head><title>${t("customer_list_title")}</title>
                <style>
                    body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; }
                    h2 { margin-bottom: 6px; } p { margin: 0 0 14px; color: #666; font-size: 12px; }
                    table { width: 100%; border-collapse: collapse; }
                    th { background: #f3f4f6; padding: 8px 10px; text-align: left; border: 1px solid #ddd; font-size: 12px; }
                    td { padding: 7px 10px; border: 1px solid #ddd; font-size: 12px; }
                    tr:nth-child(even) { background: #f9fafb; }
                    .badge-active   { color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
                    .badge-inactive { color: #b91c1c; background: #fee2e2; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
                    .badge-pending  { color: #4b5563; background: #f3f4f6; padding: 2px 8px; border-radius: 9999px; font-size: 11px; }
                </style></head><body>
                <h2>${t("customer_list_title")}</h2>
                <p>${t("printed_on")}: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
                &nbsp;|&nbsp; Displaying: ${allData.length} records</p>
                <table><thead><tr>
                    <th>${t("sr_no")}</th><th>${t("series")}</th><th>${t("ticket_number")}</th>
                    <th>${t("full_name")}</th><th>${t("sub_agent")}</th>
                    <th>${t("phone")}</th><th>${t("village")}</th>
                    <th>Draw Status</th><th>${t("status")}</th>
                </tr></thead><tbody>
                ${allData.map((item: any, i: number) => {
                const isWinner = checkIsWinner(item, winnerTickets, schemeFilter);
                return `<tr>
                        <td>${i + 1}</td>
                        <td>${item.series}</td><td>${item.ticket_number}</td><td>${item.name}</td>
                        <td>${item.sub_agent?.name ?? "-"}</td><td>${item.phone || "-"}</td>
                        <td>${item.village || "-"}</td>
                        <td><span class="${isWinner ? "badge-active" : "badge-pending"}">
                            ${isWinner ? "Winner" : "Loser"}
                        </span></td>
                        <td><span class="${item.deleted_at ? "badge-inactive" : "badge-active"}">
                            ${item.deleted_at ? t("inactive") : t("active")}
                        </span></td>
                    </tr>`;
            }).join("")}
                </tbody></table></body></html>`;
            const win = window.open("", "_blank");
            if (win) {
                win.document.write(printContent);
                win.document.close();
                win.focus();
                setTimeout(() => { win.print(); win.close(); }, 300);
            }
            toast.update(toastId, { render: "Ready to print!", type: "success", isLoading: false, autoClose: 1000 });
        } catch (e) {
            toast.update(toastId, { render: "Failed to prepare print view.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };

    /* ── PAGE NUMBER ARRAY ── */
    const pages = useMemo(() => {
        const arr: (number | "...")[] = [];
        const cp = currentPage;
        const lp = displayLastPage;
        if (lp <= 7) {
            for (let i = 1; i <= lp; i++) arr.push(i);
        } else {
            arr.push(1);
            if (cp > 3) arr.push("...");
            for (let i = Math.max(2, cp - 1); i <= Math.min(lp - 1, cp + 1); i++) arr.push(i);
            if (cp < lp - 2) arr.push("...");
            arr.push(lp);
        }
        return arr;
    }, [currentPage, displayLastPage]);

    /* ── OFFER IMAGE DOWNLOAD (uses per-scheme OFFER_LAYOUTS config) ── */
    const downloadOfferImage = async (c: Customer, activeScheme: any) => {
        const thumbUrl = activeScheme?.thumbnail ? `/storage/${activeScheme.thumbnail}` : null;
        if (!thumbUrl) return;

        try {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = thumbUrl;
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
            });

            const iw = img.naturalWidth;
            const ih = img.naturalHeight;

            const canvas = document.createElement("canvas");
            canvas.width = iw;
            canvas.height = ih;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0, iw, ih);

            const drawText = (text: string, xp: number, yp: number, align: "left" | "center" = "left", isPhone = false, stepX = 0) => {
                if (!text) return;
                const x = iw * xp;
                const y = ih * yp;

                ctx.fillStyle = "#000000";
                const fontSize = Math.round(ih * 0.015);
                ctx.font = `bold ${fontSize}px Arial, sans-serif`;
                ctx.textBaseline = "middle";
                ctx.textAlign = align;

                if (isPhone) {
                    ctx.textAlign = "center";
                    const charSpacing = iw * stepX;
                    for (let i = 0; i < text.length && i < 10; i++) {
                        ctx.fillText(text[i], x + (i * charSpacing), y);
                    }
                } else {
                    ctx.fillText(text, x, y);
                }
            };

            // Pick the layout for this scheme, falling back to default if none configured
            const layout: OfferLayout =
                OFFER_LAYOUTS[activeScheme?.id as number] ||
                (String(activeScheme?.scheme_name || "").includes("42") ? OFFER_LAYOUTS[21] : null) ||
                OFFER_LAYOUTS.default;

            const drawField = (
                key: keyof OfferLayout,
                text: string
            ) => {
                const cfg = layout[key];
                if (!cfg || !text) return;
                drawText(text, cfg.x, cfg.y, cfg.align, cfg.isPhone, cfg.stepX);
            };

            const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });

            // Member ID = customer series + ticket number (e.g. "A-1234")
            const formatSeriesTicket = (series?: string, ticket?: string) => {
                const s = (series || "").trim();
                const t = (ticket || "").trim();
                if (s && t) {
                    if (t.toUpperCase().startsWith(s.toUpperCase())) {
                        return t;
                    }
                    return `${s}-${t}`;
                }
                return s || t || "";
            };

            const memberIdText = formatSeriesTicket(c.series, c.ticket_number) || (c.member_id != null ? String(c.member_id) : (c.id ? String(c.id) : ""));
            const cleanCustPhone = (c.phone || "").replace(/\D/g, "").slice(-10);
            const cleanAgentPhone = (c.sub_agent?.phone || "").replace(/\D/g, "").slice(-10);

            drawField("agent_code", c.sub_agent?.sub_agent_code || "");
            drawField("card_date", today);
            drawField("ticket", memberIdText);        // used by templates that show a Ticket Number field
            drawField("member_id", memberIdText);     // used by templates that show a Member ID No. field instead
            drawField("name", c.name || "");
            drawField("address", c.address || "");
            drawField("village", c.village || "");
            drawField("phone", cleanCustPhone);
            drawField("agent_name", c.sub_agent?.name || "");
            drawField("agent_village", c.sub_agent?.village || "");
            drawField("agent_phone", cleanAgentPhone);

            canvas.toBlob((blob) => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `Offer_${activeScheme?.scheme_name || "scheme"}_${c.name || "customer"}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            }, "image/png");
        } catch (err) {
            console.error("Offer download failed", err);
            window.open(thumbUrl, "_blank");
        }
    };

    if (!dualRoleChecked || !schemesLoaded) {
        return (
            <div className="page-content" style={{ paddingTop: "100px" }}>
                <div className="text-center py-5"><Spinner color="primary" /></div>
            </div>
        );
    }

    /* ── RENDER ── */
    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4">

                                {/* ── HEADER ── */}
                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 border-bottom pb-3">
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <h4 className="mb-0 fw-bold me-2">
                                            {customTitle || (showDeleted ? t("deleted_customers") : t("customer_list_title"))}
                                        </h4>
                                        <Badge color="info" pill style={{ fontSize: "14px", padding: "6px 12px" }}>
                                            Total: {stats.total}
                                        </Badge>
                                        {(isSuperAdmin || isManagement) && !isActingAsSubAgent && (
                                            <>
                                                <Badge color="success" pill style={{ fontSize: "14px", padding: "6px 12px" }}>
                                                    Winners: {stats.winnersCount}
                                                </Badge>
                                                <Badge color="secondary" pill style={{ fontSize: "14px", padding: "6px 12px", color: "#fff" }}>
                                                    Losers: {stats.losersCount}
                                                </Badge>
                                            </>
                                        )}

                                        {isActingAsSubAgent && !isSubAgent && (
                                            <Badge pill style={{ fontSize: "13px", padding: "4px 10px", fontWeight: 600, color: "#fff", backgroundColor: "#f59e0b" }}>
                                                Acting as Sub Agent
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="d-flex flex-wrap gap-2 align-items-center">
                                        {!showDeleted && !isRestricted && (
                                            isCurrentSchemeStarted ? (
                                                <span
                                                    className="badge bg-warning-subtle text-warning border border-warning px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
                                                    style={{ borderRadius: "8px", fontSize: "14px" }}
                                                    title="This scheme has already started. New customers cannot be added."
                                                >
                                                    <i className="ri-lock-line fs-5"></i> Scheme Started (Read Only)
                                                </span>
                                            ) : (
                                                <Button
                                                    color="primary"
                                                    size="sm"
                                                    className="px-4 py-2 fw-semibold"
                                                    style={{ borderRadius: "8px", fontSize: "15px" }}
                                                    onClick={() => navigate(`/customers/create?scheme_id=${schemeFilter || ""}`)}
                                                >
                                                    <i className="ri-add-line align-bottom me-1"></i>
                                                    {t("add_customer")}
                                                </Button>
                                            )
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

                                        {canEditOrDelete && (
                                            <Button color={showDeleted ? "secondary" : "warning"} outline size="sm" className="px-3 py-2" style={{ borderRadius: "8px", fontSize: "15px" }} onClick={() => { setShowDeleted((p) => !p); setTicketSearch(""); setPhoneSearch(""); }}>
                                                <i className={`ri-${showDeleted ? "user-line" : "delete-bin-line"} align-bottom me-1`}></i>
                                                {showDeleted ? t("active") : t("deleted")}
                                            </Button>
                                        )}

                                        {selectedIds.length > 0 && !showDeleted && canEditOrDelete && (
                                            <Button color="danger" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkDeleting} onClick={() => setBulkDeleteModal(true)} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line align-bottom me-1"></i>{t("delete")} ({selectedIds.length})</>}
                                            </Button>
                                        )}

                                        {selectedIds.length > 0 && showDeleted && canEditOrDelete && (
                                            <>
                                                <Button color="success" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkRestoring} onClick={() => setBulkRestoreModal(true)} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkRestoring ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line align-bottom me-1"></i>{t("restore")} ({selectedIds.length})</>}
                                                </Button>
                                                <Button color="danger" size="sm" className="px-3 py-2 fw-semibold" disabled={bulkForceDeleting} onClick={() => setBulkForceDeleteModal(true)} style={{ borderRadius: "8px", fontSize: "15px" }}>
                                                    {bulkForceDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill align-bottom me-1"></i>{t("delete_forever")} ({selectedIds.length})</>}
                                                </Button>
                                            </>
                                        )}

                                        {/* STATUS FILTER: Hidden for Field Master / Agent / Sub Agent (roles 4, 5, 6) */}
                                        {(isSuperAdmin || isManagement) && !isActingAsSubAgent && (
                                            <Input
                                                type="select"
                                                value={winnerFilter}
                                                onChange={(e) => { setWinnerFilter(e.target.value as any); setCurrentPage(1); }}
                                                style={{ width: "135px", height: "42px", borderRadius: "8px" }}
                                                className="shadow-none border-secondary-subtle"
                                            >
                                                <option value="all">All Status</option>
                                                <option value="winner">Winners Only</option>
                                                <option value="loser">Losers Only</option>
                                            </Input>
                                        )}

                                        {/* ── SUB AGENT FILTER ── */}
                                        {!isSubAgent && !activeSubAgentId && subAgentOptions.length > 0 && (
                                            <Input
                                                type="select"
                                                value={subAgentFilter || ""}
                                                onChange={(e) => {
                                                    setSubAgentFilter(e.target.value ? Number(e.target.value) : null);
                                                    setCurrentPage(1);
                                                }}
                                                style={{ width: "200px", height: "42px", borderRadius: "8px" }}
                                                className="shadow-none border-secondary-subtle"
                                            >
                                                <option value="">All Sub Agents</option>
                                                {subAgentOptions.map((sa: any) => (
                                                    <option key={sa.id} value={sa.id}>
                                                        {sa.sub_agent_code} — {sa.name}{sa.agent?.name ? ` (${sa.agent.name})` : ""}
                                                    </option>
                                                ))}
                                            </Input>
                                        )}

                                        {/* ── TICKET SEARCH ── */}
                                        {!isSubAgent && !isFieldMaster && (
                                            <div className="position-relative" style={{ width: "165px" }}>
                                                <Input
                                                    type="text"
                                                    placeholder={t("search_ticket", "Search Ticket...")}
                                                    value={ticketSearch}
                                                    onChange={(e) => { setTicketSearch(e.target.value); setCurrentPage(1); }}
                                                    style={{ height: "42px", borderRadius: "8px", paddingRight: ticketSearch ? "28px" : "12px" }}
                                                />
                                                {ticketSearch && (
                                                    <i
                                                        className="ri-close-circle-fill position-absolute text-muted"
                                                        style={{ right: "8px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "16px", zIndex: 5 }}
                                                        onClick={() => { setTicketSearch(""); setCurrentPage(1); }}
                                                    />
                                                )}
                                            </div>
                                        )}

                                        {/* ── MOBILE NUMBER SEARCH ── */}
                                        {!isSubAgent && !isFieldMaster && (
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
                                        )}
                                    </div>
                                </div>

                                {/* ── SCHEME FILTER TABS ── */}
                                {schemes.length > 0 && !showDeleted && (
                                    <div className="pb-3 mb-3 border-bottom d-flex flex-wrap align-items-center gap-2">
                                        {schemes.map((scheme) => {
                                            const isStarted = !isAdminOrStaff && checkSchemeStarted(scheme);
                                            const isSelected = schemeFilter === scheme.id;
                                            return (
                                                <button
                                                    key={scheme.id}
                                                    type="button"
                                                    onClick={() => { setSchemeFilter(scheme.id); setCurrentPage(1); }}
                                                    className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border ${isSelected
                                                        ? (isStarted ? "btn-warning text-dark fw-bold" : "btn-success")
                                                        : "btn-soft-secondary"
                                                        }`}
                                                >
                                                    <i className={isStarted ? "ri-lock-line" : "ri-file-list-3-line"}></i>
                                                    <span className="fw-medium">{scheme.scheme_name}</span>
                                                    {isStarted && (
                                                        <span
                                                            className={`badge ${isSelected ? "bg-dark text-white" : "bg-warning-subtle text-warning"} ms-1`}
                                                            style={{ fontSize: "11px", padding: "2px 6px" }}
                                                        >
                                                            Started
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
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
                                                        {canEditOrDelete && (
                                                            <th style={{ width: "40px" }}>
                                                                <Input type="checkbox" onChange={toggleSelectAll} checked={selectedIds.length === displayData.length && displayData.length > 0} style={{ borderRadius: "4px" }} />
                                                            </th>
                                                        )}
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("series")}</th>
                                                        <th>{t("ticket_number")}</th>
                                                        <th>{t("customer")}</th>
                                                        <th>{t("sub_agent")}</th>
                                                        <th>{t("phone")}</th>
                                                        <th>{t("village")}</th>
                                                        <th>{t("address")}</th>
                                                        <th>{t("gift_choice")}</th>
                                                        <th>{t("status")}</th>
                                                        <th className="text-center">Offer</th>
                                                        {showDeleted && <th>{t("deleted_at")}</th>}
                                                        <th className="text-end" style={{ paddingRight: "30px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {displayData.length > 0 ? displayData.map((c, index) => {
                                                        const isDeleted = !!c.deleted_at;

                                                        // Check if customer is a winner
                                                        const isWinner = checkIsWinner(c, winnerTickets, schemeFilter);

                                                        // Determine Row Background Color
                                                        let rowBgColor = undefined;
                                                        if (isDeleted) {
                                                            rowBgColor = "var(--bs-secondary-bg, #f3f4f6)";
                                                        }

                                                        const rowNum = (currentPage - 1) * perPage + index + 1;

                                                        return (
                                                            <tr key={c.id} style={{
                                                                background: rowBgColor,
                                                                opacity: isDeleted ? 0.65 : 1
                                                            }}>
                                                                {canEditOrDelete && (
                                                                    <td onClick={(e) => e.stopPropagation()}>
                                                                        <Input type="checkbox" checked={selectedIds.includes(c.id)} onChange={() => toggleSelectOne(c.id)} style={{ borderRadius: "4px" }} />
                                                                    </td>
                                                                )}
                                                                <td>{rowNum}</td>
                                                                <td>
                                                                    <Badge color="info" pill style={{ fontSize: "12px" }}>
                                                                        {c.series}
                                                                    </Badge>
                                                                </td>
                                                                <td>
                                                                    <span className="font-monospace fw-bold" style={{ color: isWinner ? "#15803d" : "inherit" }}>
                                                                        {c.ticket_number}
                                                                    </span>

                                                                </td>
                                                                <td>
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <CustomerAvatar name={c.name} id={c.id} size={36} isDeleted={isDeleted} />
                                                                        <strong style={{ color: isDeleted ? "#9ca3af" : undefined }}>
                                                                            {c.name}
                                                                            {isDeleted && (
                                                                                <Badge color="danger" className="ms-2" style={{ fontSize: "10px", padding: "2px 8px" }}>
                                                                                    {t("deleted")}
                                                                                </Badge>
                                                                            )}
                                                                        </strong>
                                                                    </div>
                                                                </td>
                                                                <td>
                                                                    {c.sub_agent ? (
                                                                        <span>
                                                                            <span className="font-monospace text-muted" style={{ fontSize: "11px" }}>
                                                                                {c.sub_agent.sub_agent_code}
                                                                            </span>
                                                                            <br /><small>{c.sub_agent.name}</small>
                                                                        </span>
                                                                    ) : <span className="text-muted">—</span>}
                                                                </td>
                                                                <td><small className="text-muted">{c.phone || "—"}</small></td>
                                                                <td><small className="text-muted">{c.village || "—"}</small></td>
                                                                <td style={{ whiteSpace: "normal", wordWrap: "break-word", maxWidth: "200px" }}>
                                                                    <ExpandableText text={c.address} maxLength={25} />
                                                                </td>
                                                                <td><small className="text-muted">{c.gift_choice || "—"}</small></td>
                                                                <td>
                                                                    <Badge
                                                                        color={c.deleted_at ? "secondary" : "success"}
                                                                        style={{ fontSize: "12px", padding: "4px 10px", borderRadius: "20px" }}
                                                                    >
                                                                        {c.deleted_at ? t("inactive") : t("active")}
                                                                    </Badge>
                                                                </td>
                                                                <td className="text-center" onClick={(e) => e.stopPropagation()}>
                                                                    {(() => {
                                                                        const activeScheme = schemes.find((s: any) => s.id === schemeFilter);
                                                                        const thumbUrl = activeScheme?.thumbnail ? `/storage/${activeScheme.thumbnail}` : null;
                                                                        if (!thumbUrl) return <span className="text-muted">—</span>;
                                                                        return (
                                                                            <Button
                                                                                color="success"
                                                                                size="sm"
                                                                                title="Download personalized offer image"
                                                                                style={{ borderRadius: "6px", padding: "3px 8px" }}
                                                                                onClick={() => downloadOfferImage(c, activeScheme)}
                                                                            >
                                                                                <i className="ri-whatsapp-line me-1"></i>
                                                                                <i className="ri-download-2-line"></i>
                                                                            </Button>
                                                                        );
                                                                    })()}
                                                                </td>
                                                                {showDeleted && (
                                                                    <td>
                                                                        <small className="text-danger">
                                                                            {c.deleted_at ? new Date(c.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                                                                        </small>
                                                                    </td>
                                                                )}
                                                                <td className="text-end" onClick={(e) => e.stopPropagation()}>
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        {!showDeleted ? (
                                                                            <>
                                                                                <Button color="soft-info" size="sm" onClick={() => viewCustomer(c.id, rowNum)} style={{ borderRadius: "6px" }}>
                                                                                    <i className="ri-eye-line me-1"></i>{t("view")}
                                                                                </Button>
                                                                                {canEditOrDelete && (
                                                                                    <>
                                                                                        <Button color="soft-primary" size="sm" onClick={() => navigate(`/customers/edit/${c.id}`)} style={{ borderRadius: "6px" }}>
                                                                                            <i className="ri-pencil-line me-1"></i>{t("edit")}
                                                                                        </Button>
                                                                                        <Button color="soft-danger" size="sm" onClick={() => confirmDelete(c.id, c.name)} style={{ borderRadius: "6px" }}>
                                                                                            <i className="ri-delete-bin-line me-1"></i>{t("delete")}
                                                                                        </Button>
                                                                                    </>
                                                                                )}
                                                                            </>
                                                                        ) : (
                                                                            canEditOrDelete && (
                                                                                <>
                                                                                    <Button color="soft-success" size="sm" disabled={actionLoading && restoreId === c.id} onClick={() => confirmRestore(c.id)} style={{ borderRadius: "6px" }}>
                                                                                        {actionLoading && restoreId === c.id ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("restore")}</>}
                                                                                    </Button>
                                                                                    <Button color="danger" size="sm" disabled={actionLoading} onClick={() => confirmForceDelete(c.id, c.name)} style={{ borderRadius: "6px" }}>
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
                                                            <td
                                                                colSpan={showDeleted ? (!canEditOrDelete ? 13 : 14) : (!canEditOrDelete ? 12 : 13)}
                                                                className="text-center py-5"
                                                            >
                                                                <div className="text-muted">
                                                                    <i className="ri-group-line" style={{ fontSize: "40px", opacity: 0.3 }}></i>
                                                                    <p className="mt-2 mb-0">
                                                                        {showDeleted ? t("no_deleted_customers_found") : t("no_customers_found")}
                                                                    </p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* ── PAGINATION ── */}
                                        {displayLastPage > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{(currentPage - 1) * perPage + 1}</b>{" "}
                                                    {t("to")} <b>{Math.min(currentPage * perPage, displayTotal)}</b>{" "}
                                                    {t("of")} <b>{displayTotal}</b> {t("entries")}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => handlePageChange(currentPage - 1)} style={{ borderRadius: "6px" }}>
                                                            {t("previous")}
                                                        </button>
                                                    </li>
                                                    {pages.map((p, i) =>
                                                        p === "..." ? (
                                                            <li key={`dot${i}`} className="page-item disabled">
                                                                <span className="page-link" style={{ borderRadius: "6px" }}>…</span>
                                                            </li>
                                                        ) : (
                                                            <li key={p} className={`page-item ${currentPage === p ? "active" : ""}`}>
                                                                <button className="page-link" onClick={() => handlePageChange(p as number)} style={{ borderRadius: "6px" }}>
                                                                    {p}
                                                                </button>
                                                            </li>
                                                        )
                                                    )}
                                                    <li className={`page-item ${currentPage === displayLastPage ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => handlePageChange(currentPage + 1)} style={{ borderRadius: "6px" }}>
                                                            {t("next")}
                                                        </button>
                                                    </li>
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* ── MODALS ── */}
                                <Modal isOpen={viewModal} toggle={() => setViewModal(false)} centered size="md">
                                    <ModalHeader toggle={() => setViewModal(false)} className="fw-bold">
                                        {t("customer_details")}
                                    </ModalHeader>
                                    <ModalBody>
                                        {viewLoading ? (
                                            <div className="text-center py-4"><Spinner /></div>
                                        ) : selectedCustomer ? (
                                            <>
                                                <div className="text-center mb-4">
                                                    <CustomerAvatar name={selectedCustomer.name} id={selectedCustomer.id} size={80} isDeleted={!!selectedCustomer.deleted_at} />
                                                    <h5 className="fw-bold mt-3 mb-1">{selectedCustomer.name}</h5>
                                                    {selectedCustomer.deleted_at && <div className="mt-1"><Badge color="danger">{t("deleted")}</Badge></div>}
                                                </div>
                                                <Table bordered responsive className="mb-0">
                                                    <tbody>
                                                        <tr><th style={{ width: "35%" }}>{t("sr_no")}</th><td>{selectedSrNo}</td></tr>
                                                        <tr><th>{t("ticket_number")}</th><td className="font-monospace">{selectedCustomer.ticket_number}</td></tr>
                                                        <tr><th>{t("series")}</th><td><Badge color="info" pill>{selectedCustomer.series}</Badge></td></tr>
                                                        <tr><th>{t("full_name")}</th><td>{selectedCustomer.name}</td></tr>
                                                        <tr><th>{t("sub_agent")}</th><td>{selectedCustomer.sub_agent ? `${selectedCustomer.sub_agent.sub_agent_code} — ${selectedCustomer.sub_agent.name}` : "—"}</td></tr>
                                                        <tr><th>{t("phone")}</th><td>{selectedCustomer.phone ? <a href={`tel:${selectedCustomer.phone}`} className="text-decoration-none">{selectedCustomer.phone}</a> : <span className="text-muted">—</span>}</td></tr>
                                                        <tr><th>{t("village")}</th><td>{selectedCustomer.village || <span className="text-muted">—</span>}</td></tr>
                                                        <tr><th>{t("address")}</th><td>{selectedCustomer.address || <span className="text-muted">—</span>}</td></tr>
                                                        <tr><th>{t("gift_choice")}</th><td>{selectedCustomer.gift_choice || <span className="text-muted">—</span>}</td></tr>
                                                        <tr><th>{t("status")}</th><td><Badge color={selectedCustomer.deleted_at ? "secondary" : "success"}>{selectedCustomer.deleted_at ? t("inactive") : t("active")}</Badge></td></tr>
                                                        {selectedCustomer.deleted_at && (
                                                            <tr>
                                                                <th className="text-danger">{t("deleted_at")}</th>
                                                                <td className="text-danger">{new Date(selectedCustomer.deleted_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </Table>
                                            </>
                                        ) : <p className="text-center">{t("no_data_found")}</p>}
                                    </ModalBody>
                                    <ModalFooter>
                                        <Button color="secondary" onClick={() => setViewModal(false)} style={{ borderRadius: "8px" }}>{t("close")}</Button>
                                    </ModalFooter>
                                </Modal>

                                <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("delete_customer_question")}</h5>
                                        {deleteTargetName && <p className="mb-2">{t("about_to_delete")} <strong className="text-danger">{deleteTargetName}</strong>.</p>}
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("can_restore_later")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={actionLoading} onClick={handleDelete} style={{ minWidth: "110px", borderRadius: "8px" }}>
                                            {actionLoading ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                <Modal isOpen={restoreModal} toggle={() => setRestoreModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setRestoreModal(false)} className="border-0 pb-0">
                                        <span className="text-success fw-bold"><i className="ri-refresh-line me-2"></i>{t("confirm_restore")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "2px solid #bbf7d0", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-refresh-line text-success" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("restore_record_question")}</h5>
                                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("records_will_be_restored")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="success" disabled={actionLoading} onClick={handleRestore} style={{ minWidth: "110px", borderRadius: "8px" }}>
                                            {actionLoading ? <><Spinner size="sm" className="me-1" />{t("restoring")}...</> : <><i className="ri-refresh-line me-1"></i>{t("yes_restore")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setRestoreModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                                <Modal isOpen={forceModal} toggle={() => setForceModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setForceModal(false)} className="border-0 pb-0">
                                        <span className="text-danger fw-bold"><i className="ri-alert-line me-2"></i>{t("permanent_delete")}</span>
                                    </ModalHeader>
                                    <ModalBody className="text-center pt-2 pb-2">
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                                            <i className="ri-delete-bin-fill text-danger" style={{ fontSize: "30px" }}></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">{t("are_you_sure")}</h5>
                                        {forceTargetName && <p className="mb-2">{t("permanently_delete_record")} <strong className="text-danger">{forceTargetName}</strong>?</p>}
                                        <p className="text-danger fw-bold mb-0" style={{ fontSize: "13px" }}>{t("action_cannot_be_undone")}</p>
                                    </ModalBody>
                                    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                                        <Button color="danger" disabled={actionLoading} onClick={handleForceDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {actionLoading ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("permanently_delete")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setForceModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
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
                                        <Button color="danger" disabled={bulkDeleting} onClick={handleBulkDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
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
                                        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #f0fdf4, #dcfce7)", border: "2px solid #bbf7d0", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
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

                                <Modal isOpen={bulkForceDeleteModal} toggle={() => setBulkForceDeleteModal(false)} centered size="sm">
                                    <ModalHeader toggle={() => setBulkForceDeleteModal(false)} className="border-0 pb-0">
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
                                        <Button color="danger" disabled={bulkForceDeleting} onClick={handleConfirmedBulkForceDelete} style={{ minWidth: "130px", borderRadius: "8px" }}>
                                            {bulkForceDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}...</> : <><i className="ri-delete-bin-fill me-1"></i>{t("delete_forever")}</>}
                                        </Button>
                                        <Button color="light" onClick={() => setBulkForceDeleteModal(false)} style={{ minWidth: "90px", borderRadius: "8px" }}>{t("cancel")}</Button>
                                    </ModalFooter>
                                </Modal>

                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default CustomerList;
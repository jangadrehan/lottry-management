import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
    Card, CardBody, CardHeader, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader,
    ModalBody, ModalFooter, FormGroup, Label,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const api = new APIClient();

/* ═══════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════ */

/**
 * Normalise a ticket key so that customer records (series="A", ticket_number="100")
 * and winner records (ticket_number="A100", series="" OR series="A") all hash to
 * the same string "A-100".
 *
 * Rules:
 *  - Extract the alphabetic prefix (series) and the numeric part separately.
 *  - If `series` is provided separately, prefer it over whatever alpha is in `ticket_number`.
 *  - Always uppercase + trim both parts.
 */
const makeKey = (series: string, ticketNumber: string | number): string => {
    const rawSeries = String(series || "").toUpperCase().trim();
    const rawTicket = String(ticketNumber || "").toUpperCase().trim();

    // numeric part — strip all non-digits, then parse as integer to remove leading zeros
    const numPart = parseInt(rawTicket.replace(/[^0-9]/g, "") || "0", 10);

    // alpha part — prefer the explicit series field; fall back to alpha chars in ticket_number
    const alphaPart = rawSeries !== ""
        ? rawSeries
        : rawTicket.replace(/[^A-Z]/g, "");

    return `${alphaPart}-${numPart}`;
};

const fmtNum = (n: number) => n.toLocaleString("en-IN");

/* ═══════════════════════════════════════════════════
   INTERFACES
═══════════════════════════════════════════════════ */
interface SeriesInfo {
    series: string;
    ticket_start: number;
    ticket_end: number;
    total_tickets: number;
}

interface DrawRow {
    draw_number: number;
    draw_date: string;
    winners_this_draw: number;
    cumulative_winners: number;
    remaining_sold: number;
    unsold_count: number;
    total_remaining: number;
    cumulative_winner_keys: Set<string>;
    winners_list_this_draw: { series: string; num: number }[];
}

interface OfferData {
    scheme_id: number;
    scheme_name: string;
    total_tickets: number;
    sold_count: number;
    unsold_count: number;
    series_list: SeriesInfo[];
    draws: DrawRow[];
    all_sold_customers: any[];
    unsold_per_series: { [series: string]: number[] };
    original_winners?: any[];
}

/* ═══════════════════════════════════════════════════
   COMPONENT
═══════════════════════════════════════════════════ */
const SchemeList: React.FC = () => {
    const { t } = useTranslation();

    /* ── existing state ── */
    const [schemes, setSchemes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
    const [viewModal, setViewModal] = useState(false);
    const [selectedScheme, setSelectedScheme] = useState<any>(null);
    const [viewLoading, setViewLoading] = useState(false);
    const [zoomModal, setZoomModal] = useState(false);
    const [zoomedImage, setZoomedImage] = useState<string>("");
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleteTargetName, setDeleteTargetName] = useState<string>("");
    const [deleting, setDeleting] = useState(false);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    /* ── existing sticker state ── */
    const [stickerModal, setStickerModal] = useState(false);
    const [stickerSchemeName, setStickerSchemeName] = useState("");
    const [seriesLoading, setSeriesLoading] = useState(false);
    const [seriesList, setSeriesList] = useState<SeriesInfo[]>([]);
    const [selectedSeries, setSelectedSeries] = useState<string>("");
    const [totalSeriesTickets, setTotalSeriesTickets] = useState<number | "">("");

    /* ── offer tracker state ── */
    const [offerModal, setOfferModal] = useState(false);
    const [offerLoading, setOfferLoading] = useState(false);
    const [offerData, setOfferData] = useState<OfferData | null>(null);
    const [offerError, setOfferError] = useState<string>("");

    const toggleViewModal = () => setViewModal(!viewModal);
    const toggleZoomModal = () => setZoomModal(!zoomModal);

    /* ══════════════════════════════════════
       FETCH SCHEMES
    ══════════════════════════════════════ */
    const fetchSchemes = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/schemes");
            setSchemes(Array.isArray(res) ? res : res.data || []);
        } catch {
            toast.error(t("fetch_list_failed"));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => { fetchSchemes(); }, [fetchSchemes]);

    const handleImageClick = (url: string) => { setZoomedImage(url); setZoomModal(true); };

    /* ── tabs ── */
    const filterTabs = useMemo(() => ([
        { id: "all", label: t("all"), count: schemes.length, icon: "ri-list-check-2" },
        { id: "active", label: t("active_tab"), count: schemes.filter(s => s.is_active).length, icon: "ri-checkbox-circle-line" },
        { id: "inactive", label: t("inactive_tab"), count: schemes.filter(s => !s.is_active).length, icon: "ri-close-circle-line" },
    ]), [schemes, t]);

    /* ── filter ── */
    const filteredSchemes = useMemo(() => {
        let filtered = schemes;
        if (statusFilter === "active") filtered = filtered.filter(s => s.is_active);
        if (statusFilter === "inactive") filtered = filtered.filter(s => !s.is_active);
        if (!search) return filtered;
        const lower = search.toLowerCase().trim();
        return filtered.filter((s, i) => {
            if (!isNaN(Number(lower))) return (i + 1) === Number(lower);
            return s.scheme_name.toLowerCase().includes(lower) || s.draw_location.toLowerCase().includes(lower);
        });
    }, [schemes, search, statusFilter]);

    /* ── pagination ── */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredSchemes.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredSchemes.length / itemsPerPage);

    /* ── checkbox ── */
    const toggleSelectAll = (e: any) =>
        setSelectedIds(e.target.checked ? currentItems.map(s => s.id) : []);
    const toggleSelectOne = (id: number) =>
        setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

    /* ══════════════════════════════════════
       EXPORT
    ══════════════════════════════════════ */
    const exportToExcel = () => {
        const exportData = filteredSchemes.map((s, i) => ({
            "No.": i + 1,
            [t("scheme_name_col")]: s.scheme_name,
            [t("total_draws_col")]: s.total_draws,
            [t("ticket_price_col")]: s.ticket_price,
            [t("draw_location_col")]: s.draw_location,
            [t("status_col")]: s.is_active ? t("active") : t("inactive"),
            [t("created_date")]: new Date(s.created_at).toLocaleDateString(),
        }));
        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Schemes");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Scheme_List.xlsx");
        toast.success(t("excel_exported"));
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        autoTable(doc, {
            head: [[t("sr_no"), t("scheme_name_col"), t("total_draws_col"), t("ticket_price_col"), t("draw_location_col"), t("status_col"), t("created_date")]],
            body: filteredSchemes.map((s, i) => [i + 1, s.scheme_name, s.total_draws, `₹${s.ticket_price}`, s.draw_location, s.is_active ? t("active") : t("inactive"), new Date(s.created_at).toLocaleDateString()]),
            startY: 20,
        });
        doc.text(t("scheme_list_title"), 14, 15);
        doc.save("Scheme_List.pdf");
        toast.success(t("pdf_exported"));
    };

/* ══════════════════════════════════════
   SCHEME BACKUP DOWNLOAD
══════════════════════════════════════ */
const [backingUpId, setBackingUpId] = useState<number | null>(null);
const [backupModal, setBackupModal] = useState(false);
const [backupTarget, setBackupTarget] = useState<{ id: number; name: string } | null>(null);

const confirmBackup = (id: number, name: string) => {
    setBackupTarget({ id, name });
    setBackupModal(true);
};

const handleConfirmedBackup = async () => {
    if (!backupTarget) return;
    const { id, name } = backupTarget;

    try {
        setBackingUpId(id);
        toast.info(`Starting backup for "${name}"... this may take a moment for large schemes.`);

        // 1. Start the job
        const startRes: any = await api.post(`/api/admin/backup/scheme/${id}/start`);
        const jobId = startRes.job_id || startRes.data?.job_id;
        if (!jobId) throw new Error("Failed to start backup job.");

        // 2. Poll status every 2s, up to 5 minutes
        const maxAttempts = 150;
        let attempts = 0;
        let finished = false;
        let statusRes: any = null;

        while (attempts < maxAttempts && !finished) {
            await new Promise(r => setTimeout(r, 2000));
            attempts++;

            statusRes = await api.get(`/api/admin/backup/status/${jobId}`);
            const status = statusRes.status || statusRes.data?.status;

            if (status === "done") {
                finished = true;
            } else if (status === "failed") {
                throw new Error(statusRes.message || statusRes.data?.message || "Backup generation failed on server.");
            }
            // else: still "queued" or "processing" — keep polling
        }

        if (!finished) {
            throw new Error("Backup is taking longer than expected. Try again in a bit — it may still finish in the background.");
        }

        // 3. Download the finished file
        const fileRes: any = await api.get(`/api/admin/backup/download/${jobId}`, {
            responseType: "blob",
        });
        const blob = fileRes instanceof Blob
            ? fileRes
            : new Blob([fileRes], { type: "application/pdf" });

        const safeName = name.replace(/[^a-zA-Z0-9_-]/g, "_");
        const fileName = statusRes.file_name || `Scheme_${id}_${safeName}_Backup_${new Date().toISOString().slice(0, 10)}.html`;

saveAs(blob, fileName);
toast.success(`50k Beast Backup downloaded for "${name}" ✅`);
        // saveAs(blob, `Scheme_${id}_${safeName}_Backup_${new Date().toISOString().slice(0, 10)}.pdf`);
        // toast.success(`Backup downloaded for "${name}" ✅`);

    } catch (error: any) {
        toast.error(error.message || `Backup failed for "${name}" ❌`);
    } finally {
        setBackingUpId(null);
        setBackupModal(false);
        setBackupTarget(null);
    }
};

    /* ══════════════════════════════════════
       DELETE
    ══════════════════════════════════════ */
    const confirmDelete = (id: number, name: string) => {
        setDeleteTargetId(id); setDeleteTargetName(name); setDeleteModal(true);
    };
    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/schemes/${deleteTargetId}`);
            toast.success(t("scheme_deleted"));
            setSchemes(prev => prev.filter(s => s.id !== deleteTargetId));
            setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
        } catch { toast.error(t("delete_failed")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); setDeleteTargetName(""); }
    };

    const confirmBulkDelete = () => { if (!selectedIds.length) return; setBulkDeleteModal(true); };
    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map(id => api.delete(`/api/admin/schemes/${id}`)));
            toast.success(t("bulk_delete_success", { count: selectedIds.length }));
            setSchemes(prev => prev.filter(s => !selectedIds.includes(s.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_delete_failed")); fetchSchemes(); }
        finally { setBulkDeleting(false); setBulkDeleteModal(false); }
    };

    /* ══════════════════════════════════════
       VIEW SCHEME
    ══════════════════════════════════════ */
    const viewScheme = async (id: number) => {
        try {
            setViewLoading(true);
            const res: any = await api.get(`/api/admin/schemes/${id}`);
            setSelectedScheme(res.data || res);
            setViewModal(true);
        } catch { toast.error(t("fetch_failed")); }
        finally { setViewLoading(false); }
    };

    /* ══════════════════════════════════════
       EXISTING STICKER MODAL (ALL-TICKET)
    ══════════════════════════════════════ */
    const openStickerModal = async (schemeId: number, schemeName: string) => {
        setStickerSchemeName(schemeName);
        setStickerModal(true);
        setSelectedSeries(""); setTotalSeriesTickets("");
        try {
            setSeriesLoading(true);
            const res: any = await api.get(`/api/admin/schemes/${schemeId}/series`);
            const data = res.data?.data || res.data || [];
            setSeriesList(data);
            if (data.length > 0) { setSelectedSeries(data[0].series); setTotalSeriesTickets(data[0].total_tickets); }
        } catch { setSeriesList([]); }
        finally { setSeriesLoading(false); }
    };

    const generatedBooks = useMemo(() => {
        if (!selectedSeries || !totalSeriesTickets) return [];
        const total = Number(totalSeriesTickets);
        return Array.from({ length: Math.ceil(total / 100) }, (_, i) => ({
            bookNo: i + 1, series: selectedSeries,
            from: i * 100 + 1, to: Math.min((i + 1) * 100, total),
        }));
    }, [selectedSeries, totalSeriesTickets]);

    const handlePrintStickers = () => {
        const win = window.open("", "_blank");
        if (!win) return;
        let pagesHTML = "";
        generatedBooks.forEach((book, index) => {
            let tableHTML = `<table class="ticket-grid">`;
            for (let row = 0; row < 17; row++) {
                tableHTML += `<tr>`;
                for (let col = 0; col < 6; col++) {
                    const num = book.from + col * 17 + row;
                    const valid = num <= book.to;
                    tableHTML += `<td style="background:#fde047">${valid ? `${book.series} ${num}` : "0"}</td>`;
                }
                tableHTML += `</tr>`;
            }
            tableHTML += `</table>`;
            pagesHTML += `<div class="page">${tableHTML}</div>${index < generatedBooks.length - 1 ? '<div class="page-break"></div>' : ""}`;
        });
        win.document.write(`<!DOCTYPE html><html><head><title>Stickers - ${stickerSchemeName}</title>
            <style>@page{margin:10mm;size:A4 portrait}body{font-family:Arial,sans-serif;margin:0;padding:0;background:#fff}
            .page-break{page-break-after:always}.page{width:100%;display:flex;justify-content:center}
            .ticket-grid{width:100%;max-width:750px;border-collapse:separate;border-spacing:12px 12px}
            .ticket-grid td{border:1px solid #000;padding:4px;text-align:center;font-weight:900;font-size:15px;color:#000;width:16.66%;border-radius:4px;box-sizing:border-box}
            </style></head><body>${pagesHTML}
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);}<\/script>
        </body></html>`);
        win.document.close();
    };

    /* ══════════════════════════════════════
       OPEN OFFER TRACKER
    ══════════════════════════════════════ */
    const openOfferModal = async (schemeId: number, schemeName: string) => {
        setOfferModal(true);
        setOfferLoading(true);
        setOfferData(null);
        setOfferError("");

        try {
            // Parallel fetch — series info, all customers, all winners
            const [seriesRes, custRes, winRes] = await Promise.all([
                api.get(`/api/admin/schemes/${schemeId}/series`).catch(() => null),
                api.get("/api/admin/customers", { params: { scheme_id: schemeId, per_page: 1000000 } }),
                api.get("/api/admin/winners", { params: { scheme_id: schemeId, minimal: 1 } }).catch(() => null),
            ]);

            /* ─── Parse series ─── */
            const rawSeries = seriesRes?.data?.data || seriesRes?.data || seriesRes || [];
            const seriesArr: SeriesInfo[] = Array.isArray(rawSeries) ? rawSeries : [];

            /* ─── Parse customers ─── */
            const custPayload = custRes?.data ?? custRes;
            const allCust: any[] = Array.isArray(custPayload?.data)
                ? custPayload.data
                : Array.isArray(custPayload) ? custPayload : [];
            const activeCustomers = allCust.filter(c => !c.deleted_at);

            /* ─── Parse winners ─── */
            let allWinners: any[] = [];
            if (winRes) {
                if (Array.isArray(winRes?.data?.data)) allWinners = winRes.data.data;
                else if (Array.isArray(winRes?.data)) allWinners = winRes.data;
                else if (Array.isArray(winRes)) allWinners = winRes;
            }

            /*
             * SAFETY: Filter winners to only include this scheme's winners.
             * The API may return ALL winners if backend doesn't filter by scheme_id.
             */
            allWinners = allWinners.filter((w: any) => {
                const wSchemeId = Number(w.scheme_id ?? w.scheme?.id ?? 0);
                return wSchemeId === schemeId;
            });

            /* ─── Total tickets from series config (FIXED: series API now returns correct total_tickets) ─── */
            const totalTickets = seriesArr.reduce((s, r) => s + Number(r.total_tickets || 0), 0);
            const soldCount = activeCustomers.length;

            /*
             * IMPORTANT: unsold = scheme capacity minus actual sold members.
             * If series config is missing (totalTickets === 0), we can't compute
             * unsold reliably — show a warning instead of silently showing 0.
             */
            const unsoldCount = totalTickets > 0
                ? Math.max(0, totalTickets - soldCount)
                : 0;

            if (totalTickets === 0) {
                toast.warn("Series config not found or has no tickets. Unsold count will show 0. Check series_config in scheme settings.");
            }

            /* ─── Build a key set for every sold customer ─── */
            // Customer record: series="A", ticket_number="100"  → key "A-100"
            const soldKeys = new Set(
                activeCustomers.map(c => makeKey(c.series ?? "", c.ticket_number))
            );
            const actualWinners = allWinners.filter((w: any) => {
                const k = makeKey(w.series ?? "", w.ticket_number ?? "");
                return soldKeys.has(k);
            });


            /* ─── Build unsold per series using ticket_start → ticket_end range ─── */
            const unsoldPerSeries: { [s: string]: number[] } = {};
            seriesArr.forEach(s => {
                const sName = String(s.series);
                const start = Number(s.ticket_start ?? 1);
                const end = Number(s.ticket_end ?? s.total_tickets ?? 0);
                unsoldPerSeries[sName] = [];
                for (let i = start; i <= end; i++) {
                    if (!soldKeys.has(makeKey(sName, i))) {
                        unsoldPerSeries[sName].push(i);
                    }
                }
            });

            /* ─── Group winners by draw / installment number ─── */
            const winsByDraw: { [n: number]: any[] } = {};
            allWinners.forEach((w: any) => {
                const n = w.installment?.installment_number ?? w.draw_number ?? w.installment_id ?? 0;
                if (!winsByDraw[n]) winsByDraw[n] = [];
                winsByDraw[n].push(w);
            });

            /* ─── Build draw rows ─── */
            /*
             * Winner records store ticket_number like "A100" (combined) and
             * series may be "" or "A". Use makeKey() so both customer keys
             * and winner keys resolve to the same string ("A-100").
             */
            const drawNums = Object.keys(winsByDraw).map(Number).sort((a, b) => a - b);
            const drawRows: DrawRow[] = [];
            /*
             * FIXED: Total Pool starts at totalTickets (sold + unsold) and
             * decreases by UNIQUE new winners each draw.
             * Remaining Sold = Total Pool − Unsold (constant).
             * This matches the correct manual calculation.
             */
            let totalPool = totalTickets > 0 ? totalTickets : soldCount;
            const cumulativeKeys = new Set<string>();

            drawNums.forEach(n => {
                const wArr = winsByDraw[n];
                const prevSize = cumulativeKeys.size;
                const drawWinnersSet = new Set<string>();
                const winnersListThisDraw: { series: string; num: number }[] = [];
                
                wArr.forEach((w: any) => {
                    const key = makeKey(w.series ?? "", w.ticket_number ?? "");
                    if (!drawWinnersSet.has(key)) {
                        drawWinnersSet.add(key);
                        const parts = key.split('-');
                        const alphaPart = parts[0] || "A";
                        const numPart = parseInt(parts[1] || "0", 10);
                        winnersListThisDraw.push({ series: alphaPart, num: numPart });
                    }
                    cumulativeKeys.add(key);
                });
                
                // Only count NEW unique winners added in this draw (deduplicates across draws too)
                const newUniqueWinners = cumulativeKeys.size - prevSize;
                totalPool = Math.max(0, totalPool - newUniqueWinners);
                const remainingSold = Math.max(0, totalPool - unsoldCount);

                drawRows.push({
                    draw_number: n,
                    draw_date: wArr[0]?.installment?.draw_date || wArr[0]?.prize?.draw_date || "",
                    winners_this_draw: newUniqueWinners,
                    cumulative_winners: cumulativeKeys.size,
                    remaining_sold: remainingSold,
                    unsold_count: unsoldCount,         // constant throughout
                    total_remaining: totalPool,
                    cumulative_winner_keys: new Set(cumulativeKeys), // snapshot
                    winners_list_this_draw: winnersListThisDraw,
                });
            });

            setOfferData({
                scheme_id: schemeId,
                scheme_name: schemeName,
                total_tickets: totalTickets,
                sold_count: soldCount,
                unsold_count: unsoldCount,
                series_list: seriesArr,
                draws: drawRows,
                all_sold_customers: activeCustomers,
                unsold_per_series: unsoldPerSeries,
                original_winners: actualWinners,
            });

        } catch (err: any) {
            const msg = "Failed to load offer data. Check API connections.";
            setOfferError(msg);
            toast.error(msg);
        } finally {
            setOfferLoading(false);
        }
    };

    /* ══════════════════════════════════════
       SERIES-WISE COLOR PALETTE & PRINT ENGINE
    ══════════════════════════════════════ */
    const SERIES_COLORS: { [key: string]: string } = {
        A: "#ffadad", // Red / Coral
        B: "#fde047", // Yellow
        C: "#86efac", // Green / Mint
        D: "#fdba74", // Orange / Peach
        E: "#93c5fd", // Sky Blue
        F: "#d8b4fe", // Purple / Lavender
        G: "#f472b6", // Pink
        H: "#5eead4", // Teal / Cyan
        I: "#fca5a5", // Coral Red
        J: "#bef264", // Lime Green
        K: "#a5b4fc", // Periwinkle Indigo
        L: "#6ee7b7", // Emerald
        M: "#fef08a", // Light Yellow
        N: "#fb7185", // Crimson Rose
        O: "#c4b5fd", // Violet
        P: "#fed7aa", // Tangerine
        Q: "#67e8f9", // Aqua
        R: "#f87171", // Salmon
        S: "#7dd3fc", // Deep Sky Blue
        T: "#a3e635", // Chartreuse
        U: "#e879f9", // Orchid
        V: "#fbbf24", // Amber Gold
        W: "#2dd4bf", // Mint Teal
        X: "#cbd5e1", // Silver Slate
        Y: "#fda4af", // Pastel Rose
        Z: "#60a5fa", // Azure Blue
    };

    const getSeriesColor = (series: string, fallbackColor?: string): string => {
        const s = (series || "").trim().toUpperCase();
        if (SERIES_COLORS[s]) return SERIES_COLORS[s];
        const charCode = s.charCodeAt(0) || 65;
        const keys = Object.keys(SERIES_COLORS);
        const mappedKey = keys[(charCode - 65) % keys.length] || "A";
        return SERIES_COLORS[mappedKey] || fallbackColor || "#93c5fd";
    };

    const printStickerEngine = (
        ticketItems: { series: string; num: number }[] | { [series: string]: number[] },
        schemeName: string,
        title: string,
        forceWhite: boolean = false,
    ) => {
        const win = window.open("", "_blank");
        if (!win) return;

        // Group into pages of 100 tickets each
        const pagesData: { series: string; num: number }[][] = [];

        if (Array.isArray(ticketItems)) {
            // Flat list of tickets (used for All Sold & Remaining Sold)
            const sorted = [...ticketItems].sort((a, b) => {
                if (a.series !== b.series) return a.series.localeCompare(b.series);
                return a.num - b.num;
            });
            const totalBatches = Math.ceil(sorted.length / 100) || 1;
            for (let b = 0; b < totalBatches; b++) {
                pagesData.push(sorted.slice(b * 100, (b + 1) * 100));
            }
        } else {
            // Grouped by series (used for Unsold Tickets)
            const seriesKeys = Object.keys(ticketItems).filter(s => ticketItems[s].length > 0);
            seriesKeys.forEach(series => {
                const nums = ticketItems[series];
                const sorted = [...nums].sort((a, b) => a - b);
                const totalBatches = Math.ceil(sorted.length / 100);
                for (let b = 0; b < totalBatches; b++) {
                    const batch = sorted.slice(b * 100, (b + 1) * 100).map(num => ({ series, num }));
                    pagesData.push(batch);
                }
            });
        }

        if (pagesData.length === 0 || (pagesData.length === 1 && pagesData[0].length === 0)) {
            win.close();
            toast.info("No tickets to print for this selection.");
            return;
        }

        let pagesHTML = "";
        pagesData.forEach((batch) => {
            let content = `<table class="ticket-grid">`;
            for (let row = 0; row < 17; row++) {
                content += `<tr>`;
                for (let col = 0; col < 6; col++) {
                    const idx = col * 17 + row;
                    const item = batch[idx];
                    if (item !== undefined && idx < 100) {
                        if ((item as any).isBlank) {
                            content += `<td style="background:#ffffff;color:#000000;">${item.series} ${item.num}</td>`;
                        } else {
                            let bg = forceWhite ? "#ffffff" : getSeriesColor(item.series);
                            if ((item as any).isActiveSold) {
                                bg = "#ffffff"; // White for active sold
                            }
                            content += `<td style="background:${bg};">${item.series} ${item.num}</td>`;
                        }
                    } else {
                        content += `<td style="background:#ffffff;color:#ffffff;">&nbsp;</td>`;
                    }
                }
                content += `</tr>`;
            }
            content += `</table>`;

            pagesHTML += `<div class="page">${content}</div>`;
        });

        win.document.write(`<!DOCTYPE html><html><head>
            <title>${title}</title>
            <style>
                @page { 
                    margin: 10mm 10mm; 
                    size: A4 portrait; 
                }
                * { 
                    box-sizing: border-box; 
                    -webkit-print-color-adjust: exact !important; 
                    print-color-adjust: exact !important; 
                    color-adjust: exact !important;
                }
                html, body { 
                    font-family: Arial, "Helvetica Neue", Helvetica, sans-serif; 
                    margin: 0; 
                    padding: 0; 
                    background: #fff; 
                    width: 100%;
                }
                .page { 
                    width: 100%; 
                    height: 270mm;
                    max-height: 270mm;
                    display: block;
                    page-break-inside: avoid;
                    break-inside: avoid;
                    padding: 0;
                    margin: 0 auto;
                    box-sizing: border-box;
                }
                .page:not(:last-child) {
                    page-break-after: always;
                    break-after: page;
                }
                .ticket-grid { 
                    width: 100%; 
                    height: 100%;
                    table-layout: fixed;
                    border-collapse: separate; 
                    border-spacing: 12px 12px; 
                }
                .ticket-grid tr {
                    height: calc(100% / 17);
                }
                .ticket-grid td {
                    border: 1px solid #000; 
                    padding: 4px;
                    text-align: center; 
                    vertical-align: middle;
                    font-weight: 800; 
                    font-size: 18px;
                    letter-spacing: 0.8px;
                    color: #000; 
                    width: 16.666%; 
                    border-radius: 4px;
                    box-sizing: border-box;
                }
            </style>
        </head><body>
            ${pagesHTML}
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);}<\/script>
        </body></html>`);
        win.document.close();
    };

    /* ─── Print: REMAINING SOLD after a specific draw ─── */
    const printRemainingSold = (drawIndex: number) => {
        if (!offerData) return;
        const winnerKeys = offerData.draws[drawIndex].cumulative_winner_keys;
        // filter out customers whose key appears in the winner set
        const remaining = offerData.all_sold_customers.filter(c =>
            !winnerKeys.has(makeKey(c.series ?? "", c.ticket_number))
        );
        const list = remaining.map(c => ({
            series: String(c.series || "A").toUpperCase(),
            num: Number(c.ticket_number)
        })).sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            list,
            offerData.scheme_name,
            `Remaining Members After Draw ${offerData.draws[drawIndex].draw_number} (${fmtNum(remaining.length)} tickets | ${fmtNum(offerData.draws[drawIndex].cumulative_winners)} Winners)`,
            true // White background for sold stickers
        );
    };

    /* ─── Print: INITIAL SOLD (before any draw, NO winners cut) ─── */
    const printInitialSold = () => {
        if (!offerData) return;
        
        const list = offerData.all_sold_customers
            .map(c => ({
                series: String(c.series || "A").toUpperCase(),
                num: Number(c.ticket_number)
            })).sort((a, b) => {
                if (a.series !== b.series) return a.series.localeCompare(b.series);
                return a.num - b.num;
            });

        printStickerEngine(
            list,
            offerData.scheme_name,
            `All Initial Sold Members (${fmtNum(list.length)} tickets)`,
            true // White background for sold stickers
        );
    };

    /* ─── Print: ACTIVE SOLD (excluding winners) ─── */
    const printActiveSold = () => {
        if (!offerData) return;
        
        // Exclude original winners (real customers who won) from sold list
        const originalWinnerKeys = new Set<string>();
        if (offerData.original_winners) {
            offerData.original_winners.forEach(w => {
                const rawSeries = String(w.series || "").toUpperCase().trim();
                const rawTicket = String(w.ticket_number || "").toUpperCase().trim();
                const numPart = parseInt(rawTicket.replace(/[^0-9]/g, "") || "0", 10);
                const alphaPart = rawSeries !== "" ? rawSeries : (rawTicket.replace(/[^A-Z]/g, "") || "A");
                originalWinnerKeys.add(`${alphaPart}-${numPart}`);
            });
        }

        const list = offerData.all_sold_customers
            .filter(c => !originalWinnerKeys.has(`${String(c.series || "A").toUpperCase()}-${Number(c.ticket_number)}`))
            .map(c => ({
                series: String(c.series || "A").toUpperCase(),
                num: Number(c.ticket_number)
            })).sort((a, b) => {
                if (a.series !== b.series) return a.series.localeCompare(b.series);
                return a.num - b.num;
            });

        printStickerEngine(
            list,
            offerData.scheme_name,
            `Active Sold Members (Excluded Original Winners) — (${fmtNum(list.length)} tickets)`,
            true // White background for sold stickers
        );
    };

    /* ─── Print: UNSOLD ─── */
    const printUnsold = () => {
        if (!offerData) return;

        // Collect ALL prize ticket keys from all draws to exclude from unsold
        const allPrizeKeys = new Set<string>();
        offerData.draws.forEach(row => {
            row.winners_list_this_draw.forEach(w => {
                allPrizeKeys.add(`${w.series}-${w.num}`);
            });
        });

        // Filter unsold_per_series to exclude prize tickets
        const filteredUnsold: { [s: string]: number[] } = {};
        let filteredCount = 0;
        Object.keys(offerData.unsold_per_series).forEach(series => {
            const nums = offerData.unsold_per_series[series].filter(num => {
                return !allPrizeKeys.has(`${series.toUpperCase()}-${num}`);
            });
            filteredUnsold[series] = nums;
            filteredCount += nums.length;
        });

        printStickerEngine(
            filteredUnsold,
            offerData.scheme_name,
            `Unsold Tickets (${fmtNum(filteredCount)} tickets)`,
            false // Series-wise colorful backgrounds for unsold stickers
        );
    };
    /* ─── Print: COMBINED UNSOLD + ACTIVE SOLD ─── */
    const printBothUnsoldAndActiveSold = () => {
        if (!offerData) return;

        // 1. Get Active Sold
        const originalWinnerKeys = new Set<string>();
        if (offerData.original_winners) {
            offerData.original_winners.forEach(w => {
                const rawSeries = String(w.series || "").toUpperCase().trim();
                const rawTicket = String(w.ticket_number || "").toUpperCase().trim();
                const numPart = parseInt(rawTicket.replace(/[^0-9]/g, "") || "0", 10);
                const alphaPart = rawSeries !== "" ? rawSeries : (rawTicket.replace(/[^A-Z]/g, "") || "A");
                originalWinnerKeys.add(`${alphaPart}-${numPart}`);
            });
        }

        const activeSoldList = offerData.all_sold_customers
            .filter(c => !originalWinnerKeys.has(`${String(c.series || "A").toUpperCase()}-${Number(c.ticket_number)}`))
            .map(c => ({
                series: String(c.series || "A").toUpperCase(),
                num: Number(c.ticket_number),
                isActiveSold: true
            }));

        // 2. Get Unsold
        const allPrizeKeys = new Set<string>();
        offerData.draws.forEach(row => {
            row.winners_list_this_draw.forEach(w => {
                allPrizeKeys.add(`${w.series}-${w.num}`);
            });
        });

        const unsoldList: {series: string, num: number, isActiveSold: boolean}[] = [];
        Object.keys(offerData.unsold_per_series).forEach(series => {
            offerData.unsold_per_series[series].forEach(num => {
                if (!allPrizeKeys.has(`${series.toUpperCase()}-${num}`)) {
                    unsoldList.push({ series, num, isActiveSold: false });
                }
            });
        });

        // Combine and sort A1, A2, A3... (SKIP WINNERS COMPLETELY)
        const combinedList = [...unsoldList, ...activeSoldList].sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            combinedList,
            offerData.scheme_name,
            `All Remaining Tickets (Unsold + Active Sold)`,
            false
        );
    };


    /* ─── Print: DRAW WINNERS ─── */
    const printDrawWinners = (drawIndex: number) => {
        if (!offerData) return;
        const row = offerData.draws[drawIndex];
        const list = [...row.winners_list_this_draw].sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            list,
            offerData.scheme_name,
            `Winners Stickers — Draw ${row.draw_number} (${fmtNum(list.length)} tickets)`,
            false // Use colors for winner stickers
        );
    };

    /* ─── Print: ALL WINNERS ─── */
    const printAllWinners = () => {
        if (!offerData || offerData.draws.length === 0) return;
        
        // Collect the actual winners to EXCLUDE them
        const originalKeys = new Set<string>();
        if (offerData.original_winners) {
            offerData.original_winners.forEach(w => {
                const rawSeries = String(w.series || "").toUpperCase().trim();
                const rawTicket = String(w.ticket_number || "").toUpperCase().trim();
                const numPart = parseInt(rawTicket.replace(/[^0-9]/g, "") || "0", 10);
                const alphaPart = rawSeries !== "" ? rawSeries : (rawTicket.replace(/[^A-Z]/g, "") || "A");
                originalKeys.add(`${alphaPart}-${numPart}`);
            });
        }

        // Collect all winners from all draws
        const allWinnersSet = new Set<string>();
        const list: { series: string; num: number }[] = [];
        
        offerData.draws.forEach(row => {
            row.winners_list_this_draw.forEach(w => {
                const key = `${w.series}-${w.num}`;
                if (!allWinnersSet.has(key) && !originalKeys.has(key)) {
                    allWinnersSet.add(key);
                    list.push(w);
                }
            });
        });

        list.sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            list,
            offerData.scheme_name,
            `Unclaimed Prizes (${fmtNum(list.length)} tickets)`,
            false // Use colors for winner stickers
        );
    };

    /* ─── Print: DECLARED WINNERS ─── */
    const printDeclaredWinners = () => {
        if (!offerData || !offerData.original_winners || offerData.original_winners.length === 0) {
            toast.info("No declared winners found for this scheme.");
            return;
        }

        const list = offerData.original_winners.map(w => {
            const rawSeries = String(w.series || "").toUpperCase().trim();
            const rawTicket = String(w.ticket_number || "").toUpperCase().trim();
            const numPart = parseInt(rawTicket.replace(/[^0-9]/g, "") || "0", 10);
            const alphaPart = rawSeries !== "" ? rawSeries : (rawTicket.replace(/[^A-Z]/g, "") || "A");
            return { series: alphaPart, num: numPart };
        });

        const uniqueList: { series: string; num: number }[] = [];
        const seen = new Set<string>();
        list.forEach(item => {
            const k = `${item.series}-${item.num}`;
            if (!seen.has(k)) {
                seen.add(k);
                uniqueList.push(item);
            }
        });

        uniqueList.sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            uniqueList,
            offerData.scheme_name,
            `Original Declared Winners (${fmtNum(uniqueList.length)} tickets)`,
            false
        );
    };

    /* ══════════════════════════════════════
       JSX
    ══════════════════════════════════════ */
    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4">
                                <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-semibold">{t("scheme_list_title")}</h4>
                                        <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {filteredSchemes.length}
                                        </Badge>
                                    </div>
                                    <div className="d-flex gap-2 flex-wrap align-items-center">
                                        <Link to="/schemes/create">
                                            <Button color="primary" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
                                                <i className="ri-add-line me-1"></i>{t("add_new")}
                                            </Button>
                                        </Link>
                                        <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-excel-2-line me-1"></i>{t("excel")}
                                        </Button>
                                        <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-pdf-line me-1"></i>{t("pdf")}
                                        </Button>
                                        <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={() => window.print()} style={{ fontSize: "15px" }}>
                                            <i className="ri-printer-line me-1"></i>{t("print")}
                                        </Button>
                                        {selectedIds.length > 0 && (
                                            <Button color="danger" size="sm" className="px-3 py-2" onClick={confirmBulkDelete} disabled={bulkDeleting} style={{ fontSize: "15px" }}>
                                                {bulkDeleting
                                                    ? <><Spinner size="sm" className="me-1" />{t("deleting")}</>
                                                    : <><i className="ri-delete-bin-line me-1"></i>{t("delete")} ({selectedIds.length})</>}
                                            </Button>
                                        )}
                                        <Input type="text" placeholder={t("search_placeholder")} value={search}
                                            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                                            style={{ width: "230px", height: "42px" }} />
                                    </div>
                                </div>
                            </CardHeader>

                            {/* FILTER TABS */}
                            <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2">
                                {filterTabs.map(tab => {
                                    const isActive = statusFilter === tab.id;
                                    return (
                                        <button key={tab.id} type="button"
                                            onClick={() => { setStatusFilter(tab.id as any); setCurrentPage(1); }}
                                            className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border-0 ${isActive ? "btn-success text-white" : "btn-soft-secondary"}`}
                                            style={{ transition: "all 0.2s ease-in-out" }}>
                                            <i className={tab.icon}></i>
                                            <span className="fw-medium">{tab.label}</span>
                                            <span className={`badge rounded-pill ${isActive ? "bg-white text-success" : "bg-secondary text-white"}`} style={{ fontSize: "11px" }}>
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <CardBody>
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}>
                                                            <Input type="checkbox" onChange={toggleSelectAll}
                                                                checked={selectedIds.length === currentItems.length && currentItems.length > 0} />
                                                        </th>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("image")}</th>
                                                        <th>{t("scheme_name_col")}</th>
                                                        <th>{t("total_draws_col")}</th>
                                                        <th>{t("ticket_price_col")}</th>
                                                        <th>{t("draw_location_col")}</th>
                                                        <th>{t("status_col")}</th>
                                                        <th>{t("created_date")}</th>
                                                        <th className="text-end" style={{ paddingRight: "20px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? currentItems.map(s => (
                                                        <tr key={s.id}>
                                                            <td>
                                                                <Input type="checkbox" checked={selectedIds.includes(s.id)} onChange={() => toggleSelectOne(s.id)} />
                                                            </td>
                                                            <td>{schemes.findIndex(x => x.id === s.id) + 1}</td>
                                                            <td>
                                                                {s.thumbnail ? (
                                                                    <img src={`/storage/${s.thumbnail}`} alt="thumbnail" className="rounded shadow-sm"
                                                                        style={{ width: "45px", height: "45px", objectFit: "cover", border: "1px solid #e2e8f0", cursor: "pointer" }}
                                                                        onClick={() => handleImageClick(`/storage/${s.thumbnail}`)} />
                                                                ) : (
                                                                    <div className="bg-light rounded d-flex align-items-center justify-content-center text-muted"
                                                                        style={{ width: "45px", height: "45px", border: "1px dashed #cbd5e1" }}>
                                                                        <i className="ri-image-line fs-5"></i>
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="fw-medium">{s.scheme_name}</td>
                                                            <td>{s.total_draws}</td>
                                                            <td>₹{s.ticket_price}</td>
                                                            <td>{s.draw_location}</td>
                                                            <td>
                                                                <Badge color={s.is_active ? "success" : "danger"} pill>
                                                                    {s.is_active ? t("active") : t("inactive")}
                                                                </Badge>
                                                            </td>
                                                            <td>{new Date(s.created_at).toLocaleDateString()}</td>
                                                            <td className="text-end">
                                                                <div className="d-flex justify-content-end gap-1 flex-wrap">
                                                                    {/* OFFER TRACKER BUTTON */}
                                                                    <Button color="warning" size="sm" className="fw-bold"
                                                                        onClick={() => openOfferModal(s.id, s.scheme_name)}
                                                                        title="Draw-wise Offer Tracker & Sticker Generator">
                                                                        <i className="ri-bar-chart-grouped-line me-1"></i>Offer
                                                                    </Button>
                                                                    <Button color="info" size="sm" className="fw-bold"
    onClick={() => confirmBackup(s.id, s.scheme_name)}
    disabled={backingUpId === s.id}
    title="Download full scheme backup (management → customer → winners)">
    {backingUpId === s.id
        ? <><Spinner size="sm" className="me-1" />...</>
        : <><i className="ri-download-cloud-2-line me-1"></i>Backup</>}
</Button>
                                                                    {/* STICKERS BUTTON */}
                                                                    <Button color="dark" size="sm" onClick={() => openStickerModal(s.id, s.scheme_name)}>
                                                                        <i className="ri-barcode-box-line me-1"></i>Stickers
                                                                    </Button>
                                                                    <Button color="soft-info" size="sm" onClick={() => viewScheme(s.id)}>{t("view")}</Button>
                                                                    <Link to={`/schemes/edit/${s.id}`} className="btn btn-soft-primary btn-sm">{t("edit")}</Link>
                                                                    <Button color="soft-danger" size="sm" onClick={() => confirmDelete(s.id, s.scheme_name)}>{t("delete")}</Button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )) : (
                                                        <tr>
                                                            <td colSpan={10} className="text-center py-4 text-muted">{t("no_schemes_found")}.</td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* PAGINATION */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, filteredSchemes.length)}</b> {t("of")} <b>{filteredSchemes.length}</b> {t("entries")}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage(p => p - 1)}>{t("previous")}</button>
                                                    </li>
                                                    {(() => {
                                                        const s = Math.floor((currentPage - 1) / 10) * 10 + 1;
                                                        const e = Math.min(s + 9, totalPages);
                                                        return Array.from({ length: e - s + 1 }, (_, i) => {
                                                            const page = s + i;
                                                            return (
                                                                <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                                                                    <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
                                                                </li>
                                                            );
                                                        });
                                                    })()}
                                                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage(p => p + 1)}>{t("next")}</button>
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

            {/* ═══════════════════════════════════════════════════
                OFFER TRACKER MODAL
            ═══════════════════════════════════════════════════ */}
            <Modal isOpen={offerModal} toggle={() => setOfferModal(false)} size="xl" centered
                contentClassName="border-0 shadow-lg rounded-4 overflow-hidden">
                <ModalHeader toggle={() => setOfferModal(false)}
                    className="bg-body-tertiary border-bottom px-4 pt-4 pb-3">
                    <div className="d-flex align-items-center gap-3">
                        <div style={{
                            width: 40, height: 40, borderRadius: "50%",
                            background: "linear-gradient(135deg,#f59e0b,#d97706)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                            <i className="ri-bar-chart-grouped-line text-white fs-5"></i>
                        </div>
                        <div>
                            <span className="fw-bold fs-5">Offer Tracker</span>
                            {offerData && (
                                <span className="text-muted fs-6 ms-2">— {offerData.scheme_name}</span>
                            )}
                        </div>
                    </div>
                </ModalHeader>

                <ModalBody className="p-4 bg-body-tertiary" style={{ maxHeight: "80vh", overflowY: "auto" }}>
                    {offerLoading ? (
                        <div className="text-center py-5">
                            <Spinner color="warning" style={{ width: "3rem", height: "3rem" }} />
                            <p className="mt-3 text-muted fw-medium">Loading offer data... please wait</p>
                        </div>
                    ) : offerError ? (
                        <div className="alert alert-danger">{offerError}</div>
                    ) : offerData ? (
                        <>
                            {/* ── OVERVIEW CARDS ── */}
                            <Row className="g-3 mb-4">
                                {[
                                    {
                                        label: "Total Tickets (Scheme Capacity)",
                                        value: offerData.total_tickets > 0 ? fmtNum(offerData.total_tickets) : "—",
                                        sub: offerData.total_tickets === 0 ? "Series config missing" : null,
                                        color: "#6366f1",
                                        icon: "ri-ticket-2-line",
                                    },
                                    {
                                        label: "Sold (Active Members)",
                                        value: fmtNum(offerData.sold_count),
                                        sub: offerData.total_tickets > 0
                                            ? `${((offerData.sold_count / offerData.total_tickets) * 100).toFixed(1)}% of capacity`
                                            : null,
                                        color: "#059669",
                                        icon: "ri-group-line",
                                    },
                                    {
                                        label: "Unsold Tickets",
                                        value: offerData.total_tickets > 0 ? fmtNum(offerData.unsold_count) : "—",
                                        sub: offerData.total_tickets > 0
                                            ? `${((offerData.unsold_count / offerData.total_tickets) * 100).toFixed(1)}% unsold`
                                            : "Set series config to calculate",
                                        color: "#2563eb",
                                        icon: "ri-file-unknow-line",
                                    },
                                    {
                                        label: "Draws Declared",
                                        value: offerData.draws.length,
                                        sub: offerData.draws.length > 0
                                            ? `${fmtNum(offerData.draws.reduce((s, d) => s + d.winners_this_draw, 0))} total winners`
                                            : "No draws yet",
                                        color: "#d97706",
                                        icon: "ri-trophy-line",
                                    },
                                ].map(card => (
                                    <Col xs={6} md={3} key={card.label}>
                                        <div className="p-3 rounded-3 bg-body shadow-sm border" style={{ borderLeft: `4px solid ${card.color}` }}>
                                            <div className="d-flex align-items-center gap-2 mb-1">
                                                <i className={`${card.icon} fs-5`} style={{ color: card.color }}></i>
                                                <small className="text-muted fw-semibold text-uppercase" style={{ fontSize: "10px" }}>{card.label}</small>
                                            </div>
                                            <div className="fw-bold fs-4" style={{ color: card.color }}>{card.value}</div>
                                            {card.sub && (
                                                <div style={{ fontSize: "11px", color: "#888", marginTop: "2px" }}>{card.sub}</div>
                                            )}
                                        </div>
                                    </Col>
                                ))}
                            </Row>

                            {/* ── SERIES BREAKDOWN ── */}
                            {offerData.series_list.length > 0 && (
                                <div className="mb-4">
                                    <h6 className="fw-bold mb-2 text-body">Series Breakdown</h6>
                                    <div className="d-flex flex-wrap gap-2">
                                        {offerData.series_list.map((s, i) => {
                                            const unsoldInSeries = offerData.unsold_per_series[s.series]?.length || 0;
                                            const soldInSeries = Number(s.total_tickets) - unsoldInSeries;
                                            return (
                                                <div key={i} className="px-3 py-2 rounded-3 border shadow-sm bg-body" style={{ minWidth: "180px" }}>
                                                    <div className="fw-bold fs-6 text-primary">Series {s.series}</div>
                                                    <div style={{ fontSize: "12px" }}>
                                                        <span className="text-muted">Range: </span>
                                                        <b>{s.ticket_start}</b>
                                                        <span className="text-muted"> → </span>
                                                        <b>{s.ticket_end || s.total_tickets}</b>
                                                    </div>
                                                    <div style={{ fontSize: "12px" }}>
                                                        <span className="text-muted">Total: </span><b>{fmtNum(s.total_tickets)}</b>
                                                    </div>
                                                    <div style={{ fontSize: "12px" }}>
                                                        <span style={{ color: "#059669" }}>Sold: </span><b style={{ color: "#059669" }}>{fmtNum(soldInSeries)}</b>
                                                        &nbsp;&nbsp;
                                                        <span style={{ color: "#2563eb" }}>Unsold: </span><b style={{ color: "#2563eb" }}>{fmtNum(unsoldInSeries)}</b>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* ── DRAW TABLE ── */}
                            <h6 className="fw-bold mb-2 text-body">Draw-wise Calculation</h6>
                            <div className="table-responsive shadow-sm border rounded-3 mb-4">
                                <Table hover className="mb-0 align-middle text-center" style={{ fontSize: "14px" }}>
                                    <thead className="table-dark">
                                        <tr>
                                            <th>Draw</th>
                                            <th>Date</th>
                                            <th>Winners (This Draw)</th>
                                            <th>Cumulative Winners</th>
                                            <th style={{ color: "#fca5a5" }}>Remaining Sold 🔴</th>
                                            <th style={{ color: "#93c5fd" }}>Unsold 🔵</th>
                                            <th>Total Pool (Next Draw)</th>
                                            <th>Print Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-body">
                                        {/* Initial row — before any draw */}
                                        <tr className="table-light">
                                            <td><Badge color="secondary" pill>Initial</Badge></td>
                                            <td><small className="text-muted">Before D-1</small></td>
                                            <td>—</td>
                                            <td>—</td>
                                            <td><b className="text-success">{fmtNum(offerData.sold_count)}</b></td>
                                            <td>
                                                <b style={{ color: "#2563eb" }}>
                                                    {offerData.total_tickets > 0 ? fmtNum(offerData.unsold_count) : "—"}
                                                </b>
                                            </td>
                                            <td>
                                                <b>
                                                    {offerData.total_tickets > 0
                                                        ? fmtNum(offerData.sold_count + offerData.unsold_count)
                                                        : fmtNum(offerData.sold_count)}
                                                </b>
                                            </td>
                                            <td>
                                                <Button size="sm" color="danger" outline onClick={printInitialSold}>
                                                    <i className="ri-printer-line me-1"></i>Print All Sold
                                                </Button>
                                            </td>
                                        </tr>

                                        {offerData.draws.length > 0 ? offerData.draws.map((row, idx) => (
                                            <tr key={row.draw_number}>
                                                <td>
                                                    <Badge color="warning" pill className="fw-bold" style={{ fontSize: "13px" }}>
                                                        D-{row.draw_number}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    <small className="text-muted">
                                                        {row.draw_date ? new Date(row.draw_date).toLocaleDateString("en-IN") : "—"}
                                                    </small>
                                                </td>
                                                <td>
                                                    <Badge color="danger" style={{ fontSize: "13px" }}>
                                                        -{fmtNum(row.winners_this_draw)}
                                                    </Badge>
                                                </td>
                                                <td className="text-danger fw-bold">{fmtNum(row.cumulative_winners)}</td>
                                                <td>
                                                    <span className="fw-bold" style={{ color: "#dc2626", fontSize: "15px" }}>
                                                        {fmtNum(row.remaining_sold)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="fw-bold" style={{ color: "#2563eb", fontSize: "15px" }}>
                                                        {offerData.total_tickets > 0 ? fmtNum(row.unsold_count) : "—"}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="fw-bold text-body" style={{ fontSize: "15px" }}>
                                                        {offerData.total_tickets > 0
                                                            ? fmtNum(row.total_remaining)
                                                            : fmtNum(row.remaining_sold)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="d-flex gap-2 justify-content-center">
                                                        <Button size="sm" color="warning" className="fw-bold"
                                                            onClick={() => printDrawWinners(idx)}
                                                            disabled={row.winners_this_draw === 0}>
                                                            <i className="ri-printer-line me-1"></i>
                                                            Winners D-{row.draw_number}
                                                        </Button>
                                                        <Button size="sm" color="danger" className="fw-bold"
                                                            onClick={() => printRemainingSold(idx)}
                                                            disabled={row.remaining_sold === 0}>
                                                            <i className="ri-printer-line me-1"></i>
                                                            Remaining After D-{row.draw_number}
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan={8} className="text-center py-4 text-muted">
                                                    <i className="ri-trophy-line fs-3 d-block mb-2 opacity-25"></i>
                                                    No draws declared yet. Declare winners to see draw-wise breakdown.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </Table>
                            </div>

                            {/* ── LEGEND ── */}
                            <div className="p-3 bg-body border rounded-3 mb-2">
                                <h6 className="fw-bold mb-2">Sticker Series Color Guide</h6>
                                <div className="d-flex flex-wrap gap-3 align-items-center">
                                    <div className="d-flex align-items-center gap-1">
                                        <div style={{ width: 24, height: 18, background: "#ffadad", border: "1px solid #000", borderRadius: 3, textAlign: "center", fontSize: "11px", fontWeight: "bold" }}>A</div>
                                        <small className="fw-semibold">Red</small>
                                    </div>
                                    <div className="d-flex align-items-center gap-1">
                                        <div style={{ width: 24, height: 18, background: "#fde047", border: "1px solid #000", borderRadius: 3, textAlign: "center", fontSize: "11px", fontWeight: "bold" }}>B</div>
                                        <small className="fw-semibold">Yellow</small>
                                    </div>
                                    <div className="d-flex align-items-center gap-1">
                                        <div style={{ width: 24, height: 18, background: "#86efac", border: "1px solid #000", borderRadius: 3, textAlign: "center", fontSize: "11px", fontWeight: "bold" }}>C</div>
                                        <small className="fw-semibold">Green</small>
                                    </div>
                                    <div className="d-flex align-items-center gap-1">
                                        <div style={{ width: 24, height: 18, background: "#fdba74", border: "1px solid #000", borderRadius: 3, textAlign: "center", fontSize: "11px", fontWeight: "bold" }}>D</div>
                                        <small className="fw-semibold">Orange</small>
                                    </div>
                                    <div className="d-flex align-items-center gap-1">
                                        <div style={{ width: 24, height: 18, background: "#93c5fd", border: "1px solid #000", borderRadius: 3, textAlign: "center", fontSize: "11px", fontWeight: "bold" }}>E</div>
                                        <small className="fw-semibold">Blue</small>
                                    </div>
                                    <div className="d-flex align-items-center gap-1">
                                        <div style={{ width: 24, height: 18, background: "#d8b4fe", border: "1px solid #000", borderRadius: 3, textAlign: "center", fontSize: "11px", fontWeight: "bold" }}>F</div>
                                        <small className="fw-semibold">Purple</small>
                                    </div>
                                    <small className="text-muted fst-italic">...and all other series printed in distinct colors</small>
                                </div>
                                {offerData.total_tickets === 0 && (
                                    <div className="alert alert-warning mt-2 mb-0 py-2" style={{ fontSize: "13px" }}>
                                        ⚠️ <b>Series config not found.</b> Total tickets and unsold count can't be calculated.
                                        Open the scheme in Edit and make sure the series configuration is saved correctly.
                                    </div>
                                )}
                            </div>
                        </>
                    ) : null}
                </ModalBody>

                <ModalFooter className="bg-body-tertiary border-top justify-content-between px-4 py-3 flex-wrap gap-2">
                    <Button outline color="secondary" onClick={() => setOfferModal(false)} className="fw-medium">
                        Close
                    </Button>
                    {offerData && (
                        <div className="d-flex gap-2 flex-wrap">
                            <Button color="success" className="fw-bold" onClick={printDeclaredWinners}
                                disabled={!offerData.original_winners || offerData.original_winners.length === 0}>
                                <i className="ri-printer-line me-2"></i>
                                🏆 Print Original Winners ({fmtNum(offerData.original_winners?.length || 0)})
                            </Button>
                            <Button color="primary" className="fw-bold" onClick={printUnsold}
                                disabled={offerData.unsold_count === 0 || offerData.total_tickets === 0}>
                                <i className="ri-printer-line me-2"></i>
                                🔵 Print Unsold Stickers ({offerData.total_tickets > 0 ? fmtNum(offerData.total_tickets - (offerData.draws.length > 0 ? offerData.draws[offerData.draws.length - 1].cumulative_winners : 0) - (offerData.sold_count - (offerData.original_winners?.length || 0))) : "—"})
                            </Button>
                            <Button color="danger" className="fw-bold" onClick={printActiveSold}
                                disabled={offerData.sold_count === 0}>
                                <i className="ri-printer-line me-2"></i>
                                🔴 Print Active Sold ({fmtNum(offerData.sold_count - (offerData.original_winners?.length || 0))})
                            </Button>
                            <Button color="dark" className="fw-bold" onClick={printBothUnsoldAndActiveSold}
                                disabled={offerData.total_tickets === 0}>
                                <i className="ri-printer-line me-2"></i>
                                🟣 Print Combined (Unsold + Active Sold) ({offerData.total_tickets > 0 ? fmtNum(offerData.total_tickets - (offerData.draws.length > 0 ? offerData.draws[offerData.draws.length - 1].cumulative_winners : 0)) : "—"})
                            </Button>
                        </div>
                    )}
                </ModalFooter>
            </Modal>

            {/* ═══════════════════════════════════════════════════
                EXISTING STICKER MODAL (All-ticket generator)
            ═══════════════════════════════════════════════════ */}
            <Modal isOpen={stickerModal} toggle={() => setStickerModal(false)} size="lg" centered
                contentClassName="border-0 shadow-lg rounded-4 overflow-hidden">
                <ModalHeader toggle={() => setStickerModal(false)}
                    className="bg-body-tertiary border-bottom-0 pt-4 px-5">
                    <span className="fw-bold fs-5">Generate Ticket Books & Stickers</span>
                </ModalHeader>
                <ModalBody className="p-4 p-md-5 bg-body-tertiary">
                    <Row className="mb-4 g-3">
                        <Col md={6}>
                            <FormGroup>
                                <Label className="fw-bold text-body-secondary small text-uppercase">Series</Label>
                                {seriesLoading && <Spinner size="sm" className="ms-2 text-primary" />}
                                {seriesList.length > 0 ? (
                                    <Input type="select"
                                        className="shadow-none border-secondary-subtle form-control-lg bg-body fw-bold text-primary"
                                        value={selectedSeries}
                                        onChange={e => {
                                            const val = e.target.value;
                                            setSelectedSeries(val);
                                            const found = seriesList.find(s => s.series === val);
                                            if (found) setTotalSeriesTickets(found.total_tickets);
                                        }}>
                                        <option value="" disabled>-- Select Series --</option>
                                        {seriesList.map((s, i) => <option key={i} value={s.series}>{s.series}</option>)}
                                    </Input>
                                ) : (
                                    <Input type="text"
                                        className="shadow-none border-secondary-subtle form-control-lg bg-body fw-bold text-primary"
                                        value={selectedSeries} onChange={e => setSelectedSeries(e.target.value)}
                                        placeholder="e.g. A" />
                                )}
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup>
                                <Label className="fw-bold text-body-secondary small text-uppercase">Total Tickets in Series</Label>
                                <Input type="number"
                                    className="shadow-none border-secondary-subtle form-control-lg bg-body fw-bold text-dark"
                                    value={totalSeriesTickets}
                                    onChange={e => setTotalSeriesTickets(Number(e.target.value))}
                                    placeholder="e.g. 5000" />
                            </FormGroup>
                        </Col>
                    </Row>
                    {generatedBooks.length > 0 && (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-3 mt-2">
                                <h5 className="fw-bold text-body mb-0">Generated Books ({generatedBooks.length})</h5>
                                <Badge color="danger" className="fs-6 py-2 px-3 shadow-sm rounded-pill">Per Book: 100 Tickets</Badge>
                            </div>
                            <div className="table-responsive shadow-sm border border-secondary-subtle rounded-3" style={{ maxHeight: "350px", overflowY: "auto" }}>
                                <Table hover className="text-center mb-0 align-middle">
                                    <thead className="table-light position-sticky top-0 shadow-sm" style={{ zIndex: 1 }}>
                                        <tr>
                                            <th>Book No.</th><th>Series</th><th>From</th><th>To</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-body">
                                        {generatedBooks.map(b => (
                                            <tr key={b.bookNo}>
                                                <td className="fw-bold text-muted fs-5">{b.bookNo}</td>
                                                <td><Badge color="primary" className="fs-5 px-3 py-2">{b.series}</Badge></td>
                                                <td className="fw-bold text-success fs-5">{b.from}</td>
                                                <td className="fw-bold text-danger fs-5">{b.to}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        </>
                    )}
                </ModalBody>
                <ModalFooter className="bg-body-tertiary border-top-0 pt-3 pb-4 px-5 justify-content-between">
                    <Button outline color="secondary" className="fw-medium px-4 bg-body border-secondary-subtle"
                        onClick={() => setStickerModal(false)}>Cancel</Button>
                    <Button color="danger" className="fw-bold px-5 shadow-sm rounded-3 d-flex align-items-center"
                        disabled={generatedBooks.length === 0} onClick={handlePrintStickers}>
                        <i className="ri-printer-line me-2 fs-5"></i>Print Stickers
                    </Button>
                </ModalFooter>
            </Modal>

            {/* VIEW MODAL */}
            <Modal isOpen={viewModal} toggle={toggleViewModal} centered>
                <ModalHeader toggle={toggleViewModal}>{t("scheme_details")}</ModalHeader>
                <ModalBody>
                    {viewLoading ? (
                        <div className="text-center p-4"><Spinner /></div>
                    ) : selectedScheme && (
                        <Table bordered responsive>
                            <tbody>
                                <tr><th style={{ width: "40%" }}>{t("scheme_name")}</th><td>{selectedScheme.scheme_name}</td></tr>
                                <tr><th>{t("total_draws")}</th><td>{selectedScheme.total_draws}</td></tr>
                                <tr><th>{t("ticket_price")}</th><td>₹{selectedScheme.ticket_price}</td></tr>
                                <tr><th>{t("draw_location")}</th><td>{selectedScheme.draw_location}</td></tr>
                                <tr><th>{t("status")}</th><td>
                                    <Badge color={selectedScheme.is_active ? "success" : "danger"} pill>
                                        {selectedScheme.is_active ? t("active") : t("inactive")}
                                    </Badge>
                                </td></tr>
                                <tr><th>{t("created_at")}</th><td>{new Date(selectedScheme.created_at).toLocaleString()}</td></tr>
                                {selectedScheme.thumbnail_url && (
                                    <tr><th className="align-middle">{t("thumbnail")}</th><td>
                                        <img src={selectedScheme.thumbnail_url} alt={selectedScheme.scheme_name}
                                            className="rounded shadow-sm" onClick={() => handleImageClick(selectedScheme.thumbnail_url)}
                                            style={{ maxWidth: "120px", height: "auto", border: "1px solid #e2e8f0", cursor: "pointer" }} />
                                    </td></tr>
                                )}
                            </tbody>
                        </Table>
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button color="light" onClick={toggleViewModal}>{t("close")}</Button>
                </ModalFooter>
            </Modal>

            {/* ZOOM IMAGE MODAL */}
            <Modal isOpen={zoomModal} toggle={toggleZoomModal} centered size="lg" backdrop="static">
                <ModalBody className="p-0 position-relative text-center" style={{ backgroundColor: "transparent" }}>
                    <button onClick={toggleZoomModal}
                        className="btn btn-dark rounded-circle position-absolute shadow"
                        style={{ top: "-15px", right: "-15px", zIndex: 10, width: "32px", height: "32px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid white" }}>
                        <i className="ri-close-line fw-bold"></i>
                    </button>
                    {zoomedImage && (
                        <img src={zoomedImage} alt="Zoomed Scheme" className="img-fluid rounded shadow-lg"
                            style={{ maxHeight: "80vh", width: "100%", objectFit: "contain", backgroundColor: "#295f48" }} />
                    )}
                </ModalBody>
            </Modal>

            {/* SINGLE DELETE MODAL */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("delete_scheme_confirm")}</h5>
                    {deleteTargetName && <p className="mb-2">{t("about_to_delete")} <strong className="text-danger">{deleteTargetName}</strong>.</p>}
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("cannot_be_undone")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px" }}>
                        {deleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete")}</>}
                    </Button>
                    <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: "90px" }}>{t("close")}</Button>
                </ModalFooter>
            </Modal>

            {/* BULK DELETE MODAL */}
            <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_bulk_delete")}</span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg,#fff0f0,#ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("bulk_delete_confirm", { count: selectedIds.length })}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("bulk_delete_warning", { count: selectedIds.length })}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>
                        {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}</> : <><i className="ri-delete-bin-line me-1"></i>{t("yes_delete_all")}</>}
                    </Button>
                    <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: "90px" }}>{t("close")}</Button>
                </ModalFooter>
            </Modal>
            {/* BACKUP CONFIRM MODAL */}
<Modal isOpen={backupModal} toggle={() => setBackupModal(false)} centered size="sm">
    <ModalHeader toggle={() => setBackupModal(false)} className="border-0 pb-0">
        <span className="text-info fw-bold"><i className="ri-download-cloud-2-line me-2"></i>Confirm Backup</span>
    </ModalHeader>
    <ModalBody className="text-center pt-2 pb-2">
        <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg,#e0f2fe,#bae6fd)", border: "2px solid #7dd3fc", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
            <i className="ri-database-2-line text-info" style={{ fontSize: "30px" }}></i>
        </div>
        <h5 className="fw-bold mb-2">Download Full Backup?</h5>
        {backupTarget && <p className="mb-2">Scheme: <strong className="text-info">{backupTarget.name}</strong></p>}
        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
            Includes management, field masters, agents, sub agents, customers, subscriptions & winners for this scheme.
        </p>
    </ModalBody>
    <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
        <Button color="info" className="text-white" disabled={backingUpId !== null} onClick={handleConfirmedBackup} style={{ minWidth: "130px" }}>
            {backingUpId !== null ? <><Spinner size="sm" className="me-1" />Downloading...</> : <><i className="ri-download-cloud-2-line me-1"></i>Yes, Download</>}
        </Button>
        <Button color="light" onClick={() => setBackupModal(false)} style={{ minWidth: "90px" }}>Cancel</Button>
    </ModalFooter>
</Modal>
        </div>
    );
};

export default SchemeList;
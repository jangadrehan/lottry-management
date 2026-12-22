import React, { useEffect, useState, useCallback, useRef } from "react";
import {
    Spinner, Row, Col, FormGroup, Label, Input, Button,
    Modal, ModalHeader, ModalBody, ModalFooter,
    Card, CardBody, Table, Badge
} from "reactstrap";
import { APIClient, getRoleIds } from "../../helpers/api_helper";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

/* ─────────────── Interfaces ─────────────── */
interface FieldMasterInfo {
    id: number;
    fm_code: string;
    name: string;
    village?: string | null;
    phone?: string | null;
}

interface AgentInfo {
    id: number;
    agent_code: string;
    name: string;
    village?: string | null;
    phone?: string | null;
    field_master?: FieldMasterInfo | null;
}

interface SubAgentDetail {
    id: number;
    sub_agent_code: string;
    name: string;
    phone: string;
    village: string | null;
    photo: string | null;
    commission?: number | null;
    commission_rate?: number | null;
    agent: AgentInfo;
}

interface DepositRow {
    id: number;
    draw_number: number;
    user?: string | null;
    ticket_count: number;
    total_amount: number;
    commission: number;
    net_total: number;
    deposit: number;
    remaining: number;
    advance_balance: number;
    nondh?: string | null;
    payment_date: string;
}

interface SubscriptionRow {
    id: number;
    draw_number: number;
    ticket_count: number;
    total_amount: number;
    commission: number;
    rent: number;
    advance_balance: number;
    own_advance?: number;
    total: number;
    net?: number;
    grand_total?: number;
    deposit: number;
    remaining: number;
    payment_date: string;
    notes: string | null;
    nondh?: string | null;
    user?: string | null;
}

interface LedgerData {
    sub_agent: SubAgentDetail;
    draw_summaries: any[];
    deposits: DepositRow[];
    subscriptions?: SubscriptionRow[];
    lavajam_detail: any[];
    draw_numbers: number[];
    scheme_name: string;
    scheme_id: number;
    scheme_image?: string | null;
    ticket_price: number;
    commission_rate: number;
    commission?: number;
    total_draws: number;
    totals: {
        tickets: number;
        commission: number;
        rent: number;
        amount: number;
        deposit: number;
        remaining: number;
        advance_balance?: number;
    };
    installment_amounts?: number[];
}

interface SchemeOption {
    id: number;
    scheme_name: string;
    total_draws: number;
    is_active?: boolean;
}

const fmt = (v: any): string => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? "0" : n.toLocaleString("en-IN");
};

const num = (v: any): number => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? 0 : n;
};

/* ═══════════════════════════════════════════
   WATERMARK SVG GENERATOR (For Tickets)
═══════════════════════════════════════════ */
const getWatermarkSvgDataUri = () => {
    const text = 'SN HIGHWAY FOOD MALL   ';
    const rowH = 60;
    const rows: string[] = [];
    for (let y = -1000; y < 3000; y += rowH) {
        rows.push(
            `<text x="-1500" y="${y}" font-family="Arial,Helvetica,sans-serif" font-size="30" font-weight="900" fill="#000000" fill-opacity="0.25" letter-spacing="4">${Array(60).fill(text).join('')}</text>`
        );
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="2000" viewBox="0 0 2000 2000"><g transform="rotate(-25 1000 1000)">${rows.join('\n')}</g></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */
const DepositSubscription: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const { subAgentId } = useParams<{ subAgentId: string }>();
    const [data, setData] = useState<LedgerData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Search bar state
    const [searchCode, setSearchCode] = useState("");

    const [schemes, setSchemes] = useState<SchemeOption[]>([]);
    const schemesRef = useRef<SchemeOption[]>([]);
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | null>(null);
    const [schemesLoading, setSchemesLoading] = useState(true);

    const [calcMultipliers, setCalcMultipliers] = useState<number[]>([]);
    const [deleteModal, setDeleteModal] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
    const [selectedDraw, setSelectedDraw] = useState<number>(1);
    const [jamaCash, setJamaCash] = useState("");
    const [jamaOnline, setJamaOnline] = useState("");
    const [nondh, setNondh] = useState("");
    const [submitLoading, setSubmitLoading] = useState(false);
    const [customTicketValue, setCustomTicketValue] = useState("");

    const [calcValuesByScheme, setCalcValuesByScheme] = useState<Record<number, Record<number, string>>>({});
    const calcValues = selectedSchemeId ? (calcValuesByScheme[selectedSchemeId] || {}) : {};

    const [selectedDraws, setSelectedDraws] = useState<Set<number>>(new Set());
    const [noteValues, setNoteValues] = useState<Record<number, string>>({});
    const [nondhValues, setNondhValues] = useState<Record<number, string>>({});
    const [deleteSubModal, setDeleteSubModal] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });

    const isReadOnlyUser = React.useMemo(() => {
        const r = getRoleIds();
        return r.some(id => [4, 5, 6].includes(id));
    }, []);

    // ✅ State for Dynamic Deposit Message
    const [depositMessage, setDepositMessage] = useState<string>("");

    // ── All hooks must be called unconditionally before any early return ──

    // ✅ Fetch Dynamic "Deposit Message"
    useEffect(() => {
        const fetchDepositMessage = async () => {
            try {
                const res: any = await api.get("/api/messages");
                const msgs = res?.data?.data || res?.data || [];
                // Filter the array for the exact target_group name we created
                const targetMsg = msgs.find((m: any) => m.target_group === "Deposit Message");
                if (targetMsg && targetMsg.message) {
                    setDepositMessage(targetMsg.message);
                }
            } catch (err) {
                console.warn("Could not load dynamic deposit message:", err);
            }
        };
        fetchDepositMessage();
    }, []);

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res = await api.get("/api/admin/schemes");
                const list: SchemeOption[] = res?.data?.data ?? res?.data ?? [];

                schemesRef.current = list;
                setSchemes(list);

                const queryParams = new URLSearchParams(location.search);
                const urlSchemeId = queryParams.get("scheme_id");

                if (urlSchemeId) {
                    setSelectedSchemeId(Number(urlSchemeId));
                } else if (list.length > 0) {
                    const active = list.find((s) => s.is_active === true);
                    setSelectedSchemeId(active ? active.id : list[0].id);
                }
            } catch (err) {
                console.error("Failed to fetch schemes:", err);
                toast.error(t("failed_to_fetch_schemes") || "Could not load schemes");
            } finally {
                setSchemesLoading(false);
            }
        };
        fetchSchemes();
    }, [t, location.search]);

    const fetchLedger = useCallback(async (isRefresh = false) => {
        if (!subAgentId || !selectedSchemeId) return;
        try {
            if (isRefresh) setRefreshing(true);
            else setLoading(true);

            const [res, ledgerRes]: any = await Promise.all([
                api.get(`/api/admin/subscriptions/deposit/${subAgentId}?scheme_id=${selectedSchemeId}`),
                api.get(`/api/admin/subscriptions/ledger/${subAgentId}?scheme_id=${selectedSchemeId}`).catch(() => null)
            ]);
            const d: LedgerData = res?.data?.data ?? res?.data ?? res;
            const ledgerD = ledgerRes?.data?.data ?? ledgerRes?.data ?? ledgerRes;

            d.draw_numbers = d.draw_numbers ?? [];
            d.draw_summaries = d.draw_summaries ?? [];
            d.deposits = d.deposits ?? [];
            d.subscriptions = ledgerD?.subscriptions ?? ledgerD?.installments ?? [];
            d.lavajam_detail = d.lavajam_detail ?? [];
            d.scheme_id = d.scheme_id ?? selectedSchemeId ?? 0;
            d.scheme_name = d.scheme_name ?? schemesRef.current.find(s => s.id === selectedSchemeId)?.scheme_name ?? "";
            d.scheme_image = d.scheme_image ?? null;

            setData(d);
            setSearchCode(""); // Reset search bar after a successful load

            const nondhMap: Record<number, string> = {};
            const noteMap: Record<number, string> = {};
            (d.subscriptions || []).forEach((s: any) => {
                if (s.nondh) nondhMap[s.id] = s.nondh;
                if (s.notes) noteMap[s.id] = s.notes;
            });
            setNondhValues(nondhMap);
            setNoteValues(noteMap);

            if (!isRefresh && d.draw_numbers.length > 0) {
                setSelectedDraw(d.draw_numbers[0]);
            }

            let multi: number[] = [];
            let rawInstallments = d.installment_amounts;

            if (!rawInstallments || rawInstallments.length === 0) {
                try {
                    const ir: any = await api.get(
                        `/api/admin/schemes/${selectedSchemeId}/installment-amounts`
                    );
                    rawInstallments = ir?.data?.installment_amounts ?? ir?.installment_amounts ?? [];
                } catch {
                    console.warn("No installment-amounts endpoint, falling back to ticket_price.");
                }
            }

            if (Array.isArray(rawInstallments) && rawInstallments.length > 0) {
                multi = rawInstallments.map((inst: any) => {
                    let val = 0;
                    if (typeof inst === "object" && inst !== null) {
                        val = Number(inst.amount ?? inst.price ?? d.ticket_price ?? 0);
                    } else {
                        val = Number(inst);
                    }
                    return isNaN(val) ? 0 : val;
                });
            } else {
                multi = Array(d.draw_numbers.length).fill(Number(d.ticket_price) || 0);
            }

            const len = d.draw_numbers.length;
            const defaultPrice = Number(d.ticket_price) || 0;
            if (multi.length < len) multi = [...multi, ...Array(len - multi.length).fill(defaultPrice)];
            else if (multi.length > len) multi = multi.slice(0, len);
            if (multi.every((v) => v === 0)) multi = Array(len).fill(Number(d.ticket_price) || 1000);

            setCalcMultipliers(multi);
        } catch (err) {
            console.error("Ledger fetch error:", err);
            toast.error(t("failed_to_load_deposit_data") || "Failed to load deposit data.");
            if (!isRefresh) navigate("/subscriptions");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [subAgentId, selectedSchemeId, navigate, t]);

    useEffect(() => {
        if (selectedSchemeId) fetchLedger(false);
    }, [selectedSchemeId, fetchLedger]);

    useEffect(() => {
        setJamaCash("");
        setJamaOnline("");
        setNondh("");
    }, [selectedSchemeId]);

    // Function to handle the search trigger
    const handleSearch = () => {
        if (searchCode.trim()) {
            navigate(`/subscriptions/deposit/${searchCode.trim()}${selectedSchemeId ? `?scheme_id=${selectedSchemeId}` : ''}`);
        }
    };

    const handleCalcChange = (index: number, val: string) => {
        if (!selectedSchemeId) return;
        setCalcValuesByScheme(prev => ({
            ...prev,
            [selectedSchemeId]: {
                ...(prev[selectedSchemeId] || {}),
                [index]: val
            }
        }));
        const drawNumber = data?.draw_numbers[index];
        if (drawNumber && val && Number(val) > 0) {
            setSelectedDraw(drawNumber);
        }
    };

    const toggleDrawSelection = (drawNumber: number) => {
        setSelectedDraws(prev => {
            const newSet = new Set(prev);
            if (newSet.has(drawNumber)) {
                newSet.delete(drawNumber);
            } else {
                newSet.add(drawNumber);
            }
            return newSet;
        });
    };

    const selectAllCheckboxes = () => {
        if (data) {
            const drawNumbers = data.draw_numbers ?? [];
            setSelectedDraws(new Set(drawNumbers));
        }
    };

    const deselectAllDraws = () => {
        setSelectedDraws(new Set());
    };

    const handleSelectAllDraws = (value: number) => {
        if (!selectedSchemeId || !data) return;
        const newCalcValues: Record<number, string> = {};
        data.draw_numbers.forEach((_, i) => {
            newCalcValues[i] = String(value);
        });
        setCalcValuesByScheme(prev => ({
            ...prev,
            [selectedSchemeId]: newCalcValues
        }));
        selectAllCheckboxes();
        if (data.draw_numbers.length > 0) {
            setSelectedDraw(data.draw_numbers[0]);
        }
    };

    const handleSaveNondh = async (id: number) => {
        try {
            await api.create(`/api/admin/subscriptions/${id}/nondh`, {
                nondh: nondhValues[id] ?? "",
                notes: noteValues[id] ?? "",
            });

            const nondhText = nondhValues[id];
            const noteText = noteValues[id];

            if (nondhText || noteText) {
                toast.success(
                    <div style={{ lineHeight: "1.6" }}>
                        <div style={{ fontWeight: "bold", marginBottom: "6px", fontSize: "14px" }}>✅ Saved Successfully!</div>
                        {nondhText && (
                            <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderRadius: "6px", padding: "6px 10px", marginBottom: "4px", fontSize: "13px" }}>
                                📝 <strong>Nondh:</strong> {nondhText}
                            </div>
                        )}
                        {noteText && (
                            <div style={{ background: "#eff6ff", border: "1px solid #93c5fd", borderRadius: "6px", padding: "6px 10px", fontSize: "13px" }}>
                                📃 <strong>Note:</strong> {noteText}
                            </div>
                        )}
                    </div>,
                    { autoClose: 5000 }
                );
            } else {
                toast.success("Saved successfully! ✅");
            }
        } catch {
            toast.error("Save failed.");
        }
    };

    const handleDeleteSubClick = (id: number) => { setDeleteSubModal({ open: true, id }); };
    
    const confirmDeleteSub = async () => {
        if (!deleteSubModal.id) return;
        try {
            await (api as any).delete(`/api/admin/subscriptions/${deleteSubModal.id}`);
            toast.success("Deleted successfully.");
            fetchLedger(true);
        } catch { toast.error("Delete failed."); }
        finally { setDeleteSubModal({ open: false, id: null }); }
    };

    // ── Early return AFTER all hooks ──
    if (loading || schemesLoading) {
        return (
            <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
                <Spinner color="success" style={{ width: "3rem", height: "3rem" }} />
                <p className="mt-3 text-body-secondary fw-bold fs-5">{t("loading")}</p>
            </div>
        );
    }

    if (!data) return null;

    const sa = data.sub_agent;
    const drawNumbers = data.draw_numbers ?? [];
    const depositsRaw = data.deposits ?? [];
    const rawSubs = (data.subscriptions ?? []).filter((s: any) => num(s.total_amount) > 0 || num(s.deposit) > 0);
    const visibleDeposits = depositsRaw.filter((d: any) => num(d.total_amount) > 0 || num(d.deposit) > 0);

    // ── Compute Previous Pending carry-forward for Final Ledger ──
    // For each row, "Previous Pending" = cumulative remaining from all prior draws.
    // Then recalculate: Total = (total_amount - commission - rent) + prev_pending
    //                   Remaining = Total - deposit
    const computeSubsWithPending = (rows: any[]): SubscriptionRow[] => {
        if (rows.length === 0) return rows;
        const enriched: SubscriptionRow[] = [];

        // Sort by draw_number first, then by id for stable ordering within same draw
        const sorted = [...rows].sort((a: any, b: any) => {
            if (a.draw_number !== b.draw_number) return a.draw_number - b.draw_number;
            return a.id - b.id;
        });

        // Group by draw_number
        const drawGroups: Map<number, any[]> = new Map();
        sorted.forEach((row: any) => {
            if (!drawGroups.has(row.draw_number)) drawGroups.set(row.draw_number, []);
            drawGroups.get(row.draw_number)!.push(row);
        });

        // Previous pending = sum of earlier draws' REAL outstanding remaining
        // (the backend clears covered pending for good when extra is paid, so
        // no display-netting is needed anymore)
        let pendingSoFar = 0;

        drawGroups.forEach((drawRows) => {
            const prevPending = Math.max(0, pendingSoFar);
            let drawRemainingSoFar = prevPending;

            drawRows.forEach((row: any, idx: number) => {
                // Only the first row of each draw gets the previous pending
                const rowPrevPending = idx === 0 ? prevPending : 0;
                // Notebook flow: ઓરડા − કમીશન = ટોટલ; + આગળની બાકી = grand ટોટલ
                const net = num(row.total_amount) - num(row.commission) - num(row.rent);
                const grandTotal = net + rowPrevPending;

                // This row's own advance credit (unused extra kept here or excess over grand total)
                const excessOverGrand = Math.max(0, num(row.deposit) - grandTotal);
                const ownAdvance = Math.max(num(row.advance_balance), excessOverGrand);

                // Carry forward pending logic:
                // Previous pending carried over that was not paid off in this draw's deposit
                const excessDeposit = Math.max(0, num(row.deposit) - net);
                const unpaidPrevPending = Math.max(0, rowPrevPending - excessDeposit);
                const rowRemaining = Math.max(0, num(row.remaining)) + unpaidPrevPending;

                enriched.push({
                    ...row,
                    advance_balance: rowPrevPending,
                    own_advance: ownAdvance,
                    total: net,
                    net,
                    grand_total: grandTotal,
                    remaining: rowRemaining,
                });

                drawRemainingSoFar = rowRemaining;
            });

            pendingSoFar = drawRemainingSoFar;
        });

        return enriched;
    };
    const subs = computeSubsWithPending(rawSubs);

    /* ══════════════════════════════════════════
       Calculator logic & Math
    ═══════════════════════════════════════════ */
    // Commission is SCHEME-wise (the scheme's SUB AGENT COMM. field) — the same
    // rate the backend saves with. Sub-agent-level rates must NOT override it.
    const commissionRate = num(data.commission_rate ?? 0);

    const selectedDrawNumbers = drawNumbers.filter(dn => selectedDraws.has(dn));

    const getCalcTotal = (): number => {
        let t = 0;
        selectedDrawNumbers.forEach((dn) => {
            const i = drawNumbers.indexOf(dn);
            t += (Number(calcValues[i]) || 0) * (calcMultipliers[i] || 0);
        });
        return t;
    };

    const totalCalcTickets = selectedDrawNumbers.reduce((sum, dn) => {
        const i = drawNumbers.indexOf(dn);
        return sum + (Number(calcValues[i]) || 0);
    }, 0);

    const totalGross = getCalcTotal();
    const totalCommission = totalCalcTickets * commissionRate;
    const grandTotalForAllDraws = totalGross - totalCommission;
    const previousPending = num(data.totals?.remaining ?? 0);
    const currentAdvanceBalance = num(data.totals?.advance_balance ?? 0);
    const totalToPay = previousPending + grandTotalForAllDraws;
    const amountToPayNow = Math.max(0, totalToPay - currentAdvanceBalance);
    const jamaCashNum = Number(jamaCash) || 0;
    const jamaOnlineNum = Number(jamaOnline) || 0;
    const totalJama = jamaCashNum + jamaOnlineNum;
    const newRemaining = Math.max(0, amountToPayNow - totalJama);

    const handleDeleteDeposit = async () => {
        if (!deleteModal.id) return;
        try {
            await (api as any).delete(`/api/admin/subscriptions/deposit-entry/${deleteModal.id}`);
            toast.success("Deposit entry deleted.");
            setDeleteModal({ open: false, id: null });
            await fetchLedger(true);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Delete failed.");
            setDeleteModal({ open: false, id: null });
        }
    };

    const handleSubmit = async () => {
        if (!jamaCashNum && !jamaOnlineNum) {
            toast.error(t("enter_at_least_one_payment_amount") || "Enter at least one payment amount.");
            return;
        }

        const drawNumbersToSubmit: number[] = [];
        const ticketCountsToSubmit: number[] = [];

        selectedDrawNumbers.forEach((dn) => {
            const i = drawNumbers.indexOf(dn);
            const qty = Number(calcValues[i]) || 0;
            if (qty > 0) {
                drawNumbersToSubmit.push(dn);
                ticketCountsToSubmit.push(qty);
            }
        });

        if (drawNumbersToSubmit.length === 0 && previousPending <= 0) {
            toast.error(t("enter_ticket_counts_for_selected_draws") || "Enter ticket counts for at least one selected draw.");
            return;
        }

        let netForSubmittedDraws = 0;
        drawNumbersToSubmit.forEach((dn, index) => {
            const i = drawNumbers.indexOf(dn);
            const qty = ticketCountsToSubmit[index] || 0;
            const price = calcMultipliers[i] || 0;
            const gross = qty * price;
            const comm = qty * commissionRate;
            netForSubmittedDraws += (gross - comm);
        });

        try {
            setSubmitLoading(true);
            await api.create("/api/admin/subscriptions/deposit-payment", {
                sub_agent_id: data.sub_agent.id,
                draw_numbers: drawNumbersToSubmit,
                ticket_counts: ticketCountsToSubmit,
                cash_amount: jamaCashNum,
                online_amount: jamaOnlineNum,
                nondh: nondh.trim(),
                scheme_id: selectedSchemeId
            });

            toast.success(t("payment_submitted") || "Payment submitted 🎉");

            setSelectedDraws(prev => {
                const newSet = new Set(prev);
                drawNumbersToSubmit.forEach(dn => newSet.delete(dn));
                return newSet;
            });

            setJamaCash("");
            setJamaOnline("");
            setNondh("");
            await fetchLedger(true);
        } catch (err: any) {
            toast.error(err.response?.data?.message || t("submit_failed") || "Submit failed.");
        } finally {
            setSubmitLoading(false);
        }
    };

    /* ── PRINT ── */
    const handlePrint = () => {
        if (!data) return;
        const sa = data.sub_agent;

        const selectedDrawNumbersPrint = drawNumbers.filter(dn => selectedDraws.has(dn));
        let calcRows = "";
        selectedDrawNumbersPrint.forEach((dn) => {
            const i = drawNumbers.indexOf(dn);
            const mult = calcMultipliers[i] || 0;
            const val = Number(calcValues[i]) || 0;
            const res = val * mult;
            calcRows += `
                <td style="border:1px solid #000;padding:2px 5px;font-size:9px;text-align:center;white-space:nowrap;">
                    <div>${val}*${mult}=${res}</div>
                    <div style="font-size:8px;color:#555;">${dn}</div>
                </td>`;
        });

        const depositRows = depositsRaw.map((row, i) => `
            <tr>
                <td style="border:1px solid #000;padding:2px 3px;text-align:center;">${i + 1}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:center;">${sa.sub_agent_code}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:left;">${sa.name}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:center;">${row.draw_number}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:center;">${row.user ?? ""}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:center;">${row.ticket_count}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:right;">₹${fmt(row.total_amount)}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:right;">
                    <div style="font-weight:bold;">₹${fmt(row.commission)}</div>
                    <div style="font-size:7px;color:#444;">(₹${commissionRate}×${row.ticket_count})</div>
                </td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:right;">₹${fmt(row.advance_balance)}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:right;">₹${fmt(row.net_total)}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:right;color:#28a745;">₹${fmt(row.deposit)}</td>
                <td style="border:1px solid #000;padding:2px 3px;text-align:right;color:#dc3545;">₹${fmt(row.remaining)}</td>
                <td style="border:1px solid #000;padding:2px 3px;">${row.nondh ?? ""}</td>
                <td style="border:1px solid #000;padding:2px 3px;font-size:7.5px;">${row.payment_date ? new Date(row.payment_date).toLocaleDateString("en-IN") : "—"}</td>
            </tr>
        `).join("");

        const photoHtml = sa.photo
            ? `<img src="${STORAGE_URL}/${sa.photo}" style="width:75px;height:80px;object-fit:cover;border:1.5px solid #666;display:block;margin:auto;border-radius:50%;"/>`
            : `<div style="width:70px;height:70px;border-radius:50%;background:#ccc;border:1.5px solid #666;display:flex;align-items:center;justify-content:center;margin:auto;font-size:26px;font-weight:bold;color:#444;">${sa.name.charAt(0).toUpperCase()}</div>`;

        const schemeImage = data.scheme_image;

        const win = window.open("", "_blank");
        if (!win) return;

        win.document.write(`<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<title>Deposit Ledger — ${sa.sub_agent_code}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
<style>
    /* ── Print: A4 Landscape, fit 1 page ── */
/* ── Print: force portrait paper, rotate content to landscape ── */
@page {
        size: A4 portrait;
        margin: 0;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
        width: 100%;
        margin: 0;
    }
    body {
        font-family: 'Noto Sans Gujarati', Arial, sans-serif;
        font-size: 10px;
        color: #000;
        background: #fff;
        padding: 6mm 8mm 6mm 8mm;  /* top right bottom left */
    }

    /* ── Watermarks ── */
    .watermark-center { position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); z-index:0; pointer-events:none; text-align:center; }
    .watermark-center img { width:600px; opacity:0.07; mix-blend-mode:multiply; display:block; }
    .watermark-lines { position:fixed; top:-30%; left:-20%; width:140%; height:160%; z-index:0; pointer-events:none; overflow:hidden; transform:rotate(-28deg); }
    .wm-line { display:flex; gap:0; padding:5px 0; white-space:nowrap; }
    .wm-line span { font-size:8px; font-weight:800; letter-spacing:2px; color:#000; opacity:0.04; text-transform:uppercase; font-family:Arial,sans-serif; }

    /* ── Page ── */
.ledger-page, .ml-tbl, .outer-box { position:relative; z-index:1; }
    .ledger-page {
        background-size: 100% 100%;
        background-position: top center;
        background-repeat: no-repeat;
        width: 100%;
        min-height: 100%;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .outer-box { border:1.5px solid #000; margin-bottom:5px; background: transparent; }

    /* ── Header Grid ── */
    .hdr-grid { display:grid; grid-template-columns:1fr 90px 1fr; border-bottom:1.5px solid #000; }
    .hdr-col { padding:4px 6px; }
    .hdr-col + .hdr-col { border-left:1.5px solid #000; }
    .info-row { display:flex; gap:3px; margin-bottom:1px; align-items:baseline; }
    .info-lbl { color:#333; font-size:8px; white-space:nowrap; min-width:90px; }
    .info-val { font-weight:700; font-size:9px; }
    .info-val.big { font-size:15px; font-weight:900; line-height:1; }
    .info-val.lg  { font-size:12px; font-weight:900; }
    .inner-divider { border-top:1px solid #000; margin:3px 0; }
    .photo-col { display:flex; align-items:center; justify-content:center; padding:4px; }
    .right-col { display:flex; flex-direction:column; }
    .right-top { display:flex; justify-content:center; align-items:center; padding:4px 6px; border-bottom:1px solid #000; }
    .right-bottom { padding:4px 6px; flex:1; }

    /* ── Badges ── */
    .mega-badge { background:#111; color:#fff; border:2px solid #888; border-radius:4px; padding:3px 8px; text-align:center; font-weight:900; line-height:1.2; min-width:70px; }
    .mega-badge .mb-sp   { font-size:6px; letter-spacing:2px; text-transform:uppercase; }
    .mega-badge .mb-mega { font-size:12px; font-weight:900; }
    .mega-badge .mb-num  { display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; border-radius:50%; background:#fff; color:#111; font-size:12px; font-weight:900; margin:1px auto; }
    .mega-badge .mb-offer { font-size:7px; letter-spacing:2px; }

    /* ── Calculator ── */
    .calc-section { border-top:1.5px solid #000; }
    .calc-tbl { width:100%; border-collapse:collapse; }
    .calc-tbl td { border-right:1px solid #000; padding:2px 4px; font-size:11px; text-align:center; white-space:nowrap; }
    .calc-tbl td:last-child { border-right:none; }
    .gr-line { display:flex; justify-content:space-between; font-weight:bold; font-size:12px; padding:2px 6px; border-top:1px solid #000; }

    /* ── Deposit Table ── */
    .ml-title { text-align:center; font-size:16px; font-weight:900; margin:4px 0 3px; text-decoration:underline; }
  .ml-tbl { width:100%; border-collapse:collapse; border:1.5px solid #000; font-size:14px; }
    .ml-tbl th { background: rgba(240, 240, 240, 0.5); border:1px solid #000; padding:4px 5px; font-size:13px; text-align:center; font-weight:700; }
    .ml-tbl td { border:1px solid #000; padding:4px 5px; font-size:14px; }
    .notice-red { color:#c00; font-size:11px; font-weight:bold; margin-top:5px; line-height:1.4; text-align:justify; }
    .sig-box { float:right; border:1.5px solid #000; width:160px; height:40px; padding:4px 8px; margin-top:4px; text-align:center; }

    @media print {
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
</style>
</head><body>

    <div class="ledger-page">
        <div class="outer-box">
            <div class="hdr-grid">
                <div class="hdr-col">
                    <div class="info-row"><span class="info-lbl">${t("sub_agent_code")} :</span><span class="info-val big">${sa.sub_agent_code}</span></div>
                    <div class="info-row"><span class="info-lbl">${t("sub_agent_name")} :</span><span class="info-val">${sa.name}</span></div>
                    <div class="info-row"><span class="info-lbl">${t("village")} :</span><span class="info-val">${sa.village || "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">${t("phone")} :</span><span class="info-val">${sa.phone || "—"}</span></div>
                    <div class="inner-divider"></div>
                    <div class="info-row"><span class="info-lbl">${t("main_agent_code")} :</span><span class="info-val lg">${sa.agent?.agent_code ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">${t("main_agent_name")} :</span><span class="info-val">${sa.agent?.name ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">${t("village")} :</span><span class="info-val">${sa.agent?.village ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">${t("phone")} :</span><span class="info-val">${sa.agent?.phone ?? "—"}</span></div>
                </div>
                <div class="photo-col">${photoHtml}</div>
             <div class="right-col">
                    <div class="right-top">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <span style="font-size:13px;font-weight:700;color:#000;">ઓફર -</span>
                            <span style="font-size:24px;font-weight:900;color:#000;line-height:1;">${data?.scheme_name ?? "—"}</span>
                        </div>
                    </div>
                    <div class="right-bottom">
                        <div class="info-row"><span class="info-lbl">${t("field_master_code")} :</span><span class="info-val lg">${sa.agent?.field_master?.fm_code ?? sa.agent?.agent_code ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">ઓફર નામ :</span><span class="info-val">${data?.scheme_name ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">${t("field_master_name")} :</span><span class="info-val">${sa.agent?.field_master?.name ?? sa.agent?.name ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">${t("village")} :</span><span class="info-val">${sa.agent?.field_master?.village ?? sa.agent?.village ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">${t("phone")} :</span><span class="info-val">${sa.agent?.field_master?.phone ?? sa.agent?.phone ?? "—"}</span></div>
                    </div>
                </div>
            </div>
            <div class="calc-section">
                <table class="calc-tbl"><tr>${calcRows}</tr></table>
                <div class="gr-line">
                    <div>${t("gift_round_numbers")} ${selectedDrawNumbersPrint.join(", ")}</div>
                    <div>${t("total_deposit_amount")} = ₹${fmt(totalJama)}</div>
                </div>
            </div>
        </div>

        <div class="ml-title">${t("deposit_history")}</div>
        <table class="ml-tbl">
            <thead>
                <tr>
                    <th style="width:22px;">${t("no")}</th>
                    <th style="width:58px;">${t("sub_agent_code")}</th>
                    <th style="text-align:left;padding-left:4px;min-width:100px;">${t("name")}</th>
                    <th style="width:30px;">${t("draw")}</th>
                    <th style="width:40px;">${t("user")}</th>
                    <th style="width:35px;">${t("ticket")}</th>
                    <th style="width:50px;">${t("gross")}</th>
                    <th style="width:65px;">
                        ${t("commission")}<br/>
                        <span style="font-size:7px;font-weight:normal;color:#444;">(₹${commissionRate}/${t("ticket")})</span>
                    </th>
                    <th style="width:50px;">${t("advance")}</th>
                    <th style="width:50px;">${t("net")}</th>
                    <th style="width:50px;color:#28a745;">${t("deposit")}</th>
                    <th style="width:50px;color:#dc3545;">${t("remaining")}</th>
                    <th style="width:70px;">${t("note")}</th>
                    <th style="width:55px;">${t("date")}</th>
                </tr>
            </thead>
            <tbody>
                ${depositRows}
            </tbody>
            <tfoot style="border-top:2px solid #000;background:#f8f9fa;">
                <tr style="font-weight:bold;">
                    <td colspan="10" style="text-align:right;padding-right:6px;font-size:14px;">${t("total")}</td>
                    <td style="text-align:center;color:#28a745;font-size:14px;">₹${fmt(depositsRaw.reduce((sum, r) => sum + r.deposit, 0))}</td>
                    <td colspan="3"></td>
                </tr>
            </tfoot>
        </table>

        <div class="notice-red">
            <strong>${t("important_notice")} :</strong> <span style="white-space: pre-wrap; font-weight: normal;">${depositMessage}</span>
        </div>
        <div class="sig-box">
            <div style="font-weight:bold;font-size:10px;margin-bottom:10px;">${t("agent_signature")}</div>
            <div style="text-align:left;font-weight:bold;font-size:9px;">${t("date")} :</div>
        </div>
        <div style="clear:both;"></div>
    </div>

    <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);};</script>
</body></html>`);
        win.document.close();
    };

    const isAllDrawsSelected = selectedDraws.size === drawNumbers.length;
    const activeSchemeInDropdown = schemesRef.current.find(s => s.id === selectedSchemeId);

    return (
        <div className="bg-body-secondary" style={{ minHeight: "100vh", padding: "85px 20px 40px 20px" }}>
            <div style={{ maxWidth: "1700px", margin: "0 auto" }}>
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-body">
                    <CardBody className="p-4 p-lg-5">

                        {/* HEADER */}
                        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center mb-4 pb-3 border-bottom gap-3">
                            <div className="d-flex align-items-center gap-3">
                                <h4 className="mb-0 fw-bold text-body" style={{ fontSize: "22px" }}>
                                    {t("gift_round_number")}: {selectedDraw} {t("deposit_amount")}
                                </h4>
                                <Badge color="success" pill className="px-3 py-1 fs-6 shadow-sm">
                                    x {totalCalcTickets} {t("jama")} = {totalJama}
                                </Badge>
                            </div>
                            <div className="d-flex align-items-center gap-3 flex-wrap">

                                {/* ✅ SEARCH BAR */}
                                <div className="d-flex align-items-center gap-2">
                                    <Input
                                        type="text"
                                        placeholder="Search Sub Agent Code..."
                                        value={searchCode}
                                        onChange={(e) => setSearchCode(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                        className="fw-bold border-secondary-subtle bg-body shadow-sm"
                                        style={{ width: "200px", fontSize: "14px" }}
                                    />
                                    <Button color="primary" onClick={handleSearch} className="fw-bold shadow-sm px-3">
                                        <i className="ri-search-line"></i>
                                    </Button>
                                </div>

                                {/* SCHEME DROPDOWN */}
                                <div className="d-flex align-items-center gap-2">
                                    <Label className="fw-bold text-body-secondary small text-uppercase mb-0" style={{ fontSize: "12px" }}>{t("scheme")}:</Label>
                                    <div className="position-relative">
                                        <Input
                                            type="select"
                                            value={selectedSchemeId || ""}
                                            onChange={(e) => setSelectedSchemeId(Number(e.target.value))}
                                            className="fw-bold border-secondary-subtle bg-body shadow-sm"
                                            style={{ minWidth: "190px", fontSize: "14px", paddingRight: activeSchemeInDropdown?.is_active ? "60px" : undefined }}
                                        >
                                            {schemes.map(s => (
                                                <option key={s.id} value={s.id}>
                                                    {s.is_active ? "✅ " : ""}{s.scheme_name}
                                                </option>
                                            ))}
                                        </Input>
                                        {activeSchemeInDropdown?.is_active && (
                                            <span
                                                className="position-absolute top-50 translate-middle-y badge bg-success shadow-sm"
                                                style={{ right: "28px", fontSize: "9px", pointerEvents: "none", letterSpacing: "0.5px" }}
                                            >
                                                ACTIVE
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <Button color="success" onClick={handleSubmit} disabled={submitLoading || refreshing} className="fw-bold shadow-sm px-4">
                                    {submitLoading ? <Spinner size="sm" /> : t("submit")}
                                </Button>
                                <Button outline color="secondary" onClick={handlePrint} className="fw-medium border-secondary-subtle bg-body shadow-sm d-flex align-items-center gap-2">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="6 9 6 2 18 2 18 9" />
                                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                        <rect x="6" y="14" width="12" height="8" />
                                    </svg>
                                    {t("print")}
                                </Button>
                                <Button outline color="secondary" className="bg-body shadow-sm fw-medium border-secondary-subtle" onClick={() => navigate("/subscriptions")}>{t("back")}</Button>
                            </div>
                        </div>

                        {/* ✅ HIERARCHY INFO BAR */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 p-3 bg-light border rounded-3 shadow-sm">
                            <div className="d-flex flex-wrap gap-4" style={{ fontSize: "14px" }}>
                                <div>
                                    <span className="text-muted fw-bold me-1">FM:</span>
                                    <span className="text-success fw-bold">{sa.agent?.field_master?.fm_code ?? "—"}</span>
                                    <span className="text-body-secondary ms-1">({sa.agent?.field_master?.name ?? "—"})</span>
                                </div>
                                <div className="border-start border-secondary-subtle ps-4">
                                    <span className="text-muted fw-bold me-1">Main Agent:</span>
                                    <span className="text-info fw-bold">{sa.agent?.agent_code ?? "—"}</span>
                                    <span className="text-body-secondary ms-1">({sa.agent?.name ?? "—"})</span>
                                </div>
                                <div className="border-start border-secondary-subtle ps-4">
                                    <span className="text-muted fw-bold me-1">Sub Agent:</span>
                                    <span className="text-primary fw-bold">{sa.sub_agent_code}</span>
                                    <span className="text-body-secondary ms-1">({sa.name})</span>
                                </div>
                            </div>
                        </div>

                        {/* ✅ DYNAMIC MESSAGE BANNER */}
                        {depositMessage && (
                            <div className="alert alert-info d-flex align-items-center mb-4 shadow-sm border-0 border-start border-info border-4 rounded-3" role="alert">
                                <i className="ri-information-line fs-4 me-3 text-info"></i>
                                <div>
                                    <h6 className="alert-heading fw-bold mb-1">{t("important_notice") || "Important Notice"}</h6>
                                    <p className="mb-0 text-body-secondary small" style={{ whiteSpace: "pre-wrap" }}>
                                        {depositMessage}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* CALCULATOR WITH CHECKBOXES */}
                        <div className="d-flex justify-content-center mb-5">
                            <div style={{ maxWidth: '900px', width: '100%' }}>
                                {/* Select All Controls */}
                                <div className="d-flex justify-content-center mb-3">
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <span className="fw-bold text-body-secondary small me-2">{t("select_all")}:</span>
                                        <Button color="primary" size="sm" onClick={() => handleSelectAllDraws(1)}>
                                            {t("one_ticket_each")}
                                        </Button>
                                        <Button color="success" size="sm" onClick={() => handleSelectAllDraws(10)}>
                                            {t("ten_tickets_each")}
                                        </Button>
                                        <Button color="outline-primary" size="sm" onClick={selectAllCheckboxes}>
                                            ☑ {t("select_all_boxes")}
                                        </Button>
                                        <div className="d-flex align-items-center gap-2">
                                            <Input
                                                type="number"
                                                placeholder={t("custom")}
                                                style={{ width: '80px', height: '31px' }}
                                                value={customTicketValue}
                                                onChange={(e) => setCustomTicketValue(e.target.value)}
                                                onBlur={(e) => {
                                                    const val = Number(e.target.value);
                                                    if (val > 0) handleSelectAllDraws(val);
                                                }}
                                            />
                                            <small className="text-body-secondary">{t("tickets")}</small>
                                        </div>
                                        <Button color="outline-secondary" size="sm" onClick={deselectAllDraws}>
                                            {t("deselect_all")}
                                        </Button>
                                    </div>
                                </div>

                                {/* Calculator Table */}
                                <div className="table-responsive w-100 shadow-sm rounded-3 border">
                                    <Table size="sm" className="align-middle text-center mb-0 text-body">
                                        <thead>
                                            <tr>
                                                <th style={{ width: "40px" }}>{t("select")}</th>
                                                <th style={{ width: "25%" }}>{t("draw")}</th>
                                                <th style={{ width: "25%" }}>{t("tickets")}</th>
                                                <th style={{ width: "25%" }}>{t("price")}</th>
                                                <th style={{ width: "25%" }}>{t("total")}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {drawNumbers.map((dn, i) => {
                                                const mult = calcMultipliers[i] || 0;
                                                const val = Number(calcValues[i]) || 0;
                                                const result = val * mult;
                                                const isSelected = selectedDraws.has(dn);
                                                return (
                                                    <tr
                                                        key={dn}
                                                        style={{
                                                            cursor: "pointer",
                                                            backgroundColor: isSelected ? "rgba(255, 255, 0, 0.25)" : "transparent",
                                                        }}
                                                    >
                                                        <td className="text-center">
                                                            <Input
                                                                type="checkbox"
                                                                checked={isSelected}
                                                                onChange={() => toggleDrawSelection(dn)}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                        </td>
                                                        <td className="fw-bold text-end pe-4 text-body border-end" onClick={() => setSelectedDraw(dn)}>
                                                            {t("gift_round_number")} {dn}
                                                        </td>
                                                        <td className="px-3">
                                                            <Input
                                                                type="number"
                                                                bsSize="sm"
                                                                className="shadow-none border-secondary-subtle"
                                                                value={calcValues[i] || ""}
                                                                onChange={(e) => handleCalcChange(i, e.target.value)}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                        </td>
                                                        <td className="text-body-secondary border-start border-end">
                                                            *{mult}
                                                            {mult === 0 && <span className="text-danger small ms-1">(⚠️ 0)</span>}
                                                        </td>
                                                        <td className="bg-body-tertiary">
                                                            <Input
                                                                disabled
                                                                value={result || ""}
                                                                bsSize="sm"
                                                                className="bg-transparent border-0 fw-bold text-center text-body"
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                            <tr className="bg-body-tertiary border-top border-2">
                                                <td colSpan={3} className="text-center fw-bold py-3 text-body">=</td>
                                                <td colSpan={2} className="text-end fw-bold pe-4 text-primary fs-5">
                                                    <Input
                                                        disabled
                                                        value={getCalcTotal() || ""}
                                                        className="bg-transparent border-0 fw-bold text-end text-primary p-0 shadow-none fs-5"
                                                    />
                                                </td>
                                            </tr>
                                            <tr className="table-dark fw-bold">
                                                <td className="text-center" />
                                                <td className="text-center fw-bold py-2">{t("total_selected_draws")}</td>
                                                <td className="text-center fw-bold py-2 text-success">
                                                    ₹{fmt(getCalcTotal())}
                                                </td>
                                                <td colSpan={2} />
                                            </tr>
                                        </tbody>
                                    </Table>
                                </div>
                            </div>
                        </div>

                        {/* AGENT INFO BANNER */}
                        <div className="p-4 p-md-5 mb-5 border rounded-4 bg-body-tertiary shadow-sm">
                            <h5 className="fw-bold text-success mb-4 fs-4 text-center border-bottom pb-3">{t("SN HIGHWAY FOOD MALL")} - {data.scheme_name}</h5>
                            <Row className="g-4 align-items-stretch">
                                <Col lg={4} className="border-end-lg pe-lg-4 d-flex flex-column justify-content-center">
                                    <div className="mb-4">
                                        <small className="text-body-secondary text-uppercase fw-bold">{t("sub_agent")}</small>
                                        <h3 className="fw-bold mt-1 mb-2 text-primary">{sa.sub_agent_code}</h3>
                                        <div className="fw-bold fs-5 text-body">{t("name")} : <b>{sa.name}</b></div>
                                        <div className="text-body-secondary mt-1">{t("village")} : {sa.village ?? "—"}</div>
                                        <div className="text-body-secondary">{t("phone")} : {sa.phone}</div>
                                        {commissionRate > 0 && (
                                            <div className="mt-1">
                                                <Badge color="warning" pill className="px-2 py-1 small">{t("commission_rate")}: ₹{commissionRate} / {t("ticket")}</Badge>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <small className="text-body-secondary text-uppercase fw-bold">{t("main_agent")}</small>
                                        <h4 className="fw-bold mt-1 mb-1 text-body">{sa.agent?.agent_code}</h4>
                                        <div className="fw-medium text-body-secondary">{t("name")} : {sa.agent?.name}</div>
                                        <div className="text-body-secondary">{t("village")} : {sa.agent?.village ?? "—"}</div>
                                        <div className="text-body-secondary">{t("phone")} : {sa.agent?.phone ?? "—"}</div>
                                    </div>
                                </Col>

                                <Col lg={4} className="border-end-lg px-lg-4 text-center d-flex flex-column justify-content-center">
                                    <div className="text-start mx-auto w-100 px-3">
                                        <small className="text-body-secondary text-uppercase fw-bold">{t("field_master")}</small>
                                        <h4 className="fw-bold mt-1 mb-1 text-body">{sa.agent?.field_master?.fm_code ?? "—"}</h4>
                                        <div className="fw-medium text-body-secondary">{t("name")} : {sa.agent?.field_master?.name ?? "—"}</div>
                                        <div className="text-body-secondary">{t("village")} : {sa.agent?.field_master?.village ?? "—"}</div>
                                        <div className="text-body-secondary">{t("phone")} : {sa.agent?.field_master?.phone ?? "—"}</div>
                                    </div>
                                </Col>

                                <Col lg={4} className="ps-lg-4 d-flex flex-column justify-content-center">
                                    <Table borderless size="sm" className="align-middle text-body mb-0 text-end">
                                        <tbody>
                                            {selectedDrawNumbers.map((dn) => {
                                                const i = drawNumbers.indexOf(dn);
                                                const val = Number(calcValues[i]) || 0;
                                                const mult = calcMultipliers[i] || 0;
                                                if (val === 0) return null;
                                                return (
                                                    <tr key={dn} className="border-bottom">
                                                        <td className="text-start text-body-secondary py-1">
                                                            {t("gift_round")} {dn}: <strong>{val}</strong> × ₹{mult}
                                                        </td>
                                                        <td className="fw-bold py-1 text-end">₹{fmt(val * mult)}</td>
                                                    </tr>
                                                );
                                            })}

                                            <tr className="border-bottom border-2 bg-light">
                                                <td className="text-start fw-bold py-1">
                                                    {isAllDrawsSelected ? t("total_gift_round_amount_all") : t("total_gift_round_amount_selected")}
                                                </td>
                                                <td className="fw-bold py-1 text-end text-primary fs-5">₹{fmt(totalGross)}</td>
                                            </tr>

                                            <tr className="border-bottom">
                                                <td className="text-start text-body-secondary py-1">
                                                    {t("commission")} (₹{commissionRate} × {totalCalcTickets} {t("ticket")})
                                                </td>
                                                <td className="fw-bold py-1 text-end text-danger">-₹{fmt(totalCommission)}</td>
                                            </tr>

                                            {currentAdvanceBalance > 0 && (
                                                <tr className="border-bottom bg-info-subtle">
                                                    <td className="text-start fw-bold text-info py-2">
                                                        {t("advance_payment")}
                                                    </td>
                                                    <td className="fw-bold py-1 text-end text-info">
                                                        -₹{fmt(currentAdvanceBalance)}
                                                    </td>
                                                </tr>
                                            )}

                                            <tr className="border-bottom bg-warning-subtle">
                                                <td className="text-start fw-bold text-warning py-2">
                                                    {t("previous_pending_balance")} (Draws 1-{selectedDraw - 1})
                                                </td>
                                                <td className="fw-bold py-1 text-end text-warning">
                                                    +₹{fmt(previousPending)}
                                                </td>
                                            </tr>

                                            <tr className="border-bottom border-2">
                                                <td className="text-start fw-bold text-body py-2">
                                                    {t("total_selected_draws_amount")}
                                                </td>
                                                <td className="fw-bold py-1 text-end text-body fs-6">
                                                    +₹{fmt(grandTotalForAllDraws)}
                                                </td>
                                            </tr>

                                            <tr className="border-bottom border-2 bg-light">
                                                <td className="text-start fw-bold text-primary py-2">
                                                    {t("total_payable_amount")}
                                                </td>
                                                <td className="fw-bold py-1 text-end text-primary fs-5">
                                                    ₹{fmt(amountToPayNow)}
                                                </td>
                                            </tr>

                                            <tr>
                                                <td className="text-start fw-bold text-success pt-3 align-middle">{t("deposit_cash")}</td>
                                                <td className="pt-2">
                                                    <Input type="number" placeholder="0"
                                                        className="text-end border-success fw-bold text-success bg-success-subtle shadow-none form-control-sm"
                                                        value={jamaCash}
                                                        onChange={(e) => setJamaCash(e.target.value)} />
                                                </td>
                                            </tr>

                                            <tr className="border-bottom">
                                                <td className="text-start fw-bold text-success pb-3 align-middle">{t("deposit_online")}</td>
                                                <td className="pb-2">
                                                    <Input type="number" placeholder="0"
                                                        className="text-end border-success fw-bold text-success bg-success-subtle shadow-none form-control-sm"
                                                        value={jamaOnline}
                                                        onChange={(e) => setJamaOnline(e.target.value)} />
                                                </td>
                                            </tr>

                                            <tr className="border-bottom">
                                                <td className="text-start fw-bold text-danger py-2">{t("remaining_balance")}</td>
                                                <td className={`fw-bold fs-5 py-2 text-end ${newRemaining > 0 ? "text-danger" : "text-success"}`}>
                                                    ₹{fmt(newRemaining)}
                                                </td>
                                            </tr>

                                            <tr>
                                                <td className="text-start text-body-secondary pt-2 align-top">{t("note")}</td>
                                                <td className="pt-2">
                                                    <textarea rows={2} placeholder={t("nondh_placeholder")}
                                                        className="form-control form-control-sm border-secondary-subtle shadow-none"
                                                        style={{ resize: "none", fontSize: "11px" }}
                                                        value={nondh}
                                                        onChange={(e) => setNondh(e.target.value)} />
                                                </td>
                                            </tr>
                                        </tbody>
                                    </Table>
                                    <div className="mt-4">
                                        <Button color="success" size="lg" className="w-100 fw-bold shadow-sm" onClick={handleSubmit} disabled={submitLoading || refreshing}>
                                            {submitLoading ? <Spinner size="sm" /> : t("submit_payment")}
                                        </Button>
                                    </div>
                                </Col>
                            </Row>
                        </div>

                        {/* DEPOSIT HISTORY TABLE */}
                        <div className="d-flex align-items-center gap-3 mb-3 mt-5">
                            <h5 className="fw-bold text-body fs-4 mb-0">Deposit History — {data?.scheme_name || "—"}</h5>
                            <Badge color="light" className="text-body-secondary border px-3 py-1">History</Badge>
                        </div>
                        <div className="table-responsive mb-5 shadow-sm rounded-3 border">
                            <Table bordered hover className="align-middle text-center mb-0 text-body" style={{ whiteSpace: "nowrap" }}>
                                <thead className="table-light text-body-secondary text-uppercase small" style={{ letterSpacing: "0.5px" }}>
                                    <tr>
                                        <th className="py-3">{t("no")}</th>
                                        <th className="py-3">{t("draw")}</th>
                                        <th className="py-3">{t("tickets")}</th>
                                        <th className="py-3">{t("gross")}</th>
                                        <th className="py-3">{t("commission")}</th>
                                        <th className="py-3">{t("advance")}</th>
                                        <th className="py-3">{t("net")}</th>
                                        <th className="py-3">{t("deposit")}</th>
                                        <th className="py-3">{t("running_remaining")}</th>
                                        <th className="py-3">{t("date")}</th>
                                        <th className="py-3">{t("note")}</th>
                                        <th className="py-3">{t("action") || "Action"}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(!visibleDeposits || visibleDeposits.length === 0) ? (
                                        <tr>
                                            <td colSpan={12} className="p-5 text-body-secondary fs-5 text-center">
                                                {t("no_deposit_records")}
                                            </td>
                                        </tr>
                                    ) : (
                                        visibleDeposits.map((row, i) => (
                                            <tr key={row.id}>
                                                <td className="fw-bold text-body-secondary">{i + 1}</td>
                                                <td className="fw-bold text-body">{row.draw_number}</td>
                                                <td className="fw-bold">
                                                    <Badge color="info" pill>{row.ticket_count}</Badge>
                                                </td>
                                                <td className="fw-bold text-primary">₹{fmt(row.total_amount)}</td>
                                                <td className="text-body-secondary">₹{fmt(row.commission)}</td>
                                                <td className="text-info fw-bold">₹{fmt(row.advance_balance)}</td>
                                                <td className="fw-bold">₹{fmt(row.net_total)}</td>
                                                <td className="text-success fw-bold bg-success-subtle">₹{fmt(row.deposit)}</td>
                                                <td className={`fw-bold ${row.remaining > 0 ? "text-danger bg-danger-subtle" : "text-success"}`}>
                                                    ₹{fmt(row.remaining)}
                                                </td>
                                                <td className="text-body-secondary small">
                                                    {row.payment_date ? new Date(row.payment_date).toLocaleDateString("en-IN") : "—"}
                                                </td>
                                                <td className="text-body-secondary small">{row.nondh || "—"}</td>
                                                {/* ── DELETE BUTTON ── */}
                                                <td className="text-center">
                                                    <Button
                                                        color="danger"
                                                        size="sm"
                                                        outline
                                                        onClick={() => setDeleteModal({ open: true, id: row.id })}
                                                        title="Delete entry"
                                                        style={{ padding: "3px 8px", lineHeight: 1 }}
                                                    >
                                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                            <polyline points="3 6 5 6 21 6" />
                                                            <path d="M19 6l-1 14H6L5 6" />
                                                            <path d="M10 11v6M14 11v6" />
                                                            <path d="M9 6V4h6v2" />
                                                        </svg>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                                {visibleDeposits && visibleDeposits.length > 0 && (
                                    <tfoot className="table-light fw-bold border-top border-2">
                                        <tr>
                                            <td colSpan={7} className="text-end pe-4 py-3 text-body-secondary text-uppercase">{t("grand_total")}:</td>
                                            <td className="py-3 text-success fs-6 bg-success-subtle">
                                                ₹{fmt(visibleDeposits.reduce((sum, r) => sum + Number(r.deposit), 0))}
                                            </td>
                                            <td colSpan={4}></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </Table>
                        </div>

                        {/* ══════ FINAL LEDGER (HISTORY) TABLE ══════ */}
                        {!isReadOnlyUser && (<>
                        <div className="d-flex align-items-center gap-3 mb-3 mt-5">
                            <h5 className="fw-bold text-body fs-4 mb-0">Final Ledger — {schemes.find(s => s.id === selectedSchemeId)?.scheme_name || data?.scheme_name || "—"}</h5>
                            <Badge color="light" className="text-body-secondary border px-3 py-1">History</Badge>
                        </div>
                        <div className="table-responsive mb-5 shadow-sm rounded-3 border">
                            <Table bordered hover className="align-middle text-center mb-0 text-body" style={{ whiteSpace: "nowrap" }}>
                                <thead className="table-light text-body-secondary text-uppercase small" style={{ letterSpacing: "0.5px" }}>
                                    <tr>
                                        <th className="py-3">No.</th>
                                        <th className="py-3">User</th>
                                        <th className="py-3">ડી. (D)</th>
                                        <th className="py-3">જીઆર (GR)</th>
                                        <th className="py-3">ઓરડા (Order)</th>
                                        <th className="py-3">કમીશન (Commission)</th>
                                        <th className="py-3">ટોટલ (Net)</th>
                                        <th className="py-3">+ આગળની બાકી (Prev Pending)</th>
                                        <th className="py-3">ટોટલ (Grand Total)</th>
                                        <th className="py-3">જમા કરેલ (Deposit)</th>
                                        <th className="py-3">એડવાન્સ (Advance)</th>
                                        <th className="py-3">બાકી (Pending)</th>
                                        <th className="py-3">Date</th>
                                        <th className="py-3">Action</th>
                                        <th className="py-3">Note</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {subs.length === 0 ? (
                                        <tr><td colSpan={15} className="p-5 text-body-secondary fs-5 text-center">No history found.</td></tr>
                                    ) : subs.map((row, i) => (
                                        <tr key={row.id}>
                                            <td className="fw-bold text-body-secondary">{i + 1}</td>
                                            <td className="fw-medium text-body">
                                                {row.user === 'Online Payment' ? (
                                                    <span style={{
                                                        display: 'inline-flex', alignItems: 'center', gap: '4px',
                                                        background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
                                                        color: '#fff', borderRadius: '20px', padding: '2px 10px',
                                                        fontSize: '11px', fontWeight: 700, letterSpacing: '0.03em',
                                                        boxShadow: '0 2px 8px rgba(99,102,241,0.3)'
                                                    }}>
                                                        💳 Razorpay
                                                    </span>
                                                ) : (
                                                    typeof row.user === 'object' && row.user !== null
                                                        ? (row.user as any).name
                                                        : (row.user || sa?.name || "—")
                                                )}
                                            </td>
                                            <td className="fw-bold text-body">D-{row.draw_number}</td>
                                            <td className="fw-bold text-primary">
                                                {row.ticket_count}
                                            </td>
                                            <td>{fmt(row.total_amount)}</td>
                                            <td className="text-body-secondary">-{fmt(row.commission)}</td>
                                            <td className="fw-bold text-body">{fmt(row.net ?? row.total)}</td>
                                            <td className={`fw-bold ${num(row.advance_balance) > 0 ? "text-danger bg-danger-subtle" : "text-body-secondary"}`}>
                                                {num(row.advance_balance) > 0 ? `+ ₹${fmt(row.advance_balance)}` : fmt(row.advance_balance)}
                                            </td>
                                            <td className="fw-bold text-dark fs-6">{fmt(row.grand_total ?? row.total)}</td>
                                            <td className="text-success fw-bold fs-6 bg-success-subtle">{fmt(row.deposit)}</td>
                                            <td className={`fw-bold ${num(row.own_advance) > 0 ? "text-info" : "text-body-secondary"}`}>
                                                {num(row.own_advance) > 0 ? `₹${fmt(row.own_advance)}` : fmt(row.own_advance)}
                                            </td>
                                            <td className={`fw-bold fs-6 ${num(row.remaining) > 0 ? "text-danger bg-danger-subtle" : "text-success"}`}>
                                                {fmt(Math.max(0, num(row.remaining)))}
                                            </td>
                                            <td className="text-body-secondary small">{row.payment_date ? new Date(row.payment_date).toLocaleDateString("en-IN") : "—"}</td>
                                            <td><Button outline color="danger" size="sm" className="fw-bold px-3 py-1" onClick={() => handleDeleteSubClick(row.id)}>Delete</Button></td>
                                            <td className="p-2">
                                                <Input bsSize="sm" className="shadow-none border-secondary-subtle text-center"
                                                    value={noteValues[row.id] ?? ""}
                                                    onChange={e => setNoteValues({ ...noteValues, [row.id]: e.target.value })}
                                                    onBlur={() => handleSaveNondh(row.id)} placeholder="Note" />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                        </>)}

                        {/* BOTTOM BUTTONS */}
                        <div className="d-flex gap-3 justify-content-center mt-5 pb-3">
                            <Button outline color="secondary" size="lg" className="fw-medium px-4 border-secondary-subtle" onClick={handlePrint}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="me-2">
                                    <polyline points="6 9 6 2 18 2 18 9" />
                                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                    <rect x="6" y="14" width="12" height="8" />
                                </svg>
                                {t("print_document")}
                            </Button>
                            <Button outline color="secondary" size="lg" className="fw-medium px-4 border-secondary-subtle" onClick={() => navigate("/subscriptions")}>
                                {t("go_back")}
                            </Button>
                        </div>
                        {/* ── DELETE CONFIRM MODAL ── */}
                        {deleteModal.open && (
                            <div
                                style={{
                                    position: "fixed", inset: 0, zIndex: 9999,
                                    background: "rgba(0,0,0,0.45)",
                                    display: "flex", alignItems: "center", justifyContent: "center"
                                }}
                            >
                                <div style={{
                                    background: "#fff", borderRadius: "16px", padding: "36px 32px 28px",
                                    maxWidth: "400px", width: "90%", textAlign: "center",
                                    boxShadow: "0 8px 40px rgba(0,0,0,0.18)", position: "relative"
                                }}>
                                    {/* Close X */}
                                    <button
                                        onClick={() => setDeleteModal({ open: false, id: null })}
                                        style={{
                                            position: "absolute", top: "14px", right: "16px",
                                            background: "none", border: "none", fontSize: "20px",
                                            cursor: "pointer", color: "#888", lineHeight: 1
                                        }}
                                    >✕</button>

                                    {/* Icon */}
                                    <div style={{
                                        width: "64px", height: "64px", borderRadius: "50%",
                                        background: "#fff0ee", display: "flex", alignItems: "center",
                                        justifyContent: "center", margin: "0 auto 16px"
                                    }}>
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e84c3d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="3 6 5 6 21 6" />
                                            <path d="M19 6l-1 14H6L5 6" />
                                            <path d="M10 11v6M14 11v6" />
                                            <path d="M9 6V4h6v2" />
                                        </svg>
                                    </div>

                                    {/* Title */}
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "12px" }}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e84c3d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                                        </svg>
                                        <span style={{ fontWeight: 700, fontSize: "18px", color: "#e84c3d" }}>Confirm Delete</span>
                                    </div>

                                    {/* Body */}
                                    <p style={{ fontWeight: 700, fontSize: "15px", color: "#222", marginBottom: "4px" }}>
                                        Remove Deposit Entry
                                    </p>
                                    <p style={{ color: "#e84c3d", fontWeight: 600, fontSize: "13px", marginBottom: "4px" }}>
                                        #{deleteModal.id}
                                    </p>
                                    <p style={{ color: "#888", fontSize: "13px", marginBottom: "24px" }}>
                                        This deposit record will be permanently deleted and cannot be undone.
                                    </p>

                                    {/* Buttons */}
                                    <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                                        <button
                                            onClick={handleDeleteDeposit}
                                            style={{
                                                background: "#e84c3d", color: "#fff", border: "none",
                                                borderRadius: "8px", padding: "10px 28px",
                                                fontWeight: 700, fontSize: "14px", cursor: "pointer",
                                                display: "flex", alignItems: "center", gap: "6px"
                                            }}
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6l-1 14H6L5 6" />
                                                <path d="M10 11v6M14 11v6" />
                                                <path d="M9 6V4h6v2" />
                                            </svg>
                                            Yes, Remove
                                        </button>
                                        <button
                                            onClick={() => setDeleteModal({ open: false, id: null })}
                                            style={{
                                                background: "#fff", color: "#444", border: "1.5px solid #ddd",
                                                borderRadius: "8px", padding: "10px 28px",
                                                fontWeight: 600, fontSize: "14px", cursor: "pointer"
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── DELETE CONFIRM MODAL FOR FINAL LEDGER ── */}
                        {deleteSubModal.open && (
                            <div
                                style={{
                                    position: "fixed", inset: 0, zIndex: 9999,
                                    background: "rgba(0,0,0,0.45)",
                                    display: "flex", alignItems: "center", justifyContent: "center"
                                }}
                            >
                                <div style={{
                                    background: "#fff", borderRadius: "16px", padding: "36px 32px 28px",
                                    maxWidth: "400px", width: "90%", textAlign: "center",
                                    boxShadow: "0 8px 40px rgba(0,0,0,0.18)", position: "relative"
                                }}>
                                    <button onClick={() => setDeleteSubModal({ open: false, id: null })} style={{ position: "absolute", top: "14px", right: "16px", background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#888", lineHeight: 1 }}>✕</button>
                                    <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#fff0ee", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#e84c3d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
                                    </div>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", marginBottom: "12px" }}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e84c3d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                                        <span style={{ fontWeight: 700, fontSize: "18px", color: "#e84c3d" }}>Confirm Delete</span>
                                    </div>
                                    <p style={{ fontWeight: 700, fontSize: "15px", color: "#222", marginBottom: "4px" }}>Remove Final Ledger Entry</p>
                                    <p style={{ color: "#e84c3d", fontWeight: 600, fontSize: "13px", marginBottom: "4px" }}>#{deleteSubModal.id}</p>
                                    <p style={{ color: "#888", fontSize: "13px", marginBottom: "24px" }}>This entry will be permanently deleted and cannot be undone.</p>
                                    <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                                        <button onClick={confirmDeleteSub} style={{ background: "#e84c3d", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 28px", fontWeight: 700, fontSize: "14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg> Yes, Remove
                                        </button>
                                        <button onClick={() => setDeleteSubModal({ open: false, id: null })} style={{ background: "#fff", color: "#444", border: "1.5px solid #ddd", borderRadius: "8px", padding: "10px 28px", fontWeight: 600, fontSize: "14px", cursor: "pointer" }}>Cancel</button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardBody>
                </Card>
            </div>
        </div>
    );
};

export default DepositSubscription;
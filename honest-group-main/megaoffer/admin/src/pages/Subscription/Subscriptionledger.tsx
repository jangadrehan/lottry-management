import React, { useEffect, useState, useCallback, useRef, useMemo } from "react";
import {
    Spinner, Row, Col, FormGroup, Label, Input, Button,
    Modal, ModalHeader, ModalBody, ModalFooter,
    Card, CardBody, Table, Badge
} from "reactstrap";
import { APIClient, getRoleIds } from "../../helpers/api_helper";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Select from 'react-select';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from "react-toastify";
// import WatermarkLogo from '../../assets/logo/Sn foodmall.png';
import { t } from "i18next";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

/* ─────────────── Interfaces ─────────────── */
interface SubAgentDetail {
    id: number;
    sub_agent_code: string;
    name: string;
    phone: string;
    village: string | null;
    photo: string | null;
    agent: {
        id: number; name: string; agent_code: string;
        phone?: string; village?: string;
        field_master?: { name: string; fm_code: string; phone?: string; village?: string };
    };
}

interface DrawSummary {
    draw_number: number;
    ticket_count: number;
    commission: number;
    rent: number;
    amount: number;
    deposit: number;
    remaining: number;
    advance_balance?: number;
    advance?: number;
    user?: string | null;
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

interface TicketRow {
    id: number;
    ticket_number: string;
    series: string;
    name: string;
    phone: string;
    village?: string | null;
    gift_choice: string | null;
    note?: string | null;
    created_at?: string | null;
    draw_payments?: Record<number, "paid" | "pending">;
    draw_marked_by?: Record<number, string | null>;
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

interface LedgerData {
    sub_agent: SubAgentDetail;
    draw_summaries: DrawSummary[];
    subscriptions: SubscriptionRow[];
    tickets: TicketRow[];
    deposits?: DepositRow[];
    total_draws: number;
    draw_numbers: number[];
    scheme_name: string;
    scheme_id: number;
    scheme_image?: string | null;
    ticket_price: number;
    commission_rate?: number;
    installment_amounts?: number[];
    totals: {
        tickets: number;
        commission: number;
        rent: number;
        amount: number;
        deposit: number;
        remaining: number;
        previous_pending?: number;
    };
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

// Sequential, numeric-aware sort so tickets come out as A-1, A-2, A-5, B-1, B-2
const sortTickets = (list: TicketRow[]): TicketRow[] =>
    [...list].sort((a, b) => {
        const seriesCompare = String(a.series ?? '').localeCompare(String(b.series ?? ''), undefined, {
            numeric: true,
            sensitivity: 'base',
        });
        if (seriesCompare !== 0) return seriesCompare;
        return String(a.ticket_number ?? '').localeCompare(String(b.ticket_number ?? ''), undefined, {
            numeric: true,
            sensitivity: 'base',
        });
    });

/* ═══════════════════════════════════════════
   WATERMARK SVG GENERATOR (Kept for client)
═══════════════════════════════════════════ */
const getWatermarkSvgDataUri = () => {
    const text = 'SN HIGHWAY FOOD MALL   ';
    const rowH = 60;
    const rows: string[] = [];
    for (let y = -1000; y < 3000; y += rowH) {
        rows.push(
            `<text x="-1500" y="${y}"
             font-family="Arial,Helvetica,sans-serif" font-size="30" font-weight="900"
             fill="#000000" fill-opacity="0.25" letter-spacing="4">
                ${Array(60).fill(text).join('')}
             </text>`
        );
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="2000" viewBox="0 0 2000 2000">
        <g transform="rotate(-25 1000 1000)">
            ${rows.join('\n')}
        </g>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/* ═══════════════════════════════════════════
   HELPER: Get current user from cookie
═══════════════════════════════════════════ */
const getUserFromCookie = (): any => {
    try {
        const match = document.cookie
            .split("; ")
            .find((row) => row.startsWith("admin_user="));
        if (!match) return null;
        return JSON.parse(decodeURIComponent(match.split("=")[1]));
    } catch { return null; }
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */
const SubscriptionLedger: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { subAgentId } = useParams<{ subAgentId: string }>();

    const isCustomLedger = location.pathname.includes('/custom-ledger');

    const [data, setData] = useState<LedgerData | null>(null);
    const [loading, setLoading] = useState(false);
    const [calcMultipliers, setCalcMultipliers] = useState<number[]>([]);
    const fetchingRef = useRef(false);

    // ✅ Field Master (role 4), Main Agent (role 5), Sub Agent (role 6) → read-only mode (only Print/PDF visible)
    const isReadOnlyUser = useMemo(() => {
        const r = getRoleIds();
        return r.some(id => [4, 5, 6].includes(id));
    }, []);

    // ✅ State for Dynamic Messages separated by target
    const [dynamicMessages, setDynamicMessages] = useState<any[]>([]);

    const [searchCode, setSearchCode] = useState("");

    const [schemes, setSchemes] = useState<SchemeOption[]>([]);
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | null>(null);
    const [schemesLoading, setSchemesLoading] = useState(true);

    const localDrawPayments = useRef<Record<number, Record<number, "paid" | "pending">>>({});
    const localDrawMarkedBy = useRef<Record<number, Record<number, string | null>>>({});

    const [payAmount, setPayAmount] = useState("");
    const [payDraw, setPayDraw] = useState<number>(1);
    const [payLoading, setPayLoading] = useState(false);

    const [ticketModal, setTicketModal] = useState(false);
    const [ticketLoading, setTicketLoading] = useState(false);

    // Map of installment_number to draw_date
    const [installmentsMap, setInstallmentsMap] = useState<Record<number, string>>({});

    useEffect(() => {
        if (!selectedSchemeId) return;
        api.get(`/api/admin/installments?scheme_id=${selectedSchemeId}`)
            .then((res: any) => {
                const insts = Array.isArray(res) ? res : (res?.data?.data || res?.data || []);
                const map: Record<number, string> = {};
                insts.forEach((i: any) => {
                    // Filter by scheme_id on frontend in case backend ignores the query param
                    if (i.installment_number && i.draw_date && Number(i.scheme_id) === Number(selectedSchemeId)) {
                        map[i.installment_number] = i.draw_date;
                    }
                });
                setInstallmentsMap(map);
            })
            .catch(() => { });
    }, [selectedSchemeId]);

    // Cleanup object URLs to avoid memory leaks
    const [newTicket, setNewTicket] = useState({ series: "", ticket_number: "", name: "", phone: "", gift_choice: "" });

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

    const [bulkLoading, setBulkLoading] = useState(false);

    const [calcValues, setCalcValues] = useState<Record<number, string>>({});
    const DENOMS = [2000, 500, 200, 100, 50, 20, 10];
    const [denomValues, setDenomValues] = useState<Record<number, string>>({});
    const [nondhValues, setNondhValues] = useState<Record<number, string>>({});
    const [noteValues, setNoteValues] = useState<Record<number, string>>({});

    const [winnerTickets, setWinnerTickets] = useState<Record<string, any>>({});

    const normalizeTicket = useCallback((val: string) => {
        if (!val) return "";
        return String(val).replace(/[-\s]/g, "").toUpperCase();
    }, []);

    // ✅ FETCH DYNAMIC SYSTEM MESSAGES (Fix for wrong message)
    useEffect(() => {
        api.get("/api/messages").then((res: any) => {
            const msgs = res?.data?.data || res?.data || [];
            setDynamicMessages(msgs);
        }).catch(err => console.error("Failed to load messages"));
    }, []);

    useEffect(() => {
        if (!selectedSchemeId) return;
        // Fetch winners for styling winner rows
        const fetchWinners = async () => {
            try {
                const res: any = await api.get(`/api/admin/winners?scheme_id=${selectedSchemeId}&minimal=1`);
                let winData = [];
                if (res?.data?.data && Array.isArray(res.data.data)) winData = res.data.data;
                else if (res?.data && Array.isArray(res.data)) winData = res.data;
                else if (Array.isArray(res)) winData = res;
                else if (res?.winners && Array.isArray(res.winners)) winData = res.winners;

                const wtMap: Record<string, any> = {};
                winData.forEach((w: any) => {
                    if (w.ticket_number && w.scheme_id) {
                        const norm = String(w.ticket_number).replace(/[-\s]/g, "").toUpperCase();
                        wtMap[`${w.scheme_id}_${norm}`] = w;
                    }
                });
                setWinnerTickets(wtMap);
            } catch (err) {
                console.warn("Could not fetch winners for highlighting", err);
            }
        };
        fetchWinners();
    }, [selectedSchemeId]);

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res = await api.get("/api/admin/schemes");
                let list = res?.data?.data ?? res?.data ?? [];

                const r = getRoleIds();
                const isFieldMaster = r.includes(4) && !r.includes(1) && !r.includes(2);

                if (isFieldMaster) {
                    list = list.filter((s: any) => s.is_active === true || s.is_active === 1 || String(s.is_active) === "1");
                }

                setSchemes(list);

                const searchParams = new URLSearchParams(location.search);
                const querySchemeId = searchParams.get("scheme_id");

                if (querySchemeId && querySchemeId !== "null") {
                    setSelectedSchemeId(Number(querySchemeId));
                } else if (list.length > 0) {
                    const active = list.find((s: any) => s.is_active === true || s.is_active === 1 || String(s.is_active) === "1");
                    setSelectedSchemeId(active ? active.id : list[0].id);
                }
            } catch (err) {
                console.error("Failed to fetch schemes:", err);
                toast.error("Could not load schemes");
            } finally {
                setSchemesLoading(false);
            }
        };
        fetchSchemes();
    }, [location.search]);

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const queryDraw = searchParams.get("draw");
        if (queryDraw) {
            const dn = Number(queryDraw);
            if (!isNaN(dn) && dn > 0) {
                setPayDraw(dn);
            }
        }
    }, [location.search]);

    const handleSearch = () => {
        if (searchCode.trim()) {
            navigate(`/subscriptions/ledger/${searchCode.trim()}${selectedSchemeId ? `?scheme_id=${selectedSchemeId}` : ''}`);
        }
    };

    const mergeTicketsWithLocal = (tickets: TicketRow[]): TicketRow[] => {
        return tickets.map(t => {
            const oldTicket = data?.tickets.find(ot => ot.id === t.id);
            const backendPayments = t.draw_payments ?? {};
            const localPayments = localDrawPayments.current[t.id] ?? {};

            const filteredBackend: Record<number, "paid" | "pending"> = {};
            const filteredLocal: Record<number, "paid" | "pending"> = {};

            Object.entries(backendPayments).forEach(([key, value]) => {
                if (value === "paid" || value === "pending") {
                    filteredBackend[Number(key)] = value;
                }
            });

            Object.entries(localPayments).forEach(([key, value]) => {
                if (value === "paid" || value === "pending") {
                    filteredLocal[Number(key)] = value;
                }
            });

            return {
                ...t,
                draw_payments: { ...filteredBackend, ...filteredLocal },
                draw_marked_by: oldTicket?.draw_marked_by || t.draw_marked_by || {},
            };
        });
    };

    const fetchLedger = useCallback(async (preserveLocalPayments = false) => {
        if (fetchingRef.current || !selectedSchemeId) {
            setLoading(false);
            return;
        }
        try {
            if (!preserveLocalPayments) setLoading(true);

            const [res, depositRes]: any = await Promise.all([
                api.get(`/api/admin/subscriptions/ledger/${subAgentId}?scheme_id=${selectedSchemeId}`),
                api.get(`/api/admin/subscriptions/deposit/${subAgentId}?scheme_id=${selectedSchemeId}`).catch(() => null)
            ]);

            const d: LedgerData = res?.data?.data ?? res?.data ?? res;
            const depositData = depositRes?.data?.data ?? depositRes?.data ?? depositRes;

            if (!d.subscriptions && (d as any).installments) d.subscriptions = (d as any).installments;
            d.subscriptions = d.subscriptions ?? [];
            d.draw_summaries = d.draw_summaries ?? [];
            d.tickets = d.tickets ?? (d as any).customers ?? (d as any).members ?? [];
            d.deposits = depositData?.deposits ?? [];

            d.tickets = d.tickets.map((t: any) => ({
                ...t,
                draw_payments: t.draw_payments ?? t.payments ?? {},
            }));

            if (!preserveLocalPayments) {
                d.tickets.forEach((t: TicketRow) => {
                    if (!localDrawPayments.current[t.id]) {
                        localDrawPayments.current[t.id] = { ...(t.draw_payments as any ?? {}) };
                    }
                    if (!localDrawMarkedBy.current[t.id]) {
                        localDrawMarkedBy.current[t.id] = { ...(t.draw_marked_by as any ?? {}) };
                    }
                });
            }

            const mergedTickets = mergeTicketsWithLocal(d.tickets);
            d.tickets = sortTickets(mergedTickets);

            const currentSchemeObj = schemes.find(s => s.id === selectedSchemeId);
            const activeTotalDraws = currentSchemeObj?.total_draws || d.total_draws || 0;

            d.draw_numbers = Array.from({ length: activeTotalDraws }, (_, i) => i + 1);

            setData(d);
            setSearchCode("");

            if (!preserveLocalPayments && d.draw_numbers.length > 0) {
                const searchParams = new URLSearchParams(location.search);
                const queryDraw = searchParams.get("draw");
                const parsedDraw = queryDraw ? Number(queryDraw) : null;
                if (parsedDraw && d.draw_numbers.includes(parsedDraw)) {
                    setPayDraw(parsedDraw);
                } else {
                    setPayDraw(prev => d.draw_numbers.includes(prev) ? prev : d.draw_numbers[0]);
                }
            }

            let multi: number[] = [];
            let rawInstallments = d.installment_amounts;

            if (!rawInstallments || rawInstallments.length === 0) {
                try {
                    const ir: any = await api.get(`/api/admin/schemes/${selectedSchemeId}/installment-amounts`);
                    rawInstallments = ir?.data?.installment_amounts ?? ir?.installment_amounts ?? [];
                } catch (err) {
                    console.warn("No specific installment amounts found.");
                }
            }

            if (Array.isArray(rawInstallments) && rawInstallments.length > 0) {
                multi = rawInstallments.map((inst: any) =>
                    typeof inst === 'object' && inst !== null
                        ? Number(inst.amount ?? inst.price ?? d.ticket_price ?? 0)
                        : Number(inst)
                );
            } else {
                multi = Array(activeTotalDraws).fill(Number(d.ticket_price) || 0);
            }

            if (multi.length < activeTotalDraws) {
                multi = [...multi, ...Array(activeTotalDraws - multi.length).fill(Number(d.ticket_price) || 0)];
            } else if (multi.length > activeTotalDraws) {
                multi = multi.slice(0, activeTotalDraws);
            }

            setCalcMultipliers(multi);

            const nondhMap: Record<number, string> = {};
            const noteMap: Record<number, string> = {};
            d.subscriptions.forEach(s => {
                if (s.nondh) nondhMap[s.id] = s.nondh;
                if (s.notes) noteMap[s.id] = s.notes;
            });
            setNondhValues(nondhMap);
            setNoteValues(noteMap);
        } catch (err) {
            console.error("Ledger fetch error:", err);
            toast.error("Failed to load subscription ledger.");
            navigate("/subscriptions");
        } finally {
            setLoading(false);
            fetchingRef.current = false;
        }
    }, [subAgentId, selectedSchemeId, navigate, schemes]);

    useEffect(() => {
        if (selectedSchemeId) {
            setCalcValues({});
            fetchLedger(false);
        }
    }, [selectedSchemeId, fetchLedger]);

    const drawNumbers = data?.draw_numbers ?? [];
    const tickets = data?.tickets ?? [];
    // Hide dummy tracking entries (Total=0 and Deposit=0) from the history table
    const rawSubs = (data?.subscriptions ?? []).filter((s: any) => num(s.total_amount) > 0 || num(s.deposit) > 0);
    const visibleDeposits = (data?.deposits ?? []).filter((d: any) => num(d.total_amount) > 0 || num(d.deposit) > 0);
    const drawSummaries = data?.draw_summaries ?? [];

    // ── Compute Previous Pending carry-forward for Final Ledger ──
    // For each row, "Previous Pending" = cumulative remaining from all prior draws.
    // Then recalculate: Total = (total_amount - commission - rent) + prev_pending
    //                   Remaining = Total - deposit
    const subs = useMemo(() => {
        if (rawSubs.length === 0) return rawSubs;

        // Group rows by draw_number to accumulate remaining per draw
        // Multiple submissions can exist for the same draw (partial payments)
        const enriched: SubscriptionRow[] = [];

        // Sort by draw_number first, then by id for stable ordering within same draw
        const sorted = [...rawSubs].sort((a, b) => {
            if (a.draw_number !== b.draw_number) return a.draw_number - b.draw_number;
            return a.id - b.id;
        });

        // Group by draw_number
        const drawGroups: Map<number, typeof sorted> = new Map();
        sorted.forEach(row => {
            if (!drawGroups.has(row.draw_number)) drawGroups.set(row.draw_number, []);
            drawGroups.get(row.draw_number)!.push(row);
        });

        // Previous pending = sum of earlier draws' REAL outstanding remaining
        // (the backend clears covered pending for good when extra is paid, so
        // no display-netting is needed anymore)
        let pendingSoFar = 0;

        drawGroups.forEach((rows, drawNum) => {
            const prevPending = Math.max(0, pendingSoFar);
            let drawRemainingSoFar = prevPending;

            rows.forEach((row, idx) => {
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
    }, [rawSubs]);
    const schemeImage = data?.scheme_image;

    const commissionRate = num((data as any)?.commission_rate ?? 0);
    const ticketPrice = num((data as any)?.ticket_price ?? 0);
    const selectedDrawSummary = drawSummaries.find(d => d.draw_number === payDraw);
    const dynamicDeposit = num(selectedDrawSummary?.deposit ?? 0);

    const drawIndex = drawNumbers.indexOf(payDraw);
    const installmentAmount = drawIndex >= 0 ? (calcMultipliers[drawIndex] || 0) : 0;

    const isActiveForDraw = useCallback((t: any, dn: number) => {
        if (!selectedSchemeId) return true;
        const tNorm = normalizeTicket(`${t.series}-${t.ticket_number}`);
        const win = winnerTickets[`${selectedSchemeId}_${tNorm}`];
        const winDrawNo = win?.installment?.installment_number || win?.draw_number;
        if (winDrawNo && winDrawNo < dn) return false;
        return true;
    }, [winnerTickets, normalizeTicket, selectedSchemeId]);

    const activeTicketsForPayDraw = useMemo<TicketRow[]>(() => tickets.filter(t => isActiveForDraw(t, payDraw)), [tickets, isActiveForDraw, payDraw]);

    const paidCount = tickets.filter(t => isActiveForDraw(t, payDraw) && t.draw_payments?.[payDraw] === "paid").length;

    // Calculate how many tickets of payDraw were already absorbed/billed in future draws (dn > payDraw)
    let absorbedByFutureDraws = 0;
    const currentDrawBilledCount = selectedDrawSummary ? num(selectedDrawSummary.ticket_count) : 0;
    const currentDrawUnsubmittedYes = Math.max(0, paidCount - currentDrawBilledCount);

    if (currentDrawUnsubmittedYes > 0) {
        let remainingToAbsorb = currentDrawUnsubmittedYes;
        drawNumbers.forEach(dn => {
            if (dn > payDraw && remainingToAbsorb > 0) {
                const yesInFuture = tickets.filter(t => isActiveForDraw(t, dn) && t.draw_payments?.[dn] === "paid").length;
                const futureSummary = drawSummaries.find(ds => ds.draw_number === dn);
                const futureBilled = futureSummary ? num(futureSummary.ticket_count) : 0;
                if (futureBilled > yesInFuture) {
                    const futureExcess = futureBilled - yesInFuture;
                    const take = Math.min(remainingToAbsorb, futureExcess);
                    absorbedByFutureDraws += take;
                    remainingToAbsorb -= take;
                }
            }
        });
    }

    const effectivePaidCount = paidCount - absorbedByFutureDraws;

    let extraPastYesCount = 0;
    let extraPastTicketAmount = 0;

    const pastUnbilled: Array<{ dn: number; unbilled: number; amount: number }> = [];

    drawNumbers.forEach(dn => {
        if (dn < payDraw) {
            const yesCountForThisPastDraw = tickets.filter(t => isActiveForDraw(t, dn) && t.draw_payments?.[dn] === "paid").length;
            const historyRecord = drawSummaries.find(ds => ds.draw_number === dn);
            const billedCount = historyRecord ? num(historyRecord.ticket_count) : 0;

            const pastDrawIndex = drawNumbers.indexOf(dn);
            const pastInstallmentAmount = pastDrawIndex >= 0 ? (calcMultipliers[pastDrawIndex] || 0) : 0;

            if (yesCountForThisPastDraw > billedCount) {
                pastUnbilled.push({
                    dn,
                    unbilled: yesCountForThisPastDraw - billedCount,
                    amount: pastInstallmentAmount,
                });
            } else if (billedCount > yesCountForThisPastDraw) {
                let excess = billedCount - yesCountForThisPastDraw;
                for (let i = 0; i < pastUnbilled.length && excess > 0; i++) {
                    const take = Math.min(pastUnbilled[i].unbilled, excess);
                    pastUnbilled[i].unbilled -= take;
                    excess -= take;
                }
            }
        }
    });

    // Also offset by excess already in the CURRENT draw (payDraw)
    let excessInCurrent = Math.max(0, currentDrawBilledCount - paidCount);
    if (excessInCurrent > 0) {
        for (let i = 0; i < pastUnbilled.length && excessInCurrent > 0; i++) {
            const take = Math.min(pastUnbilled[i].unbilled, excessInCurrent);
            pastUnbilled[i].unbilled -= take;
            excessInCurrent -= take;
        }
    }

    pastUnbilled.forEach(item => {
        if (item.unbilled > 0) {
            extraPastYesCount += item.unbilled;
            extraPastTicketAmount += item.unbilled * item.amount;
        }
    });

    const totalCommissionTickets = Math.max(currentDrawBilledCount, effectivePaidCount + extraPastYesCount);
    const effectiveBilledPastAmt = selectedDrawSummary ? Math.max(0, num(selectedDrawSummary.amount) - (effectivePaidCount * installmentAmount)) : 0;

    const paymentPanelTicketAmount = (effectivePaidCount * installmentAmount) + effectiveBilledPastAmt;
    const paymentPanelCommission = totalCommissionTickets * commissionRate;
    const paymentPanelTotalAmount = (paymentPanelTicketAmount + extraPastTicketAmount) - paymentPanelCommission;

    const getDrawQty = useCallback((i: number): number => {
        const typed = calcValues[i];
        if (typed !== undefined && typed !== "") return Number(typed) || 0;

        const dn = drawNumbers[i];
        if (!dn) return tickets.length;

        return tickets.filter(t => isActiveForDraw(t, dn)).length;
    }, [calcValues, tickets, drawNumbers, isActiveForDraw]);

    // Previous pending = REAL outstanding of earlier draws (backend clears
    // covered pending for good, so no netting needed)
    const totalAdvanceAll = drawSummaries.reduce((acc, s) => acc + num((s as any).advance_balance), 0);
    const prevDrawsRemaining = drawSummaries
        .filter(s => s.draw_number < payDraw)
        .reduce((acc, s) => acc + num(s.remaining), 0);
    const previousPendingAmt = Math.max(0, prevDrawsRemaining);

    const allPaidForDraw = activeTicketsForPayDraw.length > 0 && activeTicketsForPayDraw.every(t => t.draw_payments?.[payDraw] === "paid");
    const allNoneForDraw = activeTicketsForPayDraw.every(t => t.draw_payments?.[payDraw] !== "paid");

    const selectedDrawDeposited = num(selectedDrawSummary?.deposit ?? 0);
    const actualNetTotal = Math.max(0, paymentPanelTotalAmount);

    // ── Staff Lock: Per-ticket lock ──
    // Staff can always toggle "No" to "Yes".
    // Staff can only toggle "Yes" to "No" if the ticket has NOT been submitted (billed) yet.
    // We infer unbilled status if total 'Yes' tickets > billed tickets for the draw.
    const currentUserRole = getUserFromCookie()?.role_id ?? 0;
    const isStaff = currentUserRole === 2;

    const getBilledCountForDraw = (dn: number) => {
        return drawSummaries.find(ds => ds.draw_number === dn)?.ticket_count || 0;
    };
    const getYesCountForDraw = (dn: number) => {
        return tickets.filter(t => t.draw_payments?.[dn] === 'paid').length;
    };
    const canStaffToggleToNo = (dn: number) => {
        if (!isStaff) return true;
        return getYesCountForDraw(dn) > getBilledCountForDraw(dn);
    };

    // ── Correct Pending Calculation ──
    // Previous pending (real) + what's left of THIS draw's bill (already-paid
    // deposit counts), minus UNUSED advance credits from earlier draws — the
    // backend applies them to this draw's shortfall automatically
    const currentDrawUnpaid = Math.max(0, actualNetTotal - selectedDrawDeposited);
    const advanceLeftForCurrent = drawSummaries
        .filter(s => s.draw_number < payDraw)
        .reduce((acc, s) => acc + num((s as any).advance_balance), 0);
    const grandPending = previousPendingAmt + Math.max(0, currentDrawUnpaid - advanceLeftForCurrent);

    // ── Advance credit display for THIS draw ──
    const availableAdvance = advanceLeftForCurrent;
    const grTotalWithPending = Math.max(0, paymentPanelTotalAmount) + previousPendingAmt;
    // Payable = what is ACTUALLY still owed (draw already-paid deposit accounted)
    const payableAmount = Math.max(0, grandPending);


    const handleUpdateNote = async (ticketId: number, newNote: string) => {
        try {
            await api.patch(`/api/admin/customers/${ticketId}/note`, { note: newNote });
            toast.success("Note updated");
        } catch (error) {
            toast.error("Failed to update note");
        }
    };

    const handleTicketToggleClick = async (ticketId: number, drawNumber: number, action: "yes" | "no") => {
        if (isReadOnlyUser) return;
        // ── Staff Lock: Block if staff tries to undo a billed ticket ──
        if (action === "no" && !canStaffToggleToNo(drawNumber)) {
            toast.warning("This ticket has already been submitted and billed. Staff cannot undo.");
            return;
        }
        const newStatus = action === "yes" ? "paid" : "pending";
        const ticket = data?.tickets.find(t => t.id === ticketId);
        if (ticket?.draw_marked_by?.[drawNumber] === 'Online Payment') {
            toast.warning("This draw was paid online via Razorpay. Cannot modify.");
            return;
        }
        if (!localDrawPayments.current[ticketId]) {
            localDrawPayments.current[ticketId] = {};
        }
        localDrawPayments.current[ticketId][drawNumber] = newStatus;

        setData(prev => {
            if (!prev) return prev;
            const newTickets = prev.tickets.map(t => {
                if (t.id === ticketId) {
                    // Create a completely new draw_payments object to ensure React detects the change
                    const newDrawPayments: Record<number, "paid" | "pending"> = {};
                    if (t.draw_payments) {
                        Object.entries(t.draw_payments).forEach(([k, v]) => {
                            newDrawPayments[Number(k)] = v;
                        });
                    }
                    newDrawPayments[drawNumber] = newStatus;
                    return { ...t, draw_payments: newDrawPayments };
                }
                return t;
            });
            return { ...prev, tickets: [...newTickets] };
        });

        try {
            const res: any = await api.create("/api/admin/subscriptions/toggle-draw-payment", {
                customer_id: ticketId,
                draw_number: drawNumber,
                status: action,
                sub_agent_id: data?.sub_agent.id,
                scheme_id: selectedSchemeId,
            });

            const markedBy = res?.data?.marked_by ?? res?.marked_by ?? null;

            setData(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    tickets: prev.tickets.map(t =>
                        t.id === ticketId
                            ? {
                                ...t,
                                draw_marked_by: action === "yes"
                                    ? { ...(t.draw_marked_by || {}), [drawNumber]: markedBy }
                                    : Object.fromEntries(
                                        Object.entries(t.draw_marked_by || {})
                                            .filter(([k]) => Number(k) !== drawNumber)
                                    ),
                            }
                            : t
                    ),
                };
            });
            toast.success(`GR ${drawNumber} marked as ${action === "yes" ? "Paid ✓" : "Pending ✗"}`);
        } catch {
            const revertStatus = action === "yes" ? "pending" : "paid";
            localDrawPayments.current[ticketId][drawNumber] = revertStatus;
            setData(prev => {
                if (!prev) return prev;
                const newTickets = prev.tickets.map(t => {
                    if (t.id === ticketId) {
                        const newDrawPayments: Record<number, "paid" | "pending"> = {};
                        if (t.draw_payments) {
                            Object.entries(t.draw_payments).forEach(([k, v]) => {
                                newDrawPayments[Number(k)] = v;
                            });
                        }
                        newDrawPayments[drawNumber] = revertStatus as any;
                        return { ...t, draw_payments: newDrawPayments };
                    }
                    return t;
                });
                return { ...prev, tickets: [...newTickets] };
            });
            toast.error("Failed to update payment status.");
        }
    };

    const handleBulkToggle = async (action: "yes" | "no") => {
        if (!data) return;
        // ── Staff Lock: Block bulk toggle if staff and they try to undo billed tickets ──
        if (action === "no" && !canStaffToggleToNo(payDraw)) {
            toast.warning("Some tickets have already been submitted. Staff cannot bulk undo.");
            return;
        }

        const newStatus = action === "yes" ? "paid" : "pending";

        const eligibleTickets = activeTicketsForPayDraw.filter(t => {
            if (t.draw_marked_by?.[payDraw] === 'Online Payment') return false;
            const currentStatus = t.draw_payments?.[payDraw] === "paid" ? "paid" : "pending";
            return currentStatus !== newStatus;
        });

        if (eligibleTickets.length === 0) {
            toast.info(`All tickets are already marked as ${action === "yes" ? "Paid" : "Pending"} or paid online. Cannot modify.`);
            return;
        }

        eligibleTickets.forEach(t => {
            if (!localDrawPayments.current[t.id]) {
                localDrawPayments.current[t.id] = {};
            }
            localDrawPayments.current[t.id][payDraw] = newStatus;
        });

        setData(prev => {
            if (!prev) return prev;
            const newTickets = prev.tickets.map(t => {
                if (t.draw_marked_by?.[payDraw] === 'Online Payment') return t;
                const newDrawPayments: Record<number, "paid" | "pending"> = {};
                if (t.draw_payments) {
                    Object.entries(t.draw_payments).forEach(([k, v]) => {
                        newDrawPayments[Number(k)] = v;
                    });
                }
                newDrawPayments[payDraw] = newStatus;
                return { ...t, draw_payments: newDrawPayments };
            });
            return { ...prev, tickets: [...newTickets] };
        });

        setBulkLoading(true);
        try {
            await api.create("/api/admin/subscriptions/bulk-toggle-draw-payment", {
                customer_ids: eligibleTickets.map(t => t.id),
                draw_number: payDraw,
                status: action,
                sub_agent_id: data?.sub_agent.id,
                scheme_id: selectedSchemeId,
            });
            toast.success(`${eligibleTickets.length} tickets marked as ${action === "yes" ? "Paid ✓" : "Pending ✗"} for GR ${payDraw}`);
        } catch {
            toast.error("Bulk update partially failed. Please refresh.");
        } finally {
            setBulkLoading(false);
        }
    };

    const handleRecordPayment = async () => {
        if (tickets.length === 0) {
            toast.error("No customers found. Please add tickets before submitting payment.");
            return;
        }

        const paidCount = tickets.filter(t => t.draw_payments?.[payDraw] === 'paid').length;
        if (paidCount === 0) {
            toast.error(`Please mark tickets as 'Yes' for GR ${payDraw} before submitting payment.`);
            return;
        }

        if (!payAmount || isNaN(Number(payAmount)) || Number(payAmount) < 0) {
            toast.error("Enter a valid payment amount.");
            return;
        }
        try {
            setPayLoading(true);
            await api.create("/api/admin/subscriptions/record-payment", {
                sub_agent_id: data?.sub_agent.id,
                draw_number: payDraw,
                amount: Number(payAmount),
                scheme_id: selectedSchemeId,
            });
            toast.success("Payment recorded 🎉");
            setPayAmount("");
            await fetchLedger(true);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to record payment.");
        } finally {
            setPayLoading(false);
        }
    };

    const handleDeleteSubClick = (id: number) => { setDeleteTargetId(id); setDeleteModal(true); };
    const confirmDelete = async () => {
        if (deleteTargetId === null) return;
        try {
            await api.delete(`/api/admin/subscriptions/${deleteTargetId}`);
            toast.success("Deleted successfully.");
            fetchLedger(true);
        } catch { toast.error("Delete failed."); }
        finally { setDeleteModal(false); setDeleteTargetId(null); }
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

    const handleAddTicket = async () => {
        if (!newTicket.ticket_number.trim() || !newTicket.name.trim()) {
            toast.error("Ticket number and name are required.");
            return;
        }
        try {
            setTicketLoading(true);
            await api.create("/api/admin/customers", {
                sub_agent_id: data?.sub_agent.id,
                scheme_id: selectedSchemeId,
                series: newTicket.series.trim(),
                ticket_number: newTicket.ticket_number.trim(),
                name: newTicket.name.trim(),
                phone: newTicket.phone.trim(),
                gift_choice: newTicket.gift_choice.trim(),
            });
            toast.success("Ticket added 🎉");
            setTicketModal(false);
            setNewTicket({ series: "", ticket_number: "", name: "", phone: "", gift_choice: "" });
            fetchLedger(true);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to add ticket.");
        } finally { setTicketLoading(false); }
    };

    const getTotalCalc = () =>
        drawNumbers.reduce((acc, _, i) => acc + ((calcMultipliers[i] || 0) * getDrawQty(i)), 0);

    const getDenomTotal = () =>
        DENOMS.reduce((acc, d) => acc + (Number(denomValues[d]) || 0) * d, 0);

    /* ── PRINT & PDF ── */
    const handlePrintOrPdf = async (mode: 'print' | 'pdf') => {
        if (!data) return;
        const sa = data.sub_agent;
        const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });

        // ✅ Responsive column sizing for the installment table — with schemes that have many
        // draws (e.g. 15 installments), fixed px column widths made the table wider than the
        // printable page and got cut off on the right. Percentage widths + table-layout:fixed
        // guarantee the table always fits, no matter how many installments the scheme has.
        // (This table lives on the ledger page only — it can never affect the ticket cards,
        // which sit on their own page with a fixed, data-independent height.)
        const numDraws = Math.max(drawNumbers.length, 1);
        const FIXED_COLS_PCT = { idx: 6.5, ticket: 10, name: 19, village: 13.5, mobile: 14 }; // sums to 63
        const drawColPct = (100 - Object.values(FIXED_COLS_PCT).reduce((a, b) => a + b, 0)) / numDraws;
        const calcColPct = 100 / numDraws;
        const drawFontSize = numDraws > 18 ? "6.5px" : numDraws > 12 ? "7.5px" : numDraws > 8 ? "8.5px" : "9px";
        const calcFontSize = numDraws > 18 ? "8px" : numDraws > 12 ? "9px" : "10px";

        let calcCells = "";
        drawNumbers.forEach((dn, i) => {
            const mult = calcMultipliers[i] || 0;
            const val = getDrawQty(i);
            const res = val === 0 ? 0 : val * mult;
            calcCells += `
                <td style="width:${calcColPct}%;border-right:1px solid #000;padding:3px 2px;font-size:${calcFontSize};text-align:center;overflow:hidden;">
                    <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${val}*${mult}=${res}</div>
                    <div style="font-size:8px;color:#555;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${dn}</div>
                </td>`;
        });

        const drawHeaders = drawNumbers
            .map(dn => `<th style="border:1px solid #000;padding:4px 2px;font-size:${drawFontSize};background:#f0f0f0;width:${drawColPct}%;text-align:center;vertical-align:middle;">${dn}</th>`)
            .join("");

        const photoHtml = sa.photo
            ? `<img src="${STORAGE_URL}/${sa.photo}" style="width:90px;height:100px;object-fit:cover;border:1.5px solid #666;display:block;margin:auto;border-radius:50%;"/>`
            : `<div style="width:90px;height:90px;border-radius:50%;background:#ccc;border:1.5px solid #666;display:flex;align-items:center;justify-content:center;margin:auto;font-size:32px;font-weight:bold;color:#444;">${sa.name.charAt(0).toUpperCase()}</div>`;

        const memberRowArr = tickets.map((t, idx) => {
            const tNorm = normalizeTicket(`${t.series}-${t.ticket_number}`);
            const winnerData = winnerTickets[`${selectedSchemeId}_${tNorm}`];
            const isWinner = !!winnerData;

            let drawCells = drawNumbers.map((dn, dnIdx) => {
                const winDrawNo = winnerData?.installment?.installment_number || winnerData?.draw_number;

                if (isWinner && winDrawNo) {
                    if (dn === winDrawNo) {
                        const remainingCols = drawNumbers.length - dnIdx;
                        return `<td colspan="${remainingCols}" style="border:1px solid #000;padding:4px;text-align:center;vertical-align:middle;background-color:#d4edda;"></td>`;
                    }
                    if (dn > winDrawNo) {
                        return null; // Skip rendering empty cells, colspan covers them
                    }
                }
                const isPaid = t.draw_payments?.[dn] === "paid";
                return isPaid
                    ? `<td style="border:1px solid #000;padding:3px 2px;text-align:center;vertical-align:middle;background-color:#28a745;color:white;font-weight:bold;font-size:${drawFontSize};overflow:hidden;">paid</td>`
                    : `<td style="border:1px solid #000;padding:3px 2px;text-align:center;background-color:#e2e3e5;"></td>`;
            }).filter(Boolean).join("");

            let dName = t.name || "";
            try {
                const seg = new Intl.Segmenter("gu", { granularity: "grapheme" });
                const segs = Array.from(seg.segment(dName));
                if (segs.length > 16) dName = segs.slice(0, 16).map(s => s.segment).join("") + "...";
            } catch (e) {
                if (dName.length > 18) dName = dName.substring(0, 17) + "...";
            }

            let dVillage = t.village ?? sa.village ?? "";
            try {
                const seg = new Intl.Segmenter("gu", { granularity: "grapheme" });
                const segs = Array.from(seg.segment(dVillage));
                if (segs.length > 12) dVillage = segs.slice(0, 12).map(s => s.segment).join("") + "...";
            } catch (e) {
                if (dVillage.length > 14) dVillage = dVillage.substring(0, 13) + "...";
            }

            return `<tr style="font-size:12.5px;line-height:1.5;${isWinner ? 'background-color:#d4edda;' : ''}">
                <td class="idx-cell" style="border:1px solid #000;padding:5px 2px;text-align:center;font-weight:bold;letter-spacing:normal;text-overflow:clip;white-space:nowrap;">${idx + 1}</td>
                <td style="border:1px solid #000;padding:5px 4px;text-align:center;font-weight:bold;white-space:nowrap;">${t.series}-${t.ticket_number}</td>
               <td style="border:1px solid #000;padding:5px 6px;text-align:left;font-weight:600;white-space:nowrap;overflow:hidden;" title="${t.name}">${dName}</td>
 <td style="border:1px solid #000;padding:5px 6px;text-align:center;white-space:nowrap;overflow:hidden;" title="${t.village ?? sa.village ?? ""}">${dVillage}</td>
               <td class="mobile-cell" style="border:1px solid #000;padding:5px 2px;text-align:center;letter-spacing:normal;">${t.phone || ""}</td>
                ${drawCells}
            </tr>`;
        });

        const sds = drawSummaries.find(d => d.draw_number === payDraw);
        const drawSubs = subs.filter(s => s.draw_number === payDraw);
        const relSub = drawSubs.length > 0 ? drawSubs[drawSubs.length - 1] : undefined;
        const relDep = data.deposits?.find(d => d.draw_number === payDraw);
        const rawRelSub = data.subscriptions.find(s => s.draw_number === payDraw);

        // Use installment start date instead of payment date as requested
        let sdsDateRaw = installmentsMap[payDraw];
        if (!sdsDateRaw) {
            sdsDateRaw = relSub?.payment_date || relDep?.payment_date || rawRelSub?.payment_date || "";
        }

        let sdsDate = "";
        let sdsDateDisplay = today;

        if (sdsDateRaw) {
            const dObj = new Date(sdsDateRaw);
            if (!isNaN(dObj.getTime())) {
                sdsDate = dObj.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
                sdsDateDisplay = dObj.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
            } else {
                sdsDate = sdsDateRaw;
                sdsDateDisplay = sdsDateRaw;
            }
        }

        const sdsTicket = relSub ? relSub.ticket_count : (sds?.ticket_count ?? paidCount);
        const sdsTotal = relSub ? (relSub.grand_total ?? relSub.total) : (sds?.amount ?? grTotalWithPending);
        const sdsDeposit = relSub ? drawSubs.reduce((acc, s) => acc + num(s.deposit), 0) : num(sds?.deposit ?? selectedDrawDeposited);
        const sdsAdvance = relSub
            ? Math.max(
                drawSubs.reduce((acc, s) => acc + num(s.own_advance), 0),
                Math.max(0, sdsDeposit - sdsTotal),
                num((sds as any)?.advance_balance ?? (sds as any)?.advance ?? rawRelSub?.advance_balance ?? relDep?.advance_balance ?? 0)
            )
            : num(
                (sds as any)?.advance_balance ??
                (sds as any)?.advance ??
                rawRelSub?.advance_balance ??
                relDep?.advance_balance ??
                availableAdvance ??
                0
            );
        const sdsRemaining = relSub
            ? num(relSub.remaining)
            : (sds?.remaining !== undefined && sds.remaining !== null ? num(sds.remaining) : payableAmount);

        let summaryRowsHtml = `
            <tr>
                <td style="border:1px solid #000; padding:4px;">1</td>
                <td style="border:1px solid #000; padding:4px;">${payDraw}</td>
                <td style="border:1px solid #000; padding:4px;">${sdsTicket}</td>
                <td style="border:1px solid #000; padding:4px;">${fmt(sdsTotal)}</td>
                <td style="border:1px solid #000; padding:4px;">${fmt(sdsDeposit)}</td>
                <td style="border:1px solid #000; padding:4px;">${fmt(sdsAdvance)}</td>
                <td style="border:1px solid #000; padding:4px;">${fmt(sdsRemaining)}</td>
                <td style="border:1px solid #000; padding:4px;">${sdsDate}</td>
            </tr>`;

        // ✅ Header block (agent/scheme details) — shown only on the first member-list page
        const outerBoxHtml = `
        <div class="outer-box">
            <div class="hdr-grid">
                <div class="hdr-col">
                    <div class="info-row"><span class="info-lbl">સબ એજન્ટ કોડ :</span><span class="info-val big">${sa.sub_agent_code}</span></div>
                    <div class="info-row"><span class="info-lbl">સબ એજન્ટ નામ :</span><span class="info-val">${sa.name}</span></div>
                    <div class="info-row"><span class="info-lbl">ગામ :</span><span class="info-val">${sa.village || "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">મોબાઇલ નંબર :</span><span class="info-val">${sa.phone || "—"}</span></div>
                    <div class="inner-divider"></div>
                    <div class="info-row"><span class="info-lbl">મેઇન એજન્ટ કોડ :</span><span class="info-val lg">${sa.agent?.agent_code ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">મેઇન એજન્ટ નામ :</span><span class="info-val">${sa.agent?.name ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">ગામ :</span><span class="info-val">${sa.agent?.village ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">મોબાઇલ નંબર :</span><span class="info-val">${sa.agent?.phone ?? "—"}</span></div>
                </div>
                <div class="photo-col">${photoHtml}</div>
                <div class="right-col">
                    <div class="right-top" style="display:flex;align-items:center;justify-content:flex-end;padding:8px 15px;">
                        <span style="font-size:24px;font-weight:900;color:#000;">ઓફર : ${data?.scheme_name || "—"}</span>
                    </div>
                    <div class="right-bottom">
                        <div class="info-row"><span class="info-lbl">ફિલ્ડ માસ્ટર કોડ :</span><span class="info-val lg">${sa.agent?.field_master?.fm_code ?? sa.agent?.agent_code ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">ફિલ્ડ માસ્ટર નામ :</span><span class="info-val">${sa.agent?.field_master?.name ?? sa.agent?.name ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">ગામ :</span><span class="info-val">${sa.agent?.field_master?.village ?? sa.agent?.village ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">મોબાઇલ નંબર :</span><span class="info-val">${sa.agent?.field_master?.phone ?? sa.agent?.phone ?? "—"}</span></div>
                    </div>
                </div>
            </div>
            <div class="calc-section">
                <table class="calc-tbl"><tr>${calcCells}</tr></table>
                <div class="gr-line">
                    <div>ગિફ્ટ રાઉન્ડ નંબર ${payDraw}</div>
                </div>
            </div>
        </div>
        
        <table style="width:100%; border-collapse:collapse; border:1px solid #000; font-size:12px; margin-bottom: 5px; text-align:center;">
            <thead>
                <tr style="background:#f0f0f0;">
                    <th style="border:1px solid #000; padding:4px;">ક્રમ</th>
                    <th style="border:1px solid #000; padding:4px;">GR</th>
                    <th style="border:1px solid #000; padding:4px;">ટિકિટ</th>
                    <th style="border:1px solid #000; padding:4px;">ટોટલ</th>
                    <th style="border:1px solid #000; padding:4px;">જમા</th>
                    <th style="border:1px solid #000; padding:4px;">એડવાન્સ</th>
                    <th style="border:1px solid #000; padding:4px;">બાકી</th>
                    <th style="border:1px solid #000; padding:4px;">Date</th>
                </tr>
            </thead>
            <tbody>
                ${summaryRowsHtml}
            </tbody>
        </table>`;

        // ✅ Lightweight repeated header for continuation pages of the member list
        const continuedHeaderHtml = `
        <div class="ml-continued-header">
            <span><strong>સબ એજન્ટ કોડ:</strong> ${sa.sub_agent_code} — ${sa.name}</span>
            <span><strong>ગિફ્ટ રાઉન્ડ નંબર ${payDraw}</strong></span>
        </div>`;

        const tableHeadHtml = `
            <thead>
                <tr>
                    <th class="idx-cell" style="width:${FIXED_COLS_PCT.idx}%;">ક્રમ</th>
                    <th style="width:${FIXED_COLS_PCT.ticket}%;">ટિકિટ</th>
                    <th style="text-align:left;padding-left:6px;width:${FIXED_COLS_PCT.name}%;">સભ્ય નામ</th>
                    <th style="width:${FIXED_COLS_PCT.village}%;">ગામ</th>
                    <th style="width:${FIXED_COLS_PCT.mobile}%;">મોબાઇલ</th>
                    ${drawHeaders}
                </tr>
            </thead>`;

        // ✅ Use distinct fallback messages depending on target output
        const lNoticeObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === "ledger notice");
        const dynamicLedgerNotice = lNoticeObj?.message || "Notice: Agents must collect installments on time and submit the accounts to the office by the 12th to 14th of the month during office hours. No pending amounts will be allowed in the accounts, nor will late accounts be accepted. Please deposit according to the dates.";

        // ✅ Helper to get ticket notice based on paid status just like PrintTickets.tsx
        const getDynamicNotice = (isPaid: boolean) => {
            const targetGroup = isPaid ? "paid customers only" : "pending customers only";
            let msgObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === targetGroup);
            if (!msgObj) msgObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === "ticket notice");
            if (!msgObj) msgObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === "all customers");
            return msgObj?.message || "મેમ્બર મિત્રો એ લવાજમ ભર્યાં ની પાકી પહોંચ દર મહિને જાતે ઓનલાઈન ડાઉનલોડ કરી લેવી અથવા એજન્ટ પાસે થી મેળવી લેવી .લવાજમ ભરેલ નહીં હોઈ એવા મેમ્બર ને નિયમો અનુસાર ગિફ્ટ રાઉન્ડ નો લાભ મળવા પાત્ર નથી.ઓનલાઈન લવાજમ માહિતી અને રિઝલ્ટ માહિતી જોવા માટે નીચેની લીંક નો ઉપયોગ કરવો https://megaoffer.snhighwayfoodmall.in";
        };

        // ✅ First page carries the full agent/scheme header block, so it has less room.
        // Continuation pages only carry the lightweight repeated header, so they fit more.
        const FIRST_PAGE_ROWS = 21;
        const OTHER_PAGE_ROWS = 28;
        const memberRowChunks: string[][] = [];
        if (memberRowArr.length === 0) {
            memberRowChunks.push([]);
        } else {
            memberRowChunks.push(memberRowArr.slice(0, FIRST_PAGE_ROWS));
            for (let i = FIRST_PAGE_ROWS; i < memberRowArr.length; i += OTHER_PAGE_ROWS) {
                memberRowChunks.push(memberRowArr.slice(i, i + OTHER_PAGE_ROWS));
            }
        }

        let memberListPagesHtml = "";
        memberRowChunks.forEach((rowsChunk, pageIdx) => {
            const isFirstPage = pageIdx === 0;
            const isLastPage = pageIdx === memberRowChunks.length - 1;
            const pageLabel = memberRowChunks.length > 1 ? ` (Page ${pageIdx + 1}/${memberRowChunks.length})` : "";

            memberListPagesHtml += `
    <div class="ledger-page" style="${isLastPage ? '' : 'page-break-after:always;'}">
        ${isFirstPage ? outerBoxHtml : continuedHeaderHtml}
        <div class="ml-title">મેમ્બર લિસ્ટ - ગિફ્ટ રાઉન્ડ ${payDraw}${pageLabel}</div>
        <table class="ml-tbl">
            ${tableHeadHtml}
            <tbody>${rowsChunk.join("")}</tbody>
        </table>
        ${isLastPage ? `
        <div class="notice-red"><strong>Notice :</strong> <span style="font-weight: normal;">${dynamicLedgerNotice.replace(/^Notice:\s*/i, '')}</span></div>
        <div class="sig-box"><div style="font-weight:bold;font-size:12px;margin-bottom:15px;">Agent Signature</div><div style="text-align:left;font-weight:bold;font-size:11px;">Date :</div></div>
        <div style="clear:both;"></div>` : ""}
    </div>`;
        });

        const paidTickets = data.tickets.filter(t => t.draw_payments?.[payDraw] === "paid");

        const ticketPages = paidTickets.map((t) => {
            const sequenceNumber = data.tickets.findIndex(x => x.id === t.id) + 1;

            let issueDate = sdsDateDisplay;
            const drawDateStr = installmentsMap[payDraw];
            if (drawDateStr) {
                const dObj = new Date(drawDateStr);
                if (!isNaN(dObj.getTime())) {
                    issueDate = dObj.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
                } else {
                    issueDate = drawDateStr;
                }
            }

            const isPaid = true;
            const dynamicTicketNotice = getDynamicNotice(isPaid);

            // ✅ Notice the span formatting directly hugs the dynamicTicketNotice variable to prevent the pre-wrap spacing bug
            return `
            <div class="ticket-card">
                <div class="t-content">
                    <div class="t-header">
                        <div class="diamond-box">
                            <div class="diamond-inner">
                                <div class="d-offer">ઓફર</div>
                                <div class="d-scheme">${data.scheme_name || "ફૂડ ઓફર"}</div>
                            </div>
                        </div>
                        <div class="id-section">
                            <div class="id-label">મેમ્બર આઈ.ડી.નંબર</div>
                            <div class="id-value">${t.series}-${t.ticket_number}</div>
                        </div>
                        <div class="mega-badge">
                            <div class="mb-sp">SPECIAL</div>
                            <div class="mb-mg">MEGA</div>
                            <div class="mb-of">OFFER</div>
                        </div>
                    </div>
                    <div class="t-title">ફૂડ ઓફર ઈન્ટોલમેન્ટ-(રાઉન્ડ ${payDraw})</div>
                    <div class="t-form">
                        <div class="t-row">
                            <span class="t-label">નામ:-</span>
                            <span class="t-val">${t.name}</span>
                        </div>
                        <div class="t-row">
                            <span class="t-label">ગામ:-</span>
                            <span class="t-val">${t.village ?? sa.village ?? "—"}</span>
                        </div>
                        <div class="t-row">
                            <span class="t-label">મોબાઈલ નંબર:-</span>
                            <span class="t-val">${t.phone || "—"}</span>
                        </div>
                        <div class="split-row">
                            <div class="t-row">
                                <span class="t-label">રીસીપ નંબર:-</span>
                                <span class="t-val">${sequenceNumber}</span>
                            </div>
                            <div class="t-row">
                                <span class="t-label">તારીખ:-</span>
                                <span class="t-val">${issueDate}</span>
                            </div>
                        </div>
                        <div class="t-row notice">
                            <span class="t-label" style="align-items: flex-start; padding-top: 6px;">સુચના :-</span>
                            <span class="t-val" style="font-size: 10px; align-items: flex-start; padding-top: 6px; line-height: 1.35; white-space: pre-wrap;">${dynamicTicketNotice}</span>
                        </div>
                        <div class="t-row" style="display: flex; padding: 4px 6px; align-items: stretch;">
                            <div style="flex: 1; border-right: 1px dashed #ccc; padding-right: 6px;">
                                <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">સબ એજન્ટ નામ</div>
                                <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                                    <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.name}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${sa.sub_agent_code}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.village ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${sa.phone || "—"}</td></tr>
                                </table>
                            </div>
                            <div style="flex: 1; padding-left: 6px;">
                                <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">મેઇન એજન્ટ</div>
                                <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                                    <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.name ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.agent_code ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.village ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.phone || "—"}</td></tr>
                                </table>
                            </div>
                        </div>
                        <div class="t-row signature-row">
                            <span class="t-label">સહી..</span>
                            <span class="t-val" style="font-size: 16px; color: #16a34a; text-align:left; padding-left:10px;">${isPaid ? "✓" : ""}</span>
                        </div>
                    </div>
                </div>
            </div>`;
        });

        // Split tickets into groups of 4 (2x2 per page) for proper page breaks
        let ticketPagesHtml = "";
        if (paidTickets.length === 0) {
            ticketPagesHtml = '<div class="no-tickets"><p style="font-size:16px;font-weight:bold;">GR ' + payDraw + ' માટે કોઈ paid tickets નથી</p><p style="color:#888;">Mark tickets as paid in the ledger to print individual receipts.</p></div>';
        } else {
            for (let i = 0; i < ticketPages.length; i += 4) {
                const chunk = ticketPages.slice(i, i + 4).join("");
                const isLast = (i + 4) >= ticketPages.length;
                ticketPagesHtml += '<div class="tickets-page" style="' + (isLast ? '' : 'page-break-after:always;') + '"><div class="ticket-grid">' + chunk + '</div></div>';
            }
        }

        const fullHtml = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<title>Ledger — ${sa.sub_agent_code}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
<style>
    @page { size: A4 portrait; margin: 8mm; }
    * { box-sizing:border-box; margin:0; padding:0; }
    html, body { width: 100%; height: 100%; }
    body { margin:0; padding:0; font-family:'Noto Sans Gujarati',Arial,sans-serif; font-size:16px; color:#000; background:#fff; }
    
    /* Ledger Watermark Styles */
    .ledger-watermark-center{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:0;pointer-events:none;text-align:center;}
    .ledger-watermark-center img{width:700px;opacity:0.07;mix-blend-mode:multiply;display:block;}
    
    /* ✅ CSS OPTIMIZED WATERMARK PATTERN - Replaces the huge loop */
    .ledger-watermark-lines {
        position:fixed; top:-30%; left:-20%; width:140%; height:160%; z-index:0; pointer-events:none;
        background-repeat: repeat;
        background-size: 2000px 2000px;
        opacity: 0.8;
    }
    
    .ledger-page, .tickets-page, .ml-tbl, .outer-box, .ticket, .no-tickets{position:relative;z-index:1;}
  .ledger-page, .tickets-page { 
    background-size: 100% 350mm;
    background-position: top center;
    background-repeat: repeat-y;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
}
    .ledger-page { 
        page-break-after:always; 
        padding: 10mm 8mm 6mm;
    }
    .outer-box { border:2px solid #000; margin-bottom:8px; background: transparent; }
    .hdr-grid { display:grid; grid-template-columns:1fr 110px 1fr; border-bottom:1.5px solid #000; }
    .hdr-col { padding:6px 8px; }
    .hdr-col + .hdr-col { border-left:1.5px solid #000; }
    .info-row { display:flex; gap:4px; margin-bottom:2px; align-items:baseline; }
    .info-lbl { color:#333; font-size:12px; white-space:nowrap; min-width:110px; }
    .info-val { font-weight:700; font-size:13px; }
    .info-val.big { font-size:22px; font-weight:900; line-height:1; }
    .info-val.lg  { font-size:16px; font-weight:900; }
    .inner-divider { border-top:1px solid #000; margin:5px 0; }
    .photo-col { display:flex; align-items:center; justify-content:center; padding:6px 4px; }
    .right-col { display:flex; flex-direction:column; }
    .right-top { display:flex; justify-content:flex-end; padding:4px 6px; border-bottom:1px solid #000; }
    .right-bottom { padding:6px 8px; flex:1; }
    .ledger-mega-badge { background:#111; color:#fff; border:2px solid #888; border-radius:4px; padding:4px 10px; text-align:center; font-weight:900; line-height:1.25; min-width:80px; }
    .ledger-mega-badge .mb-sp   { font-size:7px; letter-spacing:2px; text-transform:uppercase; }
    .ledger-mega-badge .mb-mega { font-size:14px; font-weight:900; }
    .ledger-mega-badge .mb-num  { display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-radius:50%; background:#fff; color:#111; font-size:14px; font-weight:900; margin:2px auto; }
    .ledger-mega-badge .mb-offer { font-size:8px; letter-spacing:2px; }
    .calc-section { border-top:1.5px solid #000; }
    .calc-tbl { width:100%; border-collapse:collapse; table-layout:fixed; }
    .calc-tbl td { border-right:1px solid #000; padding:2px 5px; font-size:12px; text-align:center; white-space:nowrap; }
    .calc-tbl td:last-child { border-right:none; }
    .gr-line { display:flex; justify-content:space-between; font-weight:bold; font-size:11px; padding:3px 8px; border-top:1px solid #000; }
    .ml-continued-header { display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #000; padding-bottom:6px; margin-bottom:4px; font-size:12px; }
    .ml-title { text-align:center; font-size:18px; font-weight:900; margin:6px 0 4px; text-decoration:underline; }
    .ml-tbl { width:100%; border-collapse:collapse; border:2px solid #000; font-size:13px; table-layout:fixed; }
    .ml-tbl th, .ml-tbl td { overflow:hidden; letter-spacing:1px; white-space:nowrap; text-overflow:ellipsis; max-width:0; text-rendering: optimizeLegibility; font-variant-ligatures: normal; font-feature-settings: "liga" 1, "clig" 1; }
    .ml-tbl td.mobile-cell, .ml-tbl td.idx-cell, .ml-tbl th.idx-cell { text-overflow:clip; letter-spacing:normal; }
    .ml-tbl th { background: rgba(240, 240, 240, 0.5); border:1px solid #000; padding:5px 6px; font-size:12px; text-align:center; font-weight:700; }
    .ml-tbl td { border:1px solid #000; padding:3px 4px; }
    .ml-tbl tr { break-inside: avoid; page-break-inside: avoid; }
    .notice-red { color:#c00; font-size:14px; font-weight:bold; margin-top:7px; line-height:1.6; text-align:left; white-space:pre-wrap; }
    .sig-box { float:right; border:1.5px solid #000; width:200px; height:50px; padding:5px 10px; margin-top:6px; text-align:center; }
    .no-tickets { text-align:center; padding:40px; font-size:14px; color:#666; }
    @media print { .ledger-page { page-break-after:always; } }

.tickets-page {
    padding-left: 8mm;
    padding-right: 8mm;
    padding-top: 8mm;
    padding-bottom: 6mm;
    margin: 0;
    width: 100%;
    /* A4 height (297mm) minus the @page margin (8mm top + 8mm bottom) */
    height: 281mm;
    box-sizing: border-box;
    overflow: hidden;
}
    .ticket-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
        gap: 4mm;
        margin: 0;
        padding: 2mm;
        width: 100%;
        height: 100%;
        box-sizing: border-box;
    }
    .ticket-card {
        background: transparent;
        border: 1px dashed #888;
        padding: 6px 10px;
        position: relative;
        font-family: Arial, sans-serif;
        break-inside: avoid;
        page-break-inside: avoid;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .watermark-container {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        pointer-events: none;
        z-index: 0;
        overflow: hidden;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    
    /* ✅ CSS OPTIMIZED TICKET BACKGROUND */
    .wm-svg-bg {
        position: absolute;
        top: 0; left: 0;
        width: 100%;
        height: 100%;
        background-repeat: no-repeat;
        background-size: 100% 100%;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .watermark-logo-img {
        position: absolute;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        width: 350px;
        opacity: 0.35;
        filter: grayscale(100%) contrast(1.5);
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    @media print {
        .watermark-container, .wm-svg-bg, .watermark-logo-img {
            display: block !important;
            visibility: visible !important;
        }
    }
    .t-content { position: relative; z-index: 1; display: flex; flex-direction: column; height: 100%; }
    .t-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2px; }
    .diamond-box { width: 55px; height: 55px; background: #e6f2ff; border: 1.5px solid #000; transform: rotate(45deg); display: flex; align-items: center; justify-content: center; margin-top: 6px; margin-left: 6px; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .diamond-box .diamond-inner { transform: rotate(-45deg); text-align: center; line-height: 1.2; }
    .diamond-box .diamond-inner .d-offer { font-weight: 900; font-size: 11px; color: #002244; }
    .diamond-box .diamond-inner .d-scheme { font-weight: 900; font-size: 9px; color: #cc0000; max-width: 52px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .id-section { display: flex; flex-direction: column; align-items: center; }
    .id-label { background: #ffffe0; border: 1px solid #999; padding: 2px 15px; border-radius: 4px; font-weight: bold; font-size: 11px; margin-bottom: 4px; color: #000; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .id-value { background: #ffe6f2; border: 1px solid #999; padding: 2px 25px; border-radius: 12px; font-weight: bold; font-size: 13px; min-width: 120px; text-align: center; color: #000; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .mega-badge { background: #000; border: 2.5px solid #ffb300; border-radius: 50%; width: 60px; height: 60px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; box-shadow: 2px 2px 5px rgba(0,0,0,0.2); -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .mb-sp { color: #ffb300; font-size: 7px; font-weight: bold; letter-spacing: 1px; }
    .mb-mg { color: #fff; font-size: 16px; font-weight: 900; }
    .mb-of { color: #fff; font-size: 10px; font-weight: bold; }
    .t-title { text-align: center; color: #cc0000; font-weight: 900; font-size: 14px; margin: 4px 0; letter-spacing: 0.5px; }
    .t-form { display: flex; flex-direction: column; flex-grow: 1; gap: 4px; padding-bottom: 4px; }
    .t-row { display: flex; background: #fff; border: 1px solid #aaa; min-height: 26px; align-items: stretch; }
    .t-row.notice { min-height: 40px; }
    .t-row.signature-row { margin-top: auto; min-height: 30px; }
    .t-label { color: #cc0000; font-weight: bold; font-size: 12.5px; padding: 3px 8px; white-space: nowrap; display: flex; align-items: center; }
    .t-val { flex: 1; padding: 3px 8px; font-weight: bold; font-size: 11.5px; color: #000; display: flex; align-items: center; }
    .split-row { display: flex; gap: 10px; }
    .split-row .t-row { flex: 1; }
</style></head><body>

    ${memberListPagesHtml}

    ${isCustomLedger ? '' : ticketPagesHtml}

    ${mode === 'print' ? `
    <!-- ✅ ADDED TIMEOUT FALLBACK TO PREVENT 2 MINUTE HANGS -->
    <script>
        let hasPrinted = false;
        function triggerPrint() {
            if (hasPrinted) return;
            hasPrinted = true;
            window.print();
            setTimeout(function(){ window.close(); }, 800);
        }
        window.onload = triggerPrint;
        setTimeout(triggerPrint, 1500);
    </script>
    ` : ''}
</body></html>`;

        if (mode === 'print') {
            const win = window.open("", "_blank");
            if (!win) return;
            win.document.write(fullHtml);
            win.document.close();
        } else {
            const toastId = toast.loading("Generating PDF... Please wait.");
            try {
                const iframe = document.createElement('iframe');
                iframe.style.position = 'fixed';
                iframe.style.right = '100vw'; // offscreen
                iframe.style.top = '100vh';
                iframe.style.width = '1200px';
                iframe.style.height = '100vh';
                document.body.appendChild(iframe);

                const win = iframe.contentWindow;
                if (!win) throw new Error("Iframe failed");

                let pdfHtml = fullHtml;
                // Inject overrides to make screen rendering exactly match A4 print rendering
                pdfHtml = pdfHtml.replace('</style>', `
                    /* Force A4 dimensions and visibility for html2canvas */
                    body { width: 210mm !important; margin: 0 auto !important; background: white; }
                    .ledger-page, .tickets-page {
                        width: 210mm !important;
                        box-sizing: border-box !important;
                        margin: 0 auto !important;
                        background: white !important;
                    }
                    .ledger-page {
                        padding: 18mm 16mm 14mm !important;
                        min-height: 297mm !important;
                    }
                    .tickets-page {
                        padding: 16mm 16mm 14mm !important;
                        height: 297mm !important;
                    }
                    .watermark-container, .wm-svg-bg, .watermark-logo-img {
                        display: block !important;
                        visibility: visible !important;
                    }
                </style>`);
                win.document.write(pdfHtml);
                win.document.close();

                // wait for fonts and images to load
                await new Promise(r => setTimeout(r, 2000));

                const pages = win.document.querySelectorAll('.ledger-page, .tickets-page');
                const doc = new jsPDF('p', 'mm', 'a4');

                for (let i = 0; i < pages.length; i++) {
                    toast.update(toastId, { render: `Generating PDF... (Page ${i + 1} of ${pages.length})` });
                    await new Promise(r => setTimeout(r, 20)); // Yield to main thread to prevent freeze

                    if (i > 0) doc.addPage();
                    const canvas = await html2canvas(pages[i] as HTMLElement, {
                        scale: 1.5,
                        useCORS: true,
                        logging: false
                    });
                    const imgData = canvas.toDataURL('image/jpeg', 0.85);
                    const pdfWidth = doc.internal.pageSize.getWidth();
                    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                    doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                }

                toast.update(toastId, { render: "Saving PDF file..." });
                await new Promise(r => setTimeout(r, 50));

                doc.save(`Ledger-${sa.sub_agent_code}.pdf`);
                document.body.removeChild(iframe);
                toast.update(toastId, { render: "PDF downloaded successfully!", type: "success", isLoading: false, autoClose: 3000 });
            } catch (err) {
                console.error(err);
                toast.update(toastId, { render: "Error generating PDF", type: "error", isLoading: false, autoClose: 3000 });
            }
        }
    };

    if (loading || schemesLoading) {
        return (
            <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
                <Spinner color="success" style={{ width: "3rem", height: "3rem" }} />
                <p className="mt-3 text-body-secondary fw-bold fs-5">Loading Ledger...</p>
            </div>
        );
    }

    if (!data) return (
        <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
            <p className="text-muted fw-bold fs-5">No data found. Please select a scheme.</p>
            <Button color="secondary" onClick={() => navigate("/subscriptions")}>Go Back</Button>
        </div>
    );

    const sa = data.sub_agent;
    // currently selected scheme object for dropdown UI (used to show ACTIVE badge/padding)
    const activeSchemeInDropdown = schemes.find(s => s.id === selectedSchemeId);

    return (
        <div className="bg-body-secondary" style={{ minHeight: "100vh", padding: "85px 20px 40px 20px" }}>
            <div style={{ maxWidth: "1700px", margin: "0 auto" }}>
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-body">
                    <CardBody className="p-4 p-lg-5">

                        {/* ══════ HEADER ══════ */}
                        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center mb-4 pb-3 border-bottom gap-3">
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                <h4 className="mb-0 fw-bold text-body" style={{ fontSize: "22px" }}>Ledger Management</h4>
                                {!isReadOnlyUser ? (
                                    <Badge color="primary" pill className="px-3 py-1 fs-6 shadow-sm">GR: {payDraw}</Badge>
                                ) : (
                                    <div className="d-flex align-items-center gap-2">
                                        <Badge color="info" pill className="px-3 py-1 fs-6 shadow-sm">Total Tickets: {tickets.length}</Badge>
                                        <Badge color="primary" pill className="px-3 py-1 fs-6 shadow-sm">GR: {payDraw}</Badge>
                                    </div>
                                )}
                            </div>
                            <div className="d-flex align-items-center gap-3 flex-wrap">

                                {/* ✅ SEARCH BAR — hidden for Read-Only roles (FM, Main Agent, Sub Agent) */}
                                {!isReadOnlyUser && (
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
                                )}

                                {/* SCHEME DROPDOWN */}
                                <div className="d-flex align-items-center gap-2">
                                    <Label className="fw-bold text-body-secondary small text-uppercase mb-0" style={{ fontSize: "12px" }}>Scheme:</Label>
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

                                {/* DRAW SELECTOR FOR READ-ONLY USERS */}
                                {isReadOnlyUser && drawNumbers.length > 0 && (
                                    <div className="d-flex align-items-center gap-2">
                                        <Label className="fw-bold text-body-secondary small text-uppercase mb-0" style={{ fontSize: "12px" }}>GR:</Label>
                                        <Input
                                            type="select"
                                            value={payDraw}
                                            onChange={(e) => setPayDraw(Number(e.target.value))}
                                            className="fw-bold border-secondary-subtle bg-body shadow-sm"
                                            style={{ minWidth: "110px", fontSize: "14px" }}
                                        >
                                            {drawNumbers.map(dn => (
                                                <option key={dn} value={dn}>GR {dn}</option>
                                            ))}
                                        </Input>
                                    </div>
                                )}

                                {!(isReadOnlyUser || isCustomLedger) && (
                                    <Button color="success" onClick={() => fetchLedger(false)} disabled={schemesLoading} className="fw-bold shadow-sm px-4">
                                        {schemesLoading ? <Spinner size="sm" /> : "Refresh"}
                                    </Button>
                                )}
                                <Button color="danger" outline onClick={() => handlePrintOrPdf('pdf')} className="bg-body shadow-sm fw-medium border-danger d-flex align-items-center gap-2">
                                    <i className="ri-file-pdf-line text-danger" /> PDF
                                </Button>
                                <Button outline color="secondary" onClick={() => handlePrintOrPdf('print')} className="fw-medium border-secondary-subtle bg-body shadow-sm d-flex align-items-center gap-2">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="6 9 6 2 18 2 18 9" />
                                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                                        <rect x="6" y="14" width="12" height="8" />
                                    </svg>
                                    {t("print")}
                                </Button>
                                {!(isReadOnlyUser || isCustomLedger) && (
                                    <Button color="danger" outline onClick={() => navigate(`/subscriptions/print-tickets/${subAgentId}`)} className="bg-body shadow-sm fw-medium d-flex align-items-center gap-2">
                                        <i className="ri-ticket-line" /> Print Tickets
                                    </Button>
                                )}
                                <Button outline color="secondary" className="bg-body shadow-sm fw-medium border-secondary-subtle" onClick={() => navigate("/subscriptions")}>{t("back")}</Button>
                            </div>
                        </div>

                        {/* ✅ HIERARCHY INFO BAR */}
                        <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 p-3 bg-body-tertiary border rounded-3 shadow-sm">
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

                        {/* ══════ DRAW NAV & TICKET MATRIX TABLE ══════ */}
                        {isReadOnlyUser ? (
                            <Card className="border-0 shadow-sm mb-5">
                                <CardBody className="p-4 p-md-5 text-center">
                                    <div className="avatar-lg mx-auto mb-3">
                                        <div className="avatar-title bg-danger-subtle text-danger rounded-circle fs-1" style={{ width: "72px", height: "72px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                                            <i className="ri-file-pdf-line" style={{ fontSize: "36px" }}></i>
                                        </div>
                                    </div>
                                    <h4 className="fw-bold mb-2">Ledger Download & Print — GR {payDraw}</h4>
                                    <p className="text-body-secondary mb-3 mx-auto" style={{ maxWidth: "520px", fontSize: "14px" }}>
                                        તમે નીચે આપેલા બટનનો ઉપયોગ કરીને આ યોજનાની ખાતાવહી (રાઉન્ડ {payDraw}) PDF ડાઉનલોડ અથવા પ્રિન્ટ કરી શકો છો.
                                    </p>

                                    {/* Quick Draw Switcher Pills */}
                                    {drawNumbers.length > 0 && (
                                        <div className="d-flex justify-content-center flex-wrap gap-2 mb-4">
                                            {drawNumbers.map(dn => (
                                                <Button
                                                    key={dn}
                                                    color={payDraw === dn ? "primary" : "light"}
                                                    size="sm"
                                                    className="rounded-pill px-3 fw-bold"
                                                    onClick={() => setPayDraw(dn)}
                                                >
                                                    GR {dn}
                                                </Button>
                                            ))}
                                        </div>
                                    )}

                                    <div className="d-flex justify-content-center flex-wrap gap-3">
                                        <Button color="danger" onClick={() => handlePrintOrPdf('pdf')} className="px-4 py-2 fw-semibold shadow-sm d-flex align-items-center gap-2">
                                            <i className="ri-file-pdf-line fs-5" /> Download PDF (GR {payDraw})
                                        </Button>
                                        <Button color="secondary" outline onClick={() => handlePrintOrPdf('print')} className="px-4 py-2 fw-semibold shadow-sm d-flex align-items-center gap-2">
                                            <i className="ri-printer-line fs-5" /> Print Ledger (GR {payDraw})
                                        </Button>
                                    </div>
                                </CardBody>
                            </Card>
                        ) : (
                            <>
                                {/* ══════ DRAW NAV (Floating, Wrapping, but Sized to Align) ══════ */}
                                <div className="d-flex flex-wrap gap-0 mb-4" style={{ paddingLeft: "60px" }}>
                                    {drawNumbers.map(dn => {
                                        const paidInDraw = tickets.filter(t => isActiveForDraw(t, dn) && t.draw_payments?.[dn] === "paid").length;
                                        return (
                                            <div key={dn} className="px-1 mb-2" style={{ width: "85px", minWidth: "85px", maxWidth: "85px", display: "flex", justifyContent: "center" }}>
                                                <Button color={payDraw === dn ? "success" : "light"}
                                                    className={`rounded-pill fw-bold border-0 position-relative w-100 ${payDraw !== dn ? "text-body-secondary bg-body-tertiary" : "shadow-sm"}`}
                                                    style={{ fontSize: "13px", padding: "4px 0", transition: "all 0.2s" }} onClick={() => setPayDraw(dn)}>
                                                    GR {dn}
                                                    {paidInDraw > 0 && (
                                                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger shadow-sm" style={{ fontSize: "9px", zIndex: 10 }}>{paidInDraw}</span>
                                                    )}
                                                </Button>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* ══════ TICKET MATRIX TABLE ══════ */}
                                <div className="table-responsive mb-5 shadow-sm rounded-3 border bg-body">
                                    <Table bordered hover className="align-middle text-center mb-0 text-body" style={{ whiteSpace: "nowrap" }}>
                                        <thead className="table-light text-body-secondary text-uppercase small" style={{ letterSpacing: "0.5px" }}>
                                            <tr>
                                                <th style={{ width: "60px", minWidth: "60px", maxWidth: "60px", padding: "10px" }}>No.</th>
                                                {drawNumbers.map((dn, index) => {
                                                    const drawPrice = calcMultipliers[index] || 0;
                                                    const drawTotal = getDrawQty(index) * (calcMultipliers[index] || 0);
                                                    return (
                                                        <th key={dn} style={{ width: "85px", minWidth: "85px", maxWidth: "85px", padding: "10px 4px" }}>
                                                            {dn}
                                                            <div className="fw-bold text-primary small mt-1">{Number(drawPrice).toFixed(2)}</div>
                                                            <div className="text-success fw-bold mt-1" style={{ fontSize: "11px" }}>₹{fmt(drawTotal)}</div>
                                                        </th>
                                                    );
                                                })}
                                                <th style={{ padding: "15px" }}>Ticket Number</th>
                                                <th style={{ padding: "15px" }}>Offer</th>
                                                <th className="text-start ps-3" style={{ padding: "15px" }}>Name</th>
                                                <th style={{ padding: "15px", minWidth: "150px" }}>Note</th>
                                                {!(isReadOnlyUser || isCustomLedger) && <th style={{ padding: "15px" }}>Actions</th>}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {tickets.length === 0 ? (
                                                <tr>
                                                    <td colSpan={drawNumbers.length + 6} className="p-5 text-body-secondary text-center">
                                                        <div className="fw-bold fs-5 mb-2">No tickets found</div>
                                                        <div className="small">Add tickets using the "+ Add Ticket" button above</div>
                                                    </td>
                                                </tr>
                                            ) : tickets.map((t, i) => {
                                                const tNorm = normalizeTicket(`${t.series}-${t.ticket_number}`);
                                                const winnerData = winnerTickets[`${selectedSchemeId}_${tNorm}`];
                                                const isWinner = !!winnerData;

                                                return (
                                                    <tr key={t.id} className={isWinner ? "bg-success-subtle border-success" : ""}>
                                                        <td className="fw-bold text-body-secondary">{i + 1}</td>
                                                        {drawNumbers.map((dn, dnIdx) => {
                                                            const winDrawNo = winnerData?.installment?.installment_number || winnerData?.draw_number;
                                                            const winPrize = winnerData?.prize?.prize_name || winnerData?.prize_name || 'Winner';
                                                            const winAmount = winnerData?.prize?.prize_amount || winnerData?.prize_amount;

                                                            if (isWinner && winDrawNo) {
                                                                if (dn === winDrawNo) {
                                                                    const remainingCols = drawNumbers.length - dnIdx;
                                                                    const markedBy = t.draw_marked_by?.[dn];
                                                                    const isOnlinePayment = markedBy === 'Online Payment';
                                                                    const isPaid = t.draw_payments?.[dn] === "paid";
                                                                    return (
                                                                        <td key={dn} colSpan={remainingCols} className="p-2 align-middle bg-success bg-opacity-10 text-start">
                                                                            <div className="d-flex align-items-center gap-3">
                                                                                <div className="d-flex flex-column align-items-center gap-1">
                                                                                    {isOnlinePayment ? (
                                                                                        <div className="d-flex flex-column align-items-center gap-1">
                                                                                            <div className="rounded-pill py-0 px-2 fw-bold border-0" style={{ fontSize: "11px", minWidth: "40px", background: "linear-gradient(135deg, #0ea5e9, #6366f1)", color: "#fff", textAlign: "center", cursor: "default", userSelect: "none", boxShadow: "0 2px 8px rgba(99,102,241,0.35)" }}>
                                                                                                Yes
                                                                                            </div>
                                                                                            <span style={{ fontSize: "9px", fontWeight: 700, color: "#6366f1", letterSpacing: "0.03em" }}>💳 Online</span>
                                                                                        </div>
                                                                                    ) : (
                                                                                        <div className="d-flex flex-column align-items-center gap-1">
                                                                                            {isReadOnlyUser || isCustomLedger ? (
                                                                                                <span className={`badge rounded-pill py-1 px-2 fw-bold ${isPaid ? "bg-success" : "bg-danger"}`}
                                                                                                    style={{ fontSize: "11px", minWidth: "40px", cursor: "default" }}>
                                                                                                    {isPaid ? "Yes" : "No"}
                                                                                                </span>
                                                                                            ) : !isPaid ? (
                                                                                                <Button size="sm" outline color="danger"
                                                                                                    className="rounded-pill py-0 px-2 fw-bold bg-body"
                                                                                                    style={{ fontSize: "11px", minWidth: "40px" }}
                                                                                                    onClick={() => handleTicketToggleClick(t.id, dn, "yes")}>No</Button>
                                                                                            ) : (
                                                                                                <Button size="sm" color="success"
                                                                                                    className="rounded-pill py-0 px-2 fw-bold border-0 shadow-sm"
                                                                                                    style={{ fontSize: "11px", minWidth: "40px" }}
                                                                                                    onClick={() => handleTicketToggleClick(t.id, dn, "no")}>Yes</Button>
                                                                                            )}
                                                                                            <span className="text-body-tertiary fw-medium" style={{ fontSize: "9px" }}>
                                                                                                {markedBy ?? ""}
                                                                                            </span>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                                <div className="d-flex flex-column align-items-start border-start border-success border-opacity-25 ps-3" style={{ lineHeight: "1.4" }}>
                                                                                    <div className="text-dark fw-bold" style={{ fontSize: "11px", whiteSpace: "normal", wordBreak: "break-word" }}>
                                                                                        <span className="text-secondary me-1">GR {dn} -</span>
                                                                                        {winPrize}
                                                                                    </div>
                                                                                    {winAmount && (
                                                                                        <div className="fw-bold mt-1" style={{ fontSize: "11px", color: "#dc3545" }}>
                                                                                            ₹{winAmount}
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </td>
                                                                    );
                                                                }
                                                                if (dn > winDrawNo) {
                                                                    return null;
                                                                }

                                                                // For past draws (dn < winDrawNo), they should still be toggleable just like any normal ticket
                                                                const isPaid = t.draw_payments?.[dn] === "paid";
                                                                const markedBy = t.draw_marked_by?.[dn];
                                                                const isOnlinePayment = markedBy === 'Online Payment';
                                                                return (
                                                                    <td key={dn} className="p-2 align-middle">
                                                                        <div className="d-flex flex-column align-items-center gap-1">
                                                                            {isOnlinePayment ? (
                                                                                <div className="d-flex flex-column align-items-center gap-1">
                                                                                    <div className="rounded-pill py-0 px-2 fw-bold border-0" style={{ fontSize: "11px", minWidth: "40px", background: "linear-gradient(135deg, #0ea5e9, #6366f1)", color: "#fff", textAlign: "center", cursor: "default", userSelect: "none", boxShadow: "0 2px 8px rgba(99,102,241,0.35)" }}>
                                                                                        Yes
                                                                                    </div>
                                                                                    <span style={{ fontSize: "9px", fontWeight: 700, color: "#6366f1", letterSpacing: "0.03em" }}>💳 Online</span>
                                                                                </div>
                                                                            ) : (
                                                                                <div className="d-flex flex-column align-items-center gap-1">
                                                                                    {isReadOnlyUser || isCustomLedger ? (
                                                                                        <span className={`badge rounded-pill py-1 px-2 fw-bold ${isPaid ? "bg-success" : "bg-danger"}`}
                                                                                            style={{ fontSize: "11px", minWidth: "40px", cursor: "default" }}>
                                                                                            {isPaid ? "Yes" : "No"}
                                                                                        </span>
                                                                                    ) : !isPaid ? (
                                                                                        <Button size="sm" outline color="danger"
                                                                                            className="rounded-pill py-0 px-2 fw-bold bg-body"
                                                                                            style={{ fontSize: "11px", minWidth: "40px" }}
                                                                                            onClick={() => handleTicketToggleClick(t.id, dn, "yes")}>No</Button>
                                                                                    ) : (
                                                                                        <Button size="sm" color="success"
                                                                                            className="rounded-pill py-0 px-2 fw-bold border-0 shadow-sm"
                                                                                            style={{ fontSize: "11px", minWidth: "40px" }}
                                                                                            onClick={() => handleTicketToggleClick(t.id, dn, "no")}>Yes</Button>
                                                                                    )}
                                                                                    <span className="text-body-tertiary fw-medium" style={{ fontSize: "9px" }}>
                                                                                        {markedBy ?? ""}
                                                                                    </span>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </td>
                                                                );
                                                            }

                                                            const isPaid = t.draw_payments?.[dn] === "paid";
                                                            return (
                                                                <td key={dn} className="p-2">
                                                                    <div className="d-flex flex-column align-items-center gap-1">
                                                                        {(() => {
                                                                            const markedBy = t.draw_marked_by?.[dn];
                                                                            const isOnlinePayment = markedBy === 'Online Payment';

                                                                            if (isOnlinePayment) {
                                                                                return (
                                                                                    <div className="d-flex flex-column align-items-center gap-1">
                                                                                        <div
                                                                                            className="rounded-pill py-0 px-2 fw-bold border-0"
                                                                                            style={{
                                                                                                fontSize: "11px", minWidth: "40px",
                                                                                                background: "linear-gradient(135deg, #0ea5e9, #6366f1)",
                                                                                                color: "#fff", textAlign: "center",
                                                                                                cursor: "default", userSelect: "none",
                                                                                                boxShadow: "0 2px 8px rgba(99,102,241,0.35)"
                                                                                            }}>
                                                                                            Yes
                                                                                        </div>
                                                                                        <span style={{
                                                                                            fontSize: "9px", fontWeight: 700,
                                                                                            color: "#6366f1", letterSpacing: "0.03em"
                                                                                        }}>
                                                                                            💳 Online
                                                                                        </span>
                                                                                    </div>
                                                                                );
                                                                            }

                                                                            return (
                                                                                <div className="d-flex flex-column align-items-center gap-1">
                                                                                    {isReadOnlyUser || isCustomLedger ? (
                                                                                        <span className={`badge rounded-pill py-1 px-2 fw-bold ${isPaid ? "bg-success" : "bg-danger"}`}
                                                                                            style={{ fontSize: "11px", minWidth: "40px", cursor: "default" }}>
                                                                                            {isPaid ? "Yes" : "No"}
                                                                                        </span>
                                                                                    ) : !isPaid ? (
                                                                                        <Button size="sm" outline color="danger"
                                                                                            className="rounded-pill py-0 px-2 fw-bold bg-body"
                                                                                            style={{ fontSize: "11px", minWidth: "40px" }}
                                                                                            onClick={() => handleTicketToggleClick(t.id, dn, "yes")}>No</Button>
                                                                                    ) : (
                                                                                        <Button size="sm" color="success"
                                                                                            className="rounded-pill py-0 px-2 fw-bold border-0 shadow-sm"
                                                                                            style={{ fontSize: "11px", minWidth: "40px" }}
                                                                                            onClick={() => handleTicketToggleClick(t.id, dn, "no")}>Yes</Button>
                                                                                    )}
                                                                                    <span className="text-body-tertiary fw-medium" style={{ fontSize: "9px" }}>
                                                                                        {markedBy ?? ""}
                                                                                    </span>
                                                                                </div>
                                                                            );
                                                                        })()}
                                                                    </div>
                                                                </td>
                                                            );
                                                        })}
                                                        <td>
                                                            <div className="fw-bold text-body fs-6">{t.series}-{t.ticket_number}</div>
                                                            <div className="text-body-secondary mt-1" style={{ fontSize: "11px" }}>
                                                                {t.created_at ? new Date(t.created_at).toLocaleDateString("en-IN") : new Date().toLocaleDateString("en-IN")}
                                                            </div>
                                                        </td>
                                                        <td className="fw-medium text-body-secondary">
                                                            {calcMultipliers[drawNumbers.indexOf(payDraw)] || 0}
                                                        </td>
                                                        <td className="text-start ps-3">
                                                            <div className="fw-bold text-body fs-6">{t.name}</div>
                                                            <div className="text-body-secondary mt-1" style={{ fontSize: "11px" }}>{t.phone || "—"}</div>
                                                        </td>

                                                        <td>
                                                            <Input
                                                                type="text"
                                                                defaultValue={t.note || ""}
                                                                placeholder="Add note..."
                                                                onBlur={(e) => {
                                                                    if (e.target.value !== (t.note || "")) {
                                                                        handleUpdateNote(t.id, e.target.value);
                                                                    }
                                                                }}
                                                                bsSize="sm"
                                                                style={{ minWidth: "150px", fontSize: "12px" }}
                                                                disabled={isCustomLedger}
                                                            />
                                                        </td>
                                                        {!(isReadOnlyUser || isCustomLedger) && (

                                                            <td>
                                                                <Button outline color="primary" size="sm"
                                                                    onClick={() => window.open(`${process.env.PUBLIC_URL || ''}/customers/edit/${t.id}`, '_blank')}
                                                                    className="fw-bold px-3 py-1">Edit</Button>
                                                            </td>
                                                        )}
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </Table>
                                </div>
                            </>
                        )}

                        {/* ══════ BULK ACTIONS ══════ */}
                        {!(isReadOnlyUser || isCustomLedger) && (
                            <div className="d-flex align-items-center gap-3 mb-4 p-3 rounded-3 border bg-body-tertiary">
                                <span className="fw-bold text-body-secondary small text-uppercase" style={{ letterSpacing: "0.5px" }}>GR {payDraw} — Bulk Actions:</span>
                                <Button color="success" size="sm" className="fw-bold px-4 shadow-sm"
                                    disabled={bulkLoading || allPaidForDraw || activeTicketsForPayDraw.length === 0}
                                    onClick={() => handleBulkToggle("yes")}>
                                    {bulkLoading ? <Spinner size="sm" /> : `✓ All Yes (${activeTicketsForPayDraw.length})`}
                                </Button>
                                <Button color="danger" size="sm" className="fw-bold px-4 shadow-sm"
                                    disabled={bulkLoading || allNoneForDraw || activeTicketsForPayDraw.length === 0}
                                    onClick={() => handleBulkToggle("no")}>
                                    {bulkLoading ? <Spinner size="sm" /> : `✗ All No`}
                                </Button>
                                <span className="ms-auto text-body-secondary small">{paidCount} / {activeTicketsForPayDraw.length} paid for GR {payDraw}</span>
                            </div>
                        )}

                        {/* ══════ AGENT BANNER ══════ */}
                        {!isReadOnlyUser && !isCustomLedger && (
                            <div className="p-4 p-md-5 mb-5 border rounded-4 bg-body-tertiary shadow-sm">
                                <Row className="g-4 align-items-stretch">
                                    <Col lg={4} className="border-end-lg pe-lg-4 d-flex flex-column justify-content-center">
                                        <div className="mb-4">
                                            <small className="text-body-secondary text-uppercase fw-bold">Sub Agent Code</small>
                                            <h3 className="fw-bold mt-1 mb-2 text-primary">{sa.sub_agent_code}</h3>
                                            <div className="fw-bold fs-5 text-body">{sa.name}</div>
                                            <div className="text-body-secondary mt-1">{sa.village}</div>
                                            <div className="text-body-secondary">{sa.phone}</div>
                                        </div>
                                        <div>
                                            <small className="text-body-secondary text-uppercase fw-bold">Main Agent Code</small>
                                            <h4 className="fw-bold mt-1 mb-1 text-body">{sa.agent?.agent_code}</h4>
                                            <div className="fw-medium text-body-secondary">{sa.agent?.name}</div>
                                        </div>
                                    </Col>

                                    {/* ══ RIGHT — Payment Panel ══ */}
                                    <Col lg={4} className="ms-auto mt-4 mt-lg-0">
                                        <div className="p-4 rounded-4 shadow-sm d-flex flex-column h-100" style={{ backgroundColor: "#f8f9fc", border: "1px solid #eef0f3" }}>

                                            {/* Total Tickets Amount */}
                                            <div className="d-flex justify-content-between align-items-start mb-4">
                                                <div>
                                                    <div className="text-secondary small fw-medium mb-1">Total Tickets Amount</div>
                                                    <div className="text-muted" style={{ fontSize: "12px" }}>
                                                        {effectivePaidCount} × ₹{fmt(installmentAmount)}
                                                        {extraPastTicketAmount > 0 && <span className="text-warning fw-bold d-block mt-1"> + ₹{fmt(extraPastTicketAmount)} ({extraPastYesCount} past)</span>}
                                                    </div>
                                                </div>
                                                <div className="fw-bold text-dark fs-6">₹{fmt(paymentPanelTicketAmount + extraPastTicketAmount)}</div>
                                            </div>

                                            {/* Commission */}
                                            <div className="d-flex justify-content-between align-items-start mb-4">
                                                <div>
                                                    <div className="text-secondary small fw-medium mb-1">Commission</div>
                                                    <div style={{ fontSize: "12px", color: "#e86c4e" }}>
                                                        ₹{fmt(commissionRate)} × {totalCommissionTickets} tickets
                                                    </div>
                                                </div>
                                                <div className="fw-bold" style={{ color: "#e86c4e" }}>-{fmt(paymentPanelCommission)}</div>
                                            </div>

                                            {/* Total Amount */}
                                            <div className="d-flex justify-content-between align-items-center mb-4">
                                                <div className="text-secondary small fw-medium">Total Amount</div>
                                                <div className="fw-bold" style={{ color: "#20c997" }}>₹{fmt(paymentPanelTotalAmount)}</div>
                                            </div>

                                            {/* Previous Pending */}
                                            {previousPendingAmt > 0 && (
                                                <div className="d-flex justify-content-between align-items-start mb-4">
                                                    <div>
                                                        <div className="text-secondary small fw-medium mb-1">Previous Pending</div>
                                                        <div className="text-muted" style={{ fontSize: "11px" }}>From past draws</div>
                                                    </div>
                                                    <div className="fw-bold text-warning">{fmt(previousPendingAmt)}</div>
                                                </div>
                                            )}

                                            {/* Draw Total */}
                                            <div className="d-flex justify-content-between align-items-center py-3 mb-4 border-top border-bottom" style={{ borderColor: "#eef0f3" }}>
                                                <div className="fw-bold text-dark fs-5">GR {payDraw} Total</div>
                                                <div className="fw-bold text-dark fs-4">{fmt(grTotalWithPending)}</div>
                                            </div>

                                            {/* Advance Available — extra paid in past draws, applies here first */}
                                            {availableAdvance > 0 && (
                                                <>
                                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                                        <div>
                                                            <div className="fw-bold small" style={{ color: "#20c997" }}>Advance Available</div>
                                                            <div className="text-muted mt-1" style={{ fontSize: "11px", lineHeight: "1.2" }}>Extra paid in<br />past draws</div>
                                                        </div>
                                                        <div className="fw-bold" style={{ color: "#20c997" }}>-₹{fmt(availableAdvance)}</div>
                                                    </div>
                                                    <div className="d-flex justify-content-between align-items-center py-3 mb-4 border-top border-bottom" style={{ borderColor: "#eef0f3" }}>
                                                        <div className="fw-bold text-dark fs-5">Payable Amount</div>
                                                        <div className="fw-bold text-dark fs-4">₹{fmt(payableAmount)}</div>
                                                    </div>
                                                </>
                                            )}

                                            {/* Pending Amount Yellow Box */}
                                            <div className="d-flex justify-content-between align-items-center mb-4 p-3 rounded-3" style={{ backgroundColor: "#fff8e6" }}>
                                                <div>
                                                    <div className="fw-bold small" style={{ color: "#f5a623" }}>Pending Amount</div>
                                                    <div className="text-muted mt-1" style={{ fontSize: "11px", lineHeight: "1.2" }}>All draws not fully<br />paid</div>
                                                </div>
                                                <div className="fw-bold fs-5" style={{ color: "#f5a623" }}>
                                                    {fmt(Math.max(0, grandPending))}
                                                </div>
                                            </div>

                                            {/* Deposit Input */}
                                            <div className="d-flex justify-content-between align-items-center mb-4">
                                                <div className="fw-bold" style={{ color: "#20c997", fontSize: "14px", lineHeight: "1.2" }}>Deposit<br />Amount</div>
                                                <div style={{ width: "55%" }}>
                                                    <Input type="number"
                                                        className="fw-bold shadow-none"
                                                        style={{ backgroundColor: "#e6f8f3", borderColor: "#20c997", color: "#20c997", borderRadius: "6px", fontSize: "14px", padding: "10px" }}
                                                        value={payAmount}
                                                        onChange={e => setPayAmount(e.target.value)}
                                                        placeholder={payableAmount > 0 ? `Pay ${payableAmount}` : "Enter amount"} />
                                                </div>
                                            </div>

                                            {/* Final Pending Output */}
                                            <div className="d-flex justify-content-between align-items-center mb-4">
                                                <div className="fw-bold" style={{ color: "#e86c4e", fontSize: "14px", lineHeight: "1.2" }}>Pending<br />Amount</div>
                                                <div className="fw-bold fs-4" style={{ color: "#e86c4e" }}>
                                                    {fmt(Math.max(0, grandPending - Number(payAmount || 0)))}
                                                </div>
                                            </div>

                                            {/* Submit Button */}
                                            <div className="mt-auto pt-2">
                                                <Button size="lg" className="w-100 fw-bold shadow-sm border-0 py-3"
                                                    onClick={handleRecordPayment} disabled={payLoading || tickets.length === 0}
                                                    style={{ backgroundColor: "#20c997", color: "#fff", borderRadius: "6px", fontSize: "16px", letterSpacing: "0.5px" }}>
                                                    {payLoading ? <Spinner size="sm" /> : "Submit Payment"}
                                                </Button>
                                            </div>

                                        </div>
                                    </Col>
                                </Row>
                            </div>
                        )}

                        {/* ══════ BHAG (HISTORY) TABLE ══════ */}
                        {!isReadOnlyUser && (<div id="final-ledger-section">
                            {!isCustomLedger && (
                                <>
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

                                    {/* ══════ DEPOSIT HISTORY TABLE ══════ */}
                                    <div className="d-flex align-items-center gap-3 mb-3 mt-5">
                                        <h5 className="fw-bold text-body fs-4 mb-0">
                                            Deposit History — {schemes.find(s => s.id === selectedSchemeId)?.scheme_name || data?.scheme_name || "—"}
                                        </h5>
                                        <Badge color="light" className="text-body-secondary border px-3 py-1">History</Badge>
                                    </div>
                                    <div className="table-responsive mb-5 shadow-sm rounded-3 border">
                                        <Table bordered hover className="align-middle text-center mb-0 text-body" style={{ whiteSpace: "nowrap" }}>
                                            <thead className="table-light text-body-secondary text-uppercase small" style={{ letterSpacing: "0.5px" }}>
                                                <tr>
                                                    <th className="py-3">No.</th>
                                                    <th className="py-3">GR</th>
                                                    <th className="py-3">Tickets</th>
                                                    <th className="py-3">Gross</th>
                                                    <th className="py-3">Commission</th>
                                                    <th className="py-3">Advance</th>
                                                    <th className="py-3">Net</th>
                                                    <th className="py-3">Deposit</th>
                                                    <th className="py-3">Remaining</th>
                                                    <th className="py-3">Date</th>
                                                    <th className="py-3">Note</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(!visibleDeposits || visibleDeposits.length === 0) ? (
                                                    <tr>
                                                        <td colSpan={11} className="p-5 text-body-secondary fs-5 text-center">
                                                            No deposit history found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    visibleDeposits.map((row: any, i: number) => (
                                                        <tr key={row.id}>
                                                            <td className="fw-bold text-body-secondary">{i + 1}</td>
                                                            <td className="fw-bold text-body">{row.draw_number}</td>
                                                            <td className="fw-bold">
                                                                <Badge color="info" pill>
                                                                    {row.ticket_count}
                                                                </Badge>
                                                            </td>
                                                            <td className="fw-bold text-primary">₹{fmt(row.total_amount)}</td>
                                                            <td className="text-body-secondary">₹{fmt(row.commission)}</td>
                                                            <td className="text-info fw-bold">₹{fmt(row.advance_balance)}</td>
                                                            <td className="fw-bold">₹{fmt(row.net_total)}</td>
                                                            <td className="text-success fw-bold bg-success-subtle">₹{fmt(row.deposit)}</td>
                                                            <td className={`fw-bold ${num(row.remaining) > 0 ? "text-danger bg-danger-subtle" : "text-success"}`}>
                                                                ₹{fmt(row.remaining)}
                                                            </td>
                                                            <td className="text-body-secondary small">
                                                                {row.payment_date ? new Date(row.payment_date).toLocaleDateString("en-IN") : "—"}
                                                            </td>
                                                            <td className="text-body-secondary small">{row.nondh || "—"}</td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                            {visibleDeposits && visibleDeposits.length > 0 && (
                                                <tfoot className="table-light fw-bold border-top border-2">
                                                    <tr>
                                                        <td colSpan={7} className="text-end pe-4 py-3 text-body-secondary text-uppercase">Grand Total:</td>
                                                        <td className="py-3 text-success fs-6 bg-success-subtle">
                                                            ₹{fmt(visibleDeposits.reduce((sum: number, r: any) => sum + num(r.deposit), 0))}
                                                        </td>
                                                        <td colSpan={3}></td>
                                                    </tr>
                                                </tfoot>
                                            )}
                                        </Table>
                                    </div>

                                    {/* ✅ DYNAMIC SYSTEM NOTICE - FIXED to use ledgerNotice */}
                                    <div className="alert alert-danger p-4 p-md-5 mb-5 border border-danger-subtle shadow-sm rounded-4 bg-danger-subtle">
                                        <h6 className="fw-bold text-danger mb-3 d-flex align-items-center gap-2">
                                            <span className="fs-5">⚠️</span> Important Notice
                                        </h6>
                                        <p className="text-danger mb-0 fw-medium lh-lg" style={{ textAlign: "justify", fontSize: "14px", whiteSpace: "pre-wrap" }}>
                                            {dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === "ledger notice")?.message || "Agents must collect installments on time and submit the accounts to the office by the 12th to 14th of the month during office hours. No pending amounts will be allowed in the accounts, nor will late accounts be accepted. Please deposit according to the dates. Information on gift round winning numbers and paid subscriptions can be viewed on our website www.honestgroups.in."}
                                        </p>
                                    </div>
                                </>
                            )}

                            {/* Signature box */}
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-4 pb-3 mt-5">
                                <div className="d-flex gap-3 w-100 w-md-auto">
                                    <Button outline color="secondary" size="lg" className="fw-medium px-4 border-secondary-subtle flex-grow-1 flex-md-grow-0" onClick={() => handlePrintOrPdf('print')}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="me-2">
                                            <polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" />
                                        </svg>
                                        Print Document
                                    </Button>
                                    <Button outline color="secondary" size="lg" className="fw-medium px-4 border-secondary-subtle flex-grow-1 flex-md-grow-0" onClick={() => navigate("/subscriptions")}>Go Back</Button>
                                </div>
                                <div className="border border-secondary border-dashed rounded-4 p-4 p-md-5 bg-body-tertiary shadow-sm w-100 w-md-auto text-center" style={{ minWidth: "350px" }}>
                                    <div className="fw-bold text-body-secondary text-uppercase mb-5 pb-4 fs-6">Agent Signature</div>
                                    <div className="fw-bold fs-5 text-body border-top border-secondary-subtle pt-4 border-dashed">Date : &nbsp;&nbsp;&nbsp;&nbsp; / &nbsp;&nbsp;&nbsp;&nbsp; / 20__</div>
                                </div>
                            </div>
                        </div>)}

                    </CardBody>
                </Card>
            </div>

            {/* ══════ DELETE MODAL ══════ */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered backdrop="static"
                contentClassName="border-0 shadow-lg rounded-4 overflow-hidden bg-body">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-bottom-0 pb-0 bg-body">
                    <span className="text-danger fw-bold d-flex align-items-center gap-2">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        Confirm Delete
                    </span>
                </ModalHeader>
                <ModalBody className="text-center p-4 p-md-5 bg-body">
                    <div className="mb-4 d-flex justify-content-center">
                        <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-flex align-items-center justify-content-center" style={{ width: "80px", height: "80px" }}>
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                        </div>
                    </div>
                    <h4 className="fw-bold mb-3 text-body">Delete Record?</h4>
                    <p className="text-body-secondary mb-4 lh-lg" style={{ fontSize: "15px" }}>
                        You are about to delete this record.<br />This action <strong>cannot be undone</strong>.
                    </p>
                    <div className="d-flex justify-content-center gap-3 mt-2">
                        <Button color="danger" onClick={confirmDelete} className="fw-bold px-4 py-2 shadow-sm border-0">Yes, Delete</Button>
                        <Button color="secondary" outline onClick={() => setDeleteModal(false)} className="fw-bold px-4 py-2 border-secondary-subtle">Cancel</Button>
                    </div>
                </ModalBody>
            </Modal>

            {/* ══════ ADD TICKET MODAL ══════ */}
            <Modal isOpen={ticketModal} toggle={() => setTicketModal(false)} centered size="lg"
                contentClassName="border-0 shadow-lg rounded-4 overflow-hidden">
                <ModalHeader toggle={() => setTicketModal(false)} className="bg-body-tertiary border-bottom-0 pb-0 pt-4 px-4 px-md-5">
                    <span className="fw-bold fs-4">Add New Ticket</span>
                </ModalHeader>
                <ModalBody className="p-4 p-md-5 bg-body-tertiary">
                    <Row className="g-4">
                        <Col md={6}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Series</Label>
                                <Input className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                    value={newTicket.series} onChange={e => setNewTicket(p => ({ ...p, series: e.target.value }))} placeholder="e.g. A" />
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Ticket Number <span className="text-danger">*</span></Label>
                                <Input className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                    value={newTicket.ticket_number} onChange={e => setNewTicket(p => ({ ...p, ticket_number: e.target.value }))} placeholder="e.g. 60" />
                            </FormGroup>
                        </Col>
                        <Col md={12}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Member Name <span className="text-danger">*</span></Label>
                                <Input className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                    value={newTicket.name} onChange={e => setNewTicket(p => ({ ...p, name: e.target.value }))} placeholder="Full Name" />
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Phone Number</Label>
                                <Input className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                    value={newTicket.phone} onChange={e => setNewTicket(p => ({ ...p, phone: e.target.value }))} placeholder="Mobile No." />
                            </FormGroup>
                        </Col>
                        <Col md={6}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Gift Choice</Label>
                                <Input className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                    value={newTicket.gift_choice} onChange={e => setNewTicket(p => ({ ...p, gift_choice: e.target.value }))} placeholder="Optional" />
                            </FormGroup>
                        </Col>
                    </Row>
                </ModalBody>
                <ModalFooter className="bg-body-tertiary border-top-0 pt-3 pb-4 px-4 px-md-5 justify-content-between">
                    <Button outline color="secondary" className="fw-medium px-4 py-2 border-secondary-subtle bg-body" onClick={() => setTicketModal(false)}>Cancel</Button>
                    <Button color="success" className="fw-bold px-5 py-2 shadow-sm rounded-3" onClick={handleAddTicket} disabled={ticketLoading}>
                        {ticketLoading ? <Spinner size="sm" /> : "Save Ticket"}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default SubscriptionLedger;
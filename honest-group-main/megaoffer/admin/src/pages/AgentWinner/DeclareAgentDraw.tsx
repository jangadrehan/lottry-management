import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    Card, CardBody, CardHeader, Container, Row, Col, Input, Button, Spinner,
    Modal, ModalHeader, ModalBody, ModalFooter, Label, Badge
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const api = new APIClient();
const AGENT_WINNERS_ROUTE = "/admin/agent-winners";

const speakGujarati = (text: string) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'gu-IN';
    speech.rate = 1.0;
    speech.volume = 1.0;
    window.speechSynthesis.speak(speech);
};

const gujaratiToEnglishMap: Record<string, string> = {
    '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4', '૫': '5', '૬': '6',
    '૭': '7', '૮': '8', '૯': '9', 'શૂન્ય': '0', 'એક': '1', 'બે': '2',
    'ત્રણ': '3', 'ચાર': '4', 'પાંચ': '5', 'છ': '6', 'સાત': '7', 'આઠ': '8',
    'નવ': '9', 'દસ': '10', 'અગિયાર': '11', 'બાર': '12', 'તેર': '13',
    'ચૌદ': '14', 'પંદર': '15', 'સોળ': '16', 'સત્તર': '17', 'અઢાર': '18',
    'ઓગણીસ': '19', 'વીસ': '20', 'પચ્ચીસ': '25', 'ત્રીસ': '30', 'પચાસ': '50',
    'સો': '100', 'હજાર': '1000', 'લાખ': '100000',
    'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
    'ten': '10', 'eleven': '11', 'twelve': '12', 'twenty': '20',
    'fifty': '50', 'hundred': '100', 'thousand': '1000',
};

const transliterateGujarati = (text: string): string => {
    let result = text.trim();
    const sortedKeys = Object.keys(gujaratiToEnglishMap).sort((a, b) => b.length - a.length);
    for (const key of sortedKeys) {
        const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        result = result.replace(new RegExp(escaped, 'gi'), gujaratiToEnglishMap[key]);
    }
    return result.trim();
};

const extractDigits = (text: string): string => {
    const translated = transliterateGujarati(text);
    return translated.replace(/\D/g, '');
};

const NEXT_COMMANDS = ['next', 'નેક્સ્ટ', 'આગળ', 'નેક્સટ', 'nextt'];
const STOP_COMMANDS = ['cancel', 'stop', 'બંધ', 'કેન્સલ', 'stopp'];
const CLEAR_COMMANDS = ['remove', 'delete', 'clear', 'રદ', 'હટાવો', 'ભૂંસો', 'ક્લિયર'];

const matchesCommand = (lower: string, cmds: string[]): boolean =>
    cmds.some(cmd => lower.includes(cmd.toLowerCase()));

const detectSeriesLetter = (raw: string, available: string[]): string | null => {
    if (!available.length) return null;
    const tokens = raw.toUpperCase().match(/[A-Z]/g) || [];
    for (const t of tokens) {
        if (available.includes(t)) return t;
    }
    return null;
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const todayISO = (): string => new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

const formatDateLabel = (d: string) => {
    try {
        return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    } catch { return d; }
};

// Normalize any date string → "YYYY-MM-DD" (handles "DD-MM-YYYY", "YYYY-MM-DD", ISO)
const normalizeDate = (raw: string): string => {
    if (!raw) return "";
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
    const parts = raw.split("-");
    if (parts.length === 3 && parts[0].length <= 2) {
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
    return raw.slice(0, 10);
};

// ── Interfaces ────────────────────────────────────────────────────────────────
interface Scheme {
    id: number;
    scheme_name: string;
    series_config?: any;
    ticket_limit?: number;
    total_tickets?: number;
    start_series?: string;
    end_series?: string;
}

interface Installment {
    id: number;
    installment_number: number;
    amount: number;
    draw_date?: string;
}

interface WinnerSlot {
    id?: number | null;
    prize_id: number;
    sr_no: number;
    prize_name: string;
    prize_amount: number | string;
    ticket_number: string;
    series?: string;
    winnerName?: string;
    draw_date?: string;
    subIndex?: number;
    totalSubCount?: number;
    isSaved: boolean;
}

const extractData = (res: any): any[] => {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    if (res?.data?.data && Array.isArray(res.data.data)) return res.data.data;
    if (res?.winners && Array.isArray(res.winners)) return res.winners;
    if (res?.data?.winners && Array.isArray(res.data.winners)) return res.data.winners;
    if (res?.prizes && Array.isArray(res.prizes)) return res.prizes;
    if (res?.data?.prizes && Array.isArray(res.data.prizes)) return res.data.prizes;
    if (res?.installments && Array.isArray(res.installments)) return res.installments;
    if (res?.data?.installments && Array.isArray(res.data.installments)) return res.data.installments;
    if (res && typeof res === 'object' && res.id) return [res];
    return [];
};

const generateSeriesOptions = (start?: string, end?: string): string[] => {
    if (!start || !end) return [];
    const s = start.trim().toUpperCase();
    const e = end.trim().toUpperCase();
    if (s.length !== 1 || e.length !== 1) return [];
    const startCode = s.charCodeAt(0);
    const endCode = e.charCodeAt(0);
    if (startCode > endCode) return [];
    const out: string[] = [];
    for (let c = startCode; c <= endCode; c++) out.push(String.fromCharCode(c));
    return out;
};

const slotKey = (s: { prize_id: number; subIndex?: number }) => `${s.prize_id}_${s.subIndex ?? 1}`;

// ── Ticket Range Validator ────────────────────────────────────────────────────
const validateTicketRange = (
    ticketStr: string,
    scheme: Scheme | null
): { valid: boolean; error?: string } => {
    if (!scheme || !ticketStr) return { valid: true };

    // Parse ticket: strictly require series letter(s) + number e.g. "A12", "B1200"
    const match = ticketStr.match(/^([A-Z]+)(-?\s*)(\d+)$/);
    if (!match) return { valid: false, error: `Ticket number must include a series prefix (e.g. A100).` };

    const series = match[1].toUpperCase();
    const ticketNum = parseInt(match[3], 10);

    // If scheme has series_config JSON, validate against it
    if (scheme.series_config) {
        try {
            const configs: any[] = typeof scheme.series_config === 'string'
                ? JSON.parse(scheme.series_config)
                : scheme.series_config;
            if (Array.isArray(configs) && configs.length > 0) {
                let rangeConfig: any = null;
                if (series) {
                    rangeConfig = configs.find((r: any) => {
                        const sName = (r.series || r.series_name || r.name || '').toUpperCase();
                        return sName === series;
                    });
                    if (!rangeConfig) {
                        const validSeries = configs.map((r: any) => r.series || r.series_name || r.name || '').join(', ');
                        return { valid: false, error: `Series '${series}' is not valid for this scheme. Valid: ${validSeries}` };
                    }
                } else {
                    rangeConfig = configs[0];
                }
                if (rangeConfig) {
                    const startLimit = Number(rangeConfig.ticket_start ?? rangeConfig.start_number ?? rangeConfig.start ?? 1);
                    const endLimit = Number(rangeConfig.ticket_end ?? rangeConfig.end_number ?? rangeConfig.end ?? 0);
                    if (endLimit > 0 && (ticketNum < startLimit || ticketNum > endLimit)) {
                        return {
                            valid: false,
                            error: `Ticket No. ${ticketNum} out of range for Series ${series || 'default'}. Valid: ${startLimit}–${endLimit}`
                        };
                    }
                }
                return { valid: true };
            }
        } catch { /* ignore parse error */ }
    }

    // Fallback: check global ticket_limit
    const globalLimit = Number(scheme.ticket_limit ?? scheme.total_tickets ?? 0);
    if (globalLimit > 0 && ticketNum > globalLimit) {
        return { valid: false, error: `Ticket No. ${ticketNum} exceeds scheme limit of ${globalLimit}` };
    }
    return { valid: true };
};

// ─────────────────────────────────────────────────────────────────────────────
const DeclareAgentDraw: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const params = useParams();

    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [installments, setInstallments] = useState<Installment[]>([]);

    const [selectedSchemeId, setSelectedSchemeId] = useState<number | "">("");
    const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
    const [selectedInstallmentId, setSelectedInstallmentId] = useState<number | "">("");
    const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null);

    const [loadingSchemes, setLoadingSchemes] = useState(true);
    const [loadingInstallments, setLoadingInstallments] = useState(false);
    const [fetchingPrizes, setFetchingPrizes] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // All slots (all dates), selected date filter
    const [allSlots, setAllSlots] = useState<WinnerSlot[]>([]);
    const [selectedDate, setSelectedDate] = useState<string>("");

    const [activePrizeId, setActivePrizeId] = useState<number | "">("");
    const [editingSlotKey, setEditingSlotKey] = useState<string | null>(null);
    const [ticketInput, setTicketInput] = useState("");
    const [saving, setSaving] = useState(false);
    const [inputError, setInputError] = useState(false);

    const [isListening, setIsListening] = useState(false);
    const [lastHeard, setLastHeard] = useState('');

    const recognitionRef = useRef<any>(null);
    const isListeningRef = useRef(false);
    const lastFinalRef = useRef('');
    const autoLoadDone = useRef(false);
    const ticketInputRef = useRef<HTMLInputElement | null>(null);

    const ticketInputValRef = useRef("");
    const activePrizeIdRef = useRef<number | "">("");
    const editingSlotKeyRef = useRef<string | null>(null);
    const availableSeriesRef = useRef<string[]>([]);

    useEffect(() => { ticketInputValRef.current = ticketInput; }, [ticketInput]);
    useEffect(() => { activePrizeIdRef.current = activePrizeId; }, [activePrizeId]);
    useEffect(() => { editingSlotKeyRef.current = editingSlotKey; }, [editingSlotKey]);

    const availableSeries = generateSeriesOptions(selectedScheme?.start_series, selectedScheme?.end_series);
    useEffect(() => { availableSeriesRef.current = availableSeries; }, [availableSeries]);

    // ── Date logic ────────────────────────────────────────────────────────────
    const allDates = useMemo(() => {
        const today = todayISO();
        const set = new Set<string>();
        allSlots.forEach(s => { if (s.draw_date) set.add(s.draw_date); });
        return Array.from(set)
            .sort()
            .filter(d => d >= today); 
    }, [allSlots]);

    useEffect(() => {
        if (allDates.length === 0) return;
        const today = todayISO();
        const match = allDates.find(d => d === today) ?? allDates[0];
        setSelectedDate(prev => {
            if (!prev || !allDates.includes(prev)) return match;
            return prev;
        });
    }, [allDates]);

    const dateFilteredSlots = useMemo(() =>
        selectedDate
            ? allSlots.filter(s => s.draw_date === selectedDate)
            : allSlots,
        [allSlots, selectedDate]
    );

    const pendingSlots = dateFilteredSlots.filter(s => !s.isSaved).sort((a, b) => a.sr_no - b.sr_no);
    const savedCount = dateFilteredSlots.filter(s => s.isSaved).length;
    const totalCount = dateFilteredSlots.length;
    
    const uniquePrizes = useMemo(() => {
        const map: Record<number, any> = {};
        dateFilteredSlots.forEach(s => {
            if (!map[s.prize_id]) {
                const total = dateFilteredSlots.filter(ds => ds.prize_id === s.prize_id).length;
                const saved = dateFilteredSlots.filter(ds => ds.prize_id === s.prize_id && ds.isSaved).length;
                map[s.prize_id] = { ...s, savedForPrize: saved, totalForPrize: total };
            }
        });
        return Object.values(map).sort((a: any, b: any) => a.sr_no - b.sr_no);
    }, [dateFilteredSlots]);

    const uniquePendingPrizes = useMemo(() => {
        return uniquePrizes.filter((p: any) => p.savedForPrize < p.totalForPrize);
    }, [uniquePrizes]);

    const activePrize = uniquePrizes.find(p => Number(p.prize_id) === Number(activePrizeId)) || null;

    useEffect(() => {
        // Find the first prize that isn't fully saved, or default to the first prize (if editing a fully saved draw)
        const firstPending = uniquePrizes.find(p => p.savedForPrize < p.totalForPrize) || uniquePrizes[0];
        if (firstPending) {
            setActivePrizeId(firstPending.prize_id);
        } else {
            setActivePrizeId("");
        }
        resetEntryBox();
    }, [selectedDate, uniquePrizes]);

    const resetEntryBox = useCallback(() => {
        setTicketInput("");
        setInputError(false);
        setEditingSlotKey(null);
    }, []);

    useEffect(() => {
        if (!activePrizeId) {
            if (uniquePendingPrizes.length > 0) {
                setActivePrizeId(uniquePendingPrizes[0].prize_id);
                resetEntryBox();
            }
            return;
        }
        
        const prizeStillPending = uniquePendingPrizes.find(p => p.prize_id === activePrizeId);
        if (!prizeStillPending) {
            const next = uniquePendingPrizes[0];
            // Only auto-advance to next if there is a next pending prize.
            // If there isn't, we remain on the current fully-saved prize so the user can edit it.
            if (next) { 
                setActivePrizeId(next.prize_id); 
                resetEntryBox(); 
            }
        }
    }, [uniquePendingPrizes, activePrizeId, resetEntryBox]);

    useEffect(() => {
        if (activePrizeId && isModalOpen) {
            setTimeout(() => ticketInputRef.current?.focus(), 80);
        }
    }, [activePrizeId, isModalOpen]);



    // Real-time poll
    useEffect(() => {
        if (!selectedSchemeId || !selectedInstallmentId || !isModalOpen) return;
        const poll = setInterval(async () => {
            try {
                const winnersRes: any = await api.get(
                    `/api/admin/agent-winners/scheme/${selectedSchemeId}/installment/${selectedInstallmentId}`
                );
                const freshWinners = extractData(winnersRes);
                const savedMap: Record<string, { ticket: string; id: any; series?: string; winnerName?: string }> = {};
                freshWinners.forEach((w: any) => {
                    const ticket = (w.ticket_number || w.ticket_no || "").trim();
                    if (!ticket) return;
                    const pid = Number(w.prize_id || w.prize?.id);
                    if (!pid) return;
                    const subIdx = Number(w.sub_index || 1);
                    savedMap[`${pid}_${subIdx}`] = { ticket: ticket.toUpperCase(), id: w.id, series: w.series, winnerName: w.customer_name || w.name };
                });
                setAllSlots(prev => {
                    let changed = false;
                    const updated = prev.map(slot => {
                        const key = slotKey(slot);
                        const match = savedMap[key];
                        if (match && !slot.isSaved) {
                            changed = true;
                            if (slot.prize_id === activePrizeIdRef.current) {
                                toast.info(`⚡ ${slot.prize_name} ticket entered by someone: ${match.ticket}`, { autoClose: 2000 });
                            }
                            return { ...slot, ticket_number: match.ticket, id: match.id, series: match.series ?? slot.series, winnerName: match.winnerName ?? slot.winnerName, isSaved: true };
                        }
                        if (match && slot.isSaved && match.ticket !== slot.ticket_number) {
                            changed = true;
                            return { ...slot, ticket_number: match.ticket, id: match.id, series: match.series ?? slot.series };
                        }
                        return slot;
                    });
                    return changed ? updated : prev;
                });
            } catch { }
        }, 2000);
        return () => clearInterval(poll);
    }, [selectedSchemeId, selectedInstallmentId, isModalOpen]);


    const fetchFullScheme = async (schemeId: number) => {
        try {
            const res: any = await api.get(`/api/admin/schemes/${schemeId}`);
            const fullScheme = extractData(res)[0] || res?.data?.data || res?.data;
            if (fullScheme) setSelectedScheme(fullScheme);
        } catch { console.error("Failed to fetch full scheme details"); }
    };

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res: any = await api.get("/api/admin/schemes");
                setSchemes(extractData(res));
            } catch { toast.error(t("fetch_failed")); }
            finally { setLoadingSchemes(false); }
        };
        fetchSchemes();
    }, [t]);

    const location = useLocation();

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const querySchemeId = searchParams.get('scheme_id') || params.schemeId;
        const queryInstallmentId = searchParams.get('installment_id') || params.installmentId;

        if (!querySchemeId || !queryInstallmentId || schemes.length === 0 || autoLoadDone.current) return;
        const sId = Number(querySchemeId);
        const iId = Number(queryInstallmentId);
        const foundScheme = schemes.find(s => s.id === sId);
        if (!foundScheme) return;
        autoLoadDone.current = true;
        const run = async () => {
            setSelectedSchemeId(sId);
            setSelectedScheme(foundScheme);
            fetchFullScheme(sId);
            setLoadingInstallments(true);
            try {
                const schemeInstRes: any = await api.get(`/api/admin/installments/scheme/${sId}`);
                const allInstallments = extractData(schemeInstRes);
                setInstallments(allInstallments);
                let foundInst = allInstallments.find((i: Installment) => i.id === iId);
                if (!foundInst) {
                    const singleRes: any = await api.get(`/api/admin/installments/${iId}`);
                    const single = extractData(singleRes);
                    foundInst = single.length > 0 ? single[0] : null;
                    if (foundInst?.id) setInstallments(prev => { const exists = prev.find(i => i.id === foundInst!.id); return exists ? prev : [...prev, foundInst!]; });
                }
                if (foundInst && foundInst.id) {
                    setSelectedInstallmentId(iId);
                    setSelectedInstallment(foundInst);
                    await fetchAndOpenDrawModal(sId, iId, foundInst);
                }
            } catch { toast.error("Could not load installment details."); }
            finally { setLoadingInstallments(false); }
        };
        run();
    }, [schemes, params.schemeId, params.installmentId, location.search]);

    const handleSchemeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const schemeId = Number(e.target.value);
        setSelectedSchemeId(schemeId);
        setSelectedInstallmentId("");
        setSelectedInstallment(null);
        setInstallments([]);
        fetchFullScheme(schemeId);
        const scheme = schemes.find(s => s.id === schemeId);
        if (scheme) setSelectedScheme(scheme);
        setLoadingInstallments(true);
        try {
            const res: any = await api.get(`/api/admin/installments/scheme/${schemeId}`);
            setInstallments(extractData(res));
        } catch { toast.error(t("fetch_failed")); }
        finally { setLoadingInstallments(false); }
    };

    const buildSlots = (prizes: any[], existingWinnersMap: Record<number, any[]>, currentInst: Installment | null): WinnerSlot[] => {
        const slots: WinnerSlot[] = [];
        let globalSr = 1;
        prizes.forEach((prize: any) => {
            const count = Number(prize.how_often) || 1;
            const winnersForPrize = existingWinnersMap[Number(prize.id)] || [];
            const rawDate = prize.draw_date || currentInst?.draw_date || "";
            const prizeDate = normalizeDate(rawDate);
            const winnerBySubIndex: Record<number, any> = {};
            winnersForPrize.forEach((w: any) => { const idx = Number(w.sub_index) || 1; winnerBySubIndex[idx] = w; });
            for (let i = 1; i <= count; i++) {
                const existingWinner = winnerBySubIndex[i];
                const fetchedTicket = existingWinner ? (existingWinner.ticket_number || existingWinner.ticket_no || "").trim().toUpperCase() : "";
                slots.push({
                    prize_id: prize.id,
                    sr_no: globalSr++,
                    prize_name: prize.prize_name,
                    prize_amount: prize.prize_amount,
                    ticket_number: fetchedTicket,
                    series: existingWinner?.series,
                    winnerName: existingWinner?.customer_name || existingWinner?.name,
                    draw_date: prizeDate,
                    id: existingWinner ? existingWinner.id : null,
                    subIndex: count > 1 ? i : undefined,
                    totalSubCount: count > 1 ? count : undefined,
                    isSaved: !!fetchedTicket,
                });
            }
        });
        return slots;
    };

    const fetchAndOpenDrawModal = async (schemeId: number, instId: number, currentInst: Installment | null = selectedInstallment) => {
        setFetchingPrizes(true);
        try {
            const prizesRes: any = await api.get(`/api/admin/agent-rewards/scheme/${schemeId}/installment/${instId}`);
            const prizes = extractData(prizesRes);
            let existingWinnersMap: Record<number, any[]> = {};
            try {
                const winnersRes: any = await api.get(`/api/admin/agent-winners/scheme/${schemeId}/installment/${instId}`);
                const winners = extractData(winnersRes);
                winners.forEach((w: any) => { const pid = Number(w.prize_id || w.prize?.id); if (pid) { if (!existingWinnersMap[pid]) existingWinnersMap[pid] = []; existingWinnersMap[pid].push(w); } });
            } catch { console.warn("⚠️ Specific winners endpoint failed, trying fallback..."); }
            if (Object.keys(existingWinnersMap).length === 0) {
                try {
                    const allWinnersRes: any = await api.get("/api/admin/agent-winners");
                    const allWinners = extractData(allWinnersRes);
                    const filteredWinners = allWinners.filter((w: any) => Number(w.scheme?.id || w.scheme_id) === schemeId && Number(w.installment?.id || w.installment_id) === instId);
                    filteredWinners.forEach((w: any) => { const pid = Number(w.prize_id || w.prize?.id); if (pid) { if (!existingWinnersMap[pid]) existingWinnersMap[pid] = []; existingWinnersMap[pid].push(w); } });
                } catch { }
            }
            if (prizes.length === 0) { toast.warning(t("no_prizes_configured")); setSelectedInstallmentId(""); return; }
            const slots = buildSlots(prizes, existingWinnersMap, currentInst);
            setAllSlots(slots);
            resetEntryBox();
            setIsModalOpen(true);
        } catch { toast.error(t("fetch_failed")); }
        finally { setFetchingPrizes(false); }
    };

    const handleInstallmentChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const instId = Number(e.target.value);
        setSelectedInstallmentId(instId);
        const inst = installments.find(i => i.id === instId);
        if (inst) setSelectedInstallment(inst);
        if (selectedSchemeId) await fetchAndOpenDrawModal(Number(selectedSchemeId), instId, inst || null);
    };

    const handlePrizePick = (e: React.ChangeEvent<HTMLInputElement>) => {
        setActivePrizeId(Number(e.target.value));
        resetEntryBox();
    };

    const saveActiveSlot = async (): Promise<boolean> => {
        let slot = null;
        if (editingSlotKeyRef.current) {
            slot = dateFilteredSlots.find(s => slotKey(s) === editingSlotKeyRef.current);
        } else {
            slot = pendingSlots.find(s => s.prize_id === activePrizeIdRef.current);
            if (!slot) {
                slot = dateFilteredSlots.find(s => s.prize_id === activePrizeIdRef.current);
            }
        }
        
        if (!slot) return false;
        
        const ticketStr = ticketInputValRef.current.trim().toUpperCase();
        if (!ticketStr) { setInputError(true); return false; }

        // ── Frontend range validation ───────────────────────────────────────────
        const rangeCheck = validateTicketRange(ticketStr, selectedScheme);
        if (!rangeCheck.valid) {
            toast.error(`❌ ${rangeCheck.error}`);
            setInputError(true);
            return false;
        }

        const canonicalTicket = ticketStr;
        const isDuplicate = allSlots.some(s => {
            if (s.isSaved && slotKey(s) !== slotKey(slot)) {
                return s.ticket_number.trim().toUpperCase() === canonicalTicket;
            }
            return false;
        });
        
        if (isDuplicate) { 
            toast.error(`Ticket ${canonicalTicket} already entered for another prize!`); 
            setInputError(true); 
            return false; 
        }

        setSaving(true);
        try {
            const payload = { 
                id: slot.id, 
                scheme_id: selectedSchemeId, 
                installment_id: selectedInstallmentId, 
                prize_id: slot.prize_id, 
                ticket_number: ticketStr, 
                sub_index: slot.subIndex ?? 1,
                allow_fake: true  // allow unsold/unassigned tickets (fake entry)
            };
            
            const res: any = await api.create("/api/admin/agent-winners/auto-save", payload);
            
            if (res?.success === false || res?.data?.success === false) { 
                toast.error(res?.message || res?.data?.message || "Failed to save ticket ❌"); 
                setInputError(true); 
                return false; 
            }
            
            const body = res?.data ?? res;
            const newId = body?.id ?? slot.id;
            const actualSubIndex = Number(body?.sub_index ?? (slot.subIndex ?? 1));
            const requestedSubIndex = slot.subIndex ?? 1;
            const winnerName = body?.customer_name || body?.name || "";
            const returnedTicket = (body?.ticket_number || canonicalTicket).toUpperCase();

            setAllSlots(prev => {
                const targetKey = `${slot.prize_id}_${actualSubIndex}`;
                let matched = false;
                const updated = prev.map(s => { 
                    if (slotKey(s) === targetKey) { 
                        matched = true; 
                        return { ...s, ticket_number: returnedTicket, winnerName, id: newId, isSaved: true }; 
                    } 
                    return s; 
                });
                
                if (!matched) return prev.map(s => slotKey(s) === slotKey(slot) ? { ...s, ticket_number: returnedTicket, winnerName, id: newId, isSaved: true } : s);
                return updated;
            });

            if (actualSubIndex !== requestedSubIndex) {
                toast.info(`ℹ️ That slot was just taken — ticket saved as #${actualSubIndex} instead.`, { autoClose: 3000 });
            } else {
                const isFake = !winnerName || winnerName === 'Unsold/Unassigned Ticket' || winnerName === '—';
                const label = isFake ? '—' : winnerName;
                toast.success(`✅ ${slot.prize_name} → ${returnedTicket} (${label}) saved!`, { autoClose: 1500 });
            }
            setEditingSlotKey(null);
            return true;
        } catch (error: any) { 
            setInputError(true); 
            toast.error(error?.response?.data?.message || "Failed to save ticket ❌"); 
            return false; 
        } finally { 
            setSaving(false); 
        }
    };

    const handleTicketKeyDown = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') { 
            e.preventDefault(); 
            e.stopPropagation(); 
            const ok = await saveActiveSlot(); 
            if (ok) resetEntryBox(); 
            setTimeout(() => ticketInputRef.current?.focus(), 50);
        }
    };

    const stopListening = useCallback(() => {
        isListeningRef.current = false;
        setIsListening(false);
        setLastHeard('');
        lastFinalRef.current = '';
        if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch { } recognitionRef.current = null; }
        speakGujarati('વૉઇસ બંધ');
    }, []);

    const processSpeech = useCallback((transcript: string) => {
        const raw = transcript.trim();
        const lower = raw.toLowerCase();
        if (raw === lastFinalRef.current) return;
        lastFinalRef.current = raw;
        setLastHeard(raw);
        if (matchesCommand(lower, STOP_COMMANDS)) { stopListening(); return; }
        if (matchesCommand(lower, CLEAR_COMMANDS)) { setTicketInput(""); setInputError(false); speakGujarati('ભૂંસ્યું'); return; }
        let isNextTriggered = false;
        let cleanedValue = raw;
        for (const cmd of NEXT_COMMANDS) {
            if (lower.includes(cmd.toLowerCase())) { isNextTriggered = true; const re = new RegExp(cmd, 'gi'); cleanedValue = cleanedValue.replace(re, '').trim(); }
        }
        let newAppend = "";
        const letterMatch = detectSeriesLetter(cleanedValue, availableSeriesRef.current);
        if (letterMatch) newAppend += letterMatch;
        const digits = extractDigits(cleanedValue);
        if (digits) newAppend += digits;
        if (newAppend) setTicketInput(prev => (prev + newAppend).toUpperCase());
        if (isNextTriggered) { speakGujarati('આગળ'); saveActiveSlot().then(ok => { if (ok) resetEntryBox(); }); }
    }, [stopListening]);

    const startListening = async () => {
        if (isListeningRef.current) return;
        try { await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { alert('Microphone permission denied.'); return; }
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return;
        const recognition = new SpeechRecognition();
        recognition.lang = 'gu-IN';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 3;
        let restartTimer: any = null;
        recognition.onstart = () => { isListeningRef.current = true; setIsListening(true); };
        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            let interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
                else interimTranscript += event.results[i][0].transcript;
            }
            if (interimTranscript.trim() && !finalTranscript) setLastHeard(interimTranscript.trim());
            if (finalTranscript.trim()) processSpeech(finalTranscript.trim());
        };
        recognition.onerror = (event: any) => {
            if (!isListeningRef.current) return;
            if (event.error === 'no-speech' || event.error === 'aborted') return;
            clearTimeout(restartTimer);
            restartTimer = setTimeout(() => { if (isListeningRef.current && recognitionRef.current) { try { recognition.start(); } catch { } } }, 500);
        };
        recognition.onend = () => {
            if (isListeningRef.current) { clearTimeout(restartTimer); restartTimer = setTimeout(() => { if (isListeningRef.current) { try { recognition.start(); } catch { } } }, 200); }
        };
        recognitionRef.current = recognition;
        lastFinalRef.current = '';
        try { recognition.start(); speakGujarati('વૉઇસ ચાલુ. ટિકિટ નંબર બોલો'); } catch { }
    };

    useEffect(() => {
        return () => { isListeningRef.current = false; if (recognitionRef.current) try { recognitionRef.current.stop(); } catch { } };
    }, []);

    // ── Print ─────────────────────────────────────────────────────────────────
    const handlePrint = () => {
        const dateLabel = selectedDate ? formatDateLabel(selectedDate) : "All Dates";
        const printContent = `
            <html><head><title>Agent Draw Winners — ${dateLabel}</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; }
                h2 { margin-bottom: 6px; }
                p { margin: 0 0 14px; color: #666; font-size: 12px; }
                table { width: 100%; border-collapse: collapse; }
                th { background: #f3f4f6; padding: 8px 10px; text-align: left; border: 1px solid #ddd; font-size: 12px; }
                td { padding: 7px 10px; border: 1px solid #ddd; font-size: 12px; }
                tr:nth-child(even) { background: #f9fafb; }
            </style></head><body>
            <h2>${selectedScheme?.scheme_name || "Agent Draw Winners"}</h2>
            <p>Draw: ${t("inst_label", { number: selectedInstallment?.installment_number })} &nbsp;|&nbsp; Date: ${dateLabel} &nbsp;|&nbsp; Total: ${dateFilteredSlots.length} prizes</p>
            <table>
                <thead><tr><th>#</th><th>Prize</th><th>Amount</th><th>Ticket No.</th><th>Winner</th><th>Status</th></tr></thead>
                <tbody>
                ${dateFilteredSlots.map((s, i) => `<tr>
                    <td>${i + 1}</td>
                    <td>${s.prize_name}${s.subIndex ? ` (${s.subIndex}/${s.totalSubCount})` : ''}</td>
                    <td>₹${s.prize_amount}</td>
                    <td>${s.ticket_number || '-'}</td>
                    <td>${s.winnerName || '-'}</td>
                    <td>${s.isSaved ? '✅ Saved' : '⏳ Pending'}</td>
                </tr>`).join("")}
                </tbody>
            </table>
            </body></html>`;
        const win = window.open("", "_blank");
        if (win) { win.document.write(printContent); win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 300); }
    };

    // ── PDF ───────────────────────────────────────────────────────────────────
    const handleExportPDF = async () => {
        const toastId = toast.loading("Preparing PDF...");
        try {
            const doc = new jsPDF();
            const dateLabel = selectedDate ? formatDateLabel(selectedDate) : "All Dates";
            doc.setFontSize(14);
            doc.text(`${selectedScheme?.scheme_name || "Agent Draw Winners"}`, 14, 15);
            doc.setFontSize(10);
            doc.text(`Draw: ${t("inst_label", { number: selectedInstallment?.installment_number })}  |  Date: ${dateLabel}`, 14, 22);
            autoTable(doc, {
                head: [["#", "Prize", "Amount", "Ticket No.", "Winner", "Status"]],
                body: dateFilteredSlots.map((s, i) => [
                    String(i + 1),
                    `${s.prize_name}${s.subIndex ? ` (${s.subIndex}/${s.totalSubCount})` : ''}`,
                    `₹${s.prize_amount}`,
                    s.ticket_number || '-',
                    s.winnerName || '-',
                    s.isSaved ? 'Saved' : 'Pending',
                ]),
                startY: 27,
                styles: { fontSize: 10 },
                headStyles: { fontStyle: 'bold' },
            });
            doc.save(`Agent_Winners_${selectedScheme?.scheme_name}_${selectedDate || "all"}.pdf`);
            toast.update(toastId, { render: "PDF exported!", type: "success", isLoading: false, autoClose: 2000 });
        } catch {
            toast.update(toastId, { render: "PDF export failed.", type: "error", isLoading: false, autoClose: 2000 });
        }
    };

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4 pb-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="bg-success bg-opacity-10 text-success rounded p-2 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px" }}>
                                            <i className="ri-trophy-fill fs-4"></i>
                                        </div>
                                        <h4 className="mb-0 fw-semibold">Declare Agent Draw</h4>
                                    </div>
                                    <Link to={AGENT_WINNERS_ROUTE}>
                                        <Button color="success" size="sm" className="px-3 py-2 fw-medium border shadow-none" style={{ fontSize: "14px" }}>
                                            <i className="ri-list-check me-1 align-bottom"></i> View All Agent Winners
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            <CardBody className="p-4">
                                <div className="p-5 rounded-3 text-center bg-light border border-dashed">
                                    <div className="mb-4">
                                        <div className="mx-auto bg-body rounded-circle shadow-sm d-flex align-items-center justify-content-center mb-3" style={{ width: "70px", height: "70px" }}>
                                            <i className="ri-ticket-2-line text-success" style={{ fontSize: "32px" }}></i>
                                        </div>
                                        <h5 className="fw-bold fs-4">{t("select_draw")}</h5>
                                        <p className="text-muted fs-6 mb-0">{t("select_draw_desc")}</p>
                                    </div>
                                    <Row className="justify-content-center g-3">
                                        <Col md={5}>
                                            {loadingSchemes ? <div className="py-2"><Spinner color="success" /></div> : (
                                                <Input type="select" value={selectedSchemeId} onChange={handleSchemeChange} className="form-select form-select-lg shadow-sm border-success" style={{ cursor: "pointer", fontWeight: 500 }}>
                                                    <option value="" disabled>{t("step_1_select_scheme")}</option>
                                                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                                </Input>
                                            )}
                                        </Col>
                                        <Col md={5}>
                                            {loadingInstallments ? <div className="py-2"><Spinner color="success" /></div> : (
                                                <Input type="select" value={selectedInstallmentId} onChange={handleInstallmentChange} disabled={!selectedSchemeId || loadingInstallments || fetchingPrizes} className="form-select form-select-lg shadow-sm border-success" style={{ cursor: selectedSchemeId ? "pointer" : "not-allowed", fontWeight: 500 }}>
                                                    <option value="" disabled>{fetchingPrizes ? t("preparing_draw_boxes") : t("step_2_select_installment")}</option>
                                                    {installments.map(i => <option key={i.id} value={i.id}>{t("inst_label", { number: i.installment_number })} (₹{i.amount})</option>)}
                                                </Input>
                                            )}
                                        </Col>
                                    </Row>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>

            {/* ── MODAL ── */}
            <Modal
                isOpen={isModalOpen}
                toggle={() => { setIsModalOpen(false); navigate(AGENT_WINNERS_ROUTE); }}
                size="md"
                centered
                backdrop={true}
                keyboard={true}
                className="border-0 shadow-lg"
            >
                <ModalHeader className="border-bottom-0 pb-2 pt-4 px-4" style={{ position: 'relative' }}>
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={() => { setIsModalOpen(false); navigate(AGENT_WINNERS_ROUTE); }}
                        style={{
                            position: 'absolute', top: '12px', right: '14px',
                            background: '#f3f4f6', border: 'none', borderRadius: '8px',
                            width: '32px', height: '32px', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', color: '#6b7280', fontSize: '18px', lineHeight: 1, zIndex: 10,
                        }}
                    >
                        <i className="ri-close-line"></i>
                    </button>

                    <div className="d-flex flex-column w-100" style={{ paddingRight: '40px' }}>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="ri-trophy-line text-success fs-4"></i>
                            <h5 className="modal-title fw-bold mb-0">{selectedScheme?.scheme_name}</h5>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '3px 9px', fontSize: '0.74rem', color: '#166534' }}>
                                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'livePulse 2s infinite' }} />
                                <strong>LIVE</strong>
                            </div>
                        </div>
                        <p className="text-muted mb-0" style={{ fontSize: '13px' }}>
                            {t("inst_label", { number: selectedInstallment?.installment_number })} • {savedCount}/{totalCount} declared
                        </p>
                    </div>

                    <style>{`
                        @keyframes voicePulse { 0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.5);opacity:.5} }
                        @keyframes livePulse { 0%,100%{opacity:1}50%{opacity:0.3} }
                    `}</style>
                </ModalHeader>

                <ModalBody className="px-4 pt-2 pb-3">
                    <div className="mb-3">
                        <div style={{ height: '8px', borderRadius: '4px', background: '#f1f5f9', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: totalCount ? `${(savedCount / totalCount) * 100}%` : '0%', background: 'linear-gradient(90deg,#22c55e,#16a34a)', transition: 'width 0.4s ease' }} />
                        </div>
                    </div>

                    {allDates.length > 0 && (
                        <div className="mb-3">
                            <Label className="fw-semibold text-muted mb-1" style={{ fontSize: '12px', textTransform: 'uppercase' }}>
                                Draw Date
                            </Label>
                            <div className="d-flex align-items-center gap-2">
                                <Input
                                    type="select"
                                    value={selectedDate}
                                    onChange={e => setSelectedDate(e.target.value)}
                                    className="form-select shadow-sm border-success"
                                    style={{ fontWeight: 600, maxWidth: '220px' }}
                                >
                                    {allDates.map(d => (
                                        <option key={d} value={d}>
                                            {formatDateLabel(d)}{d === todayISO() ? ' (Today)' : ''}
                                        </option>
                                    ))}
                                </Input>
                                <Button color="secondary" size="sm" outline onClick={handlePrint} title="Print" style={{ borderRadius: '7px' }}>
                                    <i className="ri-printer-line"></i>
                                </Button>
                                <Button color="danger" size="sm" outline onClick={handleExportPDF} title="Export PDF" style={{ borderRadius: '7px' }}>
                                    <i className="ri-file-pdf-line"></i>
                                </Button>
                            </div>
                            <p className="text-muted mt-1 mb-0" style={{ fontSize: '11px' }}>
                                Showing {totalCount} prize{totalCount !== 1 ? 's' : ''} for {formatDateLabel(selectedDate)}
                            </p>
                        </div>
                    )}

                    {totalCount === 0 ? (
                        <div className="text-center py-4 text-muted">
                            <i className="ri-calendar-close-line fs-1 text-warning"></i>
                            <p className="mt-2">No prizes scheduled for this date.</p>
                        </div>
                    ) : (
                        <>
                            {pendingSlots.length === 0 && (
                                <div className="alert alert-success d-flex align-items-center mb-3 py-2 px-3">
                                    <i className="ri-checkbox-circle-fill fs-4 me-2"></i>
                                    <div><strong>All prizes declared!</strong> You can review or edit tickets below.</div>
                                </div>
                            )}

                            <Label className="fw-semibold text-muted mb-1" style={{ fontSize: '12px', textTransform: 'uppercase' }}>
                                Select Prize
                            </Label>
                            <Input
                                type="select"
                                value={activePrizeId || ""}
                                onChange={handlePrizePick}
                                className="form-select form-select-lg shadow-sm border-success mb-3"
                                style={{ fontWeight: 600 }}
                            >
                                {uniquePrizes.map((prize: any) => (
                                    <option key={prize.prize_id} value={prize.prize_id}>
                                        {prize.prize_name} — {prize.savedForPrize}/{prize.totalForPrize} declared
                                    </option>
                                ))}
                            </Input>

                            {activePrize && (
                                <>
                                    <Row className="g-2 mb-3">
                                        <Col xs={4}>
                                            <div className="border rounded p-3 text-center bg-light h-100">
                                                <p className="text-muted mb-1" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Declared</p>
                                                <h4 className="fw-bold mb-0 text-success">{activePrize.savedForPrize} / {activePrize.totalForPrize}</h4>
                                            </div>
                                        </Col>
                                        <Col xs={8}>
                                            <div className="border rounded p-3 bg-light h-100">
                                                <p className="text-muted mb-1" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Amount</p>
                                                <h4 className="fw-bold mb-0">₹{activePrize.prize_amount}</h4>
                                            </div>
                                        </Col>
                                    </Row>

                                    <Row className="g-2">
                                        <Col xs={12}>
                                            <Label className="fw-semibold text-muted mb-1" style={{ fontSize: '12px', textTransform: 'uppercase' }}>
                                                Winning Ticket No. <span className="text-danger">*</span>
                                            </Label>
                                            <div className="position-relative">
                                                <Input
                                                    innerRef={ticketInputRef}
                                                    type="text"
                                                    value={ticketInput}
                                                    onChange={(e) => { setTicketInput(e.target.value.toUpperCase()); setInputError(false); }}
                                                    onKeyDown={handleTicketKeyDown}
                                                    placeholder={availableSeries.length > 0 ? `e.g. ${availableSeries[0]}1 – ${availableSeries[availableSeries.length-1]}9999` : "e.g. A100 or 3431"}
                                                    autoFocus
                                                    disabled={saving}
                                                    className={`form-control-lg fs-5 fw-bold shadow-none ${inputError ? 'border-danger text-danger' : 'border-success'}`}
                                                    style={{ letterSpacing: '1px', ...(isListening ? { boxShadow: '0 0 0 0.2rem rgba(34,197,94,0.25)' } : {}) }}
                                                />
                                                {saving && <div className="position-absolute top-50 end-0 translate-middle-y pe-3"><Spinner size="sm" color="success" /></div>}
                                            </div>
                                        </Col>
                                    </Row>

                                    {/* Render saved tickets for editing if all are filled */}
                                    {activePrize && activePrize.savedForPrize > 0 && activePrize.totalForPrize > 0 && (
                                        <div className="mt-3">
                                            <p className="fw-semibold text-muted mb-2" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Declared Tickets for this Prize</p>
                                            <div className="d-flex flex-wrap gap-2">
                                                {dateFilteredSlots.filter(s => s.prize_id === activePrize.prize_id).map(s => {
                                                    const isEditingThis = editingSlotKey === slotKey(s);
                                                    return (
                                                        <Badge 
                                                            key={slotKey(s)} 
                                                            color={isEditingThis ? "warning" : (s.isSaved ? "success" : "secondary")} 
                                                            className="p-2 cursor-pointer border"
                                                            style={{ cursor: "pointer", opacity: (!s.isSaved && !isEditingThis) ? 0.6 : 1 }}
                                                            onClick={() => {
                                                                if (s.isSaved) {
                                                                    setEditingSlotKey(slotKey(s));
                                                                    setTicketInput(s.ticket_number || "");
                                                                    setTimeout(() => ticketInputRef.current?.focus(), 50);
                                                                } else {
                                                                    setEditingSlotKey(null);
                                                                    setTicketInput("");
                                                                    setTimeout(() => ticketInputRef.current?.focus(), 50);
                                                                }
                                                            }}
                                                        >
                                                            {s.subIndex ? `${s.subIndex}. ` : ''}{s.ticket_number || 'Pending'}
                                                            {isEditingThis && <i className="ri-pencil-line ms-1"></i>}
                                                        </Badge>
                                                    );
                                                })}
                                            </div>
                                            {editingSlotKey && (
                                                <div className="mt-1">
                                                    <small className="text-warning fw-bold">Editing selected ticket...</small>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="mt-3" style={{ minHeight: '14px' }}>
                                        <p className="text-muted mt-1 mb-0" style={{ fontSize: '12px' }}>
                                            Press <strong>Enter</strong> to save.
                                        </p>
                                    </div>
                                </>
                            )}

                            <div className="d-flex gap-2 mt-3">
                                <Button color="success" size="sm" outline onClick={startListening} disabled={isListening} style={{ borderRadius: "8px" }}>
                                    🎤 {t("start_voice")}
                                </Button>
                                <Button color="danger" size="sm" outline onClick={stopListening} disabled={!isListening} style={{ borderRadius: "8px" }}>
                                    🛑 {t("stop_voice")}
                                </Button>
                                {isListening && lastHeard && (
                                    <span className="text-muted align-self-center" style={{ fontSize: '12px' }}>🗣 "{lastHeard}"</span>
                                )}
                            </div>
                        </>
                    )}
                </ModalBody>

                <ModalFooter className="border-top pt-3 pb-4 px-4 d-flex justify-content-between align-items-center">
                    <div style={{ fontSize: '13px', color: '#6b7280' }}>
                        {pendingSlots.length > 0
                            ? `⏳ ${pendingSlots.length} prize${pendingSlots.length > 1 ? 's' : ''} remaining`
                            : <span className="text-success fw-bold">✅ Complete</span>
                        }
                    </div>
                    <Button
                        color="success"
                        className="px-4 py-2 shadow-sm fw-bold fs-6 text-white"
                        onClick={async () => { const ok = await saveActiveSlot(); if (ok) resetEntryBox(); }}
                        disabled={saving || !activePrize}
                    >
                        <i className="ri-check-double-line me-2 align-bottom fs-5"></i>
                        {saving ? <><Spinner size="sm" className="me-1" /> Saving…</> : "Save"}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default DeclareAgentDraw;
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
    Card, CardBody, Col, Container, Row,
    FormGroup, Label, Input, Button,
    Spinner, Table, Badge,
} from "reactstrap";
import { APIClient, getRoleId, hasRole } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const api = new APIClient();

// ==========================================
// VOICE HELPERS & DICTIONARIES
// ==========================================
const speakGujarati = (text: string) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'gu-IN';
    speech.rate = 1.0;
    speech.volume = 1.0;
    window.speechSynthesis.speak(speech);
};

const numberWordMap: Record<string, string> = {
    '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4',
    '૫': '5', '૬': '6', '૭': '7', '૮': '8', '૯': '9',
    'શૂન્ય': '0', 'એક': '1', 'બે': '2', 'ત્રણ': '3', 'ચાર': '4',
    'પાંચ': '5', 'છ': '6', 'સાત': '7', 'આઠ': '8', 'નવ': '9',
    'વન': '1', 'ટુ': '2', 'ટૂ': '2', 'થ્રી': '3', 'ફોર': '4',
    'ફાઈવ': '5', 'ફાઇવ': '5', 'સિક્સ': '6', 'સેવન': '7', 'એઇટ': '8', 'નાઇન': '9',
    'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4',
    'पाँच': '5', 'पांच': '5', 'छह': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
    'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
    'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13',
    'fourteen': '14', 'fifteen': '15', 'sixteen': '16', 'seventeen': '17',
    'eighteen': '18', 'nineteen': '19', 'twenty': '20',
};

const convertToEnglishNumbers = (text: string): string => {
    let result = text.toLowerCase().trim();
    const sortedKeys = Object.keys(numberWordMap).sort((a, b) => b.length - a.length);
    for (const key of sortedKeys) {
        result = result.replaceAll(key.toLowerCase(), numberWordMap[key]);
    }
    result = result.replace(/[૦-૯]/g, (ch) => numberWordMap[ch] || ch);
    return result.replace(/\s+/g, '');
};

const alphabetMap: Record<string, string> = {
    'એ': 'A', 'બી': 'B', 'સી': 'C', 'ડી': 'D', 'ઈ': 'E', 'ઇ': 'E', 'એફ': 'F',
    'જી': 'G', 'એચ': 'H', 'આઈ': 'I', 'આઇ': 'I', 'જે': 'J', 'કે': 'K', 'એલ': 'L',
    'એમ': 'M', 'એન': 'N', 'ઓ': 'O', 'પી': 'P', 'ક્યૂ': 'Q', 'ક્યુ': 'Q',
    'આર': 'R', 'એસ': 'S', 'ટી': 'T', 'યુ': 'U', 'વી': 'V', 'ડબલ્યુ': 'W',
    'એક્સ': 'X', 'વાય': 'Y', 'ઝેડ': 'Z', 'ઝી': 'Z'
};

const convertToCapitalAlphabet = (text: string): string => {
    let result = text.trim();
    const sortedKeys = Object.keys(alphabetMap).sort((a, b) => b.length - a.length);
    for (const key of sortedKeys) {
        result = result.replaceAll(key, alphabetMap[key]);
    }
    return result.toUpperCase().replace(/\s+/g, '');
};

const NEXT_COMMANDS = ['next', 'નેક્સ્ટ', 'આગળ', 'નેક્સટ', 'અગલ'];
const STOP_COMMANDS = ['cancel', 'stop', 'બંધ', 'કેન્સલ'];
const CLEAR_COMMANDS = ['remove', 'delete', 'clear', 'રદ', 'હટાવો', 'ભૂંસો', 'ક્લિયર'];
const SELECT_COMMANDS = ['select', 'સિલેક્ટ', 'પસંદ', 'ટીક', 'tick', 'yes', 'હા'];
const ALL_COMMANDS = [...NEXT_COMMANDS, ...STOP_COMMANDS, ...CLEAR_COMMANDS, ...SELECT_COMMANDS];

interface SubAgent { id: number; name: string; sub_agent_code: string; agent?: { id?: number; name?: string; agent_code?: string }; }
interface Scheme {
    id: number;
    scheme_name?: string;
    name?: string;
    gifts?: any;
    start_series?: string;
    end_series?: string;
    series_config?: any;
    is_started?: boolean;
    [key: string]: any;
}
interface CustomerRow {
    series: string;
    ticket_number: string;
    name: string;
    phone: string;
    village: string;
    address: string;
    isValid?: boolean;
    saveStatus?: 'idle' | 'saving' | 'saved' | 'error';
}
interface GiftColumn { id: string; label: string; }

// ==========================================
// VOICE STATUS BADGE
// ==========================================
interface VoiceStatusProps {
    isListening: boolean;
    currentRow: number;
    currentField: string;
    lastHeard: string;
    giftCols: GiftColumn[];
}
const VoiceStatus: React.FC<VoiceStatusProps> = ({ isListening, currentRow, currentField, lastHeard, giftCols }) => {
    if (!isListening) return null;

    let fieldLabel = currentField;
    if (currentField === 'series') fieldLabel = 'Series';
    else if (currentField === 'ticket_number') fieldLabel = 'Ticket No.';
    else if (currentField === 'name') fieldLabel = 'Name';
    else if (currentField === 'phone') fieldLabel = 'Phone';
    else if (currentField === 'village') fieldLabel = 'Village';
    else if (currentField === 'address') fieldLabel = 'Address';
    else {
        const gift = giftCols.find(g => g.id === currentField);
        if (gift) fieldLabel = `Gift: ${gift.label}`;
    }

    return (
        <div style={{
            position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
            background: 'var(--bs-primary)', color: '#fff', borderRadius: '16px',
            padding: '14px 20px', boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            minWidth: '240px', maxWidth: '340px', fontFamily: 'sans-serif',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <span style={{
                    display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%',
                    background: '#4ade80', animation: 'voicePulse 1s infinite',
                }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>🎤 Listening…</span>
            </div>
            <div style={{ fontSize: '0.78rem', opacity: 0.85, marginBottom: '4px' }}>
                📌 Row {currentRow + 1} &gt; <strong>{fieldLabel}</strong>
            </div>
            {lastHeard && (
                <div style={{ fontSize: '0.78rem', opacity: 0.8 }}>
                    🗣 Heard: <em>"{lastHeard}"</em>
                </div>
            )}
            <style>{`@keyframes voicePulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.5; } }`}</style>
        </div>
    );
};

// ==========================================
// MAIN COMPONENT
// ==========================================
const BulkAddCustomer: React.FC = () => {
    const navigate = useNavigate();

    // Data States
    const [subAgents, setSubAgents] = useState<SubAgent[]>([]);
    const [subAgentId, setSubAgentId] = useState("");
    const [loadingSubAgents, setLoadingSubAgents] = useState(true);

    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [schemeId, setSchemeId] = useState("");
    const [loadingSchemes, setLoadingSchemes] = useState(true);

    const [schemeStats, setSchemeStats] = useState<any>(null);

    // Form States
    const [startNum, setStartNum] = useState("");
    const [endNum, setEndNum] = useState("");
    const [generated, setGenerated] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [fillAll, setFillAll] = useState({ series: "", name: "", phone: "", village: "", address: "" });
    const [rows, setRows] = useState<CustomerRow[]>([]);

    // Gift States
    const [giftColumns, setGiftColumns] = useState<GiftColumn[]>([]);
    const [giftMatrix, setGiftMatrix] = useState<Record<number, Record<string, boolean>>>({});

    // Voice States
    const [isListening, setIsListening] = useState(false);
    const [currentVoicePos, setCurrentVoicePos] = useState({ row: 0, col: 'series' });
    const [lastHeard, setLastHeard] = useState('');

    const recognitionRef = useRef<any>(null);
    const isListeningRef = useRef(false);
    const currentVoicePosRef = useRef({ row: 0, col: 'series' });

    // Auto-save on row change
    const prevFocusedRowRef = useRef<number | null>(null);

    const segmentBaseRef = useRef<Record<string, string>>({});
    const cellRefs = useRef<Record<string, HTMLElement | null>>({});
    const INPUT_H = { height: "42px" };

    // 🌙 Detect dark mode by checking for 'dark' class on html or body
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        const checkDarkMode = () => {
            const isDark = document.documentElement.classList.contains('dark') ||
                document.body.classList.contains('dark') ||
                document.documentElement.getAttribute('data-theme') === 'dark' ||
                document.body.getAttribute('data-theme') === 'dark';
            setIsDarkMode(isDark);
        };

        // Initial check
        checkDarkMode();

        // Listen for changes (if a mutation observer is needed)
        const observer = new MutationObserver(() => checkDarkMode());
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
        observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });

        return () => observer.disconnect();
    }, []);

    const checkSchemeStarted = useCallback((scheme: any): boolean => {
        if (!scheme) return false;

        const allRawDates: string[] = [];
        if (scheme.first_draw_date) allRawDates.push(scheme.first_draw_date);
        if (scheme.draw_date) allRawDates.push(scheme.draw_date);
        if (scheme.start_date) allRawDates.push(scheme.start_date);
        
        if (scheme.installments && scheme.installments.length > 0) {
            scheme.installments.forEach((inst: any) => {
                if (inst.draw_date) allRawDates.push(inst.draw_date);
            });
        }

        if (allRawDates.length === 0) return false;

        try {
            const parsedDates: Date[] = [];
            for (const raw of allRawDates) {
                let d: Date;
                if (raw.includes('T')) {
                    d = new Date(raw);
                } else {
                    const dateString = raw.split(' ')[0];
                    const parts = dateString.split('-');
                    if (parts.length === 3) {
                        if (parts[0].length === 4) { // YYYY-MM-DD
                            d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
                        } else if (parts[2].length === 4) { // DD-MM-YYYY
                            d = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
                        } else {
                            d = new Date(raw);
                        }
                    } else {
                        d = new Date(raw);
                    }
                }
                
                if (!isNaN(d.getTime())) {
                    d.setHours(0, 0, 0, 0);
                    parsedDates.push(d);
                }
            }

            if (parsedDates.length === 0) return false;

            const firstDrawDate = new Date(Math.min(...parsedDates.map(d => d.getTime())));
            
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            return today.getTime() >= firstDrawDate.getTime();
        } catch (error) {
            return false;
        }
    }, []);

    useEffect(() => {
        api.get("/api/admin/customers/sub-agents/dropdown")
            .then((res: any) => setSubAgents(res?.data?.data ?? res?.data ?? []))
            .catch(() => toast.error("Failed to load sub agents."))
            .finally(() => setLoadingSubAgents(false));

        const fetchSchemes = async () => {
            try {
                const sessionUser = (() => {
                    try { return JSON.parse(sessionStorage.getItem("authUser") || "{}")?.user; }
                    catch { return null; }
                })();
                const role = Number(sessionUser?.role_id ?? getRoleId() ?? 1);
                
                const isRestrictedRole = hasRole(4) || hasRole(5) || hasRole(6);
                const queryParam = isRestrictedRole ? "?status=upcoming&per_page=1000" : "?per_page=1000";

                const [res, instRes]: [any, any] = await Promise.all([
                    api.get(`/api/admin/schemes${queryParam}`),
                    api.get("/api/admin/installments").catch(() => null)
                ]);
                
                const rawSchemes = res?.data?.data ?? res?.data ?? [];
                const rawInstallments = instRes?.data?.data ?? instRes?.data ?? [];
                
                let mappedSchemes = rawSchemes.map((s: any) => {
                    const sInst = rawInstallments.filter((i: any) => String(i.scheme_id) === String(s.id));
                    return { ...s, installments: sInst.length > 0 ? sInst : (s.installments || []) };
                });
                
                if (isRestrictedRole) {
                    mappedSchemes = mappedSchemes.filter((s: any) => !checkSchemeStarted(s));
                }
                
                setSchemes(mappedSchemes);
            } catch (err) {
                toast.error("Failed to load schemes.");
            } finally {
                setLoadingSchemes(false);
            }
        };
        fetchSchemes();
    }, [checkSchemeStarted]);

    const handleSchemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSchemeId(val);
        if (generated) handleReset();

        const selectedScheme = schemes.find(sch => String(sch.id) === String(val));
        let extractedGifts: any[] = [];

        if (selectedScheme && selectedScheme.gifts) {
            extractedGifts = Array.isArray(selectedScheme.gifts)
                ? selectedScheme.gifts
                : JSON.parse(selectedScheme.gifts);
        }

        const newGiftCols: GiftColumn[] = extractedGifts.map((g, idx) => {
            const label = typeof g === 'object' ? (g.name || g.id || `Gift ${idx + 1}`) : String(g);
            return { id: `gc_${idx}`, label };
        });

        setGiftColumns(newGiftCols);

        // Fetch scheme stats for ticket limit validation
        if (val) {
            api.get(`/api/admin/schemes/${val}/stats`)
                .then((res: any) => setSchemeStats(res?.data?.data ?? null))
                .catch(() => setSchemeStats(null));
        } else {
            setSchemeStats(null);
        }
    };

    const handleGenerate = () => {
        if (!subAgentId) { toast.error("Please select a Sub Agent."); return; }
        if (!schemeId) { toast.error("Please select a Scheme."); return; }
        if (giftColumns.length === 0) { toast.error("Selected scheme has no gifts defined."); return; }

        const start = parseInt(startNum), end = parseInt(endNum);
        if (isNaN(start) || isNaN(end) || start < 1) { toast.error("Enter valid start and end numbers."); return; }
        if (end < start) { toast.error("End number must be greater than start."); return; }
        if (end - start > 499) { toast.error("Maximum 500 tickets at once."); return; }

        const selectedScheme = schemes.find(s => String(s.id) === String(schemeId));
        const targetSeries = fillAll.series.trim().toUpperCase();

        const rawConfig = schemeStats?.series_config || selectedScheme?.series_config;
        let seriesConfigList: any[] = [];
        try {
            seriesConfigList = Array.isArray(rawConfig)
                ? rawConfig
                : (typeof rawConfig === 'string' ? JSON.parse(rawConfig) : []);
        } catch {
            seriesConfigList = [];
        }

        if (targetSeries) {
            const seriesCfg = seriesConfigList.find((sc: any) =>
                (sc.series || sc.series_name || sc.name || '').toUpperCase() === targetSeries
            );
            if (seriesCfg) {
                const sLimit = Number(seriesCfg.ticket_start ?? seriesCfg.start_number ?? seriesCfg.start ?? 1);
                const eLimit = Number(seriesCfg.ticket_end ?? seriesCfg.end_number ?? seriesCfg.end ?? 0);
                if (start < sLimit || (eLimit > 0 && end > eLimit)) {
                    toast.error(`Series ${targetSeries} allowed ticket range is ${sLimit} to ${eLimit}.`);
                    return;
                }
            }
        } else if (schemeStats?.ticket_limit != null && end > schemeStats.ticket_limit) {
            toast.error(`Ticket number cannot exceed the scheme limit (${schemeStats.ticket_limit}).`);
            return;
        }

        const newRows: CustomerRow[] = [];
        for (let i = start; i <= end; i++) {
            newRows.push({
                series: fillAll.series || "",
                ticket_number: `${i}`,
                name: "", phone: "", village: "", address: "",
                saveStatus: 'idle'
            });
        }
        setRows(newRows);

        const matrix: Record<number, Record<string, boolean>> = {};
        newRows.forEach((_, idx) => {
            matrix[idx] = {};
            giftColumns.forEach((col) => { matrix[idx][col.id] = false; });
        });

        setGiftMatrix(matrix);
        setGenerated(true);
        toast.success(`${newRows.length} ticket rows generated!`);
    };

    const handleReset = () => {
        setRows([]); setGiftMatrix({}); setGenerated(false); setFillAll({ series: "", name: "", phone: "", village: "", address: "" });
        stopListening();
    };

    const updateRowFields = (index: number, updates: Partial<CustomerRow>) => {
        setRows((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], ...updates };
            return updated;
        });

        Object.keys(updates).forEach(key => {
            if (['series', 'ticket_number', 'name', 'phone', 'village', 'address'].includes(key)) {
                segmentBaseRef.current[`${index}_${key}`] = (updates as any)[key] as string;
            }
        });
    };

    const applyFillAll = () => {
        if (!fillAll.series && !fillAll.name && !fillAll.phone && !fillAll.village && !fillAll.address) {
            toast.error("Enter at least one value to fill all."); return;
        }
        setRows((prev) => prev.map((row, idx) => {
            if (row.saveStatus === 'saved') return row; // Skip saved rows

            const updates = {
                series: fillAll.series || row.series,
                name: fillAll.name || row.name,
                phone: fillAll.phone || row.phone,
                village: fillAll.village || row.village,
                address: fillAll.address || row.address,
            };

            Object.keys(updates).forEach(k => segmentBaseRef.current[`${idx}_${k}`] = (updates as any)[k]);
            return { ...row, ...updates };
        }));
        toast.success("Applied to all pending rows!");
    };

    const toggleGift = (rowIndex: number, colId: string, forceState?: boolean) => {
        if (rows[rowIndex].saveStatus === 'saved') return; // Read-only if saved
        setGiftMatrix((prev) => {
            const currentVal = prev[rowIndex]?.[colId];
            const newVal = forceState !== undefined ? forceState : !currentVal;
            return { ...prev, [rowIndex]: { ...prev[rowIndex], [colId]: newVal } };
        });
    };

    const buildGiftChoice = (rowIndex: number): string =>
        giftColumns.filter((col) => giftMatrix[rowIndex]?.[col.id]).map((col) => col.label).join(", ");

    // 🎯 AUTO-SAVE INDIVIDUAL ROW API CALL
    const autoSaveRow = async (index: number) => {
        const row = rows[index];
        if (row.saveStatus === 'saved' || row.saveStatus === 'saving') return;

        const phoneValid = /^[6-9]\d{9}$/.test(row.phone);
        const nameValid = row.name.trim().length > 0;
        const seriesValid = row.series.trim().length > 0;
        const ticketValid = row.ticket_number.trim().length > 0;
        const giftValid = buildGiftChoice(index).length > 0;

        if (!subAgentId || !schemeId || !nameValid || !phoneValid || !seriesValid || !ticketValid || !giftValid) {
            updateRowFields(index, { isValid: false });
            toast.error(`Please fill all required fields in Row ${index + 1}`);
            return;
        }

        const selectedScheme = schemes.find(s => String(s.id) === String(schemeId));
        const rawConfig = schemeStats?.series_config || selectedScheme?.series_config;
        let seriesConfigList: any[] = [];
        try {
            seriesConfigList = Array.isArray(rawConfig)
                ? rawConfig
                : (typeof rawConfig === 'string' ? JSON.parse(rawConfig) : []);
        } catch {
            seriesConfigList = [];
        }

        const seriesCfg = seriesConfigList.find((sc: any) =>
            (sc.series || sc.series_name || sc.name || '').toUpperCase() === row.series.trim().toUpperCase()
        );
        if (seriesCfg) {
            const sLimit = Number(seriesCfg.ticket_start ?? seriesCfg.start_number ?? seriesCfg.start ?? 1);
            const eLimit = Number(seriesCfg.ticket_end ?? seriesCfg.end_number ?? seriesCfg.end ?? 0);
            const tNum = Number(row.ticket_number.trim());
            if (isNaN(tNum) || tNum < sLimit || (eLimit > 0 && tNum > eLimit)) {
                updateRowFields(index, { isValid: false });
                toast.error(`Row ${index + 1}: Series ${row.series.trim().toUpperCase()} ticket range is ${sLimit} to ${eLimit}`);
                return;
            }
        }

        try {
            updateRowFields(index, { saveStatus: 'saving' });

            const payload = {
                sub_agent_id: parseInt(subAgentId),
                scheme_id: parseInt(schemeId),
                series: row.series.trim().toUpperCase(),
                ticket_number: row.ticket_number.trim(),
                name: row.name.trim(),
                phone: row.phone.trim(),
                village: row.village.trim(),
                address: row.address.trim(),
                gift_choice: buildGiftChoice(index),
                is_active: true
            };

            await api.create("/api/admin/customers", payload);

            updateRowFields(index, { saveStatus: 'saved', isValid: true });
            toast.success(`Row ${index + 1} Saved!`, { autoClose: 1500 });
        } catch (error: any) {
            // Handle duplicate error (422)
            let errorMsg = error.response?.data?.message || `Failed to save Row ${index + 1} ❌`;

            // Show "already taken" clearly
            if (error.response?.status === 422 && errorMsg.toLowerCase().includes('already taken')) {
                errorMsg = `Ticket ${row.ticket_number} already taken for this scheme!`;
            }

            updateRowFields(index, { saveStatus: 'error', isValid: false });
            toast.error(errorMsg);
        }
    };

    const handleSubmitAll = async () => {
        const pendingRows = rows.map((r, i) => ({ ...r, originalIndex: i })).filter(r => r.saveStatus !== 'saved');

        if (pendingRows.length === 0) {
            toast.success("All generated rows are already saved!");
            setTimeout(() => navigate("/customers"), 1000);
            return;
        }

        const selectedScheme = schemes.find(s => String(s.id) === String(schemeId));
        const rawConfig = schemeStats?.series_config || selectedScheme?.series_config;
        let seriesConfigList: any[] = [];
        try {
            seriesConfigList = Array.isArray(rawConfig)
                ? rawConfig
                : (typeof rawConfig === 'string' ? JSON.parse(rawConfig) : []);
        } catch {
            seriesConfigList = [];
        }

        let hasError = false;
        pendingRows.forEach(row => {
            const phoneValid = /^[6-9]\d{9}$/.test(row.phone);
            const giftValid = buildGiftChoice(row.originalIndex).length > 0;
            let ticketRangeValid = true;

            const seriesCfg = seriesConfigList.find((sc: any) =>
                (sc.series || sc.series_name || sc.name || '').toUpperCase() === row.series.trim().toUpperCase()
            );
            if (seriesCfg) {
                const sLimit = Number(seriesCfg.ticket_start ?? seriesCfg.start_number ?? seriesCfg.start ?? 1);
                const eLimit = Number(seriesCfg.ticket_end ?? seriesCfg.end_number ?? seriesCfg.end ?? 0);
                const tNum = Number(row.ticket_number.trim());
                if (isNaN(tNum) || tNum < sLimit || (eLimit > 0 && tNum > eLimit)) {
                    ticketRangeValid = false;
                }
            }

            const valid = row.name.trim() && row.series.trim() && row.ticket_number.trim() && phoneValid && giftValid && ticketRangeValid;
            if (!valid) {
                updateRowFields(row.originalIndex, { isValid: false });
                hasError = true;
            }
        });

        if (hasError) { toast.error("Please fix errors in pending rows (check required fields and series ticket range) ❌"); return; }

        try {
            setSubmitting(true);
            const payload = pendingRows.map((row) => ({
                sub_agent_id: parseInt(subAgentId),
                scheme_id: parseInt(schemeId),
                series: row.series.trim().toUpperCase(),
                ticket_number: row.ticket_number.trim(),
                name: row.name.trim(),
                phone: row.phone.trim(),
                village: row.village.trim(),
                address: row.address.trim(),
                gift_choice: buildGiftChoice(row.originalIndex),
            }));

            await api.create("/api/admin/customers/bulk", { customers: payload });
            toast.success(`Remaining ${pendingRows.length} customers added successfully 🎉`);
            setTimeout(() => navigate("/customers"), 1500);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Bulk submit failed ❌");
        } finally { setSubmitting(false); }
    };

    // ==========================================
    // VOICE AI NAVIGATION & PROCESSING
    // ==========================================
    const getColumnOrder = () => ['series', 'ticket_number', 'name', 'phone', 'village', 'address', ...giftColumns.map(c => c.id)];

    const goToCell = useCallback((rIndex: number, colId: string) => {
        // Auto-save previous row if moving to a different row
        if (prevFocusedRowRef.current !== null && prevFocusedRowRef.current !== rIndex) {
            const prevRow = rows[prevFocusedRowRef.current];
            if (prevRow && prevRow.saveStatus === 'idle') {
                autoSaveRow(prevFocusedRowRef.current);
            }
        }
        prevFocusedRowRef.current = rIndex;

        currentVoicePosRef.current = { row: rIndex, col: colId };
        setCurrentVoicePos({ row: rIndex, col: colId });

        const refKey = `${rIndex}_${colId}`;
        const el = cellRefs.current[refKey];
        if (el && document.activeElement !== el) el.focus();

        if (colId === 'series') speakGujarati('સિરીઝ બોલો');
        else if (colId === 'ticket_number') speakGujarati('ટિકિટ નંબર બોલો');
        else if (colId === 'name') speakGujarati('નામ બોલો');
        else if (colId === 'phone') speakGujarati('મોબાઇલ નંબર દસ આંકડા બોલો');
        else if (colId === 'village') speakGujarati('ગામ બોલો');
        else if (colId === 'address') speakGujarati('સરનામું બોલો');
        else if (colId.startsWith('gc_')) speakGujarati('ભેટ પસંદ કરવા સિલેક્ટ બોલો');

    }, [giftColumns, rows, autoSaveRow]);

    const goToNextCell = useCallback(() => {
        const { row, col } = currentVoicePosRef.current;
        const colOrder = getColumnOrder();
        const currentIdx = colOrder.indexOf(col);

        if (currentIdx < colOrder.length - 1) {
            goToCell(row, colOrder[currentIdx + 1]);
        } else if (row < rows.length - 1) {
            autoSaveRow(row);
            goToCell(row + 1, 'series');
        } else {
            autoSaveRow(row);
            stopListening();
            speakGujarati('બધા ગ્રાહકો ભરાઈ ગયા છે');
            toast.info("Reached end of table.");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [goToCell, rows, giftColumns]);

    const processSpeech = useCallback((transcript: string) => {
        let raw = transcript.trim();
        let lower = raw.toLowerCase();
        setLastHeard(raw);

        if (STOP_COMMANDS.some(cmd => lower.includes(cmd))) {
            stopListening(); return;
        }

        const { row, col } = currentVoicePosRef.current;

        if (CLEAR_COMMANDS.some(cmd => lower.includes(cmd))) {
            if (!col.startsWith('gc_')) {
                updateRowFields(row, { [col]: '' });
                speakGujarati('ભૂંસ્યું');
            }
            return;
        }

        let isNextTriggered = false;
        let cleanedValue = raw;
        for (const cmd of NEXT_COMMANDS) {
            if (lower.includes(cmd)) {
                isNextTriggered = true;
                const regEx = new RegExp(cmd, 'gi');
                cleanedValue = cleanedValue.replace(regEx, '').trim();
            }
        }

        if (col.startsWith('gc_')) {
            const isSelectCommand = SELECT_COMMANDS.some(cmd => lower.includes(cmd));
            if (isSelectCommand) {
                toggleGift(row, col, true);
                speakGujarati('પસંદ કર્યું');
            }
        } else if (cleanedValue) {
            let processedValue = cleanedValue;
            if (col === 'phone' || col === 'ticket_number') {
                processedValue = convertToEnglishNumbers(cleanedValue).replace(/\D/g, '');
            }
            if (col === 'series') {
                processedValue = convertToCapitalAlphabet(cleanedValue);
            }

            if (processedValue) {
                const baseKey = `${row}_${col}`;
                const base = segmentBaseRef.current[baseKey] ?? '';

                // 🐞 FIX: For phone and ticket_number, REPLACE the entire value.
                // For name/village/address, APPEND with space.
                let newVal = processedValue;
                if (col === 'name' || col === 'village' || col === 'address') {
                    newVal = base ? base + ' ' + processedValue : processedValue;
                }
                // phone and ticket_number already set to processedValue (replace)

                updateRowFields(row, { [col]: newVal });
            }
        }

        if (isNextTriggered) {
            speakGujarati('આગળ');
            goToNextCell();
        }
    }, [goToNextCell]);

    const startListening = async () => {
        if (!generated || rows.length === 0) { toast.error("Generate rows before starting voice."); return; }
        if (isListeningRef.current) return;

        let micStream: MediaStream | null = null;
        try {
            micStream = await navigator.mediaDevices.getUserMedia({
                audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true, channelCount: 1, sampleRate: 16000 } as MediaTrackConstraints,
            });
        } catch {
            alert('Microphone permission denied.'); return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) { alert('Speech Recognition is not supported in this browser.'); return; }

        const recognition = new SpeechRecognition();
        recognition.lang = 'gu-IN'; recognition.continuous = true; recognition.interimResults = true; recognition.maxAlternatives = 1;

        recognition.onstart = () => { isListeningRef.current = true; setIsListening(true); };

        recognition.onresult = (event: any) => {
            let interimTranscript = '';
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) finalTranscript += result[0].transcript;
                else interimTranscript += result[0].transcript;
            }

            const { row, col } = currentVoicePosRef.current;

            if (interimTranscript.trim() && !finalTranscript) {
                setLastHeard(interimTranscript.trim());
                const lowerInterim = interimTranscript.toLowerCase();
                const isCommand = ALL_COMMANDS.some(cmd => lowerInterim.includes(cmd.toLowerCase()));

                if (!isCommand && !col.startsWith('gc_')) {
                    let liveVal = interimTranscript.trim();
                    if (col === 'phone' || col === 'ticket_number') {
                        liveVal = convertToEnglishNumbers(liveVal).replace(/\D/g, '');
                    }
                    if (col === 'series') {
                        liveVal = convertToCapitalAlphabet(liveVal);
                    }
                    if (liveVal) {
                        const baseKey = `${row}_${col}`;
                        const base = segmentBaseRef.current[baseKey] ?? '';
                        // For phone/ticket_number, replace. For name/village/address, append.
                        let displayVal = liveVal;
                        if (col === 'name' || col === 'village' || col === 'address') {
                            displayVal = base ? base + ' ' + liveVal : liveVal;
                        }
                        updateRowFields(row, { [col]: displayVal });
                    }
                }
            }

            if (finalTranscript.trim()) {
                if (!col.startsWith('gc_')) {
                    updateRowFields(row, { [col]: segmentBaseRef.current[`${row}_${col}`] ?? '' });
                }
                processSpeech(finalTranscript.trim());
            }
        };

        recognition.onerror = (event: any) => {
            if (event.error === 'no-speech' || event.error === 'aborted') return;
            if (isListeningRef.current) setTimeout(() => { try { recognition.start(); } catch { } }, 300);
        };

        recognition.onend = () => {
            if (isListeningRef.current) try { recognition.start(); } catch { }
        };

        recognitionRef.current = recognition;
        currentVoicePosRef.current = { row: 0, col: 'series' };
        setCurrentVoicePos({ row: 0, col: 'series' });

        rows.forEach((r, i) => {
            segmentBaseRef.current[`${i}_series`] = r.series || '';
            segmentBaseRef.current[`${i}_ticket_number`] = r.ticket_number || '';
            segmentBaseRef.current[`${i}_name`] = r.name || '';
            segmentBaseRef.current[`${i}_phone`] = r.phone || '';
            segmentBaseRef.current[`${i}_village`] = r.village || '';
            segmentBaseRef.current[`${i}_address`] = r.address || '';
        });

        const startEl = cellRefs.current[`0_series`];
        if (startEl) startEl.focus();

        try { recognition.start(); speakGujarati('વૉઇસ ચાલુ. સિરીઝ બોલો'); } catch (e) { console.error(e); }
    };

    const stopListening = useCallback(() => {
        isListeningRef.current = false; setIsListening(false); setLastHeard('');
        if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch { } recognitionRef.current = null; }
        speakGujarati('વૉઇસ બંધ');
    }, []);

    useEffect(() => {
        return () => { isListeningRef.current = false; if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch { } } };
    }, []);

    const activeStyle = (rowIndex: number, colId: string): React.CSSProperties => {
        return isListening && currentVoicePos.row === rowIndex && currentVoicePos.col === colId
            ? { borderColor: '#22c55e', boxShadow: '0 0 0 0.2rem rgba(34,197,94,0.25)' } : {};
    };

    const handleCellFocus = (rowIndex: number, colId: string) => {
        // Auto-save previous row if moving to a different row
        if (prevFocusedRowRef.current !== null && prevFocusedRowRef.current !== rowIndex) {
            const prevRow = rows[prevFocusedRowRef.current];
            if (prevRow && prevRow.saveStatus === 'idle') {
                autoSaveRow(prevFocusedRowRef.current);
            }
        }
        prevFocusedRowRef.current = rowIndex;

        if (isListeningRef.current && (currentVoicePosRef.current.row !== rowIndex || currentVoicePosRef.current.col !== colId)) {
            currentVoicePosRef.current = { row: rowIndex, col: colId };
            setCurrentVoicePos({ row: rowIndex, col: colId });
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, rowIndex: number, isLastCell: boolean) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (isLastCell) {
                autoSaveRow(rowIndex);
                const nextRowFirstCell = cellRefs.current[`${rowIndex + 1}_series`];
                if (nextRowFirstCell) nextRowFirstCell.focus();
            }
        }
    };

    const savedCount = rows.filter(r => r.saveStatus === 'saved').length;
    const totalCount = rows.length;

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            {/* 🌙 Dark Mode CSS overrides - reacts to your theme toggle */}
            <style>{`
                /* 🌙 Dark mode styles - applied when .dark class on html/body or data-theme="dark" */
                :root {
                    --bg-dark: #1a1a1a;
                    --bg-darker: #121212;
                    --text-light: #e0e0e0;
                    --border-dark: #444;
                }
                
                /* Your theme toggle likely adds .dark to html or body */
                html.dark .table-danger,
                body.dark .table-danger,
                [data-theme="dark"] .table-danger {
                    background-color: #2d1a1a !important;
                    color: #ffcccc !important;
                }
                html.dark .table-success,
                body.dark .table-success,
                [data-theme="dark"] .table-success {
                    background-color: #1a2d1a !important;
                    color: #ccffcc !important;
                }
                html.dark .table-light,
                body.dark .table-light,
                [data-theme="dark"] .table-light {
                    background-color: #2d2d2d !important;
                    color: #e0e0e0 !important;
                }
                html.dark .table-hover tbody tr:hover,
                body.dark .table-hover tbody tr:hover,
                [data-theme="dark"] .table-hover tbody tr:hover {
                    background-color: #3d3d3d !important;
                    color: #ffffff !important;
                }
                html.dark .table-danger input,
                body.dark .table-danger input,
                [data-theme="dark"] .table-danger input,
                html.dark .table-danger select,
                body.dark .table-danger select,
                [data-theme="dark"] .table-danger select,
                html.dark .table-danger textarea,
                body.dark .table-danger textarea,
                [data-theme="dark"] .table-danger textarea {
                    background-color: #3d2626 !important;
                    color: #ffcccc !important;
                    border-color: #ff6666 !important;
                }
                html.dark .table-success input,
                body.dark .table-success input,
                [data-theme="dark"] .table-success input,
                html.dark .table-success select,
                body.dark .table-success select,
                [data-theme="dark"] .table-success select,
                html.dark .table-success textarea,
                body.dark .table-success textarea,
                [data-theme="dark"] .table-success textarea {
                    background-color: #263d26 !important;
                    color: #ccffcc !important;
                    border-color: #66ff66 !important;
                }
                
                /* Scrollbar dark */
                html.dark ::-webkit-scrollbar,
                body.dark ::-webkit-scrollbar,
                [data-theme="dark"] ::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }
                html.dark ::-webkit-scrollbar-track,
                body.dark ::-webkit-scrollbar-track,
                [data-theme="dark"] ::-webkit-scrollbar-track {
                    background: #1a1a1a;
                }
                html.dark ::-webkit-scrollbar-thumb,
                body.dark ::-webkit-scrollbar-thumb,
                [data-theme="dark"] ::-webkit-scrollbar-thumb {
                    background: #555;
                    border-radius: 4px;
                }
                html.dark ::-webkit-scrollbar-thumb:hover,
                body.dark ::-webkit-scrollbar-thumb:hover,
                [data-theme="dark"] ::-webkit-scrollbar-thumb:hover {
                    background: #777;
                }
                
                /* Card / container dark */
                html.dark .card,
                body.dark .card,
                [data-theme="dark"] .card {
                    background-color: #1e1e1e !important;
                    color: #e0e0e0 !important;
                }
                html.dark .border,
                body.dark .border,
                [data-theme="dark"] .border {
                    border-color: #444 !important;
                }
                html.dark .table,
                body.dark .table,
                [data-theme="dark"] .table {
                    color: #e0e0e0 !important;
                }
                html.dark .table thead th,
                body.dark .table thead th,
                [data-theme="dark"] .table thead th {
                    border-bottom-color: #444 !important;
                }
                html.dark .table td,
                body.dark .table td,
                [data-theme="dark"] .table td,
                html.dark .table th,
                body.dark .table th,
                [data-theme="dark"] .table th {
                    border-color: #444 !important;
                }
                html.dark .form-control,
                body.dark .form-control,
                [data-theme="dark"] .form-control {
                    background-color: #2d2d2d !important;
                    color: #e0e0e0 !important;
                    border-color: #555 !important;
                }
                html.dark .form-control:disabled,
                body.dark .form-control:disabled,
                [data-theme="dark"] .form-control:disabled {
                    background-color: #1a1a1a !important;
                    opacity: 0.7;
                }
            `}</style>

            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardBody className="p-4">

                                {/* ── HEADER ── */}
                                <div className="d-flex align-items-center mb-4 border-bottom pb-3">
                                    <Button color="light" className="btn-icon btn-sm me-3" onClick={() => navigate("/customers")}
                                        style={{ width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "8px" }}>
                                        <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem" }}></i>
                                    </Button>
                                    <div>
                                        <h4 className="mb-0 fw-bold text-primary">Bulk Add Customers</h4>
                                        <small className="text-muted">Auto‑save on row move — no manual Save button</small>
                                    </div>
                                </div>

                                {/* ── STEP 1: CONFIG ── */}
                                <Card className="border mb-4 shadow-none">
                                    <CardBody className="p-3">
                                        <h6 className="fw-bold mb-3 text-primary">
                                            <i className="ri-settings-3-line me-2"></i>Step 1 — Configure Tickets
                                        </h6>
                                        <Row className="g-3 align-items-end">
                                            <Col md={3}>
                                                <FormGroup className="mb-0">
                                                    <Label className="fw-semibold mb-1">Sub Agent <span className="text-danger">*</span></Label>
                                                    <Input type="select" value={subAgentId} onChange={(e) => setSubAgentId(e.target.value)} disabled={generated || loadingSubAgents} style={INPUT_H}>
                                                        <option value="">{loadingSubAgents ? "Loading..." : "-- Select --"}</option>
                                                        {subAgents.map(sa => <option key={sa.id} value={sa.id}>{sa.sub_agent_code} — {sa.name}{sa.agent?.name ? ` (Agent: ${sa.agent.name})` : ''}</option>)}
                                                    </Input>
                                                </FormGroup>
                                            </Col>

                                            <Col md={3}>
                                                <FormGroup className="mb-0">
                                                    <Label className="fw-semibold mb-1">Scheme <span className="text-danger">*</span></Label>
                                                    <Input type="select" value={schemeId} onChange={handleSchemeChange} disabled={generated || loadingSchemes} style={INPUT_H}>
                                                        <option value="">{loadingSchemes ? "Loading..." : "-- Select --"}</option>
                                                        {schemes.map(sch => <option key={sch.id} value={sch.id}>{sch.scheme_name ?? sch.name}</option>)}
                                                    </Input>
                                                </FormGroup>
                                            </Col>

                                            <Col md={2}>
                                                <FormGroup className="mb-0">
                                                    <Label className="fw-semibold mb-1">Start No. <span className="text-danger">*</span></Label>
                                                    <Input type="number" min={1} placeholder="e.g. 1" value={startNum} onChange={(e) => setStartNum(e.target.value)} disabled={generated} style={INPUT_H} />
                                                </FormGroup>
                                            </Col>

                                            <Col md={2}>
                                                <FormGroup className="mb-0">
                                                    <Label className="fw-semibold mb-1">End No. <span className="text-danger">*</span></Label>
                                                    <Input type="number" min={1} placeholder="e.g. 200" value={endNum} onChange={(e) => setEndNum(e.target.value)} disabled={generated} style={INPUT_H} />
                                                </FormGroup>
                                            </Col>

                                            <Col md={2}>
                                                {!generated ? (
                                                    <Button color="primary" onClick={handleGenerate} className="fw-semibold w-100 mb-3" style={{ borderRadius: "8px", ...INPUT_H }}>
                                                        <i className="ri-magic-line me-1"></i> Generate
                                                    </Button>
                                                ) : (
                                                    <Button color="warning" outline onClick={handleReset} className="fw-semibold w-100 mb-3" style={{ borderRadius: "8px", ...INPUT_H }}>
                                                        <i className="ri-refresh-line me-1"></i> Redo
                                                    </Button>
                                                )}
                                            </Col>
                                        </Row>
                                    </CardBody>
                                </Card>

                                {/* ── STEP 2: GIFT COLUMNS (AUTO-LOADED) ── */}
                                <Card className="border mb-4 shadow-none">
                                    <CardBody className="p-3">
                                        <h6 className="fw-bold mb-3 text-primary">
                                            <i className="ri-gift-line me-2"></i>Step 2 — Scheme Gift Columns
                                            <small className="text-muted fw-normal ms-2">(Auto-loaded based on Scheme)</small>
                                        </h6>
                                        <div className="d-flex flex-wrap align-items-center gap-2">
                                            {giftColumns.length === 0 && <span className="text-muted small">No scheme selected or scheme has no gifts.</span>}
                                            {giftColumns.map((col) => (
                                                <div key={col.id} className="d-flex align-items-center border rounded px-3 py-1 gap-1 bg-light text-dark"
                                                    style={{ fontWeight: 600, fontSize: "13px" }}>
                                                    {col.label}
                                                </div>
                                            ))}
                                        </div>
                                    </CardBody>
                                </Card>

                                {/* ── STEP 3: FILL ALL ── */}
                                {generated && rows.length > 0 && (
                                    <Card className="border mb-4 shadow-none">
                                        <CardBody className="p-3">
                                            <h6 className="fw-bold mb-3 text-primary">
                                                <i className="ri-stack-line me-2"></i>Step 3 — Quick Fill All Rows
                                                <small className="text-muted fw-normal ms-2">Fill common values across all unsaved rows at once</small>
                                            </h6>
                                            <Row className="g-2 align-items-end">
                                                <Col md={2}>
                                                    <FormGroup className="mb-0">
                                                        <Label className="fw-semibold mb-1" style={{ fontSize: "13px" }}>Series</Label>
                                                        <Input placeholder="Series..." value={fillAll.series} onChange={(e) => setFillAll((p) => ({ ...p, series: e.target.value.toUpperCase() }))} style={INPUT_H} />
                                                    </FormGroup>
                                                </Col>
                                                <Col>
                                                    <FormGroup className="mb-0">
                                                        <Label className="fw-semibold mb-1" style={{ fontSize: "13px" }}>Name</Label>
                                                        <Input placeholder="Name..." value={fillAll.name} onChange={(e) => setFillAll((p) => ({ ...p, name: e.target.value }))} style={INPUT_H} />
                                                    </FormGroup>
                                                </Col>
                                                <Col>
                                                    <FormGroup className="mb-0">
                                                        <Label className="fw-semibold mb-1" style={{ fontSize: "13px" }}>Phone</Label>
                                                        <Input
                                                            placeholder="Phone..."
                                                            value={fillAll.phone}
                                                            onChange={(e) => setFillAll((p) => ({ ...p, phone: e.target.value }))}
                                                            style={INPUT_H}
                                                            maxLength={10}
                                                            on Input={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                                                            }}
                                                        />
                                                    </FormGroup>
                                                </Col>
                                                <Col>
                                                    <FormGroup className="mb-0">
                                                        <Label className="fw-semibold mb-1" style={{ fontSize: "13px" }}>Village</Label>
                                                        <Input placeholder="Village..." value={fillAll.village} onChange={(e) => setFillAll((p) => ({ ...p, village: e.target.value }))} style={INPUT_H} />
                                                    </FormGroup>
                                                </Col>
                                                <Col>
                                                    <FormGroup className="mb-0">
                                                        <Label className="fw-semibold mb-1" style={{ fontSize: "13px" }}>Address</Label>
                                                        <Input placeholder="Address..." value={fillAll.address} onChange={(e) => setFillAll((p) => ({ ...p, address: e.target.value }))} style={INPUT_H} />
                                                    </FormGroup>
                                                </Col>
                                                <Col md={2}>
                                                    <Button color="success" onClick={applyFillAll} className="fw-semibold w-100 mb-3" style={{ borderRadius: "8px", ...INPUT_H }}>
                                                        <i className="ri-check-double-line me-1"></i> Apply
                                                    </Button>
                                                </Col>
                                            </Row>
                                        </CardBody>
                                    </Card>
                                )}

                                {/* ── STEP 4: MATRIX TABLE ── */}
                                {generated && rows.length > 0 && (
                                    <>
                                        <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                                            <h6 className="fw-bold mb-0 text-primary">
                                                <i className="ri-table-line me-2"></i>Step 4 — Fill Customer Details
                                                <small className="text-muted fw-normal ms-2 d-block mt-1">
                                                    (Auto‑saves when you move to the next row)
                                                </small>
                                            </h6>

                                            {/* VOICE CONTROL BUTTONS */}
                                            <div className="d-flex align-items-center gap-2 ms-auto me-3">
                                                <Button color="success" onClick={startListening} disabled={isListening} style={{ borderRadius: "8px", padding: "6px 12px" }}>
                                                    🎤 Start Voice
                                                </Button>
                                                <Button color="danger" onClick={stopListening} disabled={!isListening} style={{ borderRadius: "8px", padding: "6px 12px" }}>
                                                    🛑 Stop
                                                </Button>
                                            </div>

                                            <div className="d-flex gap-2 align-items-center">
                                                <Badge color="info" pill style={{ fontSize: "13px", padding: "5px 12px" }}>Total: {totalCount}</Badge>
                                                <Badge color="success" pill style={{ fontSize: "13px", padding: "5px 12px" }}>Saved: {savedCount}</Badge>
                                                <Badge color="warning" pill style={{ fontSize: "13px", padding: "5px 12px", color: "#000" }}>Pending: {totalCount - savedCount}</Badge>
                                            </div>
                                        </div>

                                        <div className="table-responsive border rounded" style={{ maxHeight: "600px", overflowY: "auto", borderRadius: "8px" }}>
                                            <Table className="table-bordered align-middle mb-0 table-hover" style={{ fontSize: "13px", minWidth: "1100px" }}>
                                                <thead className="table-light" style={{ position: "sticky", top: 0, zIndex: 10 }}>
                                                    <tr>
                                                        <th style={{ width: "50px", textAlign: "center" }}>State</th>
                                                        <th style={{ width: "90px" }}>Series <span className="text-danger">*</span></th>
                                                        <th style={{ width: "100px" }}>Ticket No. <span className="text-danger">*</span></th>
                                                        <th style={{ minWidth: "160px" }}>Name <span className="text-danger">*</span></th>
                                                        <th style={{ minWidth: "140px" }}>Phone <span className="text-danger">*</span></th>
                                                        <th style={{ minWidth: "130px" }}>Village</th>
                                                        <th style={{ minWidth: "150px" }}>Address</th>
                                                        {giftColumns.map((col) => (
                                                            <th key={col.id} style={{ minWidth: "120px", textAlign: "center" }}>{col.label}</th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {rows.map((row, idx) => {
                                                        const phoneValid = !row.phone || /^[6-9]\d{9}$/.test(row.phone);
                                                        const rowHasError = row.isValid === false;
                                                        const isSaved = row.saveStatus === 'saved';
                                                        const isSaving = row.saveStatus === 'saving';

                                                        return (
                                                            <tr key={idx} className={rowHasError ? "table-danger" : isSaved ? "table-success" : ""}>
                                                                <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                                                                    {isSaved ? (
                                                                        <i className="ri-check-double-line text-success fs-5"></i>
                                                                    ) : isSaving ? (
                                                                        <Spinner size="sm" color="primary" />
                                                                    ) : (
                                                                        <span className="text-muted fw-bold">{idx + 1}</span>
                                                                    )}
                                                                </td>

                                                                {/* SERIES */}
                                                                <td>
                                                                    <Input
                                                                        innerRef={(el: any) => { cellRefs.current[`${idx}_series`] = el; }}
                                                                        onFocus={() => handleCellFocus(idx, 'series')}
                                                                        onKeyDown={(e) => handleKeyDown(e, idx, false)}
                                                                        bsSize="sm" placeholder="e.g. A" value={row.series}
                                                                        onChange={(e) => updateRowFields(idx, { series: e.target.value.toUpperCase() })}
                                                                        invalid={rowHasError && !row.series.trim()}
                                                                        disabled={isSaved || isSaving}
                                                                        style={{ fontSize: "13px", ...activeStyle(idx, 'series') }} className="py-2 text-uppercase"
                                                                    />
                                                                </td>

                                                                {/* TICKET NUMBER */}
                                                                <td>
                                                                    <Input
                                                                        innerRef={(el: any) => { cellRefs.current[`${idx}_ticket_number`] = el; }}
                                                                        onFocus={() => handleCellFocus(idx, 'ticket_number')}
                                                                        onKeyDown={(e) => handleKeyDown(e, idx, false)}
                                                                        bsSize="sm" placeholder="No." value={row.ticket_number}
                                                                        onChange={(e) => updateRowFields(idx, { ticket_number: e.target.value.replace(/\D/g, '') })}
                                                                        invalid={rowHasError && !row.ticket_number.trim()}
                                                                        disabled={isSaved || isSaving}
                                                                        style={{ fontSize: "13px", ...activeStyle(idx, 'ticket_number') }} className="py-2"
                                                                    />
                                                                </td>

                                                                {/* NAME */}
                                                                <td>
                                                                    <Input
                                                                        innerRef={(el: any) => { cellRefs.current[`${idx}_name`] = el; }}
                                                                        onFocus={() => handleCellFocus(idx, 'name')}
                                                                        onKeyDown={(e) => handleKeyDown(e, idx, false)}
                                                                        bsSize="sm" placeholder="Customer name" value={row.name}
                                                                        onChange={(e) => updateRowFields(idx, { name: e.target.value })}
                                                                        invalid={rowHasError && !row.name.trim()}
                                                                        disabled={isSaved || isSaving}
                                                                        style={{ fontSize: "13px", ...activeStyle(idx, 'name') }} className="py-2"
                                                                    />
                                                                </td>

                                                                {/* PHONE */}
                                                                <td>
                                                                    <Input
                                                                        innerRef={(el: any) => { cellRefs.current[`${idx}_phone`] = el; }}
                                                                        onFocus={() => handleCellFocus(idx, 'phone')}
                                                                        onKeyDown={(e) => handleKeyDown(e, idx, false)}
                                                                        bsSize="sm"
                                                                        placeholder="10-digit"
                                                                        value={row.phone}
                                                                        onChange={(e) => {
                                                                            const nums = convertToEnglishNumbers(e.target.value).replace(/\D/g, '');
                                                                            updateRowFields(idx, { phone: nums });
                                                                        }}
                                                                        invalid={rowHasError && !phoneValid}
                                                                        disabled={isSaved || isSaving}
                                                                        maxLength={10}
                                                                        style={{ fontSize: "13px", borderColor: row.phone && !phoneValid ? "#dc2626" : undefined, ...activeStyle(idx, 'phone') }}
                                                                        className="py-2"
                                                                    />
                                                                </td>

                                                                {/* VILLAGE */}
                                                                <td>
                                                                    <Input
                                                                        innerRef={(el: any) => { cellRefs.current[`${idx}_village`] = el; }}
                                                                        onFocus={() => handleCellFocus(idx, 'village')}
                                                                        onKeyDown={(e) => handleKeyDown(e, idx, false)}
                                                                        bsSize="sm" placeholder="Village" value={row.village}
                                                                        onChange={(e) => updateRowFields(idx, { village: e.target.value })}
                                                                        disabled={isSaved || isSaving}
                                                                        style={{ fontSize: "13px", ...activeStyle(idx, 'village') }} className="py-2"
                                                                    />
                                                                </td>

                                                                {/* ADDRESS */}
                                                                <td>
                                                                    <Input
                                                                        innerRef={(el: any) => { cellRefs.current[`${idx}_address`] = el; }}
                                                                        onFocus={() => handleCellFocus(idx, 'address')}
                                                                        onKeyDown={(e) => handleKeyDown(e, idx, false)}
                                                                        bsSize="sm" placeholder="Address" value={row.address}
                                                                        onChange={(e) => updateRowFields(idx, { address: e.target.value })}
                                                                        disabled={isSaved || isSaving}
                                                                        style={{ fontSize: "13px", ...activeStyle(idx, 'address') }} className="py-2"
                                                                    />
                                                                </td>

                                                                {/* GIFT CHOICES */}
                                                                {giftColumns.map((col, cIdx) => {
                                                                    const isLastCell = cIdx === giftColumns.length - 1;
                                                                    return (
                                                                        <td key={col.id} style={{ textAlign: "center", verticalAlign: "middle" }}>
                                                                            <div
                                                                                ref={(el) => { cellRefs.current[`${idx}_${col.id}`] = el; }}
                                                                                tabIndex={isSaved || isSaving ? -1 : 0}
                                                                                onFocus={() => { if (!isSaved) handleCellFocus(idx, col.id); }}
                                                                                onClick={() => toggleGift(idx, col.id)}
                                                                                onKeyDown={(e) => {
                                                                                    if (isSaved || isSaving) return;
                                                                                    if (e.key === ' ') { e.preventDefault(); toggleGift(idx, col.id); }
                                                                                    if (e.key === 'Enter') { e.preventDefault(); toggleGift(idx, col.id); handleKeyDown(e, idx, isLastCell); }
                                                                                }}
                                                                                style={{
                                                                                    width: "28px", height: "28px", borderRadius: "6px",
                                                                                    border: giftMatrix[idx]?.[col.id] ? "2px solid #0ab39c" : "2px solid #ced4da",
                                                                                    background: giftMatrix[idx]?.[col.id] ? "#0ab39c" : "transparent",
                                                                                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                                                                                    cursor: isSaved || isSaving ? "not-allowed" : "pointer", transition: "all 0.15s",
                                                                                    opacity: isSaved ? 0.6 : 1,
                                                                                    ...activeStyle(idx, col.id)
                                                                                }}>
                                                                                {giftMatrix[idx]?.[col.id] && <i className="ri-check-line" style={{ color: "#fff", fontSize: "16px" }}></i>}
                                                                            </div>
                                                                        </td>
                                                                    );
                                                                })}
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* ── SUBMIT BAR ── */}
                                        <div className="d-flex align-items-center justify-content-between mt-4 pt-3 border-top flex-wrap gap-3">
                                            <div className="text-muted small">
                                                <i className="ri-information-line me-1 text-primary"></i>
                                                Series, Ticket No, Name, Phone (10 digits) and at least one Gift Choice required per row.
                                            </div>
                                            <div className="d-flex gap-2">
                                                <Button color="light" onClick={() => navigate("/customers")} className="px-4 py-2 fw-semibold border" style={{ borderRadius: "8px" }}>
                                                    Close
                                                </Button>
                                                <Button color="primary" onClick={handleSubmitAll} disabled={submitting || totalCount - savedCount === 0} className="px-5 py-2 fw-semibold"
                                                    style={{ borderRadius: "8px", backgroundColor: "#1f5b43", borderColor: "#1f5b43" }}>
                                                    {submitting
                                                        ? <><Spinner size="sm" className="me-2" />Submitting Remaining...</>
                                                        : <><i className="ri-send-plane-line me-2"></i>Submit Pending ({totalCount - savedCount})</>}
                                                </Button>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {/* ── EMPTY STATE ── */}
                                {!generated && (
                                    <div className="text-center py-5">
                                        <i className="ri-table-line text-muted" style={{ fontSize: "60px", opacity: 0.25 }}></i>
                                        <p className="text-muted mt-3 mb-0">Fill the config above and click <strong>Generate</strong> to start.</p>
                                    </div>
                                )}

                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>

            <VoiceStatus isListening={isListening} currentRow={currentVoicePos.row} currentField={currentVoicePos.col} lastHeard={lastHeard} giftCols={giftColumns} />
        </div>
    );
};

export default BulkAddCustomer;
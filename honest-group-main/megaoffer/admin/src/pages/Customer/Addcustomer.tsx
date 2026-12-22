import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
    Card, CardBody, Col, Container, Row,
    Form, FormGroup, Label, Input, Button,
    FormFeedback, Spinner,
} from "reactstrap";
import { APIClient, getRoleId, hasRole, checkSchemeStarted } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const api = new APIClient();

// ─────────────────────────────────────────────────────────────────────────────
// TTS helper
// ─────────────────────────────────────────────────────────────────────────────
const speakGujarati = (text: string) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'gu-IN';
    speech.rate = 1.0;
    speech.volume = 1.0;
    window.speechSynthesis.speak(speech);
};

// ─────────────────────────────────────────────────────────────────────────────
// SERIES: spoken letter → single capital English letter
// ─────────────────────────────────────────────────────────────────────────────
const convertToCapitalAlphabet = (text: string): string => {
    let result = text.trim().toLowerCase();

    const gujaratiMap: [string, string][] = [
        ['ક્યૂ', 'q'], ['ડબલ્યુ', 'w'], ['એક્સ', 'x'], ['બી', 'b'], ['સી', 'c'],
        ['ડી', 'd'], ['એફ', 'f'], ['જી', 'g'], ['એચ', 'h'], ['આઈ', 'i'],
        ['જે', 'j'], ['કે', 'k'], ['એલ', 'l'], ['એમ', 'm'], ['એન', 'n'],
        ['પી', 'p'], ['આર', 'r'], ['એસ', 's'], ['ટી', 't'], ['યુ', 'u'],
        ['વી', 'v'], ['વાય', 'y'], ['ઝેડ', 'z'], ['એ', 'a'], ['ઈ', 'e'], ['ઓ', 'o'],
    ];
    for (const [guj, latin] of gujaratiMap) {
        result = result.replaceAll(guj, latin);
    }

    const spokenMap: [string, string][] = [
        ['double you', 'w'], ['double u', 'w'], ['zee', 'z'], ['zed', 'z'],
        ['aye', 'a'], ['bee', 'b'], ['see', 'c'], ['sea', 'c'], ['dee', 'd'],
        ['gee', 'g'], ['jay', 'j'], ['kay', 'k'], ['cue', 'q'], ['queue', 'q'],
        ['tee', 't'], ['why', 'y'], ['em', 'm'], ['en', 'n'], ['ef', 'f'],
        ['el', 'l'], ['ex', 'x'], ['oh', 'o'],
    ];
    for (const [spoken, latin] of spokenMap) {
        result = result.replace(new RegExp(`(?<![a-z])${spoken}(?![a-z])`, 'g'), latin);
    }

    return result.toUpperCase().replace(/[^A-Z]/g, '');
};

// ─────────────────────────────────────────────────────────────────────────────
// DIGIT-ONLY PARSER (phone / ticket number)
// Each spoken word is mapped independently to a single digit. This is safe
// even when the speech engine splits one utterance into many "final" chunks
// (which happens far more aggressively on mobile), unlike a compound-number
// parser that tries to interpret "two thousand" as 2000 as a whole phrase.
// ─────────────────────────────────────────────────────────────────────────────
const DIGIT_WORD_MAP: Record<string, string> = {
    '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4',
    '૫': '5', '૬': '6', '૭': '7', '૮': '8', '૯': '9',
    'શૂન્ય': '0', 'એક': '1', 'બે': '2', 'ત્રણ': '3', 'ચાર': '4',
    'પાંચ': '5', 'છ': '6', 'સાત': '7', 'આઠ': '8', 'નવ': '9',
    'zero': '0', 'oh': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
};

const convertSpokenDigitsOnly = (text: string): string => {
    let s = text.trim().toLowerCase();
    const sortedKeys = Object.keys(DIGIT_WORD_MAP).sort((a, b) => b.length - a.length);
    for (const w of sortedKeys) {
        const re = new RegExp(`(?<![a-zA-Z\u0A80-\u0AFF])${w}(?![a-zA-Z\u0A80-\u0AFF])`, 'gi');
        s = s.replace(re, DIGIT_WORD_MAP[w]);
    }
    return s.replace(/[^0-9]/g, '');
};

// ─────────────────────────────────────────────────────────────────────────────
// FULL NUMBER PARSER (used only for gift_choice, which needs compound values
// like "gift number three")
// ─────────────────────────────────────────────────────────────────────────────
const GUJARATI_NUMERAL_MAP: [string, string][] = [
    ['૦', '0'], ['૧', '1'], ['૨', '2'], ['૩', '3'], ['૪', '4'],
    ['૫', '5'], ['૬', '6'], ['૭', '7'], ['૮', '8'], ['૯', '9'],
];

const GUJ_DIGIT_WORD: Record<string, number> = {
    'શૂન્ય': 0, 'એક': 1, 'બે': 2, 'ત્રણ': 3, 'ચાર': 4,
    'પાંચ': 5, 'છ': 6, 'સાત': 7, 'આઠ': 8, 'નવ': 9,
};

const GUJ_COMPOUND: Record<string, number> = {
    'દસ': 10, 'અગિયાર': 11, 'અગ્યાર': 11, 'બાર': 12, 'તેર': 13, 'ચૌદ': 14,
    'પંદર': 15, 'સોળ': 16, 'સત્તર': 17, 'અઢાર': 18, 'ઓગણીસ': 19,
    'વીસ': 20, 'ત્રીસ': 30, 'ચાળીસ': 40, 'પચાસ': 50, 'સાઠ': 60,
    'સિત્તેર': 70, 'એંસી': 80, 'નેવું': 90,
    'સો': 100, 'બસ્સો': 200, 'ત્રણસો': 300, 'ચારસો': 400, 'પાંચસો': 500,
    'છસો': 600, 'સાતસો': 700, 'આઠસો': 800, 'નવસો': 900,
};

const GUJ_PLACE: Record<string, number> = {
    'હજાર': 1_000, 'હઝાર': 1_000, 'લાખ': 100_000, 'કરોડ': 10_000_000,
};

const ENG_DIGIT_WORD: Record<string, number> = {
    'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4,
    'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9,
    'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13,
    'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17,
    'eighteen': 18, 'nineteen': 19,
    'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
    'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
};

const ENG_PLACE: Record<string, number> = {
    'hundred': 100, 'thousand': 1_000, 'lakh': 100_000, 'lac': 100_000, 'crore': 10_000_000,
};

const parseSpokenNumber = (text: string): number | null => {
    let s = text.trim();
    for (const [guj, ascii] of GUJARATI_NUMERAL_MAP) {
        s = s.replaceAll(guj, ascii);
    }
    const pure = s.replace(/\s/g, '');
    if (/^\d+$/.test(pure)) return parseInt(pure, 10);

    const tokens = s.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return null;

    let result = 0;
    let current = 0;
    let foundAny = false;

    for (const tok of tokens) {
        const tLow = tok.toLowerCase();
        if (/^\d+$/.test(tLow)) { current += parseInt(tLow, 10); foundAny = true; continue; }
        if (tLow in GUJ_COMPOUND) { current += GUJ_COMPOUND[tLow]; foundAny = true; continue; }
        if (tLow in GUJ_DIGIT_WORD) { current += GUJ_DIGIT_WORD[tLow]; foundAny = true; continue; }
        if (tLow in ENG_DIGIT_WORD) { current += ENG_DIGIT_WORD[tLow]; foundAny = true; continue; }
        if (tLow === 'and' || tLow === 'અને') continue;
        if (tLow === 'hundred') { current = current === 0 ? 100 : current * 100; foundAny = true; continue; }
        if (tLow in ENG_PLACE && tLow !== 'hundred') {
            const mult = ENG_PLACE[tLow];
            result += (current === 0 ? 1 : current) * mult;
            current = 0; foundAny = true; continue;
        }
        if (tLow in GUJ_PLACE) {
            const mult = GUJ_PLACE[tLow];
            result += (current === 0 ? 1 : current) * mult;
            current = 0; foundAny = true; continue;
        }
    }
    result += current;
    return foundAny ? result : null;
};

const convertToEnglishNumbers = (text: string): string => {
    if (!text.trim()) return '';
    let s = text.trim();
    for (const [guj, ascii] of GUJARATI_NUMERAL_MAP) {
        s = s.replaceAll(guj, ascii);
    }

    const parsed = parseSpokenNumber(s);
    if (parsed !== null) return String(parsed);

    const allWordMap: [string, string][] = [
        ...Object.entries(GUJ_COMPOUND).sort((a, b) => b[0].length - a[0].length).map(([w, v]) => [w, String(v)] as [string, string]),
        ...Object.entries(GUJ_DIGIT_WORD).sort((a, b) => b[0].length - a[0].length).map(([w, v]) => [w, String(v)] as [string, string]),
        ...Object.entries(ENG_DIGIT_WORD).sort((a, b) => b[0].length - a[0].length).map(([w, v]) => [w, String(v)] as [string, string]),
    ];

    let result = s;
    for (const [word, digit] of allWordMap) {
        const re = new RegExp(`(?<![a-zA-Z\u0A80-\u0AFF])${word}(?![a-zA-Z\u0A80-\u0AFF])`, 'gi');
        result = result.replace(re, digit);
    }
    return result.replace(/[^0-9]/g, '');
};

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type FieldKey = 'name' | 'phone' | 'ticket_number' | 'series' | 'village' | 'gift_choice';

interface FieldConfig {
    key: FieldKey;
    label: string;
    prompt: string;
    type: 'alpha' | 'numeric' | 'text';
}

const FIELD_ORDER: FieldConfig[] = [
    { key: 'series', label: 'Series', prompt: 'સિરિઝ બોલો', type: 'alpha' },
    { key: 'ticket_number', label: 'Ticket Number', prompt: 'ટિકિટ નંબર બોલો', type: 'numeric' },
    { key: 'name', label: 'Name', prompt: 'નામ બોલો', type: 'text' },
    { key: 'phone', label: 'Phone', prompt: 'મોબાઇલ નંબર બોલો', type: 'numeric' },
    { key: 'village', label: 'Village', prompt: 'ગામ બોલો', type: 'text' },
    { key: 'gift_choice', label: 'Gift', prompt: 'ભેટ નંબર બોલો', type: 'numeric' },
];

const NEXT_COMMANDS = ['next', 'નેક્સ્ટ', 'આગળ', 'નેક્સટ', 'અગલ'];
const STOP_COMMANDS = ['cancel', 'stop', 'બંધ', 'કેન્સલ'];
const CLEAR_COMMANDS = ['remove', 'delete', 'clear', 'રદ', 'હટાવો', 'ભૂંસો', 'ક્લિયર'];
const ALL_COMMANDS = [...NEXT_COMMANDS, ...STOP_COMMANDS, ...CLEAR_COMMANDS];

interface SchemeStats {
    sold: number;
    remaining: number | null;
    ticket_limit: number | null;
    start_series: string | null;
    end_series: string | null;
    series_config?: any;
    series_stats?: any;
    [key: string]: any;
}

const processTranscript = (raw: string, fieldType: FieldConfig['type']): string => {
    if (!raw.trim()) return '';
    if (fieldType === 'alpha') return convertToCapitalAlphabet(raw);
    if (fieldType === 'numeric') return convertSpokenDigitsOnly(raw);
    return raw.trim();
};

// Sequential, numeric-aware sort so codes like 1000, 1001, 1004, 2000 come out
// in the right order (plain string sort would put "2000" before "1004").
const sortByAgentCode = (list: any[]): any[] =>
    [...list].sort((a, b) =>
        String(a.sub_agent_code ?? '').localeCompare(String(b.sub_agent_code ?? ''), undefined, {
            numeric: true,
            sensitivity: 'base',
        })
    );

const VoiceStatus: React.FC<{
    isListening: boolean;
    currentField: string;
    lastHeard: string;
}> = ({ isListening, currentField, lastHeard }) => {
    if (!isListening) return null;
    const fieldLabel = FIELD_ORDER.find(f => f.key === currentField)?.label ?? currentField;
    return (
        <div style={{
            position: 'fixed', bottom: '16px', right: '12px', zIndex: 9999,
            background: '#1f5b43', color: '#fff', borderRadius: '14px',
            padding: '10px 14px', boxShadow: '0 8px 32px rgba(31,91,67,0.35)',
            minWidth: '200px', maxWidth: 'calc(100vw - 24px)',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: '#4ade80', display: 'inline-block',
                    animation: 'voicePulse 1s infinite', flexShrink: 0,
                }} />
                <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>🎤 Listening…</span>
            </div>
            <div style={{ fontSize: '0.75rem', opacity: 0.85, marginBottom: '3px' }}>
                📌 Field: <strong>{fieldLabel}</strong>
            </div>
            {lastHeard && (
                <div style={{ fontSize: '0.75rem', opacity: 0.8, wordBreak: 'break-word' }}>
                    🗣 Heard: <em>"{lastHeard}"</em>
                </div>
            )}
            <style>{`@keyframes voicePulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.5);opacity:.5}}`}</style>
        </div>
    );
};

const ConstraintBanner: React.FC<{ stats: SchemeStats | null; loading: boolean }> = ({ stats, loading }) => {
    if (!loading && !stats) return null;
    if (loading) return (
        <div className="mt-2 d-flex align-items-center gap-2 text-muted" style={{ fontSize: '0.82rem' }}>
            <Spinner size="sm" /> Loading scheme limits…
        </div>
    );
    if (!stats) return null;

    const isFull = stats.remaining === 0;
    const almostFull = stats.remaining !== null && stats.remaining > 0 && stats.remaining < 100;

    return (
        <div style={{
            background: isFull ? '#fef2f2' : '#f0fdf4',
            border: `1px solid ${isFull ? '#fca5a5' : '#86efac'}`,
            borderRadius: '8px', padding: '10px 14px', marginTop: '8px',
            display: 'flex', gap: '12px', flexWrap: 'wrap',
            fontSize: '0.8rem', alignItems: 'center',
        }}>
            {stats.start_series && stats.end_series && (
                <div>
                    <span className="text-muted">Allowed Series: </span>
                    <strong style={{ color: '#166534' }}>{stats.start_series} — {stats.end_series}</strong>
                </div>
            )}
            {stats.ticket_limit !== null && (
                <div>
                    <span className="text-muted">Total Limit: </span>
                    <strong style={{ color: '#166534' }}>{stats.ticket_limit.toLocaleString()}</strong>
                </div>
            )}
            {stats.sold !== null && (
                <div>
                    <span className="text-muted">Sold: </span>
                    <strong style={{ color: '#166534' }}>{stats.sold.toLocaleString()}</strong>
                </div>
            )}
            {stats.remaining !== null && (
                <div className="d-flex align-items-center gap-1 flex-wrap">
                    <span className="text-muted">Remaining: </span>
                    <strong style={{ color: isFull ? '#dc2626' : almostFull ? '#d97706' : '#166534' }}>
                        {stats.remaining.toLocaleString()}
                    </strong>
                    {isFull && <span className="badge bg-danger ms-1">FULL</span>}
                    {almostFull && <span className="badge bg-warning text-dark ms-1">Almost Full</span>}
                </div>
            )}
            {stats.ticket_limit === null && (
                <div>
                    <span className="text-muted">Ticket Limit: </span>
                    <strong style={{ color: '#166534' }}>Unlimited</strong>
                </div>
            )}
        </div>
    );
};

const AddCustomer: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        sub_agent_id: "", scheme_id: "", series: "", ticket_number: "",
        name: "", phone: "", village: "", gift_choice: "", is_active: true,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [subAgents, setSubAgents] = useState<any[]>([]);
    const [subAgentsLoading, setSubAgentsLoading] = useState(true);
    const [schemes, setSchemes] = useState<any[]>([]);
    const [schemesLoading, setSchemesLoading] = useState(true);
    const [availableGifts, setAvailableGifts] = useState<any[]>([]);

    const [schemeStats, setSchemeStats] = useState<SchemeStats | null>(null);
    const [statsLoading, setStatsLoading] = useState(false);
    const [recentlyAddedCustomer, setRecentlyAddedCustomer] = useState<any>(null);

    const [isListening, setIsListening] = useState(false);
    const [currentVoiceField, setCurrentVoiceField] = useState<FieldKey>('series');
    const [lastHeard, setLastHeard] = useState('');

    const recognitionRef = useRef<any>(null);
    const isListeningRef = useRef(false);
    const isRestartingRef = useRef(false);
    const currentVoiceFieldRef = useRef<FieldKey>('series');

    const segmentBaseRef = useRef<Record<FieldKey, string>>({
        name: '', phone: '', ticket_number: '', series: '', village: '', gift_choice: '',
    });

    const interimAppliedRef = useRef<Record<FieldKey, boolean>>({
        name: false, phone: false, ticket_number: false, series: false, village: false, gift_choice: false,
    });

    const formDataRef = useRef(formData);
    useEffect(() => { formDataRef.current = formData; }, [formData]);

    const fieldRefs: Record<FieldKey, React.RefObject<any>> = {
        series: useRef<any>(null),
        ticket_number: useRef<any>(null),
        name: useRef<any>(null),
        phone: useRef<any>(null),
        village: useRef<any>(null),
        gift_choice: useRef<any>(null),
    };
    const subAgentRef = useRef<any>(null);
    const schemeRef = useRef<any>(null);
    const submitBtnRef = useRef<any>(null);
    const isRestrictedRole = hasRole(4) || hasRole(5) || hasRole(6);

    const sessionUser = (() => {
        try { return JSON.parse(sessionStorage.getItem("authUser") || "{}")?.user; }
        catch { return null; }
    })();
    const userRoleId = Number(sessionUser?.role_id ?? getRoleId() ?? 0);
    const isFM = userRoleId === 4 || (hasRole(4) && !hasRole(1) && !hasRole(2) && !hasRole(3));
    const isSubAgent = userRoleId === 6 || (hasRole(6) && !hasRole(1) && !hasRole(2) && !hasRole(3));
    const hideGiftAndStatus = isFM || isSubAgent;

    const activeFieldOrder = useMemo(() => {
        return hideGiftAndStatus ? FIELD_ORDER.filter(f => f.key !== 'gift_choice') : FIELD_ORDER;
    }, [hideGiftAndStatus]);

    useEffect(() => {
        api.get("/api/admin/sub-agents?per_page=1000")
            .then((res: any) => {
                const data = res?.data?.data ?? res?.data ?? [];
                setSubAgents(sortByAgentCode(data));
            })
            .catch(() => toast.error(t("sub_agents_load_failed")))
            .finally(() => setSubAgentsLoading(false));

        // ─────────────────────────────────────────────────────────────
        // Scheme list:
        // - Field Master / Agent / Sub Agent (roles 4,5,6) → only
        //   schemes whose FIRST DRAW DATE hasn't arrived yet.
        // - Super Admin / Staff / Management (roles 1,2,3) → all schemes.
        // ─────────────────────────────────────────────────────────────
        const fetchSchemes = async () => {
            try {
                const queryParam = isRestrictedRole ? "?status=upcoming&per_page=1000" : "?per_page=1000";

                const [res, instRes]: [any, any] = await Promise.all([
                    api.get(`/api/admin/schemes${queryParam}`),
                    api.get("/api/admin/installments").catch(() => null)
                ]);

                const rawSchemes = res?.data?.data ?? res?.data ?? [];
                const rawInstallments = instRes?.data?.data ?? instRes?.data ?? [];

                const mappedSchemes = rawSchemes.map((s: any) => {
                    const sInst = rawInstallments.filter((i: any) => String(i.scheme_id) === String(s.id));
                    return { ...s, installments: sInst.length > 0 ? sInst : (s.installments || []) };
                });

                // Only restricted roles (Agent, SubAgent, Field Master) are limited to upcoming schemes
                // Super Admin (1), Staff (2), Management (3) can add customers to any scheme
                const availableSchemes = isRestrictedRole
                    ? mappedSchemes.filter((s: any) => !checkSchemeStarted(s))
                    : mappedSchemes;
                setSchemes(availableSchemes);

                const urlParams = new URLSearchParams(window.location.search);
                const paramSchemeId = urlParams.get("scheme_id");
                if (paramSchemeId && availableSchemes.some((s: any) => String(s.id) === String(paramSchemeId))) {
                    setFormData((prev) => ({ ...prev, scheme_id: paramSchemeId }));
                    fetchSchemeStats(paramSchemeId);
                }
            } catch (err) {
                toast.error("Failed to load schemes ❌");
            } finally {
                setSchemesLoading(false);
            }
        };
        fetchSchemes();
    }, [t]);

    const fetchSchemeStats = useCallback((schemeId: string) => {
        if (!schemeId) { setSchemeStats(null); return; }
        setStatsLoading(true);
        api.get(`/api/admin/schemes/${schemeId}/stats`)
            .then((res: any) => setSchemeStats(res?.data?.data ?? null))
            .catch(() => setSchemeStats(null))
            .finally(() => setStatsLoading(false));
    }, []);

    // Load available gifts when scheme changes
    useEffect(() => {
        if (formData.scheme_id && schemes.length > 0) {
            const selectedScheme = schemes.find(sch => String(sch.id) === String(formData.scheme_id));
            if (selectedScheme && selectedScheme.gifts) {
                let extractedGifts = Array.isArray(selectedScheme.gifts) ? selectedScheme.gifts : JSON.parse(selectedScheme.gifts);
                setAvailableGifts(extractedGifts);
            } else {
                setAvailableGifts([]);
            }
        } else {
            setAvailableGifts([]);
        }
    }, [formData.scheme_id, schemes]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === "scheme_id") {
            setFormData(prev => ({ ...prev, scheme_id: value, gift_choice: "" }));
            setSchemeStats(null);
            fetchSchemeStats(value);
        } else if (name === "is_active") {
            setFormData(prev => ({ ...prev, is_active: value === "1" }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
        if (name in segmentBaseRef.current) {
            segmentBaseRef.current[name as FieldKey] = value;
        }
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const numbersOnly = value.replace(/\D/g, '');
        const capped = name === 'phone' ? numbersOnly.slice(0, 10) : numbersOnly;
        setFormData(prev => ({ ...prev, [name]: capped }));
        if (name in segmentBaseRef.current) {
            segmentBaseRef.current[name as FieldKey] = capped;
        }
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const handleKeyDown = (e: React.KeyboardEvent, nextRef: React.RefObject<any>) => {
        if (e.key === 'Enter') { e.preventDefault(); nextRef?.current?.focus(); }
    };

    const goToField = useCallback((fieldKey: FieldKey) => {
        currentVoiceFieldRef.current = fieldKey;
        setCurrentVoiceField(fieldKey);
        fieldRefs[fieldKey]?.current?.focus();
        segmentBaseRef.current[fieldKey] = (formDataRef.current[fieldKey] as string) ?? '';
        interimAppliedRef.current[fieldKey] = false;
        const conf = FIELD_ORDER.find(f => f.key === fieldKey);
        if (conf) speakGujarati(conf.prompt);
    }, []);

    const goToNextField = useCallback(() => {
        const idx = activeFieldOrder.findIndex(f => f.key === currentVoiceFieldRef.current);
        goToField(activeFieldOrder[(idx + 1) % activeFieldOrder.length].key);
    }, [goToField, activeFieldOrder]);

    const stopListening = useCallback(() => {
        isListeningRef.current = false;
        isRestartingRef.current = false;
        setIsListening(false);
        setLastHeard('');
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch { }
            recognitionRef.current = null;
        }
        speakGujarati('વૉઇસ બંધ');
    }, []);

    const processSpeech = useCallback((transcript: string) => {
        const raw = transcript.trim();
        const lower = raw.toLowerCase();
        setLastHeard(raw);

        if (STOP_COMMANDS.some(c => lower.includes(c))) { stopListening(); return; }

        if (CLEAR_COMMANDS.some(c => lower.includes(c))) {
            const field = currentVoiceFieldRef.current;
            setFormData(prev => ({ ...prev, [field]: '' }));
            setErrors(prev => ({ ...prev, [field]: '' }));
            segmentBaseRef.current[field] = '';
            interimAppliedRef.current[field] = false;
            speakGujarati('ભૂંસ્યું');
            return;
        }

        let isNext = false;
        let cleaned = raw;
        for (const cmd of NEXT_COMMANDS) {
            if (lower.includes(cmd)) {
                isNext = true;
                cleaned = cleaned.replace(new RegExp(cmd, 'gi'), '').trim();
            }
        }

        const field = currentVoiceFieldRef.current;
        const conf = FIELD_ORDER.find(f => f.key === field)!;
        const base = segmentBaseRef.current[field] ?? '';

        if (cleaned) {
            if (field === 'gift_choice') {
                const digits = convertToEnglishNumbers(cleaned).replace(/\D/g, '');
                const giftIdx = parseInt(digits, 10) - 1;

                if (!isNaN(giftIdx) && availableGifts[giftIdx]) {
                    const rawGift = availableGifts[giftIdx];
                    const processedValue = typeof rawGift === 'object' ? (rawGift.name || rawGift.id || '') : String(rawGift);

                    setFormData(prev => ({ ...prev, gift_choice: processedValue }));
                    setErrors(prev => ({ ...prev, gift_choice: '' }));
                    segmentBaseRef.current['gift_choice'] = processedValue;
                    interimAppliedRef.current['gift_choice'] = false;
                    speakGujarati(`ભેટ ${digits}`);
                } else if (!isNext) {
                    speakGujarati(availableGifts.length > 0 ? `૧ થી ${availableGifts.length} નો નંબર બોલો` : 'પહેલા સ્કીમ પસંદ કરો');
                }
            } else {
                const processed = processTranscript(cleaned, conf.type);

                if (processed) {
                    let newVal: string;
                    if (conf.type === 'numeric') {
                        const combined = base + processed;
                        newVal = field === 'phone' ? combined.slice(0, 10) : combined;
                    } else if (conf.type === 'text') {
                        newVal = base ? base + ' ' + processed : processed;
                    } else {
                        newVal = processed;
                    }

                    setFormData(prev => ({ ...prev, [field]: newVal }));
                    setErrors(prev => ({ ...prev, [field]: '' }));

                    segmentBaseRef.current[field] = newVal;
                    interimAppliedRef.current[field] = false;
                }
            }
        }

        if (isNext) { speakGujarati('આગળ'); goToNextField(); }
    }, [goToNextField, stopListening, availableGifts]);

    const startListening = async () => {
        if (isListeningRef.current) return;
        try {
            // Only need this to trigger the permission prompt / check permission.
            // Stop the tracks immediately afterwards so SpeechRecognition's own
            // mic acquisition doesn't have to compete with an open stream —
            // holding both open at once is a common cause of silent failures
            // on mobile browsers.
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(t => t.stop());
        } catch {
            alert('Microphone permission denied.');
            return;
        }
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) { alert('Speech Recognition not supported. Use Chrome.'); return; }

        const rec = new SR();
        rec.lang = 'gu-IN';
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        rec.onstart = () => { isListeningRef.current = true; isRestartingRef.current = false; setIsListening(true); };

        rec.onresult = (event: any) => {
            let interim = '';
            let final = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }

            const field = currentVoiceFieldRef.current;
            const conf = FIELD_ORDER.find(f => f.key === field)!;

            if (interim.trim() && !final) {
                setLastHeard(interim.trim());
                const isCmd = ALL_COMMANDS.some(c => interim.toLowerCase().includes(c.toLowerCase()));
                if (!isCmd && field !== 'gift_choice') {
                    const lv = processTranscript(interim.trim(), conf.type);
                    const base = segmentBaseRef.current[field] ?? '';
                    if (lv) {
                        let preview: string;
                        if (conf.type === 'numeric') {
                            const combined = base + lv;
                            preview = field === 'phone' ? combined.slice(0, 10) : combined;
                        } else if (conf.type === 'text') {
                            preview = base ? base + ' ' + lv : lv;
                        } else {
                            preview = lv;
                        }
                        setFormData(prev => ({ ...prev, [field]: preview }));
                        interimAppliedRef.current[field] = true;
                    }
                }
            }

            if (final.trim()) {
                setFormData(prev => ({ ...prev, [field]: segmentBaseRef.current[field] ?? '' }));
                processSpeech(final.trim());
            }
        };

        rec.onerror = (e: any) => {
            if (e.error === 'no-speech' || e.error === 'aborted') return;
            if (isListeningRef.current && !isRestartingRef.current) {
                isRestartingRef.current = true;
                setTimeout(() => {
                    try { rec.start(); } catch { }
                    isRestartingRef.current = false;
                }, 300);
            }
        };
        rec.onend = () => {
            if (isListeningRef.current && !isRestartingRef.current) {
                isRestartingRef.current = true;
                setTimeout(() => {
                    try { rec.start(); } catch { }
                    isRestartingRef.current = false;
                }, 250);
            }
        };

        recognitionRef.current = rec;
        currentVoiceFieldRef.current = 'series';
        setCurrentVoiceField('series');
        FIELD_ORDER.forEach(f => {
            segmentBaseRef.current[f.key] = '';
            interimAppliedRef.current[f.key] = false;
        });
        fieldRefs.series?.current?.focus();
        try { rec.start(); speakGujarati('વૉઇસ ચાલુ. સિરિઝ બોલો'); } catch (err) { console.error(err); }
    };

    useEffect(() => {
        return () => {
            isListeningRef.current = false;
            if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch { } }
        };
    }, []);

    const validate = () => {
        const temp: Record<string, string> = {};

        if (!formData.sub_agent_id) temp.sub_agent_id = t("sub_agent_required");
        if (!formData.scheme_id) temp.scheme_id = t("scheme_required");
        if (!formData.series.trim()) temp.series = t("series_required");
        if (!formData.ticket_number.trim()) temp.ticket_number = t("ticket_number_required");
        if (!formData.name.trim()) temp.name = t("name_required");

        if (!formData.phone.trim()) {
            temp.phone = t("phone_required");
        } else if (!/^[0-9]{10}$/.test(formData.phone)) {
            temp.phone = t("phone_invalid");
        }

        const selectedScheme = schemes.find(s => String(s.id) === String(formData.scheme_id));

        if (formData.series.trim() && (schemeStats?.start_series || selectedScheme?.start_series)) {
            const s = formData.series.trim().toUpperCase();
            const start = (schemeStats?.start_series || selectedScheme?.start_series || '').toUpperCase();
            const end = (schemeStats?.end_series || selectedScheme?.end_series || '').toUpperCase();
            if (start && end && (s < start || s > end)) {
                temp.series = `Series "${s}" not allowed. Must be between ${start} and ${end}.`;
            }
        }

        if (formData.ticket_number.trim()) {
            const ticketNo = Number(formData.ticket_number.trim());
            const currentSeries = formData.series.trim().toUpperCase();

            // Find per-series ticket range from schemeStats or selectedScheme
            const rawConfig = schemeStats?.series_config || selectedScheme?.series_config;
            let seriesConfigList: any[] = [];
            try {
                seriesConfigList = Array.isArray(rawConfig)
                    ? rawConfig
                    : (typeof rawConfig === 'string' ? JSON.parse(rawConfig) : []);
            } catch {
                seriesConfigList = [];
            }

            const seriesCfg = currentSeries
                ? seriesConfigList.find((sc: any) => (sc.series || sc.series_name || sc.name || '').toUpperCase() === currentSeries)
                : null;

            if (seriesCfg) {
                const start = Number(seriesCfg.ticket_start ?? seriesCfg.start_number ?? seriesCfg.start ?? 1);
                const end = Number(seriesCfg.ticket_end ?? seriesCfg.end_number ?? seriesCfg.end ?? 0);

                if (isNaN(ticketNo) || ticketNo < start || (end > 0 && ticketNo > end)) {
                    temp.ticket_number = `Series ${currentSeries} ticket number must be between ${start} and ${end}.`;
                }
            } else if (schemeStats?.ticket_limit != null) {
                if (isNaN(ticketNo) || ticketNo < 1 || ticketNo > schemeStats.ticket_limit) {
                    temp.ticket_number = `Ticket number cannot exceed the scheme limit (${schemeStats.ticket_limit}).`;
                }
            }
        }

        if (schemeStats?.remaining === 0) {
            temp.scheme_id = `This scheme is full (${schemeStats.ticket_limit?.toLocaleString()} tickets sold).`;
        }

        if (isRestrictedRole && selectedScheme && checkSchemeStarted(selectedScheme)) {
            temp.scheme_id = "This scheme has already started. New customers cannot be added.";
        }

        setErrors(temp);
        return Object.keys(temp).length === 0;
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!validate()) { toast.error(t("server_validation_failed")); return; }

        try {
            setLoading(true);
            const res = await api.create("/api/admin/customers", {
                sub_agent_id: formData.sub_agent_id,
                scheme_id: formData.scheme_id,
                series: formData.series.trim().toUpperCase(),
                ticket_number: formData.ticket_number.trim(),
                name: formData.name.trim(),
                village: formData.village.trim(),
                phone: formData.phone.trim(),
                gift_choice: formData.gift_choice,
                is_active: formData.is_active,
            });
            
            if (res && res.data) {
                setRecentlyAddedCustomer(res.data);
            }
            
            speakGujarati('ગ્રાહક સફળતાપૂર્વક ઉમેરાયો');
            toast.success(t("customer_saved_successfully"));

            const resetFields: FieldKey[] = ['series', 'ticket_number', 'name', 'phone', 'village', 'gift_choice'];
            setFormData(prev => ({
                ...prev,
                series: "", ticket_number: "", name: "",
                phone: "", village: "", gift_choice: "",
            }));
            resetFields.forEach(f => {
                segmentBaseRef.current[f] = '';
                interimAppliedRef.current[f] = false;
            });
            fetchSchemeStats(formData.scheme_id);
            fieldRefs.series?.current?.focus();

        } catch (error: any) {
            if (error.response?.data?.errors) {
                const formatted: Record<string, string> = {};
                Object.keys(error.response.data.errors).forEach(k => {
                    formatted[k] = error.response.data.errors[k][0];
                });
                setErrors(formatted);
                toast.error(t("server_validation_failed"));
            } else {
                toast.error(error.response?.data?.message || t("failed_to_save_customer"));
            }
        } finally {
            setLoading(false);
        }
    };

    const activeStyle = (key: FieldKey): React.CSSProperties =>
        isListening && currentVoiceField === key
            ? { borderColor: '#22c55e', boxShadow: '0 0 0 0.2rem rgba(34,197,94,0.25)' }
            : {};

    return (
        <>
            <style>{`
                .ac-page {
                    background-color: #f4f6f9;
                    min-height: 100vh;
                    padding-top: 80px;
                }
                .ac-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 1.25rem;
                    padding-bottom: 0.75rem;
                    border-bottom: 1px solid #e5e7eb;
                    flex-wrap: wrap;
                    gap: 10px;
                }
                .ac-title-group {
                    display: flex;
                    align-items: center;
                }
                .ac-voice-group {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex-wrap: wrap;
                }
                .ac-voice-badge {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    background: #f0fdf4;
                    border: 1px solid #86efac;
                    border-radius: 8px;
                    padding: 5px 10px;
                    font-size: 0.78rem;
                    color: #166534;
                }
                .ac-voice-dot {
                    width: 8px; height: 8px; border-radius: 50%;
                    background: #22c55e; display: inline-block;
                    animation: voicePulse 1s infinite; flex-shrink: 0;
                }
                @media (max-width: 575px) {
                    .ac-page { padding-top: 65px; }
                    .ac-page .container-fluid { padding-left: 10px; padding-right: 10px; }
                    .ac-page .card-body { padding: 14px !important; }
                    .ac-header h4 { font-size: 1rem; }
                    .ac-voice-group .btn { font-size: 0.78rem; padding: 5px 10px; }
                    .ac-voice-badge .ac-badge-suffix { display: none; }
                    .ac-submit-row { flex-direction: column; }
                    .ac-submit-row .btn { width: 100%; }
                }
                @keyframes voicePulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.5);opacity:.5}}
            `}</style>

            <div className="page-content ac-page" style={{ paddingTop: "100px" }}>
                <Container fluid>
                    <Row className="justify-content-center">
                        <Col xs={12}>
                            <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                                <CardBody className="p-4">

                                    {/* ── Header ── */}
                                    <div className="ac-header">
                                        <div className="ac-title-group">
                                            <Button
                                                color="light" className="btn-icon btn-sm me-3"
                                                onClick={() => navigate("/customers")}
                                                style={{
                                                    backgroundColor: "#f3f4f6", border: "none",
                                                    width: "32px", height: "32px",
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    borderRadius: "8px", flexShrink: 0,
                                                }}
                                            >
                                                <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem", color: "#4b5563" }} />
                                            </Button>
                                            <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>{t("add_customer")}</h4>
                                        </div>

                                        <div className="ac-voice-group">
                                            {isListening && (
                                                <div className="ac-voice-badge">
                                                    <span className="ac-voice-dot" />
                                                    <strong>{FIELD_ORDER.find(f => f.key === currentVoiceField)?.label ?? currentVoiceField}</strong>
                                                    <span className="ac-badge-suffix"> active</span>
                                                </div>
                                            )}
                                            <Button color="success" onClick={startListening} disabled={isListening} style={{ borderRadius: "8px" }}>
                                                🎤 Start Voice
                                            </Button>
                                            <Button color="danger" onClick={stopListening} disabled={!isListening} style={{ borderRadius: "8px" }}>
                                                🛑 Stop
                                            </Button>
                                        </div>
                                    </div>

                                    <Form onSubmit={handleSubmit} noValidate>

                                        {/* ── Sub Agent + Scheme ── */}
                                        <Row className="mb-3 g-3">
                                            <Col xs={12} md={6}>
                                                <FormGroup className="mb-0">
                                                    <Label for="sub_agent_id" className="fw-medium mb-2">
                                                        {t("sub_agent")} <span className="text-danger">*</span>
                                                    </Label>
                                                    <Input
                                                        innerRef={subAgentRef}
                                                        type="select" id="sub_agent_id" name="sub_agent_id"
                                                        value={formData.sub_agent_id} onChange={handleChange}
                                                        onKeyDown={e => handleKeyDown(e, schemeRef)}
                                                        invalid={!!errors.sub_agent_id} disabled={subAgentsLoading}
                                                        className="py-2" tabIndex={1}
                                                    >
                                                        <option value="">{subAgentsLoading ? t("loading") : t("select_sub_agent")}</option>
                                                        {subAgents.map(sa => (
                                                            <option key={sa.id} value={sa.id}>
                                                                {sa.sub_agent_code} — {sa.name}{sa.agent?.name ? ` (Agent: ${sa.agent.name})` : ""}
                                                            </option>
                                                        ))}
                                                    </Input>
                                                    <FormFeedback>{errors.sub_agent_id}</FormFeedback>
                                                </FormGroup>
                                            </Col>
                                            <Col xs={12} md={6}>
                                                <FormGroup className="mb-0">
                                                    <Label for="scheme_id" className="fw-medium mb-2">
                                                        {t("scheme")} <span className="text-danger">*</span>
                                                    </Label>
                                                    <Input
                                                        innerRef={schemeRef}
                                                        type="select" id="scheme_id" name="scheme_id"
                                                        value={formData.scheme_id} onChange={handleChange}
                                                        onKeyDown={e => handleKeyDown(e, fieldRefs.series)}
                                                        invalid={!!errors.scheme_id} disabled={schemesLoading}
                                                        className="py-2" tabIndex={2}
                                                    >
                                                        <option value="">{schemesLoading ? t("loading") : t("select_scheme")}</option>
                                                        {schemes.map(sch => (
                                                            <option key={sch.id} value={sch.id}>{sch.scheme_name ?? sch.name}</option>
                                                        ))}
                                                    </Input>
                                                    <FormFeedback>{errors.scheme_id}</FormFeedback>
                                                </FormGroup>
                                            </Col>
                                        </Row>

                                        {/* ── Constraint Banner ── */}
                                        <Row className="mb-3">
                                            <Col xs={12}>
                                                <ConstraintBanner stats={schemeStats} loading={statsLoading} />
                                            </Col>
                                        </Row>


                                        {/* ── Series + Ticket Number + Full Name ── */}
                                        <Row className="mb-3 g-3">
                                            <Col xs={12} sm={6} md={4}>
                                                <FormGroup className="mb-0">
                                                    <Label for="series" className="fw-medium mb-2">{t("series")} <span className="text-danger">*</span></Label>
                                                    <Input
                                                        innerRef={fieldRefs.series}
                                                        type="text" id="series" name="series"
                                                        placeholder={
                                                            schemeStats?.start_series && schemeStats?.end_series
                                                                ? `${schemeStats.start_series} to ${schemeStats.end_series}`
                                                                : t("enter_series")
                                                        }
                                                        value={formData.series}
                                                        onChange={handleChange}
                                                        onKeyDown={e => handleKeyDown(e, fieldRefs.ticket_number)}
                                                        onFocus={() => { if (isListeningRef.current) goToField('series'); }}
                                                        invalid={!!errors.series} className="py-2" tabIndex={3}
                                                        style={activeStyle('series')}
                                                    />
                                                    {!errors.series && schemeStats?.start_series && schemeStats?.end_series && (
                                                        <small className="text-muted">
                                                            Allowed: <strong>{schemeStats.start_series}</strong> – <strong>{schemeStats.end_series}</strong>
                                                        </small>
                                                    )}
                                                    <FormFeedback>{errors.series}</FormFeedback>
                                                </FormGroup>
                                            </Col>
                                            <Col xs={12} sm={6} md={4}>
                                                <FormGroup className="mb-0">
                                                    <Label for="ticket_number" className="fw-medium mb-2">{t("ticket_number")} <span className="text-danger">*</span></Label>
                                                    <Input
                                                        innerRef={fieldRefs.ticket_number}
                                                        type="text" id="ticket_number" name="ticket_number"
                                                        placeholder={t("enter_ticket_number")} value={formData.ticket_number}
                                                        onChange={handleNumericChange}
                                                        onKeyDown={e => handleKeyDown(e, fieldRefs.name)}
                                                        onFocus={() => { if (isListeningRef.current) goToField('ticket_number'); }}
                                                        invalid={!!errors.ticket_number} className="py-2" tabIndex={4}
                                                        style={activeStyle('ticket_number')}
                                                        inputMode="numeric"
                                                    />
                                                    <FormFeedback>{errors.ticket_number}</FormFeedback>
                                                </FormGroup>
                                            </Col>
                                            <Col xs={12} sm={6} md={4}>
                                                <FormGroup className="mb-0">
                                                    <Label for="name" className="fw-medium mb-2">{t("full_name")} <span className="text-danger">*</span></Label>
                                                    <Input
                                                        innerRef={fieldRefs.name}
                                                        type="text" id="name" name="name"
                                                        placeholder={t("enter_full_name")} value={formData.name}
                                                        onChange={handleChange}
                                                        onKeyDown={e => handleKeyDown(e, fieldRefs.phone)}
                                                        onFocus={() => { if (isListeningRef.current) goToField('name'); }}
                                                        invalid={!!errors.name} className="py-2" tabIndex={5}
                                                        style={activeStyle('name')}
                                                    />
                                                    <FormFeedback>{errors.name}</FormFeedback>
                                                </FormGroup>
                                            </Col>
                                        </Row>

                                        {/* ── Village + Phone ── */}
                                        <Row className="mb-3 g-3">
                                            <Col xs={12} sm={6} md={4}>
                                                <FormGroup className="mb-0">
                                                    <Label for="village" className="fw-medium mb-2">{t("village")}</Label>
                                                    <Input
                                                        innerRef={fieldRefs.village}
                                                        type="text" id="village" name="village"
                                                        placeholder={t("enter_village")} value={formData.village}
                                                        onChange={handleChange}
                                                        onKeyDown={e => handleKeyDown(e, fieldRefs.phone)}
                                                        onFocus={() => { if (isListeningRef.current) goToField('village'); }}
                                                        invalid={!!errors.village} className="py-2" tabIndex={6}
                                                        style={activeStyle('village')}
                                                    />
                                                    <FormFeedback>{errors.village}</FormFeedback>
                                                </FormGroup>
                                            </Col>
                                            <Col xs={12} sm={6} md={4}>
                                                <FormGroup className="mb-0">
                                                    <Label for="phone" className="fw-medium mb-2">
                                                        {t("phone")} <span className="text-danger">*</span> <small className="text-muted fw-normal">(10 digits)</small>
                                                    </Label>
                                                    <Input
                                                        innerRef={fieldRefs.phone}
                                                        type="text" id="phone" name="phone"
                                                        placeholder={t("enter_phone")} value={formData.phone}
                                                        onChange={handleNumericChange}
                                                        onKeyDown={e => handleKeyDown(e, hideGiftAndStatus ? submitBtnRef : fieldRefs.gift_choice)}
                                                        onFocus={() => { if (isListeningRef.current) goToField('phone'); }}
                                                        invalid={!!errors.phone} className="py-2" tabIndex={7}
                                                        style={activeStyle('phone')}
                                                        maxLength={10}
                                                        inputMode="numeric"
                                                    />
                                                    <FormFeedback>{errors.phone}</FormFeedback>
                                                </FormGroup>
                                            </Col>
                                        </Row>

                                        {/* ── Gift Choice + Status (Hidden for Sub Agent & Field Master) ── */}
                                        {!hideGiftAndStatus && (
                                            <Row className="mb-4 g-3">
                                                <Col xs={12} md={6} lg={4}>
                                                    <FormGroup className="mb-0">
                                                        <Label for="gift_choice" className="fw-medium mb-2">{t("gift_choice")}</Label>
                                                        <Input
                                                            innerRef={fieldRefs.gift_choice}
                                                            type="select" id="gift_choice" name="gift_choice"
                                                            value={formData.gift_choice} onChange={handleChange}
                                                            onKeyDown={e => handleKeyDown(e, submitBtnRef)}
                                                            onFocus={() => { if (isListeningRef.current) goToField('gift_choice'); }}
                                                            invalid={!!errors.gift_choice} disabled={!formData.scheme_id || availableGifts.length === 0}
                                                            className="py-2" tabIndex={8} style={activeStyle('gift_choice')}
                                                        >
                                                            <option value="">{!formData.scheme_id ? t("select_scheme_first") : t("select_gift")}</option>
                                                            {availableGifts.map((g, idx) => {
                                                                const giftVal = typeof g === 'object' ? (g.name || g.id || '') : String(g);
                                                                const giftLabel = typeof g === 'object' ? (g.name || giftVal) : String(g);
                                                                return (
                                                                    <option key={idx} value={giftVal}>
                                                                        {t("gift_number", { number: idx + 1 })}: {giftLabel}
                                                                    </option>
                                                                );
                                                            })}
                                                        </Input>
                                                        <FormFeedback>{errors.gift_choice}</FormFeedback>
                                                    </FormGroup>
                                                </Col>
                                                <Col xs={12} md={6} lg={4}>
                                                    <FormGroup className="mb-0">
                                                        <Label for="is_active" className="fw-medium mb-2">{t("status")}</Label>
                                                        <Input
                                                            type="select" id="is_active" name="is_active"
                                                            value={formData.is_active ? "1" : "0"}
                                                            onChange={handleChange} className="py-2" tabIndex={9}
                                                        >
                                                            <option value="1">{t("active")}</option>
                                                            <option value="0">{t("inactive")}</option>
                                                        </Input>
                                                    </FormGroup>
                                                </Col>
                                            </Row>
                                        )}

                                        {/* ── Buttons ── */}
                                        <div className="d-flex gap-3 mt-4 pt-3 border-top ac-submit-row">
                                            <Button
                                                innerRef={submitBtnRef} type="submit"
                                                className="px-5 py-2 fw-semibold"
                                                style={{ backgroundColor: "#1f5b43", borderColor: "#1f5b43", borderRadius: "8px" }}
                                                disabled={loading || schemeStats?.remaining === 0}
                                                tabIndex={10}
                                            >
                                                {loading
                                                    ? <><Spinner size="sm" className="me-2" />{t("saving")}...</>
                                                    : t("save_customer")
                                                }
                                            </Button>
                                            <Button
                                                type="button" color="light" className="px-4 py-2 fw-semibold"
                                                onClick={() => navigate("/customers")} disabled={loading}
                                                style={{ backgroundColor: "#f3f4f6", border: "none", color: "#374151", borderRadius: "8px" }}
                                                tabIndex={11}
                                            >
                                                {t("cancel")}
                                            </Button>
                                        </div>

                                    </Form>

                                    {recentlyAddedCustomer && (
                                        <div className="mt-4 p-3 bg-light border border-success border-opacity-50 rounded d-flex justify-content-between align-items-center">
                                            <div>
                                                <h6 className="text-success mb-1 fw-bold">Recently Added Customer</h6>
                                                <p className="mb-0 text-muted small">
                                                    <strong className="text-dark">{recentlyAddedCustomer.name}</strong> &nbsp;|&nbsp; 
                                                    Ticket: <strong>{recentlyAddedCustomer.series} {recentlyAddedCustomer.ticket_number}</strong> &nbsp;|&nbsp; 
                                                    Mob: {recentlyAddedCustomer.phone}
                                                </p>
                                            </div>
                                            {!isSubAgent && (
                                                <Button 
                                                    color="primary" 
                                                    outline 
                                                    size="sm"
                                                    className="fw-medium px-3"
                                                    onClick={() => navigate(`/customers/edit/${recentlyAddedCustomer.id}`)}
                                                    tabIndex={12}
                                                >
                                                    <i className="ri-pencil-line me-1"></i> Edit
                                                </Button>
                                            )}
                                        </div>
                                    )}

                                </CardBody>
                            </Card>
                        </Col>
                    </Row>
                </Container>

                <VoiceStatus isListening={isListening} currentField={currentVoiceField} lastHeard={lastHeard} />
            </div>
        </>
    );
};

export default AddCustomer;
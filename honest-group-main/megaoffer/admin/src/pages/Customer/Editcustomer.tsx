import React, { useEffect, useState, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
    Card, CardBody, Col, Container, Row,
    Form, FormGroup, Label, Input, Button,
    FormFeedback, Spinner,
} from "reactstrap";
import { APIClient, checkSchemeStarted, hasRole } from "../../helpers/api_helper";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

const api = new APIClient();

// ==========================================
// SPEAK GUJARATI
// ==========================================
const speakGujarati = (text: string) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'gu-IN';
    speech.rate = 1.0;
    speech.volume = 1.0;
    window.speechSynthesis.speak(speech);
};

// ==========================================
// DIGIT-ONLY PARSER (phone / ticket number)
// Each spoken word maps to a single digit independently. This is safe even
// when the speech engine splits one utterance into several "final" chunks
// (much more common on mobile), unlike a compound-number parser that tries
// to read "two thousand" as 2000 in one go.
// ==========================================
const digitWordMap: Record<string, string> = {
    '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4',
    '૫': '5', '૬': '6', '૭': '7', '૮': '8', '૯': '9',
    'શૂન્ય': '0', 'એક': '1', 'બે': '2', 'ત્રણ': '3', 'ચાર': '4',
    'પાંચ': '5', 'છ': '6', 'સાત': '7', 'આઠ': '8', 'નવ': '9',
    'વન': '1', 'ટુ': '2', 'ટૂ': '2', 'થ્રી': '3', 'ફોર': '4',
    'ફાઈવ': '5', 'ફાઇવ': '5', 'સિક્સ': '6', 'સેવન': '7', 'એઇટ': '8', 'નાઇન': '9',
    'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4',
    'पाँच': '5', 'पांच': '5', 'छह': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
    'zero': '0', 'oh': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
};

const convertToEnglishNumbers = (text: string): string => {
    let result = text.toLowerCase().trim();
    const sortedKeys = Object.keys(digitWordMap).sort((a, b) => b.length - a.length);
    for (const key of sortedKeys) {
        const re = new RegExp(`(?<![a-zA-Z\u0A80-\u0AFF])${key}(?![a-zA-Z\u0A80-\u0AFF])`, 'gi');
        result = result.replace(re, digitWordMap[key]);
    }
    result = result.replace(/[૦-૯]/g, (ch) => digitWordMap[ch] || ch);
    return result.replace(/[^0-9]/g, '');
};

// ==========================================
// GUJARATI LETTERS → ENGLISH CAPITAL LETTERS
// ==========================================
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

type FieldKey = 'name' | 'phone' | 'ticket_number' | 'series' | 'village' | 'gift_choice';

interface FieldConfig {
    key: FieldKey;
    label: string;
    prompt: string;
    confirmMsg: string;
    isNumeric: boolean;
}

const FIELD_ORDER: FieldConfig[] = [
    { key: 'series', label: 'Series', prompt: 'સિરિઝ બોલો', confirmMsg: 'સિરિઝ ઉમેરાઈ', isNumeric: false },
    { key: 'ticket_number', label: 'Ticket Number', prompt: 'ટિકિટ નંબર બોલો', confirmMsg: 'ટિકિટ નંબર ઉમેરાયો', isNumeric: true },
    { key: 'name', label: 'Name', prompt: 'નામ બોલો', confirmMsg: 'નામ ઉમેરાયું', isNumeric: false },
    { key: 'phone', label: 'Phone', prompt: 'મોબાઇલ નંબર બોલો', confirmMsg: 'મોબાઇલ નંબર ઉમેરાયો', isNumeric: true },
    { key: 'village', label: 'Village', prompt: 'ગામ બોલો', confirmMsg: 'ગામ ઉમેરાયું', isNumeric: false },
    { key: 'gift_choice', label: 'Gift', prompt: 'ભેટ નંબર બોલો', confirmMsg: 'ભેટ ઉમેરાઈ', isNumeric: false },
];

const NEXT_COMMANDS = ['next', 'નેક્સ્ટ', 'આગળ', 'નેક્સટ', 'અગલ'];
const STOP_COMMANDS = ['cancel', 'stop', 'બંધ', 'કેન્સલ'];
const CLEAR_COMMANDS = ['remove', 'delete', 'clear', 'રદ', 'હટાવો', 'ભૂંસો', 'ક્લિયર'];
const ALL_COMMANDS = [...NEXT_COMMANDS, ...STOP_COMMANDS, ...CLEAR_COMMANDS];

interface VoiceStatusProps {
    isListening: boolean;
    currentField: string;
    lastHeard: string;
}

const VoiceStatus: React.FC<VoiceStatusProps> = ({ isListening, currentField, lastHeard }) => {
    if (!isListening) return null;
    const fieldConf = FIELD_ORDER.find(f => f.key === currentField);
    const fieldLabel = fieldConf?.label ?? currentField;

    return (
        <div style={{
            position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
            background: '#1f5b43', color: '#fff', borderRadius: '16px',
            padding: '14px 20px', boxShadow: '0 8px 32px rgba(31,91,67,0.35)',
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
                📌 Current Field: <strong>{fieldLabel}</strong>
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

// Sequential, numeric-aware sort so codes like 1000, 1001, 1004, 2000 come out
// in the right order (plain string sort would put "2000" before "1004").
const sortByAgentCode = (list: any[]): any[] =>
    [...list].sort((a, b) =>
        String(a.sub_agent_code ?? '').localeCompare(String(b.sub_agent_code ?? ''), undefined, {
            numeric: true,
            sensitivity: 'base',
        })
    );

const EditCustomer: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);

    const [formData, setFormData] = useState({
        sub_agent_id: "",
        scheme_id: "",
        series: "",
        ticket_number: "",
        name: "",
        village: "",
        phone: "",
        gift_choice: "",
        is_active: true,
    });

    const [selectedSubAgent, setSelectedSubAgent] = useState<any>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [subAgents, setSubAgents] = useState<{ id: number; name: string; sub_agent_code: string; phone?: string; village?: string; agent?: { id?: number; name?: string; agent_code?: string } }[]>([]);
    const [subAgentsLoading, setSubAgentsLoading] = useState(true);

    const [schemes, setSchemes] = useState<any[]>([]);
    const [schemesLoading, setSchemesLoading] = useState(true);
    const [schemeStarted, setSchemeStarted] = useState(false);
    const isRestrictedRole = hasRole(4) || hasRole(5) || hasRole(6);

    const sessionUser = (() => {
        try { return JSON.parse(sessionStorage.getItem("authUser") || "{}")?.user; }
        catch { return null; }
    })();
    const userRoleId = Number(sessionUser?.role_id ?? 0);
    const isSubAgent = userRoleId === 6 || (hasRole(6) && !hasRole(1) && !hasRole(2) && !hasRole(3));

    useEffect(() => {
        if (isSubAgent) {
            toast.error(t("unauthorized") || "Sub-Agents are not authorized to edit customers.");
            navigate("/customers");
        }
    }, [isSubAgent, navigate, t]);

    const [availableGifts, setAvailableGifts] = useState<any[]>([]);

    const [schemeStats, setSchemeStats] = useState<any>(null);
    const [statsLoading, setStatsLoading] = useState(false);

    // Voice recognition states & refs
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

    const formDataRef = useRef(formData);
    useEffect(() => { formDataRef.current = formData; }, [formData]);

    const fieldRefs: Record<FieldKey, React.RefObject<any>> = {
        name: useRef<any>(null),
        phone: useRef<any>(null),
        ticket_number: useRef<any>(null),
        series: useRef<any>(null),
        village: useRef<any>(null),
        gift_choice: useRef<any>(null),
    };

    const subAgentRef = useRef<any>(null);
    const schemeRef = useRef<any>(null);
    const submitBtnRef = useRef<any>(null);

    // Load sub agents and schemes
    useEffect(() => {
        api.get("/api/admin/sub-agents?per_page=1000")
            .then((res: any) => {
                const data = res?.data?.data ?? res?.data ?? [];
                setSubAgents(sortByAgentCode(data));
            })
            .catch(() => toast.error(t("sub_agents_load_failed")))
            .finally(() => setSubAgentsLoading(false));

        Promise.all([
            api.get("/api/admin/schemes"),
            api.get("/api/admin/installments").catch(() => null)
        ])
            .then(([res, instRes]: [any, any]) => {
                const rawSchemes = res?.data?.data ?? res?.data ?? [];
                const rawInstallments = instRes?.data?.data ?? instRes?.data ?? [];
                const mappedSchemes = rawSchemes.map((s: any) => {
                    const sInst = rawInstallments.filter((i: any) => String(i.scheme_id) === String(s.id));
                    return { ...s, installments: sInst.length > 0 ? sInst : (s.installments || []) };
                });
                setSchemes(mappedSchemes);
            })
            .catch(() => toast.error(t("schemes_load_failed")))
            .finally(() => setSchemesLoading(false));
    }, [t]);

    // Load existing customer data
    useEffect(() => {
        if (!id) return;
        setFetchLoading(true);
        api.get(`/api/admin/customers/${id}`)
            .then((res: any) => {
                const d = res?.data?.data ?? res?.data ?? {};
                setFormData({
                    sub_agent_id: d.sub_agent_id != null ? String(d.sub_agent_id) : "",
                    scheme_id: d.scheme_id != null ? String(d.scheme_id) : "",
                    series: d.series ?? "",
                    ticket_number: d.ticket_number ?? "",
                    name: d.name ?? "",
                    village: d.village ?? "",
                    phone: d.phone ?? "",
                    gift_choice: d.gift_choice ?? "",
                    is_active: d.is_active ?? true,
                });

                if (d.sub_agent_id) {
                    const agent = subAgents.find((a) => String(a.id) === String(d.sub_agent_id));
                    setSelectedSubAgent(agent || null);
                }

                if (isRestrictedRole && d.scheme && checkSchemeStarted(d.scheme)) {
                    setSchemeStarted(true);
                }
            })
            .catch(() => {
                toast.error(t("customer_not_found"));
                navigate("/customers");
            })
            .finally(() => setFetchLoading(false));
    }, [id, navigate, t, subAgents, isRestrictedRole]);

    useEffect(() => {
        if (isRestrictedRole && formData.scheme_id && schemes.length > 0) {
            const currentScheme = schemes.find(s => String(s.id) === String(formData.scheme_id));
            if (currentScheme && checkSchemeStarted(currentScheme)) {
                setSchemeStarted(true);
            }
        }
    }, [formData.scheme_id, schemes, isRestrictedRole]);

    const fetchSchemeStats = useCallback((schemeId: string) => {
        if (!schemeId) { setSchemeStats(null); return; }
        setStatsLoading(true);
        api.get(`/api/admin/schemes/${schemeId}/stats`)
            .then((res: any) => setSchemeStats(res?.data?.data ?? null))
            .catch(() => setSchemeStats(null))
            .finally(() => setStatsLoading(false));
    }, []);

    // Handle dynamic gifts based on scheme selection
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

    useEffect(() => {
        if (formData.scheme_id) {
            fetchSchemeStats(formData.scheme_id);
        } else {
            setSchemeStats(null);
        }
    }, [formData.scheme_id, fetchSchemeStats]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        let { name, value } = e.target;

        if (name === "series") value = value.toUpperCase();

        if (name === "sub_agent_id") {
            setFormData(prev => ({ ...prev, sub_agent_id: value }));
            setSelectedSubAgent(subAgents.find(a => String(a.id) === value) || null);
        } else if (name === "scheme_id") {
            setFormData(prev => ({ ...prev, scheme_id: value, gift_choice: "" }));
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
        const numbersOnly = convertToEnglishNumbers(value);
        setFormData(prev => ({ ...prev, [name]: numbersOnly }));
        if (name in segmentBaseRef.current) {
            segmentBaseRef.current[name as FieldKey] = numbersOnly;
        }
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const handleKeyDown = (e: React.KeyboardEvent, nextRef: React.RefObject<any>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            nextRef?.current?.focus();
        }
    };

    // ==========================================
    // VOICE LOGIC
    // ==========================================
    const goToField = useCallback((fieldKey: FieldKey) => {
        currentVoiceFieldRef.current = fieldKey;
        setCurrentVoiceField(fieldKey);

        if (document.activeElement !== fieldRefs[fieldKey]?.current) {
            fieldRefs[fieldKey]?.current?.focus();
        }

        segmentBaseRef.current[fieldKey] = (formDataRef.current[fieldKey] as string) ?? '';

        const conf = FIELD_ORDER.find(f => f.key === fieldKey);
        if (conf) speakGujarati(conf.prompt);
    }, []);

    const goToNextField = useCallback(() => {
        const currentIdx = FIELD_ORDER.findIndex(f => f.key === currentVoiceFieldRef.current);
        const nextIdx = (currentIdx + 1) % FIELD_ORDER.length;
        goToField(FIELD_ORDER[nextIdx].key);
    }, [goToField]);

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
        let raw = transcript.trim();
        let lower = raw.toLowerCase();

        setLastHeard(raw);

        if (STOP_COMMANDS.some(cmd => lower.includes(cmd))) {
            stopListening();
            return;
        }

        if (CLEAR_COMMANDS.some(cmd => lower.includes(cmd))) {
            const field = currentVoiceFieldRef.current;
            setFormData(prev => ({ ...prev, [field]: '' }));
            setErrors(prev => ({ ...prev, [field]: '' }));
            segmentBaseRef.current[field] = '';
            speakGujarati('ભૂંસ્યું');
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

        const field = currentVoiceFieldRef.current;
        const conf = FIELD_ORDER.find(f => f.key === field)!;

        if (cleanedValue) {
            if (field === 'gift_choice') {
                const digits = convertToEnglishNumbers(cleanedValue);
                const giftIdx = parseInt(digits, 10) - 1;

                if (!isNaN(giftIdx) && availableGifts[giftIdx]) {
                    const rawGift = availableGifts[giftIdx];
                    const processedValue = typeof rawGift === 'object' ? (rawGift.name || rawGift.id || '') : String(rawGift);

                    setFormData(prev => ({ ...prev, gift_choice: processedValue }));
                    setErrors(prev => ({ ...prev, gift_choice: '' }));
                    segmentBaseRef.current['gift_choice'] = processedValue;
                    speakGujarati(`ભેટ ${digits}`);
                } else if (!isNextTriggered) {
                    speakGujarati(availableGifts.length > 0 ? `૧ થી ${availableGifts.length} નો નંબર બોલો` : 'પહેલા સ્કીમ પસંદ કરો');
                }
            } else {
                let processedValue = cleanedValue;

                if (field === 'series') {
                    processedValue = convertToCapitalAlphabet(cleanedValue);
                } else if (conf.isNumeric) {
                    processedValue = convertToEnglishNumbers(cleanedValue);
                }

                if (processedValue) {
                    const base = segmentBaseRef.current[field] ?? '';
                    const newVal = base
                        ? (conf.isNumeric || field === 'series' ? base + processedValue : base + ' ' + processedValue)
                        : processedValue;

                    setFormData(prev => ({ ...prev, [field]: newVal }));
                    setErrors(prev => ({ ...prev, [field]: '' }));

                    setTimeout(() => {
                        segmentBaseRef.current[field] = formDataRef.current[field] as string ?? '';
                    }, 40);
                }
            }
        }

        if (isNextTriggered) {
            speakGujarati('આગળ');
            goToNextField();
        }
    }, [goToNextField, availableGifts]);

    const startListening = async () => {
        if (isListeningRef.current) return;

        try {
            // Only need this to trigger the permission prompt / check permission.
            // Release the stream immediately so SpeechRecognition's own mic
            // acquisition doesn't have to fight over the device — holding both
            // open at once is a common cause of silent failures on mobile.
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true, channelCount: 1, sampleRate: 16000 }
            });
            stream.getTracks().forEach(t => t.stop());
        } catch {
            alert('Microphone permission denied. Please allow mic access in browser settings.');
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech Recognition is not supported in this browser. Please use Chrome.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'gu-IN';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            isListeningRef.current = true;
            isRestartingRef.current = false;
            setIsListening(true);
        };

        recognition.onresult = (event: any) => {
            let interimTranscript = '';
            let finalTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) finalTranscript += result[0].transcript;
                else interimTranscript += result[0].transcript;
            }

            const field = currentVoiceFieldRef.current;
            const conf = FIELD_ORDER.find(f => f.key === field)!;

            if (interimTranscript.trim() && !finalTranscript) {
                setLastHeard(interimTranscript.trim());
                const lowerInterim = interimTranscript.toLowerCase();
                const isCommand = ALL_COMMANDS.some(cmd => lowerInterim.includes(cmd.toLowerCase()));

                if (!isCommand && field !== 'gift_choice') {
                    let liveVal = interimTranscript.trim();
                    if (field === 'series') liveVal = convertToCapitalAlphabet(liveVal);
                    else if (conf.isNumeric) liveVal = convertToEnglishNumbers(liveVal);

                    if (liveVal) {
                        const base = segmentBaseRef.current[field] ?? '';
                        const displayVal = base
                            ? (conf.isNumeric || field === 'series' ? base + liveVal : base + ' ' + liveVal)
                            : liveVal;
                        setFormData(prev => ({ ...prev, [field]: displayVal }));
                    }
                }
            }

            if (finalTranscript.trim()) {
                setFormData(prev => ({ ...prev, [field]: segmentBaseRef.current[field] ?? '' }));
                processSpeech(finalTranscript.trim());
            }
        };

        recognition.onerror = (event: any) => {
            if (event.error === 'no-speech' || event.error === 'aborted') return;
            if (isListeningRef.current && !isRestartingRef.current) {
                isRestartingRef.current = true;
                setTimeout(() => {
                    try { recognition.start(); } catch { }
                    isRestartingRef.current = false;
                }, 300);
            }
        };

        recognition.onend = () => {
            if (isListeningRef.current && !isRestartingRef.current) {
                isRestartingRef.current = true;
                setTimeout(() => {
                    try { recognition.start(); } catch { }
                    isRestartingRef.current = false;
                }, 250);
            }
        };

        recognitionRef.current = recognition;
        currentVoiceFieldRef.current = 'series';
        setCurrentVoiceField('series');
        FIELD_ORDER.forEach(f => { segmentBaseRef.current[f.key] = ''; });
        fieldRefs.series?.current?.focus();

        try {
            recognition.start();
            speakGujarati('વૉઇસ ચાલુ. સિરિઝ બોલો');
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        return () => {
            isListeningRef.current = false;
            if (recognitionRef.current) {
                try { recognitionRef.current.stop(); } catch { }
            }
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
        } else if (!/^[0-9]{10,15}$/.test(formData.phone)) {
            temp.phone = t("phone_invalid");
        }
        // gift_choice is optional — no validation required
        // if (!formData.gift_choice) temp.gift_choice = t("gift_choice_required");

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

        setErrors(temp);
        return Object.keys(temp).length === 0;
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (isRestrictedRole && schemeStarted) {
            toast.error("Cannot update customer: This scheme has already started.");
            return;
        }
        if (!validate()) {
            toast.error(t("server_validation_failed"));
            return;
        }
        try {
            setLoading(true);
            await api.put(`/api/admin/customers/${id}`, {
                ...formData,
                series: formData.series.trim(),
                ticket_number: formData.ticket_number.trim(),
                name: formData.name.trim(),
                village: formData.village.trim(),
                phone: formData.phone.trim(),
            });
            speakGujarati('ગ્રાહક સફળતાપૂર્વક અપડેટ થયો');
            toast.success(t("customer_updated_successfully"));
            setTimeout(() => navigate("/customers"), 1500);
        } catch (error: any) {
            if (error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                toast.error(t("server_validation_failed"));
            } else {
                toast.error(error.response?.data?.message || t("failed_to_update_customer"));
            }
        } finally {
            setLoading(false);
        }
    };

    const activeStyle = (fieldKey: FieldKey): React.CSSProperties =>
        isListening && currentVoiceField === fieldKey
            ? { borderColor: '#22c55e', boxShadow: '0 0 0 0.2rem rgba(34,197,94,0.25)' } : {};

    if (fetchLoading) {
        return (
            <div className="page-content" style={{ backgroundColor: "#f4f6f9", minHeight: "100vh", paddingTop: "100px" }}>
                <Container fluid>
                    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
                        <Spinner color="primary" />
                        <span className="ms-3 text-muted fs-5">{t("loading_data")}</span>
                    </div>
                </Container>
            </div>
        );
    }

    return (
        <div className="page-content" style={{ backgroundColor: "#f4f6f9", minHeight: "100vh", paddingTop: "100px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm" style={{ borderRadius: "12px" }}>
                            <CardBody className="p-4">

                                {/* Header with Voice Controls */}
                                <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
                                    <div className="d-flex align-items-center">
                                        <Button color="light" className="btn-icon btn-sm me-3" onClick={() => navigate("/customers")}
                                            style={{ backgroundColor: "#f3f4f6", border: "none", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyItems: "center", borderRadius: "8px" }}>
                                            <i className="ri-arrow-left-line" style={{ fontSize: "1.2rem", color: "#4b5563" }} />
                                        </Button>
                                        <h4 className="mb-0 fw-bold" style={{ color: "#1f5b43" }}>{t("edit_customer")}</h4>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        {isListening && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f0fdf4', border: '1px solid #86efac', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', color: '#166534' }}>
                                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'voicePulse 1s infinite' }} />
                                                <strong>{FIELD_ORDER.find(f => f.key === currentVoiceField)?.label ?? currentVoiceField}</strong>
                                                <span>field active</span>
                                            </div>
                                        )}
                                        <Button color="success" onClick={startListening} disabled={isListening || schemeStarted} style={{ borderRadius: "8px" }}>
                                            🎤 {t("start_voice")}
                                        </Button>
                                        <Button color="danger" onClick={stopListening} disabled={!isListening} style={{ borderRadius: "8px" }}>
                                            🛑 {t("stop_voice")}
                                        </Button>
                                    </div>
                                </div>

                                {schemeStarted && (
                                    <div className="alert alert-warning d-flex align-items-center gap-3 mb-4 p-3 border border-warning" role="alert" style={{ borderRadius: "10px" }}>
                                        <i className="ri-lock-line fs-2 text-warning"></i>
                                        <div>
                                            <h6 className="fw-bold mb-1">Scheme Started (Read Only)</h6>
                                            <p className="mb-0 text-muted" style={{ fontSize: "14px" }}>
                                                This scheme has already started. Customer details cannot be modified or saved.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <Form onSubmit={handleSubmit} noValidate>
                                    {/* ── Row 1: Sub Agent Dropdown, Scheme Dropdown, Info Box ── */}
                                    <Row className="mb-4" style={{ rowGap: "8px" }}>
                                        <Col md={selectedSubAgent ? 4 : 6}>
                                            <FormGroup className="mb-0">
                                                <Label for="sub_agent_id" className="fw-medium mb-2">{t("sub_agent")} <span className="text-danger">*</span></Label>
                                                <Input innerRef={subAgentRef} type="select" id="sub_agent_id" name="sub_agent_id" value={formData.sub_agent_id} onChange={handleChange} onKeyDown={e => handleKeyDown(e, schemeRef)} invalid={!!errors.sub_agent_id} disabled={subAgentsLoading} className="py-2">
                                                    <option value="">{subAgentsLoading ? t("loading") : t("select_sub_agent")}</option>
                                                    {subAgents.map(sa => <option key={sa.id} value={sa.id}>{sa.sub_agent_code} — {sa.name}{sa.agent?.name ? ` (Agent: ${sa.agent.name})` : ''}</option>)}
                                                </Input>
                                                <FormFeedback>{errors.sub_agent_id}</FormFeedback>
                                            </FormGroup>
                                        </Col>

                                        <Col md={selectedSubAgent ? 4 : 6}>
                                            <FormGroup className="mb-0">
                                                <Label for="scheme_id" className="fw-medium mb-2">{t("scheme")} <span className="text-danger">*</span></Label>
                                                <Input innerRef={schemeRef} type="select" id="scheme_id" name="scheme_id" value={formData.scheme_id} onChange={handleChange} onKeyDown={e => handleKeyDown(e, fieldRefs.series)} invalid={!!errors.scheme_id} disabled={schemesLoading} className="py-2">
                                                    <option value="">{schemesLoading ? t("loading") : t("select_scheme")}</option>
                                                    {schemes.map(sch => <option key={sch.id} value={sch.id}>{sch.scheme_name ?? sch.name}</option>)}
                                                </Input>
                                                <FormFeedback>{errors.scheme_id}</FormFeedback>
                                            </FormGroup>
                                        </Col>

                                        {selectedSubAgent && (
                                            <Col md={4} className="d-flex align-items-end">
                                                <div className="p-2 px-3 rounded w-100" style={{ background: "#f0f7ff", border: "1px solid #cde1ff", fontSize: "0.85rem", lineHeight: "1.6", borderRadius: "8px" }}>
                                                    <i className="ri-user-star-line me-1 text-primary"></i>
                                                    <strong>{selectedSubAgent.name}</strong>
                                                    <span className="text-muted ms-2">({selectedSubAgent.sub_agent_code})</span>
                                                    <br />
                                                    <i className="ri-phone-line me-1 text-muted"></i>
                                                    <span className="text-muted">{selectedSubAgent.phone || t("na")}</span>
                                                    <span className="ms-3">
                                                        <i className="ri-map-pin-line me-1 text-muted"></i>
                                                        <span className="text-muted">{selectedSubAgent.village || t("na")}</span>
                                                    </span>
                                                </div>
                                            </Col>
                                        )}
                                    </Row>

                                    {/* ── Row 2: Series, Ticket Number, Name ── */}
                                    <Row className="mb-4" style={{ rowGap: "8px" }}>
                                        <Col md={4}>
                                            <FormGroup className="mb-0">
                                                <Label for="series" className="fw-medium mb-2">{t("series")} <span className="text-danger">*</span></Label>
                                                <Input innerRef={fieldRefs.series} type="text" id="series" name="series" placeholder={t("enter_series")} value={formData.series} onChange={handleChange} onKeyDown={e => handleKeyDown(e, fieldRefs.ticket_number)} onFocus={() => { if (isListeningRef.current) goToField('series'); }} invalid={!!errors.series} className="py-2" style={activeStyle('series')} />
                                                <FormFeedback>{errors.series}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup className="mb-0">
                                                <Label for="ticket_number" className="fw-medium mb-2">{t("ticket_number")} <span className="text-danger">*</span></Label>
                                                <Input innerRef={fieldRefs.ticket_number} type="text" id="ticket_number" name="ticket_number" placeholder={t("enter_ticket_number")} value={formData.ticket_number} onChange={handleNumericChange} onKeyDown={e => handleKeyDown(e, fieldRefs.name)} onFocus={() => { if (isListeningRef.current) goToField('ticket_number'); }} invalid={!!errors.ticket_number} className="py-2" style={activeStyle('ticket_number')} inputMode="numeric" />
                                                <FormFeedback>{errors.ticket_number}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={4}>
                                            <FormGroup className="mb-0">
                                                <Label for="name" className="fw-medium mb-2">{t("full_name")} <span className="text-danger">*</span></Label>
                                                <Input innerRef={fieldRefs.name} type="text" id="name" name="name" placeholder={t("enter_full_name")} value={formData.name} onChange={handleChange} onKeyDown={e => handleKeyDown(e, fieldRefs.phone)} onFocus={() => { if (isListeningRef.current) goToField('name'); }} invalid={!!errors.name} className="py-2" style={activeStyle('name')} />
                                                <FormFeedback>{errors.name}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* ── Row 3: Village, Phone ── */}
                                    <Row className="mb-4" style={{ rowGap: "8px" }}>
                                        <Col md={6}>
                                            <FormGroup className="mb-0">
                                                <Label for="village" className="fw-medium mb-2">{t("village")}</Label>
                                                <Input innerRef={fieldRefs.village} type="text" id="village" name="village" placeholder={t("enter_village")} value={formData.village} onChange={handleChange} onKeyDown={e => handleKeyDown(e, fieldRefs.phone)} onFocus={() => { if (isListeningRef.current) goToField('village'); }} invalid={!!errors.village} className="py-2" style={activeStyle('village')} />
                                                <FormFeedback>{errors.village}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                        <Col md={6}>
                                            <FormGroup className="mb-0">
                                                <Label for="phone" className="fw-medium mb-2">{t("phone")} <span className="text-danger">*</span></Label>
                                                <Input innerRef={fieldRefs.phone} type="text" id="phone" name="phone" placeholder={t("enter_phone")} value={formData.phone} onChange={handleNumericChange} onKeyDown={e => handleKeyDown(e, fieldRefs.gift_choice)} onFocus={() => { if (isListeningRef.current) goToField('phone'); }} invalid={!!errors.phone} className="py-2" style={activeStyle('phone')} maxLength={10} inputMode="numeric" onInput={(e: React.FormEvent<HTMLInputElement>) => { e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, ''); }} />
                                                <FormFeedback>{errors.phone}</FormFeedback>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* ── Row 4: Gift Choice, Status ── */}
                                    <Row className="mb-4" style={{ rowGap: "8px" }}>
                                        <Col md={6}>
                                            <FormGroup className="mb-0">
                                                <Label for="gift_choice" className="fw-medium mb-2">{t("gift_choice")}</Label>
                                                <Input innerRef={fieldRefs.gift_choice} type="select" id="gift_choice" name="gift_choice" value={formData.gift_choice} onChange={handleChange} onKeyDown={e => handleKeyDown(e, submitBtnRef)} onFocus={() => { if (isListeningRef.current) goToField('gift_choice'); }} invalid={!!errors.gift_choice} disabled={!formData.scheme_id || availableGifts.length === 0} className="py-2" style={activeStyle('gift_choice')}>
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
                                        <Col md={6}>
                                            <FormGroup className="mb-0">
                                                <Label for="is_active" className="fw-medium mb-2">{t("status")}</Label>
                                                <Input type="select" id="is_active" name="is_active" value={formData.is_active ? "1" : "0"} onChange={handleChange} className="py-2">
                                                    <option value="1">{t("active")}</option>
                                                    <option value="0">{t("inactive")}</option>
                                                </Input>
                                            </FormGroup>
                                        </Col>
                                    </Row>

                                    {/* Action Buttons */}
                                    <div className="d-flex gap-3 mt-4 pt-3 border-top">
                                        <Button innerRef={submitBtnRef} type="submit" className="px-5 py-2 fw-semibold" style={{ backgroundColor: "#1f5b43", borderColor: "#1f5b43", borderRadius: "8px" }} disabled={loading || schemeStarted}>
                                            {loading ? <><Spinner size="sm" className="me-2" />{t("updating")}...</> : (schemeStarted ? "Locked (Scheme Started)" : t("update_customer"))}
                                        </Button>
                                        <Button type="button" color="light" className="px-4 py-2 fw-semibold" onClick={() => navigate("/customers")} disabled={loading} style={{ backgroundColor: "#f3f4f6", border: "none", color: "#374151", borderRadius: "8px" }}>
                                            {t("cancel")}
                                        </Button>
                                    </div>

                                </Form>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
            <VoiceStatus isListening={isListening} currentField={currentVoiceField} lastHeard={lastHeard} />
        </div>
    );
};

export default EditCustomer;
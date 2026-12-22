import React, { useEffect, useState, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    Card, CardBody, CardHeader, Container, Row, Col, Input, Button, Spinner,
    Table, Modal, ModalHeader, ModalBody, ModalFooter
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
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
// GUJARATI WORD → ENGLISH TRANSLITERATION MAP
// ==========================================
const gujaratiToEnglishMap: Record<string, string> = {
    'કાર': 'Car', 'ગાડી': 'Car', 'મોટરસાઇકલ': 'Motorcycle', 'બાઇક': 'Bike',
    'સ્કૂટર': 'Scooter', 'ટ્રૅક્ટર': 'Tractor', 'ટ્રેક્ટર': 'Tractor',
    'ફ્રિઝ': 'Fridge', 'ફ્રીઝ': 'Fridge', 'ટી.વી': 'TV', 'ટીવી': 'TV',
    'ટી વી': 'TV', 'ફોન': 'Phone', 'મોબાઇલ': 'Mobile', 'લેપટોપ': 'Laptop',
    'ઘડિયાળ': 'Watch', 'સોના': 'Gold', 'સોનું': 'Gold', 'ચાંદી': 'Silver',
    'રોકડ': 'Cash', 'ઇનામ': 'Prize', 'પ્રથમ': 'First', 'પ્રથમ ઇનામ': 'First Prize',
    'બીજું ઇનામ': 'Second Prize', 'ત્રીજું ઇનામ': 'Third Prize',
    'પ્રથમ પ્રાઈઝ': 'First Prize', 'બીજી પ્રાઈઝ': 'Second Prize', 'ત્રીજી પ્રાઈઝ': 'Third Prize',
    'ફર્સ્ટ પ્રાઈઝ': 'First Prize', 'સેકન્ડ પ્રાઈઝ': 'Second Prize', 'થર્ડ પ્રાઈઝ': 'Third Prize',
    'ફર્સ્ટ': 'First', 'સેકન્ડ': 'Second', 'થર્ડ': 'Third', 'ફોર્થ': 'Fourth',
    'ફિફ્થ': 'Fifth', 'હોન્ડા': 'Honda', 'ટોયોટા': 'Toyota', 'મારુતિ': 'Maruti',
    'સ્વિફ્ટ': 'Swift', 'બ્રેઝા': 'Brezza', 'ઍક્ટિવા': 'Activa', 'સ્પ્લેન્ડર': 'Splendor',
    'પહેલો': '1st', 'પહેલું': '1st', 'પહેલી': '1st', 'બીજો': '2nd', 'બીજું': '2nd',
    'બીજી': '2nd', 'ત્રીજો': '3rd', 'ત్రీжо': '3rd', 'ત્રીजी': '3rd',
    'ચોથો': '4th', 'ચોथो': '4th', 'પાંચમો': '5th', 'છઠ્ઠો': '6th',
    'સાતમો': '7th', 'આઠમો': '8th', 'નવમો': '9th', 'દસમો': '10th',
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

// ==========================================
// VOICE FIELD CONFIG
// ==========================================
type VoiceFieldKey = 'prize_number' | 'prize_name' | 'prize_amount' | 'draw_date' | 'how_often';

interface VoiceFieldConfig {
    key: VoiceFieldKey;
    label: string;
    prompt: string;
    isNumeric: boolean;
    isTextTranslit: boolean;
}

const VOICE_FIELD_ORDER: VoiceFieldConfig[] = [
    { key: 'prize_number', label: 'Prize Number', prompt: 'ઇનામ નંબર બોલો', isNumeric: false, isTextTranslit: true },
    { key: 'prize_name',   label: 'Prize Name',   prompt: 'ઇનામ નામ બોલો',   isNumeric: false, isTextTranslit: true },
    { key: 'prize_amount', label: 'Prize Amount', prompt: 'ઇનામ રકમ બોલો',  isNumeric: true,  isTextTranslit: false },
    { key: 'draw_date',    label: 'Draw Date',    prompt: 'તારીખ આગળ વધો',  isNumeric: false, isTextTranslit: false },
    { key: 'how_often',   label: 'How Often',    prompt: 'કેટલી વખત બોલો',   isNumeric: true,  isTextTranslit: false },
];

const NEXT_COMMANDS    = ['next', 'નેક્સ્ટ', 'આગળ', 'નેક્સટ', 'nextt'];
const STOP_COMMANDS    = ['cancel', 'stop', 'બંધ', 'કેન્સલ', 'stopp'];
const CLEAR_COMMANDS   = ['remove', 'delete', 'clear', 'રદ', 'હટાવો', 'ભૂંસો', 'ક્લિયર'];
const ADD_ROW_COMMANDS = ['add row', 'new row', 'નવી હરોળ', 'ઉમેરો', 'addrow'];

const matchesCommand = (lower: string, cmds: string[]): boolean =>
    cmds.some(cmd => lower.includes(cmd.toLowerCase()));

// ==========================================
// VOICE STATUS BUBBLE
// ==========================================
interface VoiceStatusProps {
    isListening: boolean;
    currentField: VoiceFieldKey;
    lastHeard: string;
    activeRow: number;
}

const VoiceStatus: React.FC<VoiceStatusProps> = ({ isListening, currentField, lastHeard, activeRow }) => {
    const { t } = useTranslation();
    if (!isListening) return null;
    const fieldConf = VOICE_FIELD_ORDER.find(f => f.key === currentField);
    return (
        <div style={{
            position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
            background: '#1f5b43', color: '#fff', borderRadius: '16px',
            padding: '14px 20px', boxShadow: '0 8px 32px rgba(31,91,67,0.35)',
            minWidth: '260px', maxWidth: '360px',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <span style={{
                    display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%',
                    background: '#4ade80', animation: 'voicePulse 1s infinite',
                }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>🎤 {t("listening")}…</span>
            </div>
            <div style={{ fontSize: '0.78rem', opacity: 0.85, marginBottom: '4px' }}>
                📌 {t("row")}: <strong>{activeRow + 1}</strong> | {t("field")}: <strong>{fieldConf?.label ?? currentField}</strong>
            </div>
            {lastHeard && (
                <div style={{ fontSize: '0.78rem', opacity: 0.8 }}>
                    🗣 {t("heard")}: <em>"{lastHeard}"</em>
                </div>
            )}
            <style>{`@keyframes voicePulse { 0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.5);opacity:.5} }`}</style>
        </div>
    );
};

// ==========================================
// INTERFACES
// ==========================================
interface Scheme {
    id: number;
    scheme_name: string;
}

interface Installment {
    id: number;
    installment_number: number;
    amount: number;
    draw_date: string; 
    draw_date_end?: string;
}

interface RewardRow {
    prize_number: string;
    prize_name: string;
    prize_amount: number | string;
    draw_date: string; // ✅ Exact Date Only
    how_often: number | string;
}

// Accepts default date so newly generated rows auto-fill
const emptyRow = (defaultDate = ''): RewardRow => ({
    prize_number: '', prize_name: '', prize_amount: '', 
    draw_date: defaultDate, how_often: ''
});

// ==========================================
// MAIN COMPONENT
// ==========================================
const BulkRewardCreate: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [installments, setInstallments] = useState<Installment[]>([]);
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | ''>('');
    const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
    const [selectedInstallmentId, setSelectedInstallmentId] = useState<number | ''>('');
    const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null);
    const [loadingSchemes, setLoadingSchemes] = useState(true);
    const [loadingInstallments, setLoadingInstallments] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [rewards, setRewards] = useState<RewardRow[]>([emptyRow()]);

    // ── Voice States ──
    const [isListening, setIsListening] = useState(false);
    const [currentVoiceField, setCurrentVoiceField] = useState<VoiceFieldKey>('prize_number');
    const [lastHeard, setLastHeard] = useState('');
    const [activeVoiceRow, setActiveVoiceRow] = useState(0);

    // Refs
    const recognitionRef        = useRef<any>(null);
    const isListeningRef        = useRef(false);
    const currentVoiceFieldRef  = useRef<VoiceFieldKey>('prize_number');
    const activeVoiceRowRef     = useRef(0);
    const rewardsRef            = useRef<RewardRow[]>([emptyRow()]);
    const lastFinalRef          = useRef('');

    useEffect(() => { rewardsRef.current = rewards; }, [rewards]);

    // ── Fetch schemes ──
    useEffect(() => {
        (async () => {
            try {
                const res: any = await api.get('/api/admin/schemes');
                setSchemes(Array.isArray(res) ? res : res.data || []);
            } catch {
                toast.error(t("fetch_failed"));
            } finally {
                setLoadingSchemes(false);
            }
        })();
    }, [t]);

    // ── Scheme change ──
    const handleSchemeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const schemeId = Number(e.target.value);
        setSelectedSchemeId(schemeId);
        setSelectedInstallmentId('');
        const scheme = schemes.find(s => s.id === schemeId);
        if (scheme) setSelectedScheme(scheme);
        setLoadingInstallments(true);
        try {
            const res: any = await api.get(`/api/admin/installments/scheme/${schemeId}`);
            setInstallments(Array.isArray(res) ? res : res.data || []);
        } catch {
            toast.error(t("fetch_failed"));
        } finally {
            setLoadingInstallments(false);
        }
    };

    // ── Installment change (Auto-fills Dates) ──
    const handleInstallmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const instId = Number(e.target.value);
        setSelectedInstallmentId(instId);
        const inst = installments.find(i => i.id === instId);
        if (inst) {
            setSelectedInstallment(inst);
            // ✅ Pre-fill the single date based on the selected installment
            const firstRow = [emptyRow(inst.draw_date)];
            setRewards(firstRow);
            rewardsRef.current = firstRow;
            setActiveVoiceRow(0);
            activeVoiceRowRef.current = 0;
            setIsModalOpen(true);
        }
    };

    // ── Matrix CRUD ──
    const handleAddRow = useCallback(() => {
        setRewards(prev => {
            // Inherit the dates from the first row or the selected installment
            const refDate = prev.length > 0 ? prev[0].draw_date : (selectedInstallment?.draw_date || '');
            const updated = [...prev, emptyRow(refDate)];
            rewardsRef.current = updated;
            return updated;
        });
    }, [selectedInstallment]);

    const handleRemoveRow = (index: number) => {
        if (rewards.length === 1) { toast.warning(t("at_least_one_row")); return; }
        const updated = [...rewards];
        updated.splice(index, 1);
        setRewards(updated);
    };

    const handleRowChange = (index: number, field: keyof RewardRow, value: string) => {
        setRewards(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            rewardsRef.current = updated;
            return updated;
        });
    };

    // ── Voice: update a field in a row ──
    const updateVoiceField = useCallback((rowIdx: number, field: VoiceFieldKey, value: string) => {
        setRewards(prev => {
            if (rowIdx >= prev.length) return prev;
            const updated = [...prev];
            updated[rowIdx] = { ...updated[rowIdx], [field]: value };
            rewardsRef.current = updated;
            return updated;
        });
    }, []);

    // ── Voice: move to a field (update refs + state + TTS) ──
    const goToVoiceField = useCallback((field: VoiceFieldKey) => {
        currentVoiceFieldRef.current = field;
        setCurrentVoiceField(field);
        const conf = VOICE_FIELD_ORDER.find(f => f.key === field);
        if (conf) speakGujarati(conf.prompt);
    }, []);

    // ── Voice: advance to next field or next row ──
    const goToNextVoiceField = useCallback(() => {
        const currentIdx = VOICE_FIELD_ORDER.findIndex(f => f.key === currentVoiceFieldRef.current);
        const nextIdx = currentIdx + 1;
        if (nextIdx < VOICE_FIELD_ORDER.length) {
            goToVoiceField(VOICE_FIELD_ORDER[nextIdx].key);
        } else {
            const nextRow = activeVoiceRowRef.current + 1;
            const currentRows = rewardsRef.current;
            if (nextRow < currentRows.length) {
                activeVoiceRowRef.current = nextRow;
                setActiveVoiceRow(nextRow);
                goToVoiceField(VOICE_FIELD_ORDER[0].key);
                speakGujarati(`હરોળ ${nextRow + 1}`);
            } else {
                // Add a new row and carry over the date automatically
                const refDate = currentRows.length > 0 ? currentRows[0].draw_date : (selectedInstallment?.draw_date || '');
                const newRow = emptyRow(refDate);
                
                const updated = [...currentRows, newRow];
                rewardsRef.current = updated;
                setRewards(updated);
                
                setTimeout(() => {
                    activeVoiceRowRef.current = nextRow;
                    setActiveVoiceRow(nextRow);
                    goToVoiceField(VOICE_FIELD_ORDER[0].key);
                    speakGujarati(`નવી હરોળ ${nextRow + 1}`);
                }, 50);
            }
        }
    }, [goToVoiceField, selectedInstallment]);

    // ── STOP VOICE ──
    const stopListening = useCallback(() => {
        isListeningRef.current = false;
        setIsListening(false);
        setLastHeard('');
        lastFinalRef.current = '';
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch { }
            recognitionRef.current = null;
        }
        speakGujarati('વૉઇસ બંધ');
    }, []);

    // ── Voice: CORE speech processor ──
    const processSpeech = useCallback((transcript: string) => {
        const raw   = transcript.trim();
        const lower = raw.toLowerCase();

        if (raw === lastFinalRef.current) return;
        lastFinalRef.current = raw;

        setLastHeard(raw);

        if (matchesCommand(lower, STOP_COMMANDS)) {
            stopListening();
            return;
        }

        if (matchesCommand(lower, ADD_ROW_COMMANDS)) {
            handleAddRow();
            speakGujarati('નવી હરોળ ઉમેરાઈ');
            return;
        }

        if (matchesCommand(lower, CLEAR_COMMANDS)) {
            updateVoiceField(activeVoiceRowRef.current, currentVoiceFieldRef.current, '');
            speakGujarati('ભૂંસ્યું');
            return;
        }

        let isNextTriggered = false;
        let cleanedValue    = raw;
        for (const cmd of NEXT_COMMANDS) {
            const re = new RegExp(cmd, 'gi');
            if (lower.includes(cmd.toLowerCase())) {
                isNextTriggered = true;
                cleanedValue = cleanedValue.replace(re, '').trim();
            }
        }

        const field = currentVoiceFieldRef.current;
        const conf  = VOICE_FIELD_ORDER.find(f => f.key === field)!;

        if (field === 'draw_date') {
            if (isNextTriggered) {
                speakGujarati('આગળ');
                goToNextVoiceField();
            }
            return;
        }

        if (cleanedValue) {
            if (conf.isNumeric) {
                const digits = extractDigits(cleanedValue);
                if (digits) {
                    updateVoiceField(activeVoiceRowRef.current, field, digits);
                }
            } else if (conf.isTextTranslit) {
                const englishValue = transliterateGujarati(cleanedValue);
                const current = String(rewardsRef.current[activeVoiceRowRef.current]?.[field] ?? '');
                const newVal = current ? current + ' ' + englishValue : englishValue;
                updateVoiceField(activeVoiceRowRef.current, field, newVal);
            } else {
                updateVoiceField(activeVoiceRowRef.current, field, cleanedValue);
            }
        }

        if (isNextTriggered) {
            speakGujarati('આગળ');
            goToNextVoiceField();
        }
    }, [goToNextVoiceField, updateVoiceField, handleAddRow, stopListening]);

    // ── START VOICE ──
    const startListening = async () => {
        if (isListeningRef.current) return;

        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch {
            alert('Microphone permission denied.');
            return;
        }

        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Speech Recognition not supported. Please use Chrome.');
            return;
        }

        const recognition         = new SpeechRecognition();
        recognition.lang          = 'gu-IN'; 
        recognition.continuous    = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 3; 

        let restartTimer: any = null;

        recognition.onstart = () => {
            isListeningRef.current = true;
            setIsListening(true);
        };

        recognition.onresult = (event: any) => {
            let finalTranscript   = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalTranscript += result[0].transcript;
                } else {
                    interimTranscript += result[0].transcript;
                }
            }

            if (interimTranscript.trim() && !finalTranscript) {
                setLastHeard(interimTranscript.trim());
            }

            if (finalTranscript.trim()) {
                processSpeech(finalTranscript.trim());
            }
        };

        recognition.onerror = (event: any) => {
            if (!isListeningRef.current) return;
            if (event.error === 'no-speech' || event.error === 'aborted') return;
            clearTimeout(restartTimer);
            restartTimer = setTimeout(() => {
                if (isListeningRef.current && recognitionRef.current) {
                    try { recognition.start(); } catch { }
                }
            }, 500);
        };

        recognition.onend = () => {
            if (isListeningRef.current) {
                clearTimeout(restartTimer);
                restartTimer = setTimeout(() => {
                    if (isListeningRef.current) {
                        try { recognition.start(); } catch { }
                    }
                }, 200);
            }
        };

        recognitionRef.current        = recognition;
        currentVoiceFieldRef.current  = 'prize_number';
        setCurrentVoiceField('prize_number');
        activeVoiceRowRef.current     = 0;
        setActiveVoiceRow(0);
        lastFinalRef.current          = '';

        try {
            recognition.start();
            speakGujarati('વૉઇસ ચાલુ. ઇનામ નંબર બોલો');
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        return () => {
            isListeningRef.current = false;
            if (recognitionRef.current) try { recognitionRef.current.stop(); } catch { }
        };
    }, []);

    // ── SUBMIT ──
    const handleSaveRewards = async () => {
        // ✅ Strict Validation including Draw Date
        const isInvalid = rewards.some(r => !r.prize_name || r.prize_amount === "" || !r.draw_date);
        if (isInvalid) { 
            toast.warning(t("please_fill_all_required_fields")); 
            return; 
        }
        
        try {
            setIsSaving(true);
            
            await api.create('/api/admin/rewards/bulk', {
                scheme_id: selectedScheme?.id,
                installment_id: selectedInstallment?.id,
                rewards: rewards
            });
            toast.success(t("save_success", { count: rewards.length }));
            setIsModalOpen(false);
            setSelectedSchemeId('');
            setSelectedInstallmentId('');
            setInstallments([]);
            navigate('/rewards');
            if (isListening) stopListening();
        } catch (error: any) {
            toast.error(error.response?.data?.message || t("save_failed"));
        } finally {
            setIsSaving(false);
        }
    };

    const activeRowStyle = (rowIdx: number, field: VoiceFieldKey): React.CSSProperties =>
        isListening && activeVoiceRow === rowIdx && currentVoiceField === field
            ? { borderColor: '#22c55e', boxShadow: '0 0 0 0.2rem rgba(34,197,94,0.25)' }
            : {};

    return (
        <div className="page-content" style={{ paddingTop: '110px' }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4 pb-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="bg-success bg-opacity-10 text-success rounded p-2 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                            <i className="ri-gift-line fs-4"></i>
                                        </div>
                                        <h4 className="mb-0 fw-semibold">{t("add_bulk_rewards")}</h4>
                                    </div>
                                    <Link to="/rewards">
                                        <Button color="success" size="sm" className="px-3 py-2 fw-medium border shadow-none" style={{ fontSize: "14px" }}>
                                            <i className="ri-list-check me-1 align-bottom"></i> {t("view_rewards")}
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>

                            <CardBody className="p-4">
                                <div className="p-5 rounded-3 text-center bg-light border border-dashed">
                                    <div className="mb-4">
                                        <div className="mx-auto bg-body rounded-circle shadow-sm d-flex align-items-center justify-content-center mb-3" style={{ width: '70px', height: '70px' }}>
                                            <i className="ri-medal-line text-success" style={{ fontSize: '32px' }}></i>
                                        </div>
                                        <h5 className="fw-bold fs-4">{t("reward_configuration")}</h5>
                                        <p className="text-muted fs-6 mb-0">{t("reward_config_desc")}</p>
                                    </div>
                                    <Row className="justify-content-center g-3">
                                        <Col md={5}>
                                            {loadingSchemes ? (
                                                <div className="py-2"><Spinner color="success" /></div>
                                            ) : (
                                                <Input type="select" value={selectedSchemeId} onChange={handleSchemeChange}
                                                    className="form-select form-select-lg shadow-sm border-success" style={{ cursor: "pointer", fontWeight: 500 }}>
                                                    <option value="" disabled>{t("step_1_select_scheme")}</option>
                                                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                                </Input>
                                            )}
                                        </Col>
                                        <Col md={5}>
                                            <Input type="select" value={selectedInstallmentId} onChange={handleInstallmentChange}
                                                disabled={!selectedSchemeId || loadingInstallments}
                                                className="form-select form-select-lg shadow-sm border-success"
                                                style={{ cursor: selectedSchemeId ? 'pointer' : 'not-allowed', fontWeight: 500 }}>
                                                <option value="" disabled>
                                                    {loadingInstallments ? t("loading_installments") : t("step_2_select_installment")}
                                                </option>
                                                {installments.map(i => (
                                                    <option key={i.id} value={i.id}>{t("inst_label", { number: i.installment_number })} (₹{i.amount})</option>
                                                ))}
                                            </Input>
                                        </Col>
                                    </Row>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>

            {/* ════════ MATRIX POPUP ════════ */}
            <Modal isOpen={isModalOpen} toggle={() => !isSaving && setIsModalOpen(false)}
                size="xl" centered backdrop="static" className="border-0 shadow-lg">
                <ModalHeader toggle={() => !isSaving && setIsModalOpen(false)} className="border-bottom-0 pb-0 pt-4 px-4">
                    <div className="d-flex align-items-center justify-content-between w-100 flex-wrap gap-2">
                        <h5 className="modal-title fw-bold d-flex align-items-center mb-0">
                            <i className="ri-settings-4-line text-success fs-4 me-2"></i>
                            {t("setup_prizes")}: <span className="text-success ms-2">{selectedScheme?.scheme_name}</span>
                        </h5>

                        <div className="d-flex align-items-center gap-2">
                            {isListening && (
                                <div style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    background: '#f0fdf4', border: '1px solid #86efac',
                                    borderRadius: '8px', padding: '5px 12px', fontSize: '0.8rem', color: '#166534'
                                }}>
                                    <span style={{
                                        width: '8px', height: '8px', borderRadius: '50%',
                                        background: '#22c55e', display: 'inline-block', animation: 'voicePulse 1s infinite'
                                    }} />
                                    <strong>{t("row")} {activeVoiceRow + 1}</strong>
                                    <span>→</span>
                                    <strong>{VOICE_FIELD_ORDER.find(f => f.key === currentVoiceField)?.label}</strong>
                                </div>
                            )}
                            <Button color="success" size="sm" onClick={startListening} disabled={isListening}
                                style={{ borderRadius: "8px" }}>
                                🎤 {t("start_voice")}
                            </Button>
                            <Button color="danger" size="sm" onClick={stopListening} disabled={!isListening}
                                style={{ borderRadius: "8px" }}>
                                🛑 {t("stop_voice")}
                            </Button>
                        </div>
                    </div>
                </ModalHeader>

                <ModalBody className="p-0">
                    <div className="px-4 pb-3 pt-2 border-bottom">
                        <Row className="g-3">
                            <Col sm={6}>
                                <div className="bg-body border rounded p-3 shadow-sm">
                                    <div className="d-flex align-items-center mb-2">
                                        <div className="bg-soft-primary text-primary rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: '35px', height: '35px' }}>
                                            <i className="ri-calendar-event-line fs-5"></i>
                                        </div>
                                        <h5 className="fw-bold mb-0 fs-5">{t("inst_label", { number: selectedInstallment?.installment_number })}</h5>
                                    </div>
                                    {/* ✅ SHOWING THE ADMIN THE VALID RANGE */}
                                    <div className="text-muted fw-medium" style={{ fontSize: "13px" }}>
                                        Valid Dates: <span className="text-primary">{selectedInstallment?.draw_date}</span> 
                                        {selectedInstallment?.draw_date_end ? ` to ` : ''} 
                                        <span className="text-primary">{selectedInstallment?.draw_date_end}</span>
                                    </div>
                                </div>
                            </Col>
                            <Col sm={6}>
                                <div className="bg-body border rounded p-3 d-flex align-items-center shadow-sm h-100">
                                    <div className="bg-soft-success text-success rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: '45px', height: '45px' }}>
                                        <i className="ri-wallet-3-line fs-4"></i>
                                    </div>
                                    <div>
                                        <p className="text-muted mb-0 fw-medium" style={{ fontSize: "12px", textTransform: "uppercase" }}>{t("installment_amount")}</p>
                                        <h5 className="fw-bold mb-0 fs-4">₹{selectedInstallment?.amount}</h5>
                                    </div>
                                </div>
                            </Col>
                        </Row>

                        {isListening && (
                            <div className="mt-3 p-2 rounded" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: '12px', color: '#166534' }}>
                                💡 <strong>{t("voice_commands")}:</strong> {t("say_value")} → <em>"next"</em> {t("move_forward")} | <em>"clear"</em> {t("reset")} | <em>"new row"</em> {t("add_row")} | <em>"stop"</em> {t("end")} | <strong>{t("draw_date_skip")}</strong>
                            </div>
                        )}
                    </div>

                    {/* MATRIX TABLE */}
                    <div className="table-responsive px-4 pt-3 pb-2" style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                        <Table hover className="align-middle border-0">
                            <thead className="table-light sticky-top" style={{ zIndex: 1 }}>
                                <tr>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "4%", fontSize: "12px" }}>#</th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "12%", fontSize: "12px", textTransform: "uppercase" }}>{t("prize_no")}</th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "23%", fontSize: "12px", textTransform: "uppercase" }}>{t("prize_name")} <span className="text-danger">*</span></th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "15%", fontSize: "12px", textTransform: "uppercase" }}>{t("prize_amount")} <span className="text-danger">*</span></th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "24%", fontSize: "12px", textTransform: "uppercase" }}>Exact Draw Date <span className="text-danger">*</span></th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "15%", fontSize: "12px", textTransform: "uppercase" }}>{t("how_often")}</th>
                                    <th className="text-center py-3" style={{ width: "7%" }}><i className="ri-settings-line text-muted"></i></th>
                                </tr>
                            </thead>
                            <tbody>
                                {rewards.map((reward, index) => (
                                    <tr key={index} style={{
                                        background: isListening && activeVoiceRow === index
                                            ? 'rgba(34,197,94,0.05)' : undefined,
                                        transition: 'background 0.2s'
                                    }}>
                                        <td className="fw-bold text-muted">{index + 1}</td>
                                        <td>
                                            <Input type="text" value={reward.prize_number}
                                                onChange={(e) => handleRowChange(index, "prize_number", e.target.value)}
                                                onFocus={() => { if (isListeningRef.current) { activeVoiceRowRef.current = index; setActiveVoiceRow(index); goToVoiceField('prize_number'); } }}
                                                placeholder={t("prize_no")}
                                                className="shadow-none border-light"
                                                style={activeRowStyle(index, 'prize_number')} />
                                        </td>
                                        <td>
                                            <Input type="text" value={reward.prize_name}
                                                onChange={(e) => handleRowChange(index, "prize_name", e.target.value)}
                                                onFocus={() => { if (isListeningRef.current) { activeVoiceRowRef.current = index; setActiveVoiceRow(index); goToVoiceField('prize_name'); } }}
                                                placeholder={t("prize_name")}
                                                className="shadow-none"
                                                style={activeRowStyle(index, 'prize_name')} />
                                        </td>
                                        <td>
                                            <Input type="number" value={reward.prize_amount}
                                                onChange={(e) => handleRowChange(index, "prize_amount", e.target.value)}
                                                onFocus={() => { if (isListeningRef.current) { activeVoiceRowRef.current = index; setActiveVoiceRow(index); goToVoiceField('prize_amount'); } }}
                                                placeholder={t("amount")} min="0"
                                                className="shadow-none"
                                                style={activeRowStyle(index, 'prize_amount')} />
                                        </td>
                                        <td>
                                            {/* ✅ DATE PICKER WITH MIN/MAX VALIDATION */}
                                            <Input 
                                                type="date" 
                                                value={reward.draw_date}
                                                onChange={(e) => handleRowChange(index, 'draw_date', e.target.value)}
                                                min={selectedInstallment?.draw_date} 
                                                max={selectedInstallment?.draw_date_end || selectedInstallment?.draw_date} 
                                                className="shadow-none text-muted" 
                                            />
                                        </td>
                                        <td>
                                            <Input type="number" min="1" value={reward.how_often}
                                                onChange={(e) => handleRowChange(index, "how_often", e.target.value)}
                                                onFocus={() => { if (isListeningRef.current) { activeVoiceRowRef.current = index; setActiveVoiceRow(index); goToVoiceField('how_often'); } }}
                                                placeholder={t("how_often")}
                                                className="shadow-none"
                                                style={activeRowStyle(index, 'how_often')} />
                                        </td>
                                        <td className="text-center">
                                            <Button color="soft-danger" className="btn-icon rounded-circle" size="sm"
                                                onClick={() => handleRemoveRow(index)}>
                                                <i className="ri-delete-bin-line"></i>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>

                        <div className="mt-2 mb-3">
                            <Button color="soft-success" className="fw-medium border-dashed w-100 py-2" onClick={handleAddRow}>
                                <i className="ri-add-line me-1 align-bottom"></i> {t("add_row")}
                            </Button>
                        </div>
                    </div>
                </ModalBody>

                <ModalFooter className="border-top pt-3 pb-4 px-4 d-flex justify-content-between align-items-center">
                    <Button color="light" outline className="px-4 py-2 shadow-none fw-medium"
                        onClick={() => { setIsModalOpen(false); if (isListening) stopListening(); }}
                        disabled={isSaving}>
                        {t("cancel")}
                    </Button>
                    <Button color="success" className="px-5 py-2 shadow-sm fw-bold fs-6"
                        onClick={handleSaveRewards} disabled={isSaving}>
                        {isSaving
                            ? <><Spinner size="sm" className="me-2" />{t("saving_matrix")}</>
                            : <><i className="ri-save-3-line me-2 align-bottom fs-5"></i>{t("save_prizes", { count: rewards.length })}</>}
                    </Button>
                </ModalFooter>
            </Modal>

            {/* Voice bubble */}
            <VoiceStatus
                isListening={isListening}
                currentField={currentVoiceField}
                lastHeard={lastHeard}
                activeRow={activeVoiceRow}
            />
        </div>
    );
};

export default BulkRewardCreate;
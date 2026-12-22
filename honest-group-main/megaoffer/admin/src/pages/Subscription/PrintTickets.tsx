// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React, { useCallback, useEffect, useState, useMemo } from "react";
import {
    Button, Card, CardBody, Col,
    Container, Row, Spinner, Input
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import WatermarkLogo from '../../assets/logo/waterlogo.png';

const api = new APIClient();

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

/* ─────────────── Types ─────────────── */
interface SubAgentDetail {
    id: number;
    sub_agent_code: string;
    name: string;
    phone: string;
    village: string | null;
    photo: string | null;
    agent: {
        id: number;
        name: string;
        agent_code: string;
        phone?: string;
        village?: string;
    };
}

interface TicketRow {
    id: number;
    ticket_number: string;
    series: string;
    name: string;
    phone: string;
    village?: string | null;
    gift_choice?: string | null;
    created_at?: string;
    draw_payments?: Record<number, "paid" | "partial" | "pending">;
    sequenceNumber?: number;
}

interface LedgerData {
    sub_agent: SubAgentDetail;
    tickets: TicketRow[];
    draw_numbers: number[];
    draw_dates?: Record<string, string>;
    total_draws: number;
    scheme_name: string;
    ticket_price: number;
    subscriptions: any[];
    draw_summaries: any[];
    totals: any;
    scheme_image?: string | null;
}

interface SchemeOption {
    id: number;
    scheme_name: string;
    is_active?: boolean;
}

/* ═══════════════════════════════════════
   WATERMARK SVG GENERATOR
   (Kept for potential future use — not rendered on cards anymore)
═══════════════════════════════════════ */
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

const WATERMARK_SVG_URI = getWatermarkSvgDataUri();

/* ═══════════════════════════════════════
   SHARED STYLES FOR PREVIEW & PRINT
═══════════════════════════════════════ */
const sharedStyles = `
    * { box-sizing: border-box; }

    .ticket-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-auto-rows: 143mm;
        gap: 3mm;
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        width: 100%;
    }

    .ticket-card {
        background: #ffffff;
        border: 1px dashed #888;
        padding: 4px 12px;
        position: relative;
        font-family: Arial, sans-serif;
        break-inside: avoid;
        page-break-inside: avoid;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    .t-content {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .t-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px; }

    .diamond-box {
        width: 50px; height: 50px;
        background: #e6f2ff;
        border: 1.5px solid #000;
        transform: rotate(45deg);
        display: flex; align-items: center; justify-content: center;
        margin-top: 6px; margin-left: 6px;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .diamond-box .diamond-inner {
        transform: rotate(-45deg);
        text-align: center;
        line-height: 1.2;
    }
    .diamond-box .diamond-inner .d-offer {
        font-weight: 900; font-size: 10px; color: #002244;
    }
    .diamond-box .diamond-inner .d-scheme {
        font-weight: 900; font-size: 8px; color: #cc0000;
        max-width: 44px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .id-section { display: flex; flex-direction: column; align-items: center; }
    .id-label {
        background: #ffffe0; border: 1px solid #999; padding: 2px 15px;
        border-radius: 4px; font-weight: bold; font-size: 11px; margin-bottom: 4px; color: #000;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .id-value {
        background: #ffe6f2; border: 1px solid #999; padding: 2px 25px;
        border-radius: 12px; font-weight: bold; font-size: 13px; min-width: 120px;
        text-align: center; color: #000;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    .mega-badge {
        background: #000; border: 2px solid #ffb300; border-radius: 50%;
        width: 50px; height: 50px;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        line-height: 1.1; box-shadow: 2px 2px 5px rgba(0,0,0,0.2);
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .mb-sp { color: #ffb300; font-size: 6px; font-weight: bold; letter-spacing: 1px; }
    .mb-mg { color: #fff; font-size: 13px; font-weight: 900; }
    .mb-of { color: #fff; font-size: 8px; font-weight: bold; }

    .t-title {
        text-align: center; color: #cc0000; font-weight: 900; font-size: 14px;
        margin: 4px 0; letter-spacing: 0.5px;
    }

    .t-form {
        display: flex;
        flex-direction: column;
        flex-grow: 1;
        gap: 4px;
        padding-bottom: 4px;
    }
    .t-row {
        display: flex; background: #fff; border: 1px solid #aaa;
        min-height: 26px; align-items: stretch;
    }
    .t-row.notice { min-height: 40px; }
    .t-row.signature-row { margin-top: auto; min-height: 28px; }

    .t-label {
        color: #cc0000; font-weight: bold; font-size: 12px;
        padding: 2px 6px; white-space: nowrap; display: flex; align-items: center;
    }
    .t-val {
        flex: 1; padding: 2px 6px; font-weight: bold; font-size: 11px; color: #000;
        display: flex; align-items: center;
    }

    .split-row { display: flex; gap: 10px; }
    .split-row .t-row { flex: 1; }
`;

/* ═══════════════════════════════════════
   SINGLE TICKET COMPONENT
═══════════════════════════════════════ */
const TicketCard: React.FC<{
    ticket: TicketRow;
    sa: SubAgentDetail;
    schemeName: string;
    selectedDraw: number;
    sequenceNumber: number;
    noticeText: string;
    drawDate?: string;
}> = ({ ticket, sa, schemeName, selectedDraw, sequenceNumber, noticeText, drawDate }) => {
    let printDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
    if (drawDate) {
        printDate = new Date(drawDate).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
    }
    const issueDate = printDate;
    const isPaid = ticket.draw_payments?.[selectedDraw] === "paid";

    return (
        <div className="ticket-card">
            <div className="t-content">
                <div className="t-header">
                    <div className="diamond-box">
                        <div className="diamond-inner">
                            <div className="d-offer">ઓફર</div>
                            <div className="d-scheme">{schemeName}</div>
                        </div>
                    </div>

                    <div className="id-section">
                        <div className="id-label">મેમ્બર આઈ.ડી.નંબર</div>
                        <div className="id-value">{ticket.series}-{ticket.ticket_number}</div>
                    </div>

                    <div className="mega-badge">
                        <div className="mb-sp">SPECIAL</div>
                        <div className="mb-mg">MEGA</div>
                        <div className="mb-of">OFFER</div>
                    </div>
                </div>

                <div className="t-title">
                    ફૂડ ઓફર ઈન્ટોલમેન્ટ-(રાઉન્ડ {selectedDraw})
                </div>

                <div className="t-form">
                    <div className="t-row">
                        <span className="t-label">નામ:-</span>
                        <span className="t-val">{ticket.name}</span>
                    </div>
                    <div className="t-row">
                        <span className="t-label">ગામ:-</span>
                        <span className="t-val">{ticket.village ?? sa.village ?? "—"}</span>
                    </div>
                    <div className="t-row">
                        <span className="t-label">મોબાઈલ નંબર:-</span>
                        <span className="t-val">{ticket.phone || "—"}</span>
                    </div>
                    <div className="split-row">
                        <div className="t-row">
                            <span className="t-label">રીસીપ નંબર:-</span>
                            <span className="t-val">{sequenceNumber}</span>
                        </div>
                        <div className="t-row">
                            <span className="t-label">તારીખ:-</span>
                            <span className="t-val">{issueDate}</span>
                        </div>
                    </div>
                    {/* ✅ Notice Area uses the Dynamic Prop */}
                    <div className="t-row notice">
                        <span className="t-label" style={{ alignItems: 'flex-start', paddingTop: '6px' }}>સુચના :-</span>
                        <span className="t-val" style={{ fontSize: '10px', alignItems: 'flex-start', paddingTop: '6px', lineHeight: '1.35', whiteSpace: 'pre-wrap' }}>
                            {noticeText}
                        </span>
                    </div>
                    <div className="t-row" style={{ display: 'flex', padding: '4px 6px', alignItems: 'stretch' }}>
                        <div style={{ flex: 1, borderRight: '1px dashed #ccc', paddingRight: '6px' }}>
                            <div style={{ color: '#d11212', fontWeight: 'bold', fontSize: '11px', marginBottom: '3px', borderBottom: '1px solid #eee', paddingBottom: '2px' }}>સબ એજન્ટ નામ</div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px', lineHeight: '1.3', border: 'none' }}>
                                <tbody>
                                    <tr><td style={{ width: '40px', fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>નામ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.name || "—"}</td></tr>
                                    <tr><td style={{ fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>કોડ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.sub_agent_code || "—"}</td></tr>
                                    <tr><td style={{ fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>ગામ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.village || "—"}</td></tr>
                                    <tr><td style={{ fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>મોબાઈલ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.phone || "—"}</td></tr>
                                </tbody>
                            </table>
                        </div>
                        <div style={{ flex: 1, paddingLeft: '6px' }}>
                            <div style={{ color: '#d11212', fontWeight: 'bold', fontSize: '11px', marginBottom: '3px', borderBottom: '1px solid #eee', paddingBottom: '2px' }}>મેઇન એજન્ટ</div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px', lineHeight: '1.3', border: 'none' }}>
                                <tbody>
                                    <tr><td style={{ width: '40px', fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>નામ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.agent?.name || "—"}</td></tr>
                                    <tr><td style={{ fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>કોડ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.agent?.agent_code || "—"}</td></tr>
                                    <tr><td style={{ fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>ગામ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.agent?.village || "—"}</td></tr>
                                    <tr><td style={{ fontWeight: 'bold', verticalAlign: 'top', color: '#555' }}>મોબાઈલ:</td><td style={{ fontWeight: 'bold', verticalAlign: 'top' }}>{sa.agent?.phone || "—"}</td></tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="t-row signature-row">
                        <span className="t-label">સહી..</span>
                        <span className="t-val" style={{ fontSize: '16px', color: '#16a34a' }}>{isPaid ? "✓" : ""}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const buildPrintWatermarkSvgStyle = () => {
    return getWatermarkSvgDataUri();
};

/* ═══════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════ */
const PrintTickets: React.FC = () => {
    const navigate = useNavigate();
    const { subAgentId } = useParams<{ subAgentId: string }>();

    const [schemes, setSchemes] = useState<SchemeOption[]>([]);
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | null>(null);
    const [schemesLoading, setSchemesLoading] = useState(true);

    const [data, setData] = useState<LedgerData | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectedDraw, setSelectedDraw] = useState<number>(1);
    const [filter, setFilter] = useState<"paid" | "all">("paid");
    const [searchQuery, setSearchQuery] = useState("");

    // ✅ State to hold dynamic messages from backend
    const [dynamicMessages, setDynamicMessages] = useState<any[]>([]);

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res: any = await api.get("/api/admin/schemes");
                const list = res?.data?.data ?? res?.data ?? [];
                setSchemes(list);
                if (list.length > 0) {
                    const active = list.find((s: any) => s.is_active === true);
                    setSelectedSchemeId(active ? active.id : list[0].id);
                }
            } catch (err) {
                toast.error("Failed to fetch schemes");
            } finally {
                setSchemesLoading(false);
            }
        };

        // ✅ Fetch dynamic messages concurrently
        const fetchMessages = async () => {
            try {
                const res = await api.get("/api/messages");
                setDynamicMessages(res?.data?.data || res?.data || []);
            } catch (err) {
                console.error("Failed to load ticket messages.");
            }
        };

        fetchSchemes();
        fetchMessages();
    }, []);

    const fetchLedger = useCallback(async () => {
        if (!selectedSchemeId) return;
        try {
            setLoading(true);
            const res: any = await api.get(`/api/admin/subscriptions/ledger/${subAgentId}?scheme_id=${selectedSchemeId}`);
            const d: LedgerData = res?.data?.data ?? res?.data ?? res;
            d.tickets = d.tickets ?? [];
            d.draw_numbers = d.draw_numbers ?? [];
            setData(d);
            if (d.draw_numbers?.length) setSelectedDraw(d.draw_numbers[0]);
        } catch {
            toast.error("Failed to load ticket data.");
        } finally {
            setLoading(false);
        }
    }, [subAgentId, selectedSchemeId]);

    useEffect(() => { fetchLedger(); }, [fetchLedger]);

    const allTicketsWithSeq = useMemo(() => {
        return (data?.tickets ?? []).map((t, index) => ({
            ...t,
            sequenceNumber: index + 1
        }));
    }, [data?.tickets]);

    const filteredTickets = allTicketsWithSeq.filter(t => {
        const matchesTab = filter === "all" || t.draw_payments?.[selectedDraw] === "paid";
        if (!matchesTab) return false;

        if (searchQuery.trim() !== "") {
            const q = searchQuery.toLowerCase().trim();
            const matchTicket = t.ticket_number?.toLowerCase().includes(q);
            const matchPhone = t.phone?.toLowerCase().includes(q);
            return matchTicket || matchPhone;
        }
        return true;
    });

    // ✅ Helper to extract the correct message per ticket based on Payment status
    const getDynamicNotice = (isPaid: boolean) => {
        const targetGroup = isPaid ? "Paid Customers Only" : "Pending Customers Only";
        let msgObj = dynamicMessages.find((m) => m.target_group === targetGroup);

        if (!msgObj) {
            msgObj = dynamicMessages.find((m) => m.target_group === "Ticket Notice");
        }
        if (!msgObj) {
            msgObj = dynamicMessages.find((m) => m.target_group === "All Customers");
        }

        return msgObj?.message || "લવાજમ તારીખ મુજબ ભરેલ હશે તેનાં ગિફ્ટ રાઉન્ડમાં નામ રાખવામાં આવશે. લવાજમ ભર્યાની પહોંચ મેળવી લેવી.";
    };

    /* ── PRINT LOGIC ── */
    const handlePrint = () => {
        if (!data) return;
        const sa = data.sub_agent;
        const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const logoUrl = WatermarkLogo.startsWith('http') || WatermarkLogo.startsWith('data:')
            ? WatermarkLogo
            : window.location.origin + (WatermarkLogo.startsWith('/') ? '' : '/') + WatermarkLogo;

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const wmSvgUri = buildPrintWatermarkSvgStyle();

        const ticketCards = filteredTickets.map((t) => {
            const sequenceNumber = t.sequenceNumber;
            const drawDateRaw = data.draw_dates?.[selectedDraw];
            let printDate = today;
            if (drawDateRaw) {
                printDate = new Date(drawDateRaw).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
            }
            const issueDate = printDate;

            const isPaid = t.draw_payments?.[selectedDraw] === "paid";
            const noticeText = getDynamicNotice(isPaid); // ✅ Determine print message dynamically

            return `
             <div class="ticket-card">
                <div class="t-content">
                    <div class="t-header">
                        <div class="diamond-box">
                            <div class="diamond-inner">
                                <div class="d-offer">ઓફર</div>
                                <div class="d-scheme">${data.scheme_name}</div>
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
                    <div class="t-title">ફૂડ ઓફર ઈન્ટોલમેન્ટ-(રાઉન્ડ ${selectedDraw})</div>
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
                            <span class="t-val" style="font-size: 10px; align-items: flex-start; padding-top: 6px; line-height: 1.35; white-space: pre-wrap;">
                                ${noticeText}
                            </span>
                        </div>
                        <div class="t-row" style="display: flex; padding: 4px 6px; align-items: stretch;">
                            <div style="flex: 1; border-right: 1px dashed #ccc; padding-right: 6px;">
                                <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">સબ એજન્ટ નામ</div>
                                <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                                    <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.name || "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${sa.sub_agent_code || "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.village || "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${sa.phone || "—"}</td></tr>
                                </table>
                            </div>
                            <div style="flex: 1; padding-left: 6px;">
                                <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">મેઇન એજન્ટ</div>
                                <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                                    <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.name || "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.agent_code || "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.village || "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.phone || "—"}</td></tr>
                                </table>
                            </div>
                        </div>
                        <div class="t-row signature-row">
                            <span class="t-label">સહી..</span>
                            <span class="t-val" style="font-size: 16px; color: #16a34a;">${isPaid ? "✓" : ""}</span>
                        </div>
                    </div>
                </div>
            </div>`;
        });

        // ✅ Group into pages of 4 (2x2) — guarantees identical top/bottom/left/right
        // spacing on every printed page, no matter how many tickets there are.
        let ticketsHtml = "";
        for (let i = 0; i < ticketCards.length; i += 4) {
            const chunk = ticketCards.slice(i, i + 4).join("");
            const isLast = (i + 4) >= ticketCards.length;
            ticketsHtml += `<div class="tickets-page" style="${isLast ? '' : 'page-break-after:always;'}"><div class="ticket-grid">${chunk}</div></div>`;
        }

        const win = window.open("", "_blank");
        if (!win) return;

        win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Tickets - Draw ${selectedDraw}</title>
            <meta charset="utf-8"/>
            <style>
                @page { size: A4 portrait; margin: 4mm; }
                body {
                    margin: 0; padding: 0; background: #fff;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                ${sharedStyles}
              .tickets-page {
                    padding: 0;
                    margin: 0;
                    width: 100%;
                    /* A4 height (297mm) minus the @page margin (4mm top + 4mm bottom) */
                    height: 289mm;
                    box-sizing: border-box;
                    overflow: hidden;
                }
                .ticket-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    grid-template-rows: 143mm 143mm;
                    gap: 3mm;
                    margin: 0;
                    padding: 0;
                    width: 100%;
                    height: 100%;
                    box-sizing: border-box;
                }
            </style>
        </head>
        <body>
            ${ticketsHtml}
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
        </body>
        </html>`);
        win.document.close();
    };

    if (schemesLoading && !data) {
        return (
            <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "80vh" }}>
                <Spinner color="success" style={{ width: "3rem", height: "3rem" }} />
                <p className="mt-3 text-muted fw-bold">Loading Schemes...</p>
            </div>
        );
    }

    const drawNumbers = data?.draw_numbers ?? [];
    const paidCount = (data?.tickets ?? []).filter(t => t.draw_payments?.[selectedDraw] === "paid").length;

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <style>{sharedStyles}</style>
            <Container fluid>
                {/* Header */}
                <Row className="mb-3">
                    <Col>
                        <div className="page-title-box d-flex align-items-center justify-content-between">
                            <h4 className="mb-0">
                                Print Tickets
                                {data && (
                                    <span className="ms-2 text-muted fw-normal" style={{ fontSize: 15 }}>
                                        — {data.sub_agent.sub_agent_code} / {data.sub_agent.name}
                                    </span>
                                )}
                            </h4>
                            <ol className="breadcrumb m-0">
                                <li className="breadcrumb-item">
                                    <span role="button" className="text-primary" onClick={() => navigate("/dashboard")}>Dashboard</span>
                                </li>
                                <li className="breadcrumb-item">
                                    <span role="button" className="text-primary" onClick={() => navigate("/subscriptions")}>Subscriptions</span>
                                </li>
                                <li className="breadcrumb-item active">Print Tickets</li>
                            </ol>
                        </div>
                    </Col>
                </Row>

                {/* Controls */}
                <Card className="border-0 shadow-sm mb-4">
                    <CardBody>
                        <Row className="g-3 align-items-end">
                            <Col md={3} lg={2}>
                                <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>Select Scheme:</div>
                                <Input
                                    type="select" value={selectedSchemeId || ""}
                                    onChange={(e) => setSelectedSchemeId(Number(e.target.value))}
                                    disabled={schemesLoading || loading}
                                    className="form-select-sm shadow-none border-secondary-subtle"
                                    style={{ borderRadius: 6, height: '31px', fontWeight: 600 }}
                                >
                                    {schemesLoading ? <option>Loading...</option> : null}
                                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                </Input>
                            </Col>

                            <Col md={3} lg={2}>
                                <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>Search:</div>
                                <div className="position-relative">
                                    <Input
                                        type="text" placeholder="Ticket No or Phone..."
                                        value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                                        className="form-control-sm shadow-none border-secondary-subtle"
                                        style={{ borderRadius: 6, paddingRight: '25px', height: '31px' }}
                                        disabled={!data || loading}
                                    />
                                    {searchQuery && (
                                        <i className="ri-close-line position-absolute top-50 translate-middle-y"
                                            style={{ right: '8px', cursor: 'pointer', color: '#888' }}
                                            onClick={() => setSearchQuery("")} />
                                    )}
                                </div>
                            </Col>

                            <Col md={4} lg={3}>
                                <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>Show Tickets:</div>
                                <div className="d-flex gap-2">
                                    <button onClick={() => setFilter("paid")} disabled={!data || loading}
                                        style={{
                                            background: filter === "paid" ? "#16a34a" : "#f3f4f6",
                                            color: filter === "paid" ? "#fff" : "#374151",
                                            border: "none", borderRadius: 6, padding: "6px 14px",
                                            fontWeight: 700, fontSize: 12, cursor: "pointer"
                                        }}>✓ Paid Only ({paidCount})</button>
                                    <button onClick={() => setFilter("all")} disabled={!data || loading}
                                        style={{
                                            background: filter === "all" ? "#405189" : "#f3f4f6",
                                            color: filter === "all" ? "#fff" : "#374151",
                                            border: "none", borderRadius: 6, padding: "6px 14px",
                                            fontWeight: 700, fontSize: 12, cursor: "pointer"
                                        }}>All ({data?.tickets?.length ?? 0})</button>
                                </div>
                            </Col>

                            <Col md={12} lg={5} className="text-lg-end mt-3 mt-lg-0">
                                <div className="d-flex align-items-center justify-content-lg-end gap-2 flex-wrap">
                                    <Button color="danger" size="sm" onClick={handlePrint}
                                        disabled={filteredTickets.length === 0 || loading || !data}
                                        className="fw-bold px-3 shadow-sm d-flex align-items-center" style={{ height: '31px' }}>
                                        <i className="ri-printer-line me-1" /> Print ({filteredTickets.length})
                                    </Button>
                                    <Button color="light" size="sm" onClick={() => navigate(`/subscriptions/deposit/${subAgentId}`)}
                                        className="fw-medium d-flex align-items-center border" style={{ height: '31px' }}>
                                        <i className="ri-arrow-left-line me-1" />Back
                                    </Button>
                                </div>
                            </Col>

                            <Col md={12} className="mt-3 pt-3 border-top">
                                <div className="fw-semibold mb-2" style={{ fontSize: 13 }}>Select Draw Round:</div>
                                {loading && data ? (
                                    <div className="d-flex align-items-center gap-2 text-muted small fw-bold">
                                        <Spinner size="sm" color="success" /> Switching Scheme...
                                    </div>
                                ) : (
                                    <div className="d-flex flex-wrap gap-2">
                                        {drawNumbers.map(dn => {
                                            const paidInDraw = (data?.tickets ?? []).filter(t => t.draw_payments?.[dn] === "paid").length;
                                            return (
                                                <button key={dn} onClick={() => setSelectedDraw(dn)}
                                                    style={{
                                                        background: selectedDraw === dn ? "#cc0000" : "#f3f4f6",
                                                        color: selectedDraw === dn ? "#fff" : "#374151",
                                                        border: "none", borderRadius: 6, padding: "6px 14px",
                                                        fontWeight: 700, fontSize: 13, cursor: "pointer", position: "relative"
                                                    }}>
                                                    Draw {dn}
                                                    {paidInDraw > 0 && (
                                                        <span style={{
                                                            position: "absolute", top: -6, right: -6, background: "#16a34a", color: "#fff",
                                                            borderRadius: "50%", width: 18, height: 18, fontSize: 9, display: "flex",
                                                            alignItems: "center", justifyContent: "center", fontWeight: 800
                                                        }}>{paidInDraw}</span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </Col>
                        </Row>
                    </CardBody>
                </Card>

                {/* Preview Section */}
                {!data || loading ? (
                    <Card className="border-0 shadow-sm"><CardBody className="text-center py-5"><Spinner color="success" style={{ width: "2.5rem", height: "2.5rem" }} /></CardBody></Card>
                ) : filteredTickets.length === 0 ? (
                    <Card className="border-0 shadow-sm">
                        <CardBody className="text-center py-5">
                            <i className="ri-ticket-line d-block mb-3" style={{ fontSize: 48, opacity: 0.15 }} />
                            <h5 className="text-muted">No tickets found</h5>
                        </CardBody>
                    </Card>
                ) : (
                    <Card className="border-0 shadow-sm">
                        <CardBody>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <h6 className="fw-bold mb-0 text-primary"><i className="ri-eye-line me-2" />Preview — Draw {selectedDraw} Tickets</h6>
                                <small className="text-muted">Showing {filteredTickets.length} ticket(s)</small>
                            </div>

                            <div className="ticket-grid">
                                {filteredTickets.map((t) => {
                                    // ✅ Pass down the dynamic notice text
                                    const isPaid = t.draw_payments?.[selectedDraw] === "paid";
                                    return (
                                        <TicketCard
                                            key={t.id}
                                            ticket={t}
                                            sa={data.sub_agent}
                                            schemeName={data.scheme_name}
                                            selectedDraw={selectedDraw}
                                            sequenceNumber={t.sequenceNumber!}
                                            noticeText={getDynamicNotice(isPaid)}
                                            drawDate={data.draw_dates?.[selectedDraw]}
                                        />
                                    );
                                })}
                            </div>

                            <div className="text-center mt-4 pt-3 border-top">
                                <Button color="danger" size="lg" className="fw-bold px-5 shadow" onClick={handlePrint} disabled={filteredTickets.length === 0}>
                                    <i className="ri-printer-line me-2" /> Print All {filteredTickets.length} Tickets
                                </Button>
                            </div>
                        </CardBody>
                    </Card>
                )}
            </Container>
        </div>
    );
};

export default PrintTickets;
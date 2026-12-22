import React, { useEffect, useState, useCallback } from "react";
import {
    Spinner, Row, Col, Button, Badge, Input, Label,
    Card, CardBody, Table, FormGroup,
    Modal, ModalHeader, ModalBody, ModalFooter,
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { APIClient } from "../../helpers/api_helper";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const api = new APIClient();

/* ─────────────── Interfaces ─────────────── */
interface MngtOption { id: number; management_code: string; name: string; }

interface DrawRow {
    draw_number: number; installment_rate: number; ticket_count: number; total_amount: number;
    commission: number; deposit: number; pending: number; 
    payment_date: string | null; notes: string | null; nondh: string | null; user: string | null;
}

interface FMGroup {
    fm_id: number; fm_code: string; fm_name: string; total_tickets: number; total_deposit: number; total_pending: number;
    agents: {
        agent_id: number; agent_code: string; agent_name: string; total_tickets: number; total_deposit: number; total_pending: number;
        sub_agents: { sub_agent_id: number; sub_agent_code: string; sub_agent_name: string; ticket_count: number; deposit: number; pending: number; }[];
    }[];
}

interface CalcData {
    management: { id: number; management_code: string; name: string; phone: string; village: string; photo: string | null; commission?: number; };
    scheme_id: number; scheme_name: string; scheme_image: string | null; ticket_price: number; commission_rate: number;
    total_draws: number; draw_numbers: number[];
    draw_rows: DrawRow[];
    fm_groups: FMGroup[];
    grand_totals: { total_tickets: number; total_deposit: number; total_pending: number; total_commission: number; };
}

const fmt = (v: any) => isNaN(parseFloat(v ?? 0)) ? "0" : parseFloat(v ?? 0).toLocaleString("en-IN");
const num = (v: any) => isNaN(parseFloat(v ?? 0)) ? 0 : parseFloat(v ?? 0);

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */
const ManagementPaymentCalculation: React.FC = () => {
    const navigate = useNavigate();
    const { managementId } = useParams<{ managementId: string }>();

    const [data, setData] = useState<CalcData | null>(null);
    const [loading, setLoading] = useState(false);

    const [managements, setManagements] = useState<MngtOption[]>([]);
    const [selectedManagementId, setSelectedManagementId] = useState<number | null>(managementId ? Number(managementId) : null);
    
    const [schemes, setSchemes] = useState<any[]>([]);
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | null>(null);
    const [selectedDrawNumber, setSelectedDrawNumber] = useState<string>("");
    const [pageLoading, setPageLoading] = useState(true);

    const [commissionInput, setCommissionInput] = useState<string>("");
    const [kamisanValue, setKamisanValue] = useState<string>("0");

    // Payment Modal States
    const [payModal, setPayModal] = useState(false);
    const [payDraw, setPayDraw] = useState<number>(1);
    const [payAmount, setPayAmount] = useState<string>("");
    const [payNotes, setPayNotes] = useState<string>("");
    const [payNondh, setPayNondh] = useState<string>("");
    const [payLoading, setPayLoading] = useState(false);

    useEffect(() => {
        const fetchInitialConfig = async () => {
            try {
                const [schemesRes, mngtRes] = await Promise.all([ api.get("/api/admin/schemes"), api.get("/api/admin/managements") ]);
                const schemeList = schemesRes?.data?.data ?? schemesRes?.data ?? [];
                setSchemes(schemeList);
                if (schemeList.length > 0) setSelectedSchemeId(schemeList.find((s:any) => s.is_active)?.id ?? schemeList[0].id);

                const mngtList = mngtRes?.data?.data ?? mngtRes?.data ?? [];
                mngtList.sort((a: any, b: any) => String(a.management_code || '').localeCompare(String(b.management_code || ''), undefined, { numeric: true, sensitivity: 'base' }));
                setManagements(mngtList);
                if (mngtList.length > 0 && !selectedManagementId) setSelectedManagementId(mngtList[0].id);
            } catch { toast.error("Could not load configurations"); } finally { setPageLoading(false); }
        };
        fetchInitialConfig();
    }, []);

    const fetchData = useCallback(async () => {
        if (!selectedSchemeId || !selectedManagementId) { setData(null); return; }
        setLoading(true);
        try {
            const drawQuery = selectedDrawNumber ? `&draw_number=${selectedDrawNumber}` : "";
            const res: any = await api.get(`/api/admin/managements/payment-calculation/${selectedManagementId}?scheme_id=${selectedSchemeId}${drawQuery}`);
            const d: CalcData = res?.data?.data ?? res?.data;
            setData(d);

            const commValue = String(d.management?.commission || d.commission_rate || 0);
            setCommissionInput(commValue); setKamisanValue(commValue);
            
            const commValNum = parseFloat(commValue) || 0;
            if (d.draw_rows && d.draw_rows.length > 0) {
                const firstUnpaid = d.draw_rows.find(r => (r.ticket_count * commValNum) > r.deposit);
                setPayDraw(firstUnpaid ? firstUnpaid.draw_number : 0);
            } else if (d.draw_numbers.length > 0) {
                setPayDraw(d.draw_numbers[0]);
            }
        } catch { toast.error("Failed to load management payment data."); setData(null); } finally { setLoading(false); }
    }, [selectedManagementId, selectedSchemeId, selectedDrawNumber]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const commRate = commissionInput !== "" && !isNaN(parseFloat(commissionInput)) 
        ? parseFloat(commissionInput) 
        : num(data?.commission_rate);

    // Calculate live totals for the Audit Report based strictly on Commission
    const liveTotals = () => {
        if (!data) return null;
        let tickets = 0, commission = 0, deposit = 0, pending = 0;
        data.draw_rows.forEach(row => {
            const rowComm = row.ticket_count * commRate;
            tickets += row.ticket_count; 
            commission += rowComm;
            deposit += row.deposit; 
            pending += Math.max(0, rowComm - row.deposit);
        });
        return { tickets, commission, deposit, pending };
    };

    const handlePaymentSubmit = async () => {
        if (!payAmount || num(payAmount) <= 0) { toast.error("Valid amount required."); return; }
        setPayLoading(true);
        try {
            let amountToDistribute = num(payAmount);
            const paymentsToMake = [];

            if (payDraw === 0) {
                for (const r of data!.draw_rows) {
                    if (amountToDistribute <= 0) break;
                    const drawComm = r.ticket_count * commRate;
                    const pending = Math.max(0, drawComm - r.deposit);
                    if (pending > 0) {
                        const payForThis = Math.min(amountToDistribute, pending);
                        paymentsToMake.push({ draw_number: r.draw_number, amount: payForThis });
                        amountToDistribute -= payForThis;
                    }
                }
                if (amountToDistribute > 0) {
                    if (paymentsToMake.length > 0) paymentsToMake[paymentsToMake.length - 1].amount += amountToDistribute;
                    else if (data!.draw_rows.length > 0) paymentsToMake.push({ draw_number: 1, amount: amountToDistribute });
                }
            } else {
                paymentsToMake.push({ draw_number: payDraw, amount: amountToDistribute });
            }

            for (const p of paymentsToMake) {
                await api.create("/api/admin/managements/record-payment-calc", {
                    management_id: selectedManagementId, scheme_id: selectedSchemeId, draw_number: p.draw_number,
                    amount: p.amount, notes: payNotes, nondh: payNondh,
                });
            }

            toast.success("Commission payment recorded 🎉"); 
            setPayModal(false); setPayAmount(""); setPayNotes(""); setPayNondh("");
            await fetchData();
        } catch(err:any) { toast.error(err?.response?.data?.message || "Record failed."); } finally { setPayLoading(false); }
    };

    /* ════════════════ PRINT FUNCTION ════════════════ */
    const handlePrint = async (mode: 'print' | 'pdf' = 'print', isBlank: boolean = false) => {
        if (!data) return;
        const mgmt = data.management;
        
        let printSr = 0;
        let totalTableTickets = 0;

        const hierarchyRows = data.fm_groups
            .map(fm => ({
                ...fm,
                agents: fm.agents
                    .map(ag => ({
                        ...ag,
                        sub_agents: ag.sub_agents.filter(sa => {
                            const tCount = isBlank
                                ? (sa.ticket_count || (sa as any).base_ticket_count || 0)
                                : (sa.ticket_count || 0);
                            return tCount > 0;
                        })
                    }))
                    .filter(ag => ag.sub_agents.length > 0)
            }))
            .filter(fm => fm.agents.length > 0)
            .map((fm) => fm.agents.map((ag, j) => ag.sub_agents.map((sa, k) => {
            printSr++;
            const tCount = isBlank
                ? (sa.ticket_count || (sa as any).base_ticket_count || 0)
                : sa.ticket_count;
            totalTableTickets += tCount;
            const saComm = tCount * commRate;
            return `
            <tr>
                <td>${printSr}</td>
                <td style="text-align:left;">${j===0 && k===0 ? fm.fm_code + ' - ' + fm.fm_name : ''}</td>
                <td style="text-align:left;">${k===0 ? ag.agent_code + ' - ' + ag.agent_name : ''}</td>
                <td style="text-align:left;">${sa.sub_agent_code} - ${sa.sub_agent_name}</td>
                <td style="font-weight:bold;">${tCount}</td>
                <td style="font-weight:bold;color:#198754;">${isBlank ? '' : '₹' + fmt(saComm)}</td>
                <td></td>
                <td></td>
            </tr>`;
        }).join('')).join('')).join('');

        const schemeHeaderName = schemes.find(s => s.id === selectedSchemeId)?.scheme_name || "Scheme";
        const drawTitle = selectedDrawNumber ? `(Draw ${selectedDrawNumber})` : `(All Draws)`;
        
        const fullHtml = `<!DOCTYPE html><html><head>
        <title>Audit Report — ${mgmt.management_code}</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
        <style>
            @page{margin:6mm;} *{box-sizing:border-box;margin:0;padding:0;}
            body{font-family:'Noto Sans Gujarati',Arial,sans-serif;font-size:12px;color:#000;padding:6mm;}
            h2{text-align:center;font-size:20px;font-weight:900;margin-bottom:4px;}
            h3{text-align:center;font-size:16px;font-weight:700;margin-bottom:12px;text-decoration:underline;}
            table{width:100%;border-collapse:collapse;margin-bottom:15px;}
            td, th{border:1px solid #000;padding:6px 8px;text-align:center;}
        </style></head><body>
        
        <h2 style="font-size: 26px; font-weight: 900; text-decoration: underline; margin-bottom: 15px;">ઓફર - ${schemeHeaderName} <span style="font-size:18px; color:#d9534f; margin-left:10px;">${drawTitle}</span></h2>
        <h2>મેનેજમેન્ટ રિપોર્ટ: ${mgmt.management_code} - ${mgmt.name}</h2>

        <h3 style="margin-top:20px;">ફિલ્ડમાસ્ટર મુજબ એજન્ટ લિસ્ટ</h3>
        <table>
            <tr style="background:#ddd;">
                <th style="width:40px;">Sr</th>
                <th>ફિલ્ડ માસ્ટર</th>
                <th>મેઈન એજન્ટ</th>
                <th>સબ એજન્ટ</th>
                <th>ટિકિટ</th>
                <th>રકમ (Amount)</th>
                <th>Running Ticket</th>
                <th style="width:120px;">રકમ (Amount)</th>
            </tr>
            ${hierarchyRows}
            <tr style="background:#f0f0f0;">
                <td colspan="4" style="text-align:right; padding-right:15px; font-weight:bold; font-size:14px;">કુલ ટિકિટ (Total Tickets)</td>
                <td style="font-size:14px; font-weight:bold; color:#d9534f;">${totalTableTickets}</td>
                <td style="font-size:14px; font-weight:bold; color:#198754;">${isBlank ? '' : '₹' + fmt(totalTableTickets * commRate)}</td>
                <td></td>
                <td></td>
            </tr>
        </table>
        
        ${mode === 'print' ? `
        <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);};</script>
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
                iframe.style.right = '100vw';
                iframe.style.top = '100vh';
                iframe.style.width = '1200px';
                iframe.style.height = '100vh';
                document.body.appendChild(iframe);

                const win = iframe.contentWindow;
                if (!win) throw new Error("Iframe failed");
                
                let pdfHtml = fullHtml;
                pdfHtml = pdfHtml.replace('</style>', `
                    body { width: 210mm !important; margin: 0 auto !important; background: white; padding: 10mm !important; }
                </style>`);
                
                win.document.write(pdfHtml);
                win.document.close();

                await new Promise(r => setTimeout(r, 1500));

                const canvas = await html2canvas(win.document.body, { scale: 1.5, useCORS: true, logging: false });
                const doc = new jsPDF('p', 'mm', 'a4');
                const imgData = canvas.toDataURL('image/jpeg', 0.85);
                const pdfWidth = doc.internal.pageSize.getWidth();
                const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
                
                doc.save(`AuditReport-${mgmt.management_code}${isBlank ? '-Blank' : ''}.pdf`);
                document.body.removeChild(iframe);
                toast.update(toastId, { render: "PDF downloaded!", type: "success", isLoading: false, autoClose: 3000 });
            } catch (err) {
                console.error(err);
                toast.update(toastId, { render: "Error generating PDF", type: "error", isLoading: false, autoClose: 3000 });
            }
        }
    };

    if (pageLoading) return <div className="d-flex align-items-center justify-content-center vh-100"><Spinner color="success" /></div>;

    const mgmt = data?.management;
    const lTotal = liveTotals();
    const paidHistoryRows = data?.draw_rows.filter(r => r.deposit > 0) || [];

    return (
        <div className="bg-body-secondary" style={{ minHeight: "100vh", padding: "75px 6px 30px 6px" }}>
            <div style={{ maxWidth: "1800px", margin: "0 auto" }}>
                <Card className="border-0 shadow-sm rounded-4 bg-body">
                    <CardBody className="p-2 p-sm-3 p-md-4 p-lg-5">

                        {/* TOP HEADER & DROPDOWNS */}
                        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 bg-light p-3 rounded-4 shadow-sm border">
                            <div className="d-flex flex-wrap align-items-center gap-2 flex-grow-1">
                                <Button outline color="secondary" size="sm" onClick={() => navigate(-1)} className="fw-bold bg-white">← Back</Button>
                                
                                <div className="d-flex align-items-center gap-2 flex-wrap flex-sm-nowrap">
                                    <Label className="fw-bold small text-muted text-uppercase mb-0 text-nowrap">Management</Label>
                                    <Input type="select" value={selectedManagementId || ""} onChange={e => setSelectedManagementId(Number(e.target.value))} className="fw-bold border-0 shadow-sm bg-white" style={{ minWidth: "150px", flex: "1 1 auto" }}>
                                        {managements.map(m => <option key={m.id} value={m.id}>{m.name} ({m.management_code})</option>)}
                                    </Input>
                                </div>
                                <div className="d-flex align-items-center gap-2 flex-wrap flex-sm-nowrap border-start-0 border-sm-start ps-0 ps-sm-2">
                                    <Label className="fw-bold small text-muted text-uppercase mb-0 text-nowrap">Scheme</Label>
                                    <Input type="select" value={selectedSchemeId || ""} onChange={e => setSelectedSchemeId(Number(e.target.value))} className="fw-bold border-0 shadow-sm bg-white" style={{ minWidth: "130px", flex: "1 1 auto" }}>
                                        {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                    </Input>
                                </div>
                                <div className="d-flex align-items-center gap-2 flex-wrap flex-sm-nowrap border-start-0 border-sm-start ps-0 ps-sm-2">
                                    <Label className="fw-bold small text-muted text-uppercase mb-0 text-nowrap">Draw</Label>
                                    <Input type="select" value={selectedDrawNumber} onChange={e => setSelectedDrawNumber(e.target.value)} className="fw-bold border-0 shadow-sm bg-white" style={{ minWidth: "120px", flex: "1 1 auto" }}>
                                        <option value="">All Draws</option>
                                        {data?.draw_rows.map((r: any) => {
                                            const isPaid = (r.ticket_count * commRate) > 0 && r.deposit >= (r.ticket_count * commRate);
                                            return <option key={r.draw_number} value={r.draw_number}>
                                                Draw {r.draw_number} {isPaid ? '✅' : ''}
                                            </option>
                                        })}
                                    </Input>
                                </div>
                            </div>
                            <div className="d-flex flex-wrap gap-2 w-100 w-lg-auto justify-content-start justify-content-lg-end">
                                <Button color="success" onClick={() => setPayModal(true)} className="fw-bold shadow px-3 text-white">
                                    <i className="ri-money-rupee-circle-line me-1"></i> Pay Commission
                                </Button>
                                <Button outline color="danger" size="sm" onClick={() => handlePrint('pdf', false)} className="fw-bold bg-white shadow-sm border-danger">
                                    <i className="ri-file-pdf-line me-1"></i> PDF
                                </Button>
                                <Button outline color="primary" size="sm" onClick={() => handlePrint('print', false)} className="fw-bold bg-white shadow-sm border-primary">
                                    <i className="ri-printer-line me-1"></i> Print
                                </Button>
                                <Button outline color="danger" size="sm" onClick={() => handlePrint('pdf', true)} className="fw-bold bg-white shadow-sm border-danger">
                                    <i className="ri-file-pdf-line me-1"></i> Blank PDF
                                </Button>
                                <Button outline color="primary" size="sm" onClick={() => handlePrint('print', true)} className="fw-bold bg-white shadow-sm border-primary">
                                    <i className="ri-printer-line me-1"></i> Blank Print
                                </Button>
                            </div>
                        </div>

                        {!data || !mgmt || !lTotal ? (
                            <div className="text-center py-5 text-muted fw-bold"><h4>No Data Found</h4></div>
                        ) : (
                            <>
                                {/* AGENT BANNER */}
                                <div className="p-3 p-md-4 mb-4 border-0 rounded-4 shadow-sm d-flex justify-content-between align-items-center flex-wrap gap-3" style={{ background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)" }}>
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-primary bg-gradient text-white rounded-4 d-flex align-items-center justify-content-center fw-bolder fs-2 shadow flex-shrink-0" style={{ width: "65px", height: "65px" }}>
                                            {mgmt.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="fw-bolder mb-1 text-dark fs-4">{mgmt.management_code} <span className="text-primary">- {mgmt.name}</span></h3>
                                            <div className="text-muted fw-semibold fs-6 mt-1 d-flex flex-wrap gap-2 gap-sm-3">
                                                <span><i className="ri-phone-line me-1"></i> {mgmt.phone || "—"}</span>
                                                <span><i className="ri-map-pin-line me-1"></i> {mgmt.village || "—"}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white p-3 rounded-4 shadow-sm border d-flex align-items-center gap-3">
                                        <div className="bg-light rounded-circle d-flex align-items-center justify-content-center text-primary flex-shrink-0" style={{ width: "40px", height: "40px" }}>
                                            <i className="ri-percent-line fs-4"></i>
                                        </div>
                                        <div>
                                            <Label className="fw-bold mb-0 text-muted small text-uppercase text-nowrap">Commission Rate</Label>
                                            <div className="d-flex align-items-center">
                                                <span className="fs-4 fw-bolder text-dark me-1">₹</span>
                                                <span className="fw-bolder fs-5 text-dark">{fmt(commRate)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* AUDIT GRID */}
                                <h5 className="fw-bolder mb-3 text-dark d-flex align-items-center">
                                    <div className="bg-primary rounded me-2" style={{ width: "4px", height: "20px" }}></div>
                                    Audit Report Overview
                                </h5>
                                <Row className="g-3 mb-4">
                                    <Col xs={12} sm={6} md={3}>
                                        <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm h-100 d-flex flex-column justify-content-center position-relative overflow-hidden">
                                            <div className="position-absolute top-0 end-0 p-3 opacity-25">
                                                <i className="ri-ticket-2-line" style={{ fontSize: "50px", color: "#0d6efd" }}></i>
                                            </div>
                                            <div className="text-muted fw-bold small text-uppercase mb-1">Total Tickets</div>
                                            <h2 className="fw-bolder text-dark mb-0">{lTotal.tickets}</h2>
                                        </div>
                                    </Col>
                                    <Col xs={12} sm={6} md={3}>
                                        <div className="bg-white border rounded-4 p-3 p-md-4 shadow-sm h-100 d-flex flex-column justify-content-center position-relative overflow-hidden">
                                            <div className="position-absolute top-0 end-0 p-3 opacity-25">
                                                <i className="ri-wallet-3-line" style={{ fontSize: "50px", color: "#6610f2" }}></i>
                                            </div>
                                            <div className="text-muted fw-bold small text-uppercase mb-1">Total Commission</div>
                                            <h2 className="fw-bolder mb-0" style={{ color: "#6610f2" }}>₹{fmt(lTotal.commission)}</h2>
                                            <div className="small fw-semibold text-muted mt-1">@ ₹{fmt(commRate)} / ticket</div>
                                        </div>
                                    </Col>
                                    <Col xs={12} sm={6} md={3}>
                                        <div className="bg-success-subtle border border-success border-opacity-25 rounded-4 p-3 p-md-4 shadow-sm h-100 d-flex flex-column justify-content-center position-relative overflow-hidden">
                                            <div className="position-absolute top-0 end-0 p-3 opacity-25">
                                                <i className="ri-checkbox-circle-line" style={{ fontSize: "50px", color: "#198754" }}></i>
                                            </div>
                                            <div className="text-success fw-bold small text-uppercase mb-1">Commission Paid</div>
                                            <h2 className="fw-bolder text-success mb-0">₹{fmt(lTotal.deposit)}</h2>
                                        </div>
                                    </Col>
                                    <Col xs={12} sm={6} md={3}>
                                        <div className="bg-danger-subtle border border-danger border-opacity-25 rounded-4 p-3 p-md-4 shadow-sm h-100 d-flex flex-column justify-content-center position-relative overflow-hidden">
                                            <div className="position-absolute top-0 end-0 p-3 opacity-25">
                                                <i className="ri-error-warning-line" style={{ fontSize: "50px", color: "#dc3545" }}></i>
                                            </div>
                                            <div className="text-danger fw-bold small text-uppercase mb-1">Pending Commission</div>
                                            <h2 className="fw-bolder text-danger mb-0">₹{fmt(lTotal.pending)}</h2>
                                        </div>
                                    </Col>
                                </Row>

                                {/* HIERARCHY TABLE */}
                                <h5 className="fw-bolder mb-3 text-dark d-flex align-items-center">
                                    <div className="bg-primary rounded me-2" style={{ width: "4px", height: "20px" }}></div>
                                    Sub Agent Hierarchy
                                </h5>
                                <div className="table-responsive shadow-sm rounded-4 border bg-white mb-5" style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                                    <Table hover className="align-middle text-center mb-0" style={{ fontSize: "14px", minWidth: "720px", whiteSpace: "nowrap" }}>
                                        <thead className="bg-light text-muted" style={{ borderBottom: "2px solid #dee2e6" }}>
                                            <tr>
                                                <th className="py-3 fw-bold text-uppercase" style={{width:"60px"}}>Sr</th>
                                                <th className="py-3 fw-bold text-uppercase text-start ps-4">Field Master</th>
                                                <th className="py-3 fw-bold text-uppercase text-start ps-4">Main Agent</th>
                                                <th className="py-3 fw-bold text-uppercase text-start ps-4">Sub Agent</th>
                                                <th className="py-3 fw-bold text-uppercase">Tickets</th>
                                                <th className="py-3 fw-bold text-uppercase text-end pe-5">Commission</th>
                                            </tr>
                                        </thead>
                                        <tbody className="border-top-0">
                                            {data.fm_groups.length === 0 ? <tr><td colSpan={6} className="p-5 text-muted fw-medium fs-5">No agents found.</td></tr> : (() => {
                                                let sr = 0;
                                                const activeFmGroups = data.fm_groups
                                                    .map(fm => ({
                                                        ...fm,
                                                        agents: fm.agents
                                                            .map(ag => ({
                                                                ...ag,
                                                                sub_agents: ag.sub_agents.filter(sa => (sa.ticket_count || 0) > 0)
                                                            }))
                                                            .filter(ag => ag.sub_agents.length > 0)
                                                    }))
                                                    .filter(fm => fm.agents.length > 0);

                                                if (activeFmGroups.length === 0) {
                                                    return <tr><td colSpan={6} className="p-5 text-muted fw-medium fs-5">No agents with tickets &gt; 0 found.</td></tr>;
                                                }

                                                return activeFmGroups.flatMap((fm, fmIdx) => {
                                                    const fmRows = fm.agents.flatMap((ag, agIdx) => {
                                                        const agRows = ag.sub_agents.map((sa, saIdx) => {
                                                            sr++;
                                                            const saCommission = (sa.ticket_count || 0) * commRate;
                                                            return (
                                                                <tr key={`sa-${sa.sub_agent_id}`} style={{ borderBottom: "1px solid #f0f0f0" }}>
                                                                    <td className="fw-bold text-muted">{sr}</td>
                                                                    <td className="text-start ps-4 fw-semibold text-dark">
                                                                        {agIdx === 0 && saIdx === 0 ? (
                                                                            <div className="d-flex align-items-center">
                                                                                <Badge color="light" className="border text-primary me-2 px-2 py-1 shadow-sm">{fm.fm_code}</Badge>
                                                                                {fm.fm_name}
                                                                            </div>
                                                                        ) : ""}
                                                                    </td>
                                                                    <td className="text-start ps-4 fw-semibold text-dark">
                                                                        {saIdx === 0 ? (
                                                                            <div className="d-flex align-items-center">
                                                                                <Badge color="light" className="border text-primary me-2 px-2 py-1 shadow-sm">{ag.agent_code}</Badge>
                                                                                {ag.agent_name}
                                                                            </div>
                                                                        ) : ""}
                                                                    </td>
                                                                    <td className="text-start ps-4">
                                                                        <div className="d-flex align-items-center">
                                                                            <Badge color="light" className="border text-dark me-2 px-2 py-1 shadow-sm opacity-75">{sa.sub_agent_code}</Badge>
                                                                            <span className="fw-semibold text-secondary">{sa.sub_agent_name}</span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="fw-semibold text-secondary">{sa.ticket_count || 0} <span className="text-muted small px-1">× ₹{commRate}</span> = </td>
                                                                    <td className="text-dark fw-bold fs-6 text-end pe-5">₹{fmt(saCommission)}</td>
                                                                </tr>
                                                            );
                                                        });
                                                        
                                                        const totalAgentCommission = (ag.total_tickets || 0) * commRate;
                                                        agRows.push(
                                                            <tr key={`ag-tot-${ag.agent_id}`} className="bg-light" style={{ borderBottom: "2px solid #dee2e6" }}>
                                                                <td colSpan={4} className="text-end pe-4 fw-bolder text-muted text-uppercase small">Agent Total</td>
                                                                <td className="fw-bolder text-primary fs-5">{ag.total_tickets}</td>
                                                                <td className="fw-bolder text-dark fs-5 text-end pe-5">₹{fmt(totalAgentCommission)}</td>
                                                            </tr>
                                                        );
                                                        return agRows;
                                                    });
                                                    
                                                    const totalFmCommission = (fm.total_tickets || 0) * commRate;
                                                    fmRows.push(
                                                        <tr key={`fm-tot-${fm.fm_id}`} style={{ background: "#e2e8f0", borderBottom: "2px solid #94a3b8" }}>
                                                            <td colSpan={4} className="text-end pe-4 fw-bolder text-dark text-uppercase">Field Master Total ({fm.fm_code})</td>
                                                            <td className="fw-bolder text-primary fs-5">{fm.total_tickets}</td>
                                                            <td className="fw-bolder text-dark fs-5 text-end pe-5">₹{fmt(totalFmCommission)}</td>
                                                        </tr>
                                                    );
                                                    return fmRows;
                                                });
                                            })()}
                                        </tbody>
                                        {/* 🔥 DYNAMIC GRAND TOTAL FOOTER IN UI 🔥 */}
                                        {data.fm_groups.length > 0 && (() => {
                                            const totalTickets = data.fm_groups.reduce((acc, fm) => acc + (fm.total_tickets || 0), 0);
                                            const totalCommission = totalTickets * commRate;
                                            return (
                                                <tfoot style={{ background: "#1e293b", borderTop: "2px solid #000" }}>
                                                    <tr>
                                                        <td colSpan={4} className="text-end pe-4 fw-bolder fs-5 text-white text-uppercase">Grand Total</td>
                                                        <td className="fw-bolder fs-4" style={{ color: "#38bdf8" }}>{totalTickets}</td>
                                                        <td className="fw-bolder fs-4 text-end pe-5" style={{ color: "#34d399" }}>₹{fmt(totalCommission)}</td>
                                                    </tr>
                                                </tfoot>
                                            );
                                        })()}
                                    </Table>
                                </div>

                                {/* PAYMENT HISTORY TABLE */}
                                <h5 className="fw-bolder mb-3 text-dark d-flex align-items-center">
                                    <div className="bg-primary rounded me-2" style={{ width: "4px", height: "20px" }}></div>
                                    Payment History
                                </h5>
                                <div className="table-responsive shadow-sm rounded-4 border bg-white mb-5" style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
                                    <Table hover className="align-middle text-center mb-0" style={{ fontSize: "14px", minWidth: "600px", whiteSpace: "nowrap" }}>
                                        <thead className="bg-light text-muted" style={{ borderBottom: "2px solid #dee2e6" }}>
                                            <tr>
                                                <th className="py-3 fw-bold text-uppercase" style={{width:"60px"}}>Sr</th>
                                                <th className="py-3 fw-bold text-uppercase">Draw</th>
                                                <th className="py-3 fw-bold text-uppercase">Paid Amount</th>
                                                <th className="py-3 fw-bold text-uppercase">Date</th>
                                                <th className="py-3 fw-bold text-uppercase">User</th>
                                                <th className="py-3 fw-bold text-uppercase text-start ps-4">Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody className="border-top-0">
                                            {paidHistoryRows.length === 0 ? (
                                                <tr><td colSpan={6} className="p-5 text-muted fw-medium fs-5">No payment history found yet.</td></tr>
                                            ) : (
                                                paidHistoryRows.map((row, index) => (
                                                    <tr key={row.draw_number} style={{ borderBottom: "1px solid #f0f0f0" }}>
                                                        <td className="fw-bold text-muted">{index + 1}</td>
                                                        <td className="fw-bold text-dark">Draw {row.draw_number}</td>
                                                        <td><Badge color="success" className="px-3 py-2 fs-6 shadow-sm border border-success bg-success-subtle text-success fw-bolder rounded-pill">₹{fmt(row.deposit)}</Badge></td>
                                                        <td className="fw-medium text-secondary">{row.payment_date ? new Date(row.payment_date).toLocaleDateString('en-IN') : '—'}</td>
                                                        <td><Badge color="info" className="px-2 py-1 fw-medium">{row.user || '—'}</Badge></td>
                                                        <td className="text-start ps-4 text-secondary">
                                                            {row.notes && <div className="mb-1"><Badge color="light" className="text-dark border me-2">Note</Badge> {row.notes}</div>}
                                                            {row.nondh && <div><Badge color="light" className="text-dark border me-2">Nondh</Badge> {row.nondh}</div>}
                                                            {!row.notes && !row.nondh && '—'}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </Table>
                                </div>

                            </>
                        )}
                    </CardBody>
                </Card>
            </div>

            {/* RECORD PAYMENT MODAL */}
            <Modal isOpen={payModal} toggle={() => setPayModal(false)} centered size="md" contentClassName="border-0 shadow-lg rounded-4 overflow-hidden">
                <ModalHeader toggle={() => setPayModal(false)} className="bg-body-tertiary border-bottom-0 pt-4 px-5">
                    <span className="fw-bold fs-5">Record Commission Payment</span>
                </ModalHeader>
                <ModalBody className="p-4 p-md-5 bg-body-tertiary">
                    <Row className="g-4">
                        <Col xs={12}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Draw Number</Label>
                                <Input type="select" value={payDraw} onChange={e => setPayDraw(Number(e.target.value))} className="shadow-none border-secondary-subtle form-control-lg bg-body fw-bold">
                                    <option value={0}>All Draws (Auto Distribute)</option>
                                    {data?.draw_rows.map(r => {
                                        const drawComm = r.ticket_count * commRate;
                                        const isPaid = drawComm > 0 && r.deposit >= drawComm;
                                        const isPartial = r.deposit > 0 && r.deposit < drawComm;
                                        return (
                                            <option key={r.draw_number} value={r.draw_number} disabled={isPaid} className={isPaid ? "text-success bg-success-subtle" : ""}>
                                                Draw {r.draw_number} {isPaid ? '✅ (Paid)' : isPartial ? '⚠️ (Partial)' : ''}
                                            </option>
                                        );
                                    })}
                                </Input>
                            </FormGroup>
                        </Col>
                        
                        {/* 🔥 DYNAMIC TOTAL COMMISSION DISPLAY 🔥 */}
                        {(() => {
                            let displayComm = 0;
                            if (payDraw === 0) {
                                displayComm = data?.draw_rows.reduce((acc, r) => acc + Math.max(0, (r.ticket_count * commRate) - r.deposit), 0) || 0;
                            } else {
                                const selectedDrawRow = data?.draw_rows.find(r => r.draw_number === payDraw);
                                displayComm = selectedDrawRow ? Math.max(0, (selectedDrawRow.ticket_count * commRate) - selectedDrawRow.deposit) : 0;
                            }
                            return (
                                <Col xs={12}>
                                    <div className="p-3 bg-primary-subtle text-primary border border-primary-subtle rounded-3 d-flex justify-content-between align-items-center">
                                        <span className="fw-bold">{payDraw === 0 ? "Pending Commission (All Draws):" : `Pending Commission (Draw ${payDraw}):`}</span>
                                        <span className="fs-5 fw-bolder">₹ {fmt(displayComm)}</span>
                                    </div>
                                </Col>
                            );
                        })()}

                        <Col xs={12}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Commission Paid Amount <span className="text-danger">*</span></Label>
                                <Input type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} className="shadow-none border-success form-control-lg bg-success-subtle fw-bold text-success text-center fs-4 py-3" placeholder="₹ 0" />
                            </FormGroup>
                        </Col>
                        <Col xs={12}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Note</Label>
                                <Input type="text" value={payNotes} onChange={e => setPayNotes(e.target.value)} className="shadow-none border-secondary-subtle bg-body" placeholder="Optional note" />
                            </FormGroup>
                        </Col>
                        <Col xs={12}>
                            <FormGroup className="mb-0">
                                <Label className="fw-bold text-body-secondary small text-uppercase">Nondh</Label>
                                <Input type="text" value={payNondh} onChange={e => setPayNondh(e.target.value)} className="shadow-none border-secondary-subtle bg-body" placeholder="Optional nondh" />
                            </FormGroup>
                        </Col>
                    </Row>
                </ModalBody>
                <ModalFooter className="bg-body-tertiary border-top-0 pt-3 pb-4 px-5 justify-content-between">
                    <Button outline color="secondary" className="fw-medium px-4 bg-body border-secondary-subtle" onClick={() => setPayModal(false)}>Cancel</Button>
                    <Button color="success" className="fw-bold px-5 shadow-sm rounded-3" onClick={handlePaymentSubmit} disabled={payLoading}>
                        {payLoading ? <Spinner size="sm" /> : "Submit Payment"}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};
export default ManagementPaymentCalculation;
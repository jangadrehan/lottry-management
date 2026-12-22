import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card, CardBody, Container, Table, Spinner,
    Button, Input, Label, Row, Col, Progress
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const api = new APIClient();

export interface Scheme { id: number; scheme_name: string; total_draws: number; }

interface DepositEntry {
    id: number;
    draw_number: number | string;
    user: string;
    ticket_count: number;
    total_amount: number;
    commission: number;
    advance_balance: number;
    net_total: number;
    deposit: number;
    remaining: number;
    payment_date: string | null;
    nondh: string;
}

interface SubAgentDeposit {
    id: number;
    fm_code: string;
    fm_name: string;
    agent_code: string;
    agent_name: string;
    sub_agent_code: string;
    sub_agent_name: string;
    total_tickets: number;
    entries: DepositEntry[];
    grand_deposit: number;
    grand_remaining: number;
}

const num = (v: any): number => Number(v) || 0;
const fmt = (v: any): string => parseFloat(v ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });



const parseDrawLabel = (label: string | number): number[] => {
    const s = String(label);
    if (s === "All" || s === "0") return [];
    return s.split(",").map(p => Number(p.trim())).filter(n => !isNaN(n) && n > 0);
};

const DrawDepositReport: React.FC = () => {
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [schemesLoading, setSchemesLoading] = useState(true);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [reportData, setReportData] = useState<SubAgentDeposit[]>([]);
    const [drawOptions, setDrawOptions] = useState<number[]>([]);
    const [progress, setProgress] = useState({ current: 0, total: 0 });
    const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
    const [filters, setFilters] = useState({ scheme_id: "", draw_number: "all", search_term: "" });

    useEffect(() => {
        api.get("/api/admin/schemes", { params: { per_page: 1000 } })
            .then((res: any) => {
                const data = res?.data?.data ?? res?.data ?? [];
                setSchemes(data);
                if (data.length > 0) {
                    setFilters(p => ({ ...p, scheme_id: String(data[0].id) }));
                    setDrawOptions(Array.from({ length: data[0].total_draws }, (_, i) => i + 1));
                }
            }).catch(() => toast.error("Failed to load schemes"))
            .finally(() => setSchemesLoading(false));
    }, []);

    const handleSchemeChange = (e: any) => {
        const id = e.target.value;
        const active = schemes.find(s => String(s.id) === id);
        setFilters({ ...filters, scheme_id: id, draw_number: "all" });
        setDrawOptions(Array.from({ length: active?.total_draws || 0 }, (_, i) => i + 1));
        setSearched(false);
    };

    const toggleRow = (id: number) => {
        setExpandedRows(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
    };

    const handleSearch = useCallback(async () => {
        if (!filters.scheme_id) return toast.error("Select a Scheme");
        setLoading(true); setReportData([]); setExpandedRows(new Set());

        try {
            // Single batch API call — fetches ALL sub-agents data at once
            const res: any = await api.get('/api/admin/subscriptions/deposit-report-batch', {
                params: { scheme_id: filters.scheme_id }
            });

            const batchData = res?.data?.data || res?.data || {};
            const subAgentsData: any[] = batchData?.sub_agents || [];

            if (subAgentsData.length === 0) {
                toast.info("No deposit records found.");
                setReportData([]); setSearched(true);
                return;
            }

            const results: SubAgentDeposit[] = subAgentsData.map((sa: any) => {
                const entries: DepositEntry[] = (sa.entries || [])
                    .filter((e: any) => num(e.total_amount) > 0 || num(e.deposit) > 0)
                    .map((e: any) => ({
                        id: e.id || 0,
                        draw_number: e.draw_number ?? "Bulk",
                        user: e.user || sa.sub_agent_name || "-",
                        ticket_count: num(e.ticket_count),
                        total_amount: num(e.total_amount),
                        commission: num(e.commission),
                        advance_balance: num(e.advance_balance),
                        net_total: num(e.net_total),
                        deposit: num(e.deposit),
                        remaining: num(e.remaining),
                        payment_date: e.payment_date || null,
                        nondh: e.nondh || "",
                    }));

                return {
                    id: num(sa.id),
                    fm_code: sa.fm_code || "-",
                    fm_name: sa.fm_name || "-",
                    agent_code: sa.agent_code || "-",
                    agent_name: sa.agent_name || "-",
                    sub_agent_code: sa.sub_agent_code || "-",
                    sub_agent_name: sa.sub_agent_name || "-",
                    total_tickets: num(sa.total_tickets),
                    entries,
                    grand_deposit: num(sa.grand_deposit),
                    grand_remaining: num(sa.grand_remaining),
                } as SubAgentDeposit;
            }).filter((sa: SubAgentDeposit) => sa.entries.length > 0);

            if (results.length === 0) toast.info("No deposit records found.");
            setReportData(results); setSearched(true);
        } catch (err: any) {
            console.error(err); toast.error("Failed to fetch deposit report.");
        } finally { setLoading(false); setProgress({ current: 0, total: 0 }); }
    }, [filters.scheme_id]);

    const filteredData = useMemo(() => {
        const term = filters.search_term.toLowerCase().trim();
        if (!term) return reportData;
        return reportData.filter(r =>
            r.fm_code.toLowerCase().includes(term) ||
            r.fm_name.toLowerCase().includes(term) ||
            r.agent_code.toLowerCase().includes(term) ||
            r.agent_name.toLowerCase().includes(term) ||
            r.sub_agent_code.toLowerCase().includes(term) ||
            r.sub_agent_name.toLowerCase().includes(term)
        );
    }, [reportData, filters.search_term]);

    const groupedByAgent = useMemo(() => {
        const groups: { agent_code: string; agent_name: string; subAgents: SubAgentDeposit[] }[] = [];
        const map = new Map<string, SubAgentDeposit[]>();
        filteredData.forEach(r => { if (!map.has(r.agent_code)) map.set(r.agent_code, []); map.get(r.agent_code)!.push(r); });
        map.forEach((subs, code) => groups.push({ agent_code: code, agent_name: subs[0]?.agent_name || "-", subAgents: subs }));
        return groups;
    }, [filteredData]);

    const getVisibleEntries = (sa: SubAgentDeposit) => {
        if (filters.draw_number === "all") return sa.entries;
        const selDraw = Number(filters.draw_number);
        return sa.entries.filter(e => {
            const draws = parseDrawLabel(e.draw_number);
            if (draws.length === 0) return false;
            return draws.includes(selDraw);
        });
    };

    const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
    const isAllDraws = filters.draw_number === "all";
    const drawLabel = isAllDraws ? "All Gift Rounds" : `Gift Round ${filters.draw_number}`;
    const fmSearch = filters.search_term.trim();
    const fmInfo = fmSearch && filteredData.length > 0 ? `${filteredData[0].fm_code} - ${filteredData[0].fm_name}` : "";

    const exportToExcel = () => {
        const rows: any[] = [];
        let sr = 0;
        filteredData.forEach(sa => {
            const vis = getVisibleEntries(sa);
            if (vis.length === 0 && !isAllDraws) return;
            sr++;
            rows.push({ "Sr": sr, "FM": sa.fm_code, "Main Agent": `${sa.agent_code} - ${sa.agent_name}`,
                "Sub Agent": `${sa.sub_agent_code} - ${sa.sub_agent_name}`, "Tickets": sa.total_tickets,
                "Total Deposit": isAllDraws ? sa.grand_deposit : vis.reduce((s, e) => s + e.deposit, 0),
                "Remaining": isAllDraws ? sa.grand_remaining : (vis.length > 0 ? vis[vis.length - 1].remaining : 0) });
            vis.forEach(e => {
                rows.push({ "Sr": "", "FM": "", "Main Agent": "", "Sub Agent": `  Draw ${e.draw_number}`,
                    "Tickets": e.ticket_count, "Total Deposit": e.deposit, "Remaining": e.remaining,
                    "Date": e.payment_date ? new Date(e.payment_date).toLocaleDateString("en-IN") : "" });
            });
        });
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Deposits");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), `Deposit_Report_${drawLabel}.xlsx`);
        toast.success("Excel exported");
    };

        const buildPrintPdfHtml = () => {
        let tableHtml = "";
        let globalSr = 0;
        let totalTickets = 0;
        let totalDeposit = 0;
        let totalRemaining = 0;

        groupedByAgent.forEach((group) => {
            let hasVisibleSub = false;
            let groupHtml = "";
            group.subAgents.forEach(sa => {
                const vis = isAllDraws ? sa.entries : sa.entries.filter(e => String(e.draw_number) === String(filters.draw_number));
                if (vis.length === 0 && !isAllDraws) return;
                hasVisibleSub = true;
                
                globalSr++;
                const dep = isAllDraws ? sa.grand_deposit : vis.reduce((s, e) => s + e.deposit, 0);
                const rem = isAllDraws ? sa.grand_remaining : (vis.length > 0 ? vis[vis.length - 1].remaining : 0);
                
                totalTickets += sa.total_tickets;
                totalDeposit += dep;
                totalRemaining += Math.max(0, rem);

                groupHtml += `<tr>
                    <td>${globalSr}</td>
                    <td style="text-align:left;">${sa.fm_code}</td>
                    <td style="text-align:left;">${sa.sub_agent_code}${sa.sub_agent_name !== "-" ? " - " + sa.sub_agent_name : ""}</td>
                    <td style="font-weight:bold;">${sa.total_tickets}</td>
                    <td style="color:#15803d; font-weight:bold;">₹${fmt(dep)}</td>
                    <td style="color:#b91c1c; font-weight:bold;">₹${fmt(Math.max(0, rem))}</td>
                </tr>`;
            });

            tableHtml += `<tr style="background-color:#e0f2fe; color:#0369a1; font-weight:bold;">
                <td colspan="6" style="text-align:left; padding: 6px;">
                    Main Agent: ${group.agent_code} — ${group.agent_name}
                </td>
            </tr>`;
            tableHtml += groupHtml;
        });

        tableHtml += `<tr style="font-weight:bold; background-color:#f3f4f6;">
            <td colspan="3" style="text-align:right; padding-right:10px;">કુલ ટિકિટ (Total Tickets)</td>
            <td style="font-weight:bold;">${totalTickets}</td>
            <td style="color:#15803d; font-weight:bold;">₹${fmt(totalDeposit)}</td>
            <td style="color:#b91c1c; font-weight:bold;">₹${fmt(totalRemaining)}</td>
        </tr>`;

        return `<html><head><title>Report</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 8px; padding: 10px; }
                h2 { text-align: center; margin: 3px 0; font-size: 12px; }
                h3 { text-align: center; margin: 3px 0; font-size: 11px; }
                h4 { text-align: center; margin: 3px 0; font-size: 10px; }
                table { width: 100%; border-collapse: collapse; text-align: center; margin-top: 10px; }
                th, td { border: 1px solid #999; padding: 3px 4px; font-size: 8px; }
                th { background-color: #f3f4f6; font-weight: bold; }
                tr:nth-child(even) { background-color: #fafafa; }
                @media print { 
                    body { padding: 0; }
                    @page { margin: 10mm; }
                }
            </style></head><body>
            <h2>ઓફર - ${activeScheme?.scheme_name || filters.scheme_id} <span style="color:#888;">(${drawLabel})</span></h2>
            ${fmInfo ? `<h3>ફિલ્ડ માસ્ટર રિપોર્ટ: ${fmInfo}</h3>` : ""}
            <h4>મેઈન એજન્ટ / સબ એજન્ટ — Report</h4>
            <table>
                <thead><tr>
                    <th>Sr</th>
                    <th style="text-align:left;">FM Code</th>
                    <th style="text-align:left;">સબ એજન્ટ (Sub Agent)</th>
                    <th>ટિકિટ (Tickets)</th><th>રકમ (Amount)</th><th>બાકી રકમ (Remaining)</th>
                </tr></thead>
                <tbody>${tableHtml}</tbody>
            </table>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},300);};</script>
            </body></html>`;
    };

    const exportToPDF = async () => {
        const toastId = toast.loading("Generating PDF... Please wait.");
        const iframe = document.createElement("iframe");
        iframe.style.cssText = "position:fixed;left:-9999px;width:800px;height:auto;";
        document.body.appendChild(iframe);
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!iframeDoc) { document.body.removeChild(iframe); return toast.error("PDF error"); }

        try {
            const pdf = new jsPDF("p", "mm", "a4");
            const pageW = pdf.internal.pageSize.getWidth();
            const margin = 10;
            const pdfW = pageW - margin * 2;
            const ROWS_PER_PAGE = 30;

            const printRows: any[] = [];
            groupedByAgent.forEach(group => {
                printRows.push({ type: 'header', group });
                group.subAgents.forEach(sa => {
                    const vis = isAllDraws ? sa.entries : sa.entries.filter(e => String(e.draw_number) === String(filters.draw_number));
                    if (vis.length > 0 || isAllDraws) printRows.push({ type: 'data', sa, vis });
                });
            });

            const totalChunks = Math.ceil(printRows.length / ROWS_PER_PAGE) || 1;
            let globalSr = 0;
            let totalTickets = 0;
            let totalDeposit = 0;
            let totalRemaining = 0;

            for (let i = 0; i < totalChunks; i++) {
                const chunk = printRows.slice(i * ROWS_PER_PAGE, (i + 1) * ROWS_PER_PAGE);
                let tableHtml = "";

                chunk.forEach((row) => {
                    if (row.type === 'header') {
                        tableHtml += `<tr style="background-color:#e0f2fe; color:#0369a1; font-weight:bold;">
                            <td colspan="6" style="text-align:left; padding: 6px;">
                                Main Agent: ${row.group.agent_code} — ${row.group.agent_name}
                            </td>
                        </tr>`;
                    } else {
                        const { sa, vis } = row;
                        globalSr++;
                        const dep = isAllDraws ? sa.grand_deposit : vis.reduce((s: number, e: any) => s + e.deposit, 0);
                        const rem = isAllDraws ? sa.grand_remaining : (vis.length > 0 ? vis[vis.length - 1].remaining : 0);
                        
                        totalTickets += sa.total_tickets;
                        totalDeposit += dep;
                        totalRemaining += Math.max(0, rem);

                        tableHtml += `<tr>
                            <td>${globalSr}</td>
                            <td style="text-align:left;">${sa.fm_code}</td>
                            <td style="text-align:left;">${sa.sub_agent_code}${sa.sub_agent_name !== "-" ? " - " + sa.sub_agent_name : ""}</td>
                            <td style="font-weight:bold;">${sa.total_tickets}</td>
                            <td style="color:#15803d; font-weight:bold;">₹${fmt(dep)}</td>
                            <td style="color:#b91c1c; font-weight:bold;">₹${fmt(Math.max(0, rem))}</td>
                        </tr>`;
                    }
                });

                if (i === totalChunks - 1) {
                    tableHtml += `<tr style="font-weight:bold; background-color:#f3f4f6;">
                        <td colspan="3" style="text-align:right; padding-right:10px;">કુલ ટિકિટ (Total Tickets)</td>
                        <td style="font-weight:bold;">${totalTickets}</td>
                        <td style="color:#15803d; font-weight:bold;">₹${fmt(totalDeposit)}</td>
                        <td style="color:#b91c1c; font-weight:bold;">₹${fmt(totalRemaining)}</td>
                    </tr>`;
                }

                const htmlContent = `<html><head>
                    <style>
                        body { font-family: Arial, sans-serif; font-size: 11px; padding: 20px; }
                        h2, h3, h4 { text-align: center; margin: 5px 0; }
                        table { width: 100%; border-collapse: collapse; text-align: center; margin-top: 10px; }
                        th, td { border: 1px solid #999; padding: 6px 8px; }
                        th { background-color: #f3f4f6; font-weight: bold; }
                        tr:nth-child(even) { background-color: #fafafa; }
                    </style></head><body>
                    <h2>ઓફર - ${activeScheme?.scheme_name || filters.scheme_id} <span style="color:#888;">(${drawLabel})</span></h2>
                    ${fmInfo ? `<h3>ફિલ્ડ માસ્ટર રિપોર્ટ: ${fmInfo}</h3>` : ""}
                    <h4>મેઈન એજન્ટ / સબ એજન્ટ — Report (Page ${i + 1}/${totalChunks})</h4>
                    <table>
                        <thead><tr>
                            <th>Sr</th>
                            <th style="text-align:left;">FM Code</th>
                            <th style="text-align:left;">સબ એજન્ટ (Sub Agent)</th>
                            <th>ટિકિટ (Tickets)</th><th>રકમ (Amount)</th><th>બાકી રકમ (Remaining)</th>
                        </tr></thead>
                        <tbody>${tableHtml}</tbody>
                    </table></body></html>`;

                iframeDoc.open(); iframeDoc.write(htmlContent); iframeDoc.close();
                await new Promise(r => setTimeout(r, 600));
                const canvas = await html2canvas(iframeDoc.body, { scale: 2, useCORS: true, width: 780 });
                const imgData = canvas.toDataURL("image/png");
                const ratio = pdfW / canvas.width;
                const pdfH = canvas.height * ratio;

                if (i > 0) pdf.addPage();
                pdf.addImage(imgData, "PNG", margin, 10, pdfW, pdfH);
            }

            pdf.save(`Report_${drawLabel}.pdf`);
            toast.update(toastId, { render: "PDF exported successfully", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            console.error(e);
            toast.update(toastId, { render: "PDF generation failed", type: "error", isLoading: false, autoClose: 3000 });
        }
        document.body.removeChild(iframe);
    };
    const handlePrint = () => {
        const win = window.open("", "_blank");
        if (win) { win.document.write(buildPrintPdfHtml()); win.document.close(); }
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Card className="border-0 shadow-sm mb-4 bg-body">
                    <CardBody>
                        <Row className="g-3 align-items-end">
                            <Col md={3}>
                                <Label className="fw-semibold mb-1" style={{ fontSize: 13 }}>Scheme</Label>
                                <Input type="select" value={filters.scheme_id} onChange={handleSchemeChange} disabled={schemesLoading} style={{ height: '38px' }}>
                                    <option value="">{schemesLoading ? "Loading..." : "Select Scheme"}</option>
                                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                </Input>
                            </Col>
                            <Col md={2}>
                                <Label className="fw-semibold mb-1" style={{ fontSize: 13 }}>Select Gift Round</Label>
                                <Input type="select" value={filters.draw_number} onChange={e => { setFilters({ ...filters, draw_number: e.target.value }); setSearched(false); }} style={{ height: '38px' }}>
                                    <option value="all">All Gift Rounds</option>
                                    {drawOptions.map(d => <option key={d} value={d}>Gift Round {d}</option>)}
                                </Input>
                            </Col>
                            <Col md={3}>
                                <Label className="fw-semibold mb-1" style={{ fontSize: 13 }}>Search</Label>
                                <Input type="text" placeholder="Search FM / Agent / Sub Agent..." value={filters.search_term} onChange={e => setFilters({ ...filters, search_term: e.target.value })} style={{ height: '38px' }} />
                            </Col>
                            <Col md={2}>
                                <Button color="secondary" className="w-100 fw-medium" onClick={handleSearch} disabled={loading || !filters.scheme_id} style={{ height: '38px', backgroundColor: '#6d957d', borderColor: '#6d957d' }}>
                                    {loading ? <Spinner size="sm" /> : "Fetch Data"}
                                </Button>
                            </Col>
                            {searched && filteredData.length > 0 && (
                                <Col md={2} className="text-end text-nowrap">
                                    <Button color="success" outline onClick={exportToExcel} className="me-1" size="sm"><i className="ri-file-excel-2-line"></i> Excel</Button>
                                    <Button color="danger" outline onClick={exportToPDF} className="me-1" size="sm"><i className="ri-file-pdf-line"></i> PDF</Button>
                                    <Button color="secondary" outline onClick={handlePrint} size="sm"><i className="ri-printer-line"></i> Print</Button>
                                </Col>
                            )}
                        </Row>
                        {loading && progress.total > 0 && (
                            <div className="mt-3">
                                <Label className="fw-bold text-success small mb-1">Fetching Deposits: {progress.current} / {progress.total}</Label>
                                <Progress value={(progress.current / progress.total) * 100} color="success" style={{ height: "6px" }} />
                            </div>
                        )}
                    </CardBody>
                </Card>

                {searched && (
                    <Card className="border shadow-sm">
                        <CardBody className="p-0 table-responsive" style={{ maxHeight: "80vh", overflowY: "auto" }}>
                            <Table id="deposit-report-table" bordered hover className="align-middle mb-0 text-center text-body" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                                <thead className="table-light fw-bold position-sticky top-0 shadow-sm" style={{ zIndex: 1 }}>
                                    <tr>
                                        <th className="py-3" colSpan={4}>Hierarchy</th>
                                        <th className="py-3">Tickets</th>
                                        <th className="py-3 bg-success-subtle text-success">Total Deposit</th>
                                        <th className="py-3 bg-danger-subtle text-danger">Remaining</th>
                                        <th className="py-3" style={{ width: 40 }}></th>
                                    </tr>
                                    <tr>
                                        <th className="py-2 text-danger">Sr</th>
                                        <th className="py-2 text-success">FM Code</th>
                                        <th className="py-2 text-info">Main Agent</th>
                                        <th className="py-2 text-primary text-start ps-4">Sub Agent</th>
                                        <th className="py-2"></th>
                                        <th className="py-2 bg-success-subtle"></th>
                                        <th className="py-2 bg-danger-subtle"></th>
                                        <th className="py-2"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.length === 0 ? (
                                        <tr><td colSpan={8} className="text-center py-5 text-muted">No deposit records found.</td></tr>
                                    ) : (() => {
                                        let sr = 0;
                                        const rows: React.ReactNode[] = [];

                                        groupedByAgent.forEach((group, gi) => {
                                            rows.push(
                                                <tr key={`ah-${gi}`} style={{ backgroundColor: "#e0f2fe" }}>
                                                    <td colSpan={8} className="text-start fw-bold py-2 ps-3" style={{ color: "#0369a1", fontSize: "13px" }}>
                                                        <i className="ri-user-star-line me-1"></i>
                                                        Main Agent: {group.agent_code} — {group.agent_name}
                                                    </td>
                                                </tr>
                                            );

                                            group.subAgents.forEach(sa => {
                                                sr++;
                                                const isExpanded = expandedRows.has(sa.id);
                                                const visibleEntries = getVisibleEntries(sa);
                                                if (visibleEntries.length === 0 && !isAllDraws) return;

                                                const visDep = isAllDraws ? sa.grand_deposit : visibleEntries.reduce((s, e) => s + e.deposit, 0);
                                                const visRem = isAllDraws ? sa.grand_remaining : (visibleEntries.length > 0 ? visibleEntries[visibleEntries.length - 1].remaining : 0);

                                                rows.push(
                                                    <tr key={`sa-${sa.id}`} onClick={() => toggleRow(sa.id)}
                                                        style={{ cursor: "pointer", backgroundColor: isExpanded ? "#f0fdf4" : undefined }}>
                                                        <td className="fw-bold text-body-secondary">{sr}</td>
                                                        <td className="fw-bold text-success">{sa.fm_code}</td>
                                                        <td className="fw-bold text-info">{sa.agent_code}</td>
                                                        <td className="fw-bold text-primary text-start ps-4">
                                                            <div>{sa.sub_agent_code}</div>
                                                            {sa.sub_agent_name !== "-" && <div className="text-body-secondary small fw-normal">{sa.sub_agent_name}</div>}
                                                        </td>
                                                        <td className="fw-bold fs-6">{sa.total_tickets}</td>
                                                        <td className="fw-bold text-success bg-success-subtle fs-6">₹{fmt(visDep)}</td>
                                                        <td className={`fw-bold bg-danger-subtle fs-6 ${visRem > 0 ? "text-danger" : "text-secondary"}`}>₹{fmt(Math.max(0, visRem))}</td>
                                                        <td><i className={`ri-arrow-${isExpanded ? "up" : "down"}-s-line text-muted fs-5`}></i></td>
                                                    </tr>
                                                );

                                                if (isExpanded && visibleEntries.length > 0) {
                                                    const totDep = visibleEntries.reduce((s, e) => s + e.deposit, 0);
                                                    const totAmt = visibleEntries.reduce((s, e) => s + e.total_amount, 0);
                                                    const totComm = visibleEntries.reduce((s, e) => s + e.commission, 0);
                                                    const totNet = visibleEntries.reduce((s, e) => s + e.net_total, 0);
                                                    const lastRem = visibleEntries[visibleEntries.length - 1].remaining;

                                                    rows.push(
                                                        <tr key={`sa-${sa.id}-detail`}>
                                                            <td colSpan={8} className="p-0">
                                                                <div className="mx-2 my-2 border rounded-3 shadow-sm overflow-hidden">
                                                                    <Table bordered className="align-middle text-center mb-0 text-body" style={{ whiteSpace: "nowrap", fontSize: "12px" }}>
                                                                        <thead className="table-light text-body-secondary text-uppercase small" style={{ letterSpacing: "0.5px" }}>
                                                                            <tr>
                                                                                <th className="py-2">No.</th>
                                                                                <th className="py-2">G.R.</th>
                                                                                <th className="py-2">User</th>
                                                                                <th className="py-2">Ticket</th>
                                                                                <th className="py-2">Total</th>
                                                                                <th className="py-2">Commission</th>
                                                                                <th className="py-2">Previous Pending</th>
                                                                                <th className="py-2">Net Total</th>
                                                                                <th className="py-2">Deposit</th>
                                                                                <th className="py-2">Pending</th>
                                                                                <th className="py-2">Date</th>
                                                                                <th className="py-2">Nondh</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {visibleEntries.map((e, i) => (
                                                                                <tr key={`${sa.id}-e-${i}`}>
                                                                                    <td className="fw-bold text-body-secondary">{i + 1}</td>
                                                                                    <td className="fw-bold">{e.draw_number}</td>
                                                                                    <td className="fw-medium">{e.user}</td>
                                                                                    <td className="fw-bold text-primary">{e.ticket_count}</td>
                                                                                    <td>{fmt(e.total_amount)}</td>
                                                                                    <td className="text-body-secondary">{fmt(e.commission)}</td>
                                                                                    <td className="text-body-secondary">{fmt(e.advance_balance)}</td>
                                                                                    <td className="fw-bold fs-6">{fmt(e.net_total)}</td>
                                                                                    <td className="text-success fw-bold fs-6 bg-success-subtle">{fmt(e.deposit)}</td>
                                                                                    <td className={`fw-bold fs-6 ${num(e.remaining) > 0 ? "text-danger bg-danger-subtle" : "text-success"}`}>
                                                                                        {fmt(Math.max(0, num(e.remaining)))}
                                                                                    </td>
                                                                                    <td className="text-body-secondary small">
                                                                                        {e.payment_date ? new Date(e.payment_date).toLocaleDateString("en-IN") : "—"}
                                                                                    </td>
                                                                                    <td className="text-body-secondary small" style={{ maxWidth: "100px", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                                                        {e.nondh || "—"}
                                                                                    </td>
                                                                                </tr>
                                                                            ))}
                                                                        </tbody>
                                                                        <tfoot className="table-light fw-bold">
                                                                            <tr>
                                                                                <td colSpan={4} className="text-end text-body-secondary text-uppercase">Total:</td>
                                                                                <td>{fmt(totAmt)}</td>
                                                                                <td>{fmt(totComm)}</td>
                                                                                <td></td>
                                                                                <td className="fs-6">{fmt(totNet)}</td>
                                                                                <td className="text-success fs-6 bg-success-subtle">{fmt(totDep)}</td>
                                                                                <td className={`fs-6 ${lastRem > 0 ? "text-danger bg-danger-subtle" : "text-success"}`}>
                                                                                    {fmt(Math.max(0, lastRem))}
                                                                                </td>
                                                                                <td></td><td></td>
                                                                            </tr>
                                                                        </tfoot>
                                                                    </Table>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                }
                                            });
                                        });
                                        return rows;
                                    })()}
                                </tbody>
                            </Table>
                        </CardBody>
                    </Card>
                )}
            </Container>
        </div>
    );
};

export default DrawDepositReport;

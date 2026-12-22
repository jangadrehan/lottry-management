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

export interface Scheme {
    id: number;
    scheme_name: string;
    total_draws: number;
    ticket_price?: number;
    installments?: any[];
}

interface LedgerEntry {
    id: number;
    draw_number: number | string;
    user: string;
    ticket_count: number;
    total_amount: number;
    commission: number;
    rent: number;
    advance_balance: number;
    own_advance?: number;
    total: number;
    deposit: number;
    remaining: number;
    payment_date: string | null;
    notes: string;
    nondh: string;
}

interface SubAgentLedger {
    id: number;
    mgt_code: string;
    mgt_name: string;
    fm_code: string;
    fm_name: string;
    agent_code: string;
    agent_name: string;
    sub_agent_code: string;
    sub_agent_name: string;
    total_tickets: number;
    entries: LedgerEntry[];
    grand_deposit: number;
}

const num = (v: any): number => Number(v) || 0;
const fmt = (v: any): string => parseFloat(v ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Retry wrapper
const fetchWithRetry = async (fn: () => Promise<any>, maxRetries = 2, delayMs = 500): Promise<any> => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (e) {
            if (attempt === maxRetries) throw e;
            await new Promise(r => setTimeout(r, delayMs * (attempt + 1)));
        }
    }
};

const DrawLedgerReport: React.FC = () => {
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [schemesLoading, setSchemesLoading] = useState<boolean>(true);
    const [loading, setLoading] = useState<boolean>(false);
    const [searched, setSearched] = useState<boolean>(false);
    const [reportData, setReportData] = useState<SubAgentLedger[]>([]);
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
                    const draws = Array.from({ length: data[0].total_draws }, (_, i) => i + 1);
                    setDrawOptions(draws);
                }
            }).catch(() => toast.error("Failed to load schemes"))
            .finally(() => setSchemesLoading(false));
    }, []);

    const handleSchemeChange = (e: any) => {
        const id = e.target.value;
        const active = schemes.find(s => String(s.id) === id);
        const draws = Array.from({ length: active?.total_draws || 0 }, (_, i) => i + 1);
        setFilters({ ...filters, scheme_id: id, draw_number: "all" });
        setDrawOptions(draws);
        setSearched(false);
    };

    const toggleRow = (id: number) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleSearch = useCallback(async () => {
        if (!filters.scheme_id) return toast.error("Select a Scheme");
        setLoading(true);
        setReportData([]);
        setExpandedRows(new Set());
        
        try {
            const [custRes, saRes] = await Promise.all([
                api.get('/api/admin/customers', { params: { scheme_id: filters.scheme_id, per_page: 10000 } }).catch(() => null),
                api.get('/api/admin/sub-agents', { params: { per_page: 10000 } }).catch(() => null),
            ]);

            const customersData = Array.isArray(custRes?.data?.data) ? custRes.data.data : (Array.isArray(custRes?.data) ? custRes.data : []);
            const subAgents = Array.isArray(saRes?.data?.data) ? saRes.data.data : (Array.isArray(saRes?.data) ? saRes.data : []);

            // 1. Build Hierarchy Map
            const saMap = new Map();
            subAgents.forEach((sa: any) => {
                saMap.set(String(sa.id), {
                    mgt: sa.agent?.field_master?.management?.management_code || sa.agent?.field_master?.management?.code || "-",
                    mgt_name: sa.agent?.field_master?.management?.name || "-",
                    fm: sa.agent?.field_master?.fm_code || sa.agent?.field_master?.code || "-",
                    fm_name: sa.agent?.field_master?.name || "-",
                    agent: sa.agent?.agent_code || sa.agent?.code || "-",
                    agent_name: sa.agent?.name || "-",
                    sa_code: sa.sub_agent_code || "-",
                    sa_name: sa.name || "-",
                });
            });

            // 2. Get unique sub-agent IDs + ticket counts
            const saTicketCounts = new Map<string, number>();
            customersData.forEach((c: any) => {
                const saId = String(c.sub_agent_id);
                saTicketCounts.set(saId, (saTicketCounts.get(saId) || 0) + 1);
                if (!saMap.has(saId) && c.sub_agent) {
                    const sa = c.sub_agent;
                    saMap.set(saId, {
                        mgt: sa.agent?.field_master?.management?.management_code || "-",
                        mgt_name: sa.agent?.field_master?.management?.name || "-",
                        fm: sa.agent?.field_master?.fm_code || "-",
                        fm_name: sa.agent?.field_master?.name || "-",
                        agent: sa.agent?.agent_code || "-",
                        agent_name: sa.agent?.name || "-",
                        sa_code: sa.sub_agent_code || "-",
                        sa_name: sa.name || "-",
                    });
                }
            });

            const activeSaIds = Array.from(saTicketCounts.keys());
            setProgress({ current: 0, total: activeSaIds.length });

            // 3. Fetch LEDGER for each sub-agent (chunk size 3, with retry)
            const results: SubAgentLedger[] = [];
            const chunkSize = 3;
            let completed = 0;

            for (let i = 0; i < activeSaIds.length; i += chunkSize) {
                const chunk = activeSaIds.slice(i, i + chunkSize);
                const chunkResults = await Promise.allSettled(chunk.map(async (saId) => {
                    const res: any = await fetchWithRetry(
                        () => api.get(`/api/admin/subscriptions/ledger/${saId}?scheme_id=${filters.scheme_id}`),
                        2, 500
                    );
                    const ledger = res?.data?.data || res?.data;
                    const subscriptions: any[] = ledger?.subscriptions || [];
                    
                    // Filter to only entries with actual amounts
                    const rawEntries: LedgerEntry[] = subscriptions
                        .filter((s: any) => num(s.total_amount) > 0 || num(s.deposit) > 0)
                        .map((s: any) => ({
                            id: s.id,
                            draw_number: s.draw_number,
                            user: s.user || ledger?.sub_agent?.name || "-",
                            ticket_count: num(s.ticket_count),
                            total_amount: num(s.total_amount),
                            commission: num(s.commission),
                            rent: num(s.rent),
                            advance_balance: num(s.advance_balance),
                            total: num(s.total),
                            deposit: num(s.deposit),
                            remaining: num(s.remaining),
                            payment_date: s.payment_date || null,
                            notes: s.notes || "",
                            nondh: s.nondh || s.notes || "",
                        }));

                    // Carry-forward previous pending from REAL outstanding
                    // remaining (backend clears covered pending for good)
                    const entries: LedgerEntry[] = [];
                    {
                        const sorted = [...rawEntries].sort((a, b) => (Number(a.draw_number) - Number(b.draw_number)) || (a.id - b.id));
                        const drawGroups = new Map<number, LedgerEntry[]>();
                        sorted.forEach(e => {
                            const dn = Number(e.draw_number);
                            if (!drawGroups.has(dn)) drawGroups.set(dn, []);
                            drawGroups.get(dn)!.push(e);
                        });
                        let pendingSoFar = 0;
                        drawGroups.forEach(rows => {
                            const prevPending = Math.max(0, pendingSoFar);
                            rows.forEach((e, idx) => {
                                const correctedTotal = e.total_amount - e.commission - e.rent;
                                entries.push({
                                    ...e,
                                    advance_balance: idx === 0 ? prevPending : 0,
                                    // keep the row's OWN unused advance (advance_balance
                                    // above is repurposed as the Previous Pending column)
                                    own_advance: e.advance_balance,
                                    total: correctedTotal,
                                    remaining: e.remaining,
                                });
                            });
                            pendingSoFar += rows.reduce((a, e) => a + Math.max(0, e.remaining), 0);
                        });
                    }

                    if (entries.length === 0) return null;

                    const hierarchy = saMap.get(saId) || { mgt: "-", mgt_name: "-", fm: "-", fm_name: "-", agent: "-", agent_name: "-", sa_code: "-", sa_name: "-" };

                    return {
                        id: Number(saId),
                        mgt_code: hierarchy.mgt,
                        mgt_name: hierarchy.mgt_name,
                        fm_code: hierarchy.fm,
                        fm_name: hierarchy.fm_name,
                        agent_code: hierarchy.agent,
                        agent_name: hierarchy.agent_name,
                        sub_agent_code: hierarchy.sa_code,
                        sub_agent_name: hierarchy.sa_name,
                        total_tickets: saTicketCounts.get(saId) || 0,
                        entries,
                        grand_deposit: entries.reduce((sum, e) => sum + e.deposit, 0),
                    } as SubAgentLedger;
                }));

                chunkResults.forEach(r => {
                    if (r.status === "fulfilled" && r.value) {
                        results.push(r.value);
                    } else if (r.status === "rejected") {
                        console.error("Failed to fetch sub-agent ledger:", r.reason);
                    }
                });

                completed += chunk.length;
                setProgress({ current: Math.min(completed, activeSaIds.length), total: activeSaIds.length });
            }

            // 4. Sort by agent_code then sub_agent_code
            results.sort((a, b) => {
                const agentCmp = a.agent_code.localeCompare(b.agent_code);
                if (agentCmp !== 0) return agentCmp;
                return a.sub_agent_code.localeCompare(b.sub_agent_code);
            });

            if (results.length === 0) toast.info("No agent records found for this scheme.");

            setReportData(results);
            setSearched(true);
        } catch (err: any) {
            console.error("REPORT FETCH ERROR:", err);
            toast.error("Critical error during data fetch. Please refresh and try again.");
        } finally {
            setLoading(false);
            setProgress({ current: 0, total: 0 });
        }
    }, [filters.scheme_id, filters.draw_number, schemes]);

    const filteredData = useMemo(() => {
        const term = filters.search_term.toLowerCase().trim();
        if (!term) return reportData;
        return reportData.filter(r => r.fm_code.toLowerCase().includes(term));
    }, [reportData, filters.search_term]);

    // Group by agent
    const groupedByAgent = useMemo(() => {
        const groups: { agent_code: string; agent_name: string; subAgents: SubAgentLedger[] }[] = [];
        const map = new Map<string, SubAgentLedger[]>();
        filteredData.forEach(row => {
            const key = row.agent_code;
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(row);
        });
        map.forEach((subAgents, agent_code) => {
            groups.push({ agent_code, agent_name: subAgents[0]?.agent_name || "-", subAgents });
        });
        return groups;
    }, [filteredData]);

    const exportToExcel = () => {
        const rows: any[] = [];
        let sr = 0;
        filteredData.forEach(sa => {
            sr++;
            rows.push({
                "Sr": sr, "Mgt": `${sa.mgt_code}`, "FM": `${sa.fm_code}`,
                "Main Agent": `${sa.agent_code} - ${sa.agent_name}`,
                "Sub Agent": `${sa.sub_agent_code} - ${sa.sub_agent_name}`,
                "Tickets": sa.total_tickets, "Total Deposit": sa.grand_deposit,
            });
            sa.entries.forEach((e, i) => {
                rows.push({
                    "Sr": "", "Mgt": "", "FM": "", "Main Agent": "", "Sub Agent": `  Draw ${e.draw_number}`,
                    "D": e.draw_number, "User": e.user, "Ticket": e.ticket_count,
                    "Total": e.total_amount, "Commission": e.commission, "Rent": e.rent,
                    "Prev Pending": e.advance_balance, "Net Total": e.total,
                    "Deposit": e.deposit, "Advance": num(e.own_advance), "Pending": e.remaining,
                    "Date": e.payment_date ? new Date(e.payment_date).toLocaleDateString("en-IN") : "",
                    "Note": e.notes,
                });
            });
        });
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Draw_Ledger");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), `Draw_Ledger_Report.xlsx`);
        toast.success("Excel exported successfully");
    };

    const activeScheme = schemes.find(s => String(s.id) === String(filters.scheme_id));
    const isAllDraws = filters.draw_number === "all";
    const drawLabel = isAllDraws ? "All Gift Rounds" : `Gift Round ${filters.draw_number}`;
    const fmSearch = filters.search_term.trim();
    const fmInfo = fmSearch && filteredData.length > 0 ? `${filteredData[0].fm_code} - ${filteredData[0].fm_name}` : "";

        const buildPrintPdfHtml = () => {
        let tableHtml = "";
        let globalSr = 0;
        let totalTickets = 0;
        let totalDeposit = 0;
        let totalAdvance = 0;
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
                const adv = (isAllDraws ? sa.entries : vis).reduce((s, e) => s + num(e.own_advance), 0);
                const rem = isAllDraws ? (vis.length > 0 ? vis[vis.length - 1].remaining : 0) : (vis.length > 0 ? vis[vis.length - 1].remaining : 0);

                totalTickets += sa.total_tickets;
                totalDeposit += dep;
                totalAdvance += Math.max(0, adv);
                totalRemaining += Math.max(0, rem);

                groupHtml += `<tr>
                    <td>${globalSr}</td>
                    <td style="text-align:left;">${sa.fm_code}</td>
                    <td style="text-align:left;">${sa.sub_agent_code}${sa.sub_agent_name !== "-" ? " - " + sa.sub_agent_name : ""}</td>
                    <td style="font-weight:bold;">${sa.total_tickets}</td>
                    <td style="color:#15803d; font-weight:bold;">₹${fmt(dep)}</td>
                    <td style="color:#0e7490; font-weight:bold;">₹${fmt(Math.max(0, adv))}</td>
                    <td style="color:#b91c1c; font-weight:bold;">₹${fmt(Math.max(0, rem))}</td>
                </tr>`;
            });

            tableHtml += `<tr style="background-color:#e0f2fe; color:#0369a1; font-weight:bold;">
                <td colspan="7" style="text-align:left; padding: 6px;">
                    Main Agent: ${group.agent_code} — ${group.agent_name}
                </td>
            </tr>`;
            tableHtml += groupHtml;
        });

        tableHtml += `<tr style="font-weight:bold; background-color:#f3f4f6;">
            <td colspan="3" style="text-align:right; padding-right:10px;">કુલ ટિકિટ (Total Tickets)</td>
            <td style="font-weight:bold;">${totalTickets}</td>
            <td style="color:#15803d; font-weight:bold;">₹${fmt(totalDeposit)}</td>
            <td style="color:#0e7490; font-weight:bold;">₹${fmt(totalAdvance)}</td>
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
                    <th>ટિકિટ (Tickets)</th><th>રકમ (Amount)</th><th>એડવાન્સ (Advance)</th><th>બાકી રકમ (Remaining)</th>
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
            let totalAdvance = 0;
            let totalRemaining = 0;

            for (let i = 0; i < totalChunks; i++) {
                const chunk = printRows.slice(i * ROWS_PER_PAGE, (i + 1) * ROWS_PER_PAGE);
                let tableHtml = "";

                chunk.forEach((row) => {
                    if (row.type === 'header') {
                        tableHtml += `<tr style="background-color:#e0f2fe; color:#0369a1; font-weight:bold;">
                            <td colspan="7" style="text-align:left; padding: 6px;">
                                Main Agent: ${row.group.agent_code} — ${row.group.agent_name}
                            </td>
                        </tr>`;
                    } else {
                        const { sa, vis } = row;
                        globalSr++;
                        const dep = isAllDraws ? sa.grand_deposit : vis.reduce((s: number, e: any) => s + e.deposit, 0);
                        const adv = (isAllDraws ? sa.entries : vis).reduce((s: number, e: any) => s + num(e.own_advance), 0);
                        const rem = isAllDraws ? (vis.length > 0 ? vis[vis.length - 1].remaining : 0) : (vis.length > 0 ? vis[vis.length - 1].remaining : 0);

                        totalTickets += sa.total_tickets;
                        totalDeposit += dep;
                        totalAdvance += Math.max(0, adv);
                        totalRemaining += Math.max(0, rem);

                        tableHtml += `<tr>
                            <td>${globalSr}</td>
                            <td style="text-align:left;">${sa.fm_code}</td>
                            <td style="text-align:left;">${sa.sub_agent_code}${sa.sub_agent_name !== "-" ? " - " + sa.sub_agent_name : ""}</td>
                            <td style="font-weight:bold;">${sa.total_tickets}</td>
                            <td style="color:#15803d; font-weight:bold;">₹${fmt(dep)}</td>
                            <td style="color:#0e7490; font-weight:bold;">₹${fmt(Math.max(0, adv))}</td>
                            <td style="color:#b91c1c; font-weight:bold;">₹${fmt(Math.max(0, rem))}</td>
                        </tr>`;
                    }
                });

                if (i === totalChunks - 1) {
                    tableHtml += `<tr style="font-weight:bold; background-color:#f3f4f6;">
                        <td colspan="3" style="text-align:right; padding-right:10px;">કુલ ટિકિટ (Total Tickets)</td>
                        <td style="font-weight:bold;">${totalTickets}</td>
                        <td style="color:#15803d; font-weight:bold;">₹${fmt(totalDeposit)}</td>
                        <td style="color:#0e7490; font-weight:bold;">₹${fmt(totalAdvance)}</td>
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
                            <th>ટિકિટ (Tickets)</th><th>રકમ (Amount)</th><th>એડવાન્સ (Advance)</th><th>બાકી રકમ (Remaining)</th>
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
                                <Input type="text" placeholder="Search Field Master Code..." value={filters.search_term} onChange={e => setFilters({ ...filters, search_term: e.target.value })} style={{ height: '38px' }} />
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
                                <Label className="fw-bold text-success small mb-1">
                                    Fetching Ledgers: {progress.current} / {progress.total}
                                </Label>
                                <Progress value={(progress.current / progress.total) * 100} color="success" style={{ height: "6px" }} />
                            </div>
                        )}
                    </CardBody>
                </Card>

                {searched && (
                    <Card className="border shadow-sm">
                        <CardBody className="p-0 table-responsive" style={{ maxHeight: "80vh", overflowY: "auto" }}>
                            <Table id="ledger-report-table" bordered hover className="align-middle mb-0 text-center text-body" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                                <thead className="table-light fw-bold position-sticky top-0 shadow-sm" style={{ zIndex: 1 }}>
                                    <tr>
                                        <th className="py-3" colSpan={4}>Hierarchy</th>
                                        <th className="py-3">Tickets</th>
                                        <th className="py-3 bg-success-subtle text-success">Total Deposit</th>
                                        <th className="py-3 bg-info-subtle text-info">Advance</th>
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
                                        <th className="py-2 bg-info-subtle"></th>
                                        <th className="py-2 bg-danger-subtle"></th>
                                        <th className="py-2"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.length === 0 ? (
                                        <tr><td colSpan={9} className="text-center py-5 text-muted">No agent records found.</td></tr>
                                    ) : (() => {
                                        let sr = 0;
                                        const rows: React.ReactNode[] = [];

                                        groupedByAgent.forEach((group, gi) => {
                                            // Agent header
                                            rows.push(
                                                <tr key={`ah-${gi}`} style={{ backgroundColor: "#e0f2fe" }}>
                                                    <td colSpan={9} className="text-start fw-bold py-2 ps-3" style={{ color: "#0369a1", fontSize: "13px" }}>
                                                        <i className="ri-user-star-line me-1"></i>
                                                        Main Agent: {group.agent_code} — {group.agent_name}
                                                    </td>
                                                </tr>
                                            );

                                            group.subAgents.forEach(sa => {
                                                sr++;
                                                const isExpanded = expandedRows.has(sa.id);
                                                const isAllDraws = filters.draw_number === "all";
                                                const visibleEntries = isAllDraws
                                                    ? sa.entries
                                                    : sa.entries.filter(e => String(e.draw_number) === String(filters.draw_number));
                                                
                                                if (visibleEntries.length === 0 && !isAllDraws) return;

                                                const visibleDeposit = visibleEntries.reduce((s, e) => s + e.deposit, 0);
                                                const visibleAdvance = (isAllDraws ? sa.entries : visibleEntries).reduce((s, e) => s + num(e.own_advance), 0);
                                                const lastRemaining = visibleEntries.length > 0 ? visibleEntries[visibleEntries.length - 1].remaining : 0;

                                                // Sub-agent summary row
                                                rows.push(
                                                    <tr key={`sa-${sa.id}`}
                                                        onClick={() => toggleRow(sa.id)}
                                                        style={{ cursor: "pointer", backgroundColor: isExpanded ? "#f0fdf4" : undefined }}
                                                    >
                                                        <td className="fw-bold text-body-secondary">{sr}</td>
                                                        <td className="fw-bold text-success">{sa.fm_code}</td>
                                                        <td className="fw-bold text-info">{sa.agent_code}</td>
                                                        <td className="fw-bold text-primary text-start ps-4">
                                                            <div>{sa.sub_agent_code}</div>
                                                            {sa.sub_agent_name !== "-" && <div className="text-body-secondary small fw-normal">{sa.sub_agent_name}</div>}
                                                        </td>
                                                        <td className="fw-bold fs-6">{sa.total_tickets}</td>
                                                        <td className="fw-bold text-success bg-success-subtle fs-6">₹{fmt(visibleDeposit)}</td>
                                                        <td className={`fw-bold bg-info-subtle fs-6 ${visibleAdvance > 0 ? "text-info" : "text-secondary"}`}>
                                                            ₹{fmt(Math.max(0, visibleAdvance))}
                                                        </td>
                                                        <td className={`fw-bold bg-danger-subtle fs-6 ${lastRemaining > 0 ? "text-danger" : "text-secondary"}`}>
                                                            ₹{fmt(Math.max(0, lastRemaining))}
                                                        </td>
                                                        <td>
                                                            <i className={`ri-arrow-${isExpanded ? "up" : "down"}-s-line text-muted fs-5`}></i>
                                                        </td>
                                                    </tr>
                                                );

                                                // Expanded ledger entries
                                                if (isExpanded && visibleEntries.length > 0) {
                                                    const totalDeposit = visibleEntries.reduce((s, e) => s + e.deposit, 0);
                                                    const totalAmount = visibleEntries.reduce((s, e) => s + e.total_amount, 0);
                                                    const totalCommission = visibleEntries.reduce((s, e) => s + e.commission, 0);
                                                    const totalRent = visibleEntries.reduce((s, e) => s + e.rent, 0);
                                                    const totalNet = visibleEntries.reduce((s, e) => s + e.total, 0);
                                                    const totalAdvance = visibleEntries.reduce((s, e) => s + num(e.own_advance), 0);

                                                    rows.push(
                                                        <tr key={`sa-${sa.id}-header`}>
                                                            <td colSpan={9} className="p-0">
                                                                <div className="mx-2 my-2 border rounded-3 shadow-sm overflow-hidden">
                                                                    <Table bordered className="align-middle text-center mb-0 text-body" style={{ whiteSpace: "nowrap", fontSize: "12px" }}>
                                                                        <thead className="table-light text-body-secondary text-uppercase small" style={{ letterSpacing: "0.5px" }}>
                                                                            <tr>
                                                                                <th className="py-2">No.</th>
                                                                                <th className="py-2">D</th>
                                                                                <th className="py-2">User</th>
                                                                                <th className="py-2">Ticket</th>
                                                                                <th className="py-2">Total</th>
                                                                                <th className="py-2">Commission</th>
                                                                                <th className="py-2">Rent</th>
                                                                                <th className="py-2">Previous Pending</th>
                                                                                <th className="py-2">Total</th>
                                                                                <th className="py-2">Deposit</th>
                                                                                <th className="py-2">Advance</th>
                                                                                <th className="py-2">Pending</th>
                                                                                <th className="py-2">Date</th>
                                                                                <th className="py-2">Note</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {visibleEntries.map((e, i) => (
                                                                                <tr key={e.id}>
                                                                                    <td className="fw-bold text-body-secondary">{i + 1}</td>
                                                                                    <td className="fw-bold">{e.draw_number}</td>
                                                                                    <td className="fw-medium">{e.user}</td>
                                                                                    <td className="fw-bold text-primary">{e.ticket_count}</td>
                                                                                    <td>{fmt(e.total_amount)}</td>
                                                                                    <td className="text-body-secondary">{fmt(e.commission)}</td>
                                                                                    <td className="text-body-secondary">{fmt(e.rent)}</td>
                                                                                    <td className="text-body-secondary">{fmt(e.advance_balance)}</td>
                                                                                    <td className="fw-bold fs-6">{fmt(e.total)}</td>
                                                                                    <td className="text-success fw-bold fs-6 bg-success-subtle">{fmt(e.deposit)}</td>
                                                                                    <td className={`fw-bold fs-6 ${num(e.own_advance) > 0 ? "text-info bg-info-subtle" : "text-body-secondary"}`}>
                                                                                        {fmt(num(e.own_advance))}
                                                                                    </td>
                                                                                    <td className={`fw-bold fs-6 ${num(e.remaining) > 0 ? "text-danger bg-danger-subtle" : "text-success"}`}>
                                                                                        {fmt(Math.max(0, num(e.remaining)))}
                                                                                    </td>
                                                                                    <td className="text-body-secondary small">
                                                                                        {e.payment_date ? new Date(e.payment_date).toLocaleDateString("en-IN") : "—"}
                                                                                    </td>
                                                                                    <td className="text-body-secondary small" style={{ maxWidth: "100px", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                                                        {e.notes || "—"}
                                                                                    </td>
                                                                                </tr>
                                                                            ))}
                                                                        </tbody>
                                                                        <tfoot className="table-light fw-bold">
                                                                            <tr>
                                                                                <td colSpan={4} className="text-end text-body-secondary text-uppercase">Total:</td>
                                                                                <td>{fmt(totalAmount)}</td>
                                                                                <td>{fmt(totalCommission)}</td>
                                                                                <td>{fmt(totalRent)}</td>
                                                                                <td></td>
                                                                                <td className="fs-6">{fmt(totalNet)}</td>
                                                                                <td className="text-success fs-6 bg-success-subtle">{fmt(totalDeposit)}</td>
                                                                                <td className="text-info fs-6 bg-info-subtle">{fmt(totalAdvance)}</td>
                                                                                <td className={`fs-6 ${lastRemaining > 0 ? "text-danger bg-danger-subtle" : "text-success"}`}>
                                                                                    {fmt(Math.max(0, lastRemaining))}
                                                                                </td>
                                                                                <td></td>
                                                                                <td></td>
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

export default DrawLedgerReport;

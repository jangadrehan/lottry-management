import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card, CardBody, Container, Table, Spinner,
    Button, Input, FormGroup, Label, Row, Col
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const api = new APIClient();

/* ─────────────── Types ─────────────── */
export interface Scheme {
    id: number;
    scheme_name: string;
    total_draws: number;
    ticket_price?: number;
    installments?: any[];
}

export interface CustomerLedgerRow {
    id: number;
    sub_agent_id: number;
    sub_agent_code: string;
    sub_agent_name: string;
    series: string;
    ticket_number: string;
    name: string;
    phone: string;
    draw_payments: Record<number, string>;
    
    // Exact Per-Ticket Math
    ticket_paid: number;
    ticket_remaining: number;

    // Bulk Sub Agent Deposit
    sa_deposit: number;
    sa_pending: number;
}

const fmt = (v: any): string => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? "0" : n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};

/* ═══════════════════════════════════════ MAIN COMPONENT ═══════════════════════════════════════ */
const ManagementCustomerReport: React.FC = () => {
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [schemesLoading, setSchemesLoading] = useState<boolean>(true);
    const [loading, setLoading] = useState<boolean>(false);
    const [searched, setSearched] = useState<boolean>(false);

    const [reportData, setReportData] = useState<CustomerLedgerRow[]>([]);
    const [drawNumbers, setDrawNumbers] = useState<number[]>([]);

    // Filters
    const [filters, setFilters] = useState({
        scheme_id: "",
        search_term: "", 
    });
    const [showDropdown, setShowDropdown] = useState<boolean>(false);

    /* ── Load Schemes ── */
    useEffect(() => {
        api.get("/api/admin/schemes", { params: { per_page: 1000 } })
            .then((res: any) => {
                const data = res?.data?.data ?? res?.data ?? [];
                setSchemes(data);
                if (data.length > 0) {
                    setFilters(p => ({ ...p, scheme_id: String(data[0].id) }));
                }
            })
            .catch(() => toast.error("Failed to load schemes ❌"))
            .finally(() => setSchemesLoading(false));
    }, []);

    /* ── Master Fetch Function (Ticket-Wise Exact Math) ── */
    const handleSearch = useCallback(async () => {
        if (!filters.scheme_id) {
            toast.error("Please select a Scheme ❌");
            return;
        }

        setLoading(true);
        setReportData([]);
        
        try {
            const activeScheme = schemes.find(s => String(s.id) === String(filters.scheme_id));
            const totalDraws = activeScheme?.total_draws || 0;
            const drawNums = Array.from({ length: totalDraws }, (_, i) => i + 1);
            setDrawNumbers(drawNums);

            // Fetch Customers, Pending List (for SA bulk deposits), and Single Scheme Data for Installments
            const [custRes, pendRes, schemeRes] = await Promise.all([
                api.get('/api/admin/customers', { params: { scheme_id: filters.scheme_id, per_page: 10000 } }).catch(() => null),
                api.get('/api/admin/subscriptions/pending-list', { params: { scheme_id: filters.scheme_id } }).catch(() => null),
                api.get(`/api/admin/schemes/${filters.scheme_id}`).catch(() => null)
            ]);

            const customersData = Array.isArray(custRes?.data?.data) ? custRes.data.data : (Array.isArray(custRes?.data) ? custRes.data : []);
            const pendingData = pendRes?.data?.data?.sub_agents || [];
            
            // ════════════════════════════════════════════════════════════════
            // 1. EXTRACT EXACT PER-DRAW PRICES (₹399, ₹499, etc.)
            // ════════════════════════════════════════════════════════════════
            const schemeData = schemeRes?.data?.data || schemeRes?.data || activeScheme || {};
            const installmentsArray = schemeData.installments || activeScheme?.installments || [];
            const instMap: Record<number, number> = {};
            
            installmentsArray.forEach((inst: any) => {
                instMap[Number(inst.installment_number)] = Number(inst.amount);
            });

            const hardcoded36: Record<number, number> = { 1:399, 2:499, 3:699, 4:799, 5:899, 6:999, 7:899, 8:1499, 9:899, 10:999, 11:699, 12:799, 13:899, 14:999, 15:999 };
            const isScheme36 = activeScheme?.scheme_name === "36" || filters.scheme_id === "5";

            const fallbackDrawPrice = totalDraws > 0 ? ((Number(activeScheme?.ticket_price) || 0) / totalDraws) : 0;

            const getDrawPrice = (dn: number) => {
                if (instMap[dn] > 0) return instMap[dn];
                if (isScheme36 && hardcoded36[dn]) return hardcoded36[dn];
                return fallbackDrawPrice;
            };

            // ════════════════════════════════════════════════════════════════
            // 2. Map Actual SA Bulk Deposits (Direct from pending-list)
            // ════════════════════════════════════════════════════════════════
            const saDeposits = new Map();
            pendingData.forEach((sa: any) => {
                saDeposits.set(String(sa.id), {
                    dep: Number(sa.total_deposit) || 0,
                    rem: Number(sa.total_remaining) || 0
                });
            });

            // ════════════════════════════════════════════════════════════════
            // 3. Mathematical Engine: Calculate exact Paid and Remaining per ticket
            // ════════════════════════════════════════════════════════════════
            const mergedRows: CustomerLedgerRow[] = customersData.map((c: any) => {
                const saId = String(c.sub_agent_id);
                const saDep = saDeposits.get(saId) || { dep: 0, rem: 0 };
                
                // Parse the JSON draw payments
                let parsedDrawPayments: any = {};
                if (typeof c.draw_payments === 'string') {
                    try { parsedDrawPayments = JSON.parse(c.draw_payments); } catch(e){}
                } else if (typeof c.draw_payments === 'object' && c.draw_payments !== null) {
                    parsedDrawPayments = c.draw_payments;
                }

                // Core Ticket-wise Math
                let tPaid = 0;
                let tRem = 0;

                drawNums.forEach((dn) => {
                    const price = getDrawPrice(dn);
                    if (parsedDrawPayments[dn] === "paid" || parsedDrawPayments[dn] === "Yes") {
                        tPaid += price;
                    } else {
                        tRem += price;
                    }
                });

                return {
                    id: c.id,
                    sub_agent_id: c.sub_agent_id,
                    sub_agent_code: c.sub_agent?.sub_agent_code || "-",
                    sub_agent_name: c.sub_agent?.name || "-",
                    series: c.series || "",
                    ticket_number: c.ticket_number || "",
                    name: c.name || "-",
                    phone: c.phone || "-",
                    draw_payments: parsedDrawPayments,
                    
                    // Exact Ticket Match (E.g. 399 + 499 = 898)
                    ticket_paid: tPaid,
                    ticket_remaining: tRem,
                    
                    // Bulk SA Match
                    sa_deposit: saDep.dep,
                    sa_pending: saDep.rem,
                };
            });

            // Sort elegantly by SA Code -> Ticket
            mergedRows.sort((a, b) => {
                if (a.sub_agent_code !== b.sub_agent_code) return a.sub_agent_code.localeCompare(b.sub_agent_code);
                return a.ticket_number.localeCompare(b.ticket_number);
            });

            if (mergedRows.length === 0) {
                toast.info("No customers found for this scheme.");
            }

            setReportData(mergedRows);
            setSearched(true);

        } catch (err: any) {
            toast.error("Critical error during data fetch. Please refresh and try again.");
        } finally {
            setLoading(false);
        }
    }, [filters.scheme_id, schemes]);

    /* 🔥 DYNAMIC FRONTEND FILTERING 🔥 */
    const filteredData = useMemo(() => {
        if (!filters.search_term) return reportData;
        const term = filters.search_term.toLowerCase().trim();
        return reportData.filter(r => 
            r.sub_agent_code.toLowerCase().includes(term) ||
            r.sub_agent_name.toLowerCase().includes(term) ||
            r.name.toLowerCase().includes(term) ||
            r.ticket_number.toLowerCase().includes(term)
        );
    }, [reportData, filters.search_term]);

    /* 🔥 EXTRACT UNIQUE SA FOR DROPDOWN 🔥 */
    const uniqueCodes = useMemo(() => {
        const map = new Map();
        reportData.forEach(r => {
            if (r.sub_agent_code !== "-" && !map.has(r.sub_agent_code)) map.set(r.sub_agent_code, `SA: ${r.sub_agent_name}`);
        });
        
        return Array.from(map.entries())
            .map(([code, name]) => ({ code, name }))
            .filter(item => 
                item.code.toLowerCase().includes(filters.search_term.toLowerCase()) || 
                item.name.toLowerCase().includes(filters.search_term.toLowerCase())
            ).slice(0, 15);
    }, [reportData, filters.search_term]);

    /* ── EXPORTS ── */
    const exportToExcel = () => {
        const rows = filteredData.map((row) => {
            const rowData: any = {
                "SA Code": row.sub_agent_code,
                "Ticket No": `${row.series}-${row.ticket_number}`,
                "Customer Name": row.name,
                "Phone": row.phone,
            };

            let paidCount = 0;
            drawNumbers.forEach(dn => {
                const isPaid = row.draw_payments[dn] === "paid" || row.draw_payments[dn] === "Yes";
                rowData[`D${dn}`] = isPaid ? "Paid" : "Pending";
                if (isPaid) paidCount++;
            });

            rowData["Paid Draws"] = paidCount;
            rowData["Ledger Total Paid"] = row.ticket_paid;
            rowData["Ledger Remaining"] = row.ticket_remaining;
            rowData["SA Total Deposited"] = row.sa_deposit;
            rowData["SA Final Pending"] = row.sa_pending;

            return rowData;
        });

        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Customer_Ledger");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), "Management_Customer_Ledger.xlsx");
        toast.success("Excel Exported Successfully!");
    };

    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document... Please wait.");
        const doc = new jsPDF('landscape'); 
        let fontName = "helvetica";

        try {
            const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
            const fontRes = await fetch(fontUrl);
            if (fontRes.ok) {
                const buffer = await fontRes.arrayBuffer();
                const bytes = new Uint8Array(buffer);
                let binary = '';
                for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
                doc.addFileToVFS("GujaratiFont.ttf", window.btoa(binary));
                doc.addFont("GujaratiFont.ttf", "GujaratiFont", "normal");
                fontName = "GujaratiFont";
            }
        } catch (e) {}

        try {
            doc.setFont(fontName, "normal");
            doc.setFontSize(14);
            doc.text("Management Customer Ledger Report", 14, 15);
            
            const head = [["Sr", "SA", "Ticket", "Name", ...drawNumbers.map(dn => `D${dn}`), "L. Paid", "L. Rem", "SA Dep", "SA Pend"]];
            const body = filteredData.map((row, i) => {
                const draws = drawNumbers.map(dn => (row.draw_payments[dn] === "paid" || row.draw_payments[dn] === "Yes") ? "Y" : "N");
                
                const isNewSubAgent = i === 0 || filteredData[i - 1].sub_agent_code !== row.sub_agent_code;
                const saDepPrint = isNewSubAgent ? row.sa_deposit : "-";
                const saPendPrint = isNewSubAgent ? row.sa_pending : "-";

                return [
                    i + 1, row.sub_agent_code,
                    `${row.series}-${row.ticket_number}`, row.name,
                    ...draws, 
                    row.ticket_paid, row.ticket_remaining, saDepPrint, saPendPrint
                ];
            });

            autoTable(doc, {
                startY: 20,
                theme: 'grid',
                styles: { font: fontName, fontSize: 7, cellPadding: 1.5 },
                headStyles: { fillColor: [240, 240, 240], textColor: [0,0,0], halign: 'center' },
                head: head,
                body: body,
            });

            doc.save("Management_Customer_Ledger.pdf");
            toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            toast.update(toastId, { render: "Failed to export PDF.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };

    const handlePrint = () => {
        const tableHtml = filteredData.map((row, idx) => {
            let drawsHtml = drawNumbers.map(dn => {
                const isPaid = row.draw_payments[dn] === "paid" || row.draw_payments[dn] === "Yes";
                return `<td style="color:${isPaid ? '#15803d' : '#b91c1c'}; font-weight:bold;">${isPaid ? 'Y' : 'N'}</td>`;
            }).join("");

            const isNewSubAgent = idx === 0 || filteredData[idx - 1].sub_agent_code !== row.sub_agent_code;
            
            const depositCells = isNewSubAgent 
                ? `<td style="color:#15803d; font-weight:bold; background-color:#dcfce7;">₹${fmt(row.sa_deposit)}</td>
                   <td style="color:#b91c1c; font-weight:bold; background-color:#fee2e2;">₹${fmt(row.sa_pending)}</td>`
                : `<td style="color:#9ca3af; background-color:#f8fafc;">-</td><td style="color:#9ca3af; background-color:#f8fafc;">-</td>`;

            return `<tr>
                <td>${idx + 1}</td>
                <td style="color:#2563eb; font-weight:bold;">${row.sub_agent_code}</td>
                <td style="font-weight:bold;">${row.series}-${row.ticket_number}</td>
                <td style="text-align:left;">${row.name}</td>
                ${drawsHtml}
                <td style="color:#15803d; font-weight:bold;">₹${fmt(row.ticket_paid)}</td>
                <td style="color:#b91c1c; font-weight:bold;">₹${fmt(row.ticket_remaining)}</td>
                ${depositCells}
            </tr>`;
        }).join("");

        const drawHeads = drawNumbers.map(dn => `<th>D${dn}</th>`).join("");

        const printContent = `
            <html><head><title>Management Customer Ledger</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 10px; padding: 15px; }
                h2 { text-align: center; margin-bottom: 15px; }
                table { width: 100%; border-collapse: collapse; text-align: center; }
                th, td { border: 1px solid #ddd; padding: 4px; }
                th { background-color: #f3f4f6; }
                tr:nth-child(even) { background-color: #f9fafb; }
            </style></head><body>
            <h2>Management Customer Ledger Report</h2>
            <table>
                <thead>
                    <tr>
                        <th rowspan="2">Sr.</th>
                        <th>Hierarchy</th>
                        <th colspan="2">Customer Details</th>
                        <th colspan="${drawNumbers.length}">Draws</th>
                        <th colspan="2">Ledger Amount (₹)</th>
                        <th colspan="2">Deposit Status (₹)</th>
                    </tr>
                    <tr>
                        <th>SA Code</th>
                        <th>Ticket No</th><th style="text-align:left;">Name</th>
                        ${drawHeads}
                        <th>Total Paid</th><th>Remaining</th>
                        <th>Total Deposited</th><th>Final Pending</th>
                    </tr>
                </thead>
                <tbody>${tableHtml}</tbody>
            </table>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},300);};</script>
            </body></html>
        `;
        const win = window.open("", "_blank");
        if (win) {
            win.document.write(printContent);
            win.document.close();
        }
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>

                {/* ══ FILTER SECTION ══ */}
                <Card className="border-0 shadow-sm mb-4 bg-body">
                    <CardBody>
                        <Row className="justify-content-center g-3 align-items-end">
                            <Col md={3} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                                        Scheme <span className="text-danger">*</span>
                                    </Label>
                                    <Input
                                        type="select"
                                        value={filters.scheme_id}
                                        onChange={(e) => {
                                            setFilters(p => ({ ...p, scheme_id: e.target.value }));
                                            setSearched(false);
                                        }}
                                        disabled={schemesLoading}
                                        style={{ height: '38px' }}
                                    >
                                        <option value="">{schemesLoading ? "Loading..." : "Select Scheme"}</option>
                                        {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                    </Input>
                                </FormGroup>
                            </Col>

                            {/* 🔥 AUTOCOMPLETE SEARCH BAR 🔥 */}
                            <Col md={4} sm={6} className="position-relative">
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                                        Search SA Code or Customer
                                    </Label>
                                    <Input
                                        type="text"
                                        placeholder="Type SA code, ticket, or name..."
                                        value={filters.search_term}
                                        disabled={!searched}
                                        onFocus={() => setShowDropdown(true)}
                                        onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                                        onChange={e => {
                                            setFilters(p => ({ ...p, search_term: e.target.value }));
                                            setShowDropdown(true);
                                        }}
                                        style={{ height: '38px' }}
                                    />
                                    {showDropdown && uniqueCodes.length > 0 && (
                                        <div className="position-absolute w-100 bg-body border rounded shadow-sm" style={{ top: '100%', left: 0, zIndex: 1000, maxHeight: '200px', overflowY: 'auto' }}>
                                            {uniqueCodes.map(mgt => (
                                                <div 
                                                    key={mgt.code} 
                                                    className="px-3 py-2 border-bottom text-body" 
                                                    style={{ cursor: 'pointer', fontSize: '13px' }}
                                                    onMouseDown={() => {
                                                        setFilters(p => ({ ...p, search_term: mgt.code }));
                                                        setShowDropdown(false);
                                                    }}
                                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bs-tertiary-bg)')}
                                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                >
                                                    <span className="fw-bold text-primary">{mgt.code}</span> - {mgt.name}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </FormGroup>
                            </Col>

                            <Col md={2} sm={6}>
                                <Button color="secondary" className="w-100 fw-medium" onClick={handleSearch} disabled={loading || !filters.scheme_id} style={{ height: '38px', backgroundColor: '#6d957d', borderColor: '#6d957d' }}>
                                    {loading ? <Spinner size="sm" /> : "Fetch Data"}
                                </Button>
                            </Col>

                            {searched && filteredData.length > 0 && (
                                <Col md={3} sm={12} className="text-end">
                                    <Button color="success" outline size="sm" className="me-2" onClick={exportToExcel}><i className="ri-file-excel-2-line me-1"></i> Excel</Button>
                                    <Button color="danger" outline size="sm" className="me-2" onClick={exportToPDF}><i className="ri-file-pdf-line me-1"></i> PDF</Button>
                                    <Button color="secondary" outline size="sm" onClick={handlePrint}><i className="ri-printer-line me-1"></i> Print</Button>
                                </Col>
                            )}
                        </Row>
                    </CardBody>
                </Card>

                {/* ══ ROW-WISE RESULTS TABLE ══ */}
                {searched && (
                    <Card className="border shadow-sm">
                        <CardBody className="p-0 table-responsive" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                            <Table bordered hover className="align-middle mb-0 text-center text-body" style={{ fontSize: "12px", whiteSpace: "nowrap" }}>
                                <thead className="table-light fw-bold position-sticky top-0 shadow-sm" style={{ zIndex: 1 }}>
                                    <tr>
                                        <th className="py-3" rowSpan={2}>Sr</th>
                                        <th className="py-3" colSpan={1}>Hierarchy</th>
                                        <th className="py-3" colSpan={4}>Customer Details</th>
                                        <th className="py-3" colSpan={drawNumbers.length}>Draws</th>
                                        
                                        {/* 🔥 Headers Updated to native BS5 table classes 🔥 */}
                                        <th className="py-3 bg-primary-subtle" colSpan={2}>Ledger Amount (₹)</th>
                                        <th className="py-3 bg-info-subtle" colSpan={2}>Deposit Status (₹)</th>
                                    </tr>
                                    <tr>
                                        <th className="py-2 text-primary">SA Code</th>
                                        
                                        <th className="py-2">Ticket No</th>
                                        <th className="text-start ps-3 py-2">Customer Name</th>
                                        <th className="py-2">Phone</th>
                                        <th className="py-2">Paid Draws</th>
                                        
                                        {drawNumbers.map(dn => <th key={dn} className="py-2">D{dn}</th>)}
                                        
                                        {/* Ticket Ledger Columns */}
                                        <th className="py-2 bg-primary-subtle">Total Paid</th>
                                        <th className="py-2 bg-primary-subtle">Remaining</th>
                                        
                                        {/* Bulk Deposit Columns */}
                                        <th className="py-2 bg-info-subtle">Total Deposited</th>
                                        <th className="py-2 bg-info-subtle">Final Pending</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.length === 0 ? (
                                        <tr>
                                            <td colSpan={11 + drawNumbers.length} className="text-center py-5 text-muted fs-5">No data found matching your search.</td>
                                        </tr>
                                    ) : (
                                        filteredData.map((row, idx) => {
                                            const paidCount = drawNumbers.filter(dn => row.draw_payments[dn] === "paid" || row.draw_payments[dn] === "Yes").length;
                                            
                                            // Identify first row of a sub agent to render Bulk Deposits only once
                                            const isNewSubAgent = idx === 0 || filteredData[idx - 1].sub_agent_code !== row.sub_agent_code;
                                            
                                            return (
                                                <tr key={row.id}>
                                                    <td className="text-body-secondary fw-bold">{idx + 1}</td>
                                                    <td className="fw-bold text-primary">{row.sub_agent_code}</td>
                                                    
                                                    <td className="fw-bold fs-6">{row.series}-{row.ticket_number}</td>
                                                    <td className="text-start ps-3 fw-bold">{row.name}</td>
                                                    <td className="text-body-secondary">{row.phone}</td>
                                                    <td className="fw-bold">{paidCount}</td>
                                                    
                                                    {drawNumbers.map(dn => {
                                                        const isPaid = row.draw_payments[dn] === "paid" || row.draw_payments[dn] === "Yes";
                                                        return (
                                                            <td key={dn} className={isPaid ? "text-success fw-bold bg-success-subtle" : "text-danger fw-bold"}>
                                                                {isPaid ? "Paid" : "Pend"}
                                                            </td>
                                                        );
                                                    })}
                                                    
                                                    {/* Ledger Output */}
                                                    <td className="fw-bold text-success bg-primary-subtle">₹{fmt(row.ticket_paid)}</td>
                                                    <td className={`fw-bold bg-primary-subtle ${row.ticket_remaining > 0 ? "text-danger" : "text-secondary"}`}>
                                                        ₹{fmt(row.ticket_remaining)}
                                                    </td>

                                                    {/* Bulk Deposits - Only show on the first row of that agent group */}
                                                    {isNewSubAgent ? (
                                                        <>
                                                            <td className="fw-bold text-success bg-info-subtle">₹{fmt(row.sa_deposit)}</td>
                                                            <td className={`fw-bold bg-info-subtle ${row.sa_pending > 0 ? "text-danger" : "text-secondary"}`}>
                                                                ₹{fmt(row.sa_pending)}
                                                            </td>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <td className="text-muted bg-info-subtle border-top-0 border-bottom-0">-</td>
                                                            <td className="text-muted bg-info-subtle border-top-0 border-bottom-0">-</td>
                                                        </>
                                                    )}
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </Table>
                        </CardBody>
                    </Card>
                )}

            </Container>
        </div>
    );
};

export default ManagementCustomerReport;
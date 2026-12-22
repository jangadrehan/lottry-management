import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card, CardBody, Col, Container, Row, Table,
    Spinner, Button, Input, Badge, Label
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const api = new APIClient();

/* ─────────────── Interfaces ─────────────── */
interface SchemeOption { id: number; scheme_name: string; is_active?: boolean; }
interface SubAgentOption { id: number; sub_agent_code: string; name: string; }

interface TicketRow {
    id: number;
    ticket_number: string;
    series: string;
    name: string;
    phone: string;
    village?: string | null;
    draw_payments?: Record<number, "paid" | "pending">;
    draw_marked_by?: Record<number, string | null>;
}

interface LedgerData {
    sub_agent: { id: number; sub_agent_code: string; name: string; phone: string; village: string; };
    scheme_name: string;
    draw_numbers: number[];
    tickets: TicketRow[];
}

const SubAgentCustomerPaymentReport: React.FC = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [data, setData] = useState<LedgerData | null>(null);

    // Dropdowns
    const [schemes, setSchemes] = useState<SchemeOption[]>([]);
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | null>(null);

    const [subAgents, setSubAgents] = useState<SubAgentOption[]>([]);
    const [selectedSubAgentId, setSelectedSubAgentId] = useState<number | null>(null);

    // Filters
    const [selectedDraw, setSelectedDraw] = useState<number>(1);
    const [paymentFilter, setPaymentFilter] = useState<"all" | "paid" | "pending">("all");
    const [search, setSearch] = useState("");

    /* ══════════════════════════════════════════
       Fetch Initial Dropdown Data
    ══════════════════════════════════════════ */
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [schemesRes, subAgentsRes] = await Promise.all([
                    api.get("/api/admin/schemes"),
                    api.get("/api/admin/sub-agents")
                ]);

                const schemeList: SchemeOption[] = schemesRes?.data?.data ?? schemesRes?.data ?? [];
                setSchemes(schemeList);
                if (schemeList.length > 0) {
                    const active = schemeList.find(s => s.is_active === true);
                    setSelectedSchemeId(active ? active.id : schemeList[0].id);
                }

                const saList: SubAgentOption[] = subAgentsRes?.data?.data ?? subAgentsRes?.data ?? [];
                setSubAgents(saList);
                if (saList.length > 0) {
                    setSelectedSubAgentId(saList[0].id);
                }
            } catch {
                toast.error("Failed to load configurations.");
            } finally {
                setPageLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    /* ══════════════════════════════════════════
       Fetch Ledger Data on Selection Change
    ══════════════════════════════════════════ */
    const fetchLedgerData = useCallback(async () => {
        if (!selectedSchemeId || !selectedSubAgentId) {
            setData(null);
            return;
        }
        setLoading(true);
        try {
            // Reusing the ledger endpoint since it contains the exact ticket and payment array we need
            const res: any = await api.get(`/api/admin/subscriptions/ledger/${selectedSubAgentId}?scheme_id=${selectedSchemeId}`);
            const d = res?.data?.data ?? res?.data ?? res;
            
            // Normalize tickets
            d.tickets = d.tickets ?? d.customers ?? d.members ?? [];
            d.tickets = d.tickets.map((t: any) => ({
                ...t,
                draw_payments: t.draw_payments ?? t.payments ?? {},
            }));

            setData(d);

            if (d.draw_numbers && d.draw_numbers.length > 0 && !d.draw_numbers.includes(selectedDraw)) {
                setSelectedDraw(d.draw_numbers[0]);
            }
        } catch (err) {
            toast.error("Failed to load customer payment data.");
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [selectedSchemeId, selectedSubAgentId, selectedDraw]);

    useEffect(() => {
        fetchLedgerData();
    }, [fetchLedgerData]);

    /* ══════════════════════════════════════════
       Filtering Logic
    ══════════════════════════════════════════ */
    const filteredTickets = useMemo(() => {
        if (!data) return [];
        let filtered = data.tickets;

        // 1. Filter by Payment Status for the selected draw
        if (paymentFilter !== "all") {
            filtered = filtered.filter(t => {
                const status = t.draw_payments?.[selectedDraw] ?? "pending";
                return status === paymentFilter;
            });
        }

        // 2. Filter by Search Query (Name or Ticket Number)
        if (search.trim()) {
            const lowerQuery = search.toLowerCase();
            filtered = filtered.filter(t => 
                t.name.toLowerCase().includes(lowerQuery) || 
                t.ticket_number.toLowerCase().includes(lowerQuery) ||
                (t.phone && t.phone.includes(lowerQuery))
            );
        }

        return filtered;
    }, [data, selectedDraw, paymentFilter, search]);

    const totalPaidInDraw = data?.tickets.filter(t => t.draw_payments?.[selectedDraw] === "paid").length || 0;
    const totalPendingInDraw = (data?.tickets.length || 0) - totalPaidInDraw;

    /* ══════════════════════════════════════════
       Export to Excel
    ══════════════════════════════════════════ */
    const exportToExcel = () => {
        if (!filteredTickets.length) { toast.error("No data to export."); return; }
        const rows = filteredTickets.map((t, i) => {
            const status = t.draw_payments?.[selectedDraw] === "paid" ? "Paid" : "Pending";
            const method = t.draw_marked_by?.[selectedDraw] === "Online Payment" ? "Online" : "Cash";
            return {
                "Sr No.": i + 1,
                "Ticket No": `${t.series}-${t.ticket_number}`,
                "Customer Name": t.name,
                "Mobile": t.phone || "-",
                "Village": t.village || "-",
                "Draw": selectedDraw,
                "Status": status,
                "Payment Method": status === "Paid" ? method : "-"
            };
        });
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Customer Payments");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), `SubAgent_Customer_Payments_Draw${selectedDraw}.xlsx`);
        toast.success("Excel exported successfully!");
    };

    /* ══════════════════════════════════════════
       Print Report
    ══════════════════════════════════════════ */
    const handlePrint = () => {
        if (!data) return;
        const sa = data.sub_agent;
        
        const tableRows = filteredTickets.map((t, i) => {
            const isPaid = t.draw_payments?.[selectedDraw] === "paid";
            const isOnline = t.draw_marked_by?.[selectedDraw] === 'Online Payment';
            
            return `
            <tr>
                <td>${i + 1}</td>
                <td style="font-weight:bold;">${t.series}-${t.ticket_number}</td>
                <td style="text-align:left; padding-left:10px;">${t.name}</td>
                <td>${t.phone || "-"}</td>
                <td>${t.village || "-"}</td>
                <td style="font-weight:bold; color:${isPaid ? '#15803d' : '#b91c1c'};">
                    ${isPaid ? 'Paid ✓' : 'Pending ✗'}
                    ${isPaid && isOnline ? '<br/><small style="color:#0284c7;">(Online)</small>' : ''}
                </td>
            </tr>`;
        }).join("");

        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(`<!DOCTYPE html><html><head>
        <title>Customer Payment List — ${sa.sub_agent_code}</title>
        <style>
            body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; color: #000; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h2 { margin: 0 0 5px 0; font-size: 22px; text-transform: uppercase; }
            .header h3 { margin: 0 0 10px 0; font-size: 16px; color: #444; }
            .info-box { display: flex; justify-content: space-between; border: 2px solid #000; padding: 10px 15px; margin-bottom: 15px; background: #f9f9f9; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; text-align: center; }
            th, td { border: 1px solid #000; padding: 8px 5px; }
            th { background-color: #e5e5e5; font-size: 13px; text-transform: uppercase; }
            td { font-size: 12px; }
            .summary { margin-top: 15px; font-size: 14px; font-weight: bold; display: flex; gap: 20px; }
            .summary span { padding: 5px 10px; border: 1px solid #000; background: #f0f0f0; }
        </style></head><body>
            <div class="header">
                <h2>Sub Agent Customer Payment List</h2>
                <h3>Scheme: ${data.scheme_name} | Draw Round: ${selectedDraw}</h3>
            </div>
            <div class="info-box">
                <div>Sub Agent: ${sa.name} (${sa.sub_agent_code})</div>
                <div>Filter Applied: ${paymentFilter.toUpperCase()}</div>
                <div>Date: ${new Date().toLocaleDateString("en-IN")}</div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th style="width:50px;">Sr.</th>
                        <th style="width:100px;">Ticket No.</th>
                        <th style="text-align:left; padding-left:10px;">Customer Name</th>
                        <th style="width:120px;">Mobile</th>
                        <th style="width:120px;">Village</th>
                        <th style="width:100px;">Status</th>
                    </tr>
                </thead>
                <tbody>${tableRows || '<tr><td colSpan="6" style="padding:20px;">No customers found for this filter.</td></tr>'}</tbody>
            </table>
            <div class="summary">
                <span>Total Filtered: ${filteredTickets.length}</span>
                <span style="color:#15803d;">Total Paid: ${totalPaidInDraw}</span>
                <span style="color:#b91c1c;">Total Pending: ${totalPendingInDraw}</span>
            </div>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);};</script>
        </body></html>`);
        win.document.close();
    };

    if (pageLoading) return <div className="d-flex align-items-center justify-content-center vh-100"><Spinner color="success" /></div>;

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-body">
                    <CardBody className="p-4 p-lg-5">
                        
                        {/* ── HEADER & GLOBAL DROPDOWNS ── */}
                        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 border-bottom pb-4">
                            <div className="d-flex align-items-center gap-3">
                                <Button outline color="secondary" size="sm" onClick={() => navigate(-1)} className="fw-medium">← Back</Button>
                                <h4 className="mb-0 fw-bold text-body">Customer Payment List</h4>
                            </div>
                            <div className="d-flex flex-wrap align-items-center gap-3">
                                <div className="d-flex align-items-center gap-2">
                                    <Label className="fw-bold small text-uppercase mb-0 text-muted">Sub Agent:</Label>
                                    <Input type="select" value={selectedSubAgentId || ""} onChange={e => setSelectedSubAgentId(Number(e.target.value))} className="fw-bold border-secondary-subtle shadow-sm" style={{ width: "220px" }}>
                                        {subAgents.map(sa => <option key={sa.id} value={sa.id}>{sa.name} ({sa.sub_agent_code})</option>)}
                                    </Input>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <Label className="fw-bold small text-uppercase mb-0 text-muted">Scheme:</Label>
                                    <Input type="select" value={selectedSchemeId || ""} onChange={e => setSelectedSchemeId(Number(e.target.value))} className="fw-bold border-secondary-subtle shadow-sm" style={{ width: "180px" }}>
                                        {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                    </Input>
                                </div>
                            </div>
                        </div>

                        {!data && !loading ? (
                            <div className="text-center py-5">
                                <h4 className="text-muted fw-bold">No Data Found</h4>
                                <p className="text-muted">Please select a valid Sub Agent and Scheme.</p>
                            </div>
                        ) : loading ? (
                            <div className="text-center py-5"><Spinner color="primary" /></div>
                        ) : (
                            <>
                                {/* ── SUB AGENT BANNER ── */}
                                <div className="p-4 mb-4 border rounded-4 bg-body-tertiary shadow-sm d-flex justify-content-between align-items-center flex-wrap gap-4">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold fs-3 shadow" style={{ width: "65px", height: "65px" }}>
                                            {data?.sub_agent.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="fw-bold mb-1 text-primary">{data?.sub_agent.sub_agent_code} - {data?.sub_agent.name}</h3>
                                            <div className="text-body-secondary fw-medium">Mobile: {data?.sub_agent.phone || "—"} | Village: {data?.sub_agent.village || "—"}</div>
                                        </div>
                                    </div>
                                    <div className="d-flex gap-3 text-center">
                                        <div className="bg-body border rounded-3 p-2 px-3 shadow-sm">
                                            <div className="small text-muted fw-bold text-uppercase">Total Customers</div>
                                            <div className="fs-5 fw-bold text-primary">{data?.tickets.length}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* ── DRAW NAV & FILTERS ── */}
                                <div className="d-flex flex-wrap justify-content-between align-items-end mb-3 gap-3">
                                    <div>
                                        <Label className="fw-bold small text-uppercase text-muted mb-2">Select Draw Round:</Label>
                                        <div className="d-flex flex-wrap gap-2">
                                            {data?.draw_numbers.map(dn => (
                                                <Button key={dn} color={selectedDraw === dn ? "success" : "light"}
                                                    className={`rounded-pill px-4 py-1 fw-bold border-0 ${selectedDraw === dn ? "shadow" : "text-body-secondary border"}`}
                                                    style={{ transition: "all 0.2s" }} onClick={() => setSelectedDraw(dn)}>
                                                    Draw {dn}
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="d-flex flex-wrap gap-2 align-items-center">
                                        <Button color="success" outline onClick={exportToExcel} className="fw-medium bg-body shadow-sm"><i className="ri-file-excel-2-line me-1"></i> Excel</Button>
                                        <Button color="secondary" outline onClick={handlePrint} className="fw-medium bg-body shadow-sm"><i className="ri-printer-line me-1"></i> Print Report</Button>
                                    </div>
                                </div>

                                {/* ── TABLE CONTROLS ── */}
                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 bg-light p-3 rounded-3 border">
                                    <div className="d-flex gap-2">
                                        <Button size="sm" color={paymentFilter === "all" ? "dark" : "light"} className={paymentFilter === "all" ? "" : "text-muted border"} onClick={() => setPaymentFilter("all")}>All ({data?.tickets.length})</Button>
                                        <Button size="sm" color={paymentFilter === "paid" ? "success" : "light"} className={paymentFilter === "paid" ? "" : "text-muted border"} onClick={() => setPaymentFilter("paid")}>Paid ({totalPaidInDraw})</Button>
                                        <Button size="sm" color={paymentFilter === "pending" ? "danger" : "light"} className={paymentFilter === "pending" ? "" : "text-muted border"} onClick={() => setPaymentFilter("pending")}>Pending ({totalPendingInDraw})</Button>
                                    </div>
                                    <div>
                                        <Input type="text" placeholder="Search customer or ticket..." value={search} onChange={e => setSearch(e.target.value)} className="shadow-sm" style={{ width: "250px" }} />
                                    </div>
                                </div>

                                {/* ── TABLE ── */}
                                <div className="table-responsive shadow-sm rounded-3 border mb-4 bg-body">
                                    <Table hover className="align-middle text-center mb-0" style={{ whiteSpace: "nowrap" }}>
                                        <thead className="table-light text-muted text-uppercase small">
                                            <tr>
                                                <th className="py-3" style={{ width: "60px" }}>Sr.</th>
                                                <th className="py-3">Ticket No.</th>
                                                <th className="py-3 text-start ps-4">Customer Name</th>
                                                <th className="py-3">Mobile No.</th>
                                                <th className="py-3">Village</th>
                                                <th className="py-3">Payment Status (Draw {selectedDraw})</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredTickets.length === 0 ? (
                                                <tr><td colSpan={6} className="p-5 text-muted fs-5">No customers found matching the filter.</td></tr>
                                            ) : (
                                                filteredTickets.map((t, index) => {
                                                    const isPaid = t.draw_payments?.[selectedDraw] === "paid";
                                                    const isOnline = t.draw_marked_by?.[selectedDraw] === 'Online Payment';
                                                    
                                                    return (
                                                        <tr key={t.id}>
                                                            <td className="fw-bold text-muted">{index + 1}</td>
                                                            <td><Badge color="light" className="text-primary border fs-6">{t.series}-{t.ticket_number}</Badge></td>
                                                            <td className="text-start ps-4 fw-bold text-body">{t.name}</td>
                                                            <td className="text-muted">{t.phone || "—"}</td>
                                                            <td className="text-muted">{t.village || "—"}</td>
                                                            <td>
                                                                {isPaid ? (
                                                                    <div className="d-flex flex-column align-items-center justify-content-center">
                                                                        <Badge color={isOnline ? "info" : "success"} pill className="px-3 py-1 fw-bold shadow-sm" style={{ fontSize: "11px" }}>
                                                                            <i className="ri-check-line me-1"></i> Paid {isOnline && "(Online)"}
                                                                        </Badge>
                                                                    </div>
                                                                ) : (
                                                                    <Badge color="danger" pill className="px-3 py-1 fw-bold bg-danger-subtle text-danger border border-danger-subtle" style={{ fontSize: "11px" }}>
                                                                        <i className="ri-close-line me-1"></i> Pending
                                                                    </Badge>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            </>
                        )}
                    </CardBody>
                </Card>
            </Container>
        </div>
    );
};

export default SubAgentCustomerPaymentReport;
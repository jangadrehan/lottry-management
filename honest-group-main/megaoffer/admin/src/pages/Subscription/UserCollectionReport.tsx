import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card, CardBody, Container, Table,
    Spinner, Button, Input, Label, Badge, Row, Col
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const api = new APIClient();

interface CollectionRow {
    id: string | number;
    type: string; // "Ticket Marked" | "Ledger Deposit"
    user: string;
    date: string;
    sub_agent_name: string;
    sub_agent_code: string;
    scheme_name: string;
    draw_number: number | string;
    ticket_count: number;
    ticket_price: number;
    cash_amount?: number;
    online_amount?: number;
    collected_amount: number;
    nondh?: string;
}

const fmt = (v: any): string => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? "0" : n.toLocaleString("en-IN");
};

const fmtDate = (d: string) => {
    if (!d) return "—";
    
    // Parse into a real JS Date object to automatically convert UTC to your local timezone (IST)
    const dateObj = new Date(d);
    
    // Check if it parsed successfully
    if (!isNaN(dateObj.getTime())) {
        const day = String(dateObj.getDate()).padStart(2, '0');
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const year = dateObj.getFullYear();
        return `${day}-${month}-${year}`;
    }

    // Fallback just in case it's a simple string
    const datePart = d.split('T')[0];
    return datePart.split("-").reverse().join("-");
};
const UserCollectionReport: React.FC = () => {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<CollectionRow[]>([]);
    const [usersList, setUsersList] = useState<string[]>([]);
    const [summary, setSummary] = useState({ 
        ticket_marked_total: 0, 
        ledger_deposit_total: 0, 
        cash_total: 0, 
        online_total: 0, 
        total_tickets: 0 
    });

    const [selectedDate, setSelectedDate] = useState<string>("");
    const [selectedUser, setSelectedUser] = useState<string>("all");
    const [selectedType, setSelectedType] = useState<string>("all");

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        setSelectedDate(today);
    }, []);

    const fetchReport = useCallback(async () => {
        setLoading(true);
        try {
            const dateQuery = selectedDate ? `&date=${selectedDate}` : "";
            const res: any = await api.get(
                `/api/admin/reports/user-collection?user_name=${selectedUser}${dateQuery}`
            );

            let result = res;
            if (res?.data?.data !== undefined) result = res.data;
            else if (res?.data !== undefined && Array.isArray(res.data)) result = res;
            else if (res?.data !== undefined) result = res.data;

            const fetchedData = result.data || [];
            setData(fetchedData);
            setUsersList(result.users || []);

            const calcSummary = result.summary || {
                ticket_marked_total: fetchedData.filter((r:any) => r.type === 'Ticket Marked').reduce((acc: number, row: any) => acc + Number(row.collected_amount || 0), 0),
                ledger_deposit_total: fetchedData.filter((r:any) => r.type === 'Ledger Deposit').reduce((acc: number, row: any) => acc + Number(row.collected_amount || 0), 0),
                cash_total: fetchedData.filter((r:any) => r.type === 'Ledger Deposit').reduce((acc: number, row: any) => acc + Number(row.cash_amount || 0), 0),
                online_total: fetchedData.filter((r:any) => r.type === 'Ledger Deposit').reduce((acc: number, row: any) => acc + Number(row.online_amount || 0), 0),
                total_tickets: fetchedData.filter((r:any) => r.type === 'Ticket Marked').reduce((acc: number, row: any) => acc + Number(row.ticket_count || 0), 0),
            };

            setSummary(calcSummary);
            setCurrentPage(1);
        } catch (err) {
            console.error("Collection report error:", err);
            toast.error("Failed to load collection report.");
        } finally {
            setLoading(false);
        }
    }, [selectedDate, selectedUser]);

    useEffect(() => {
        if (selectedDate !== undefined) {
            fetchReport();
        }
    }, [fetchReport, selectedDate]);

    const filteredData = useMemo(() => {
        if (selectedType === "all") return data;
        return data.filter(item => item.type === selectedType);
    }, [data, selectedType]);

    const totalRecords = filteredData.length;
    const totalPages = Math.ceil(totalRecords / pageSize) || 1;
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalRecords);
    const paginatedData = filteredData.slice(startIndex, endIndex);

    const goToPage = (page: number) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    const handlePageSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPageSize(parseInt(e.target.value, 10));
        setCurrentPage(1);
    };

    const exportToExcel = () => {
        if (!filteredData.length) { toast.error("No data to export."); return; }
        const rows = filteredData.map((t, i) => ({
            "Sr No.": i + 1,
            "Date": fmtDate(t.date),
            "Record Type": t.type,
            "Collected By (User)": t.user,
            "Sub Agent Name": t.sub_agent_name,
            "Sub Agent Code": t.sub_agent_code,
            "Scheme": t.scheme_name,
            "Draw Round": t.draw_number,
            "Tickets": t.ticket_count,
            "Cash Amount": t.cash_amount || 0,
            "Online Amount": t.online_amount || 0,
            "Total Amount": t.collected_amount,
            "Note": t.nondh || "-"
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "User_Collection");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), `User_Collection_${selectedDate || "All_Time"}.xlsx`);
        toast.success("Excel exported successfully!");
    };

    const handlePrint = () => {
        if (!filteredData.length) { toast.error("No data to print."); return; }
        const tableRows = filteredData.map((t, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${fmtDate(t.date)}</td>
                <td style="font-weight:bold;">${t.type}</td>
                <td style="font-weight:bold; color:#0284c7;">${t.user || "—"}</td>
                <td style="text-align:left; padding-left:10px;">${t.sub_agent_name}<br/><small style="color:#555;">${t.sub_agent_code}</small></td>
                <td>${t.scheme_name}</td>
                <td>Draw ${t.draw_number}</td>
                <td style="color:#15803d; font-weight:bold;">₹${fmt(t.cash_amount || 0)}</td>
                <td style="color:#1d4ed8; font-weight:bold;">₹${fmt(t.online_amount || 0)}</td>
                <td style="font-weight:bold; background-color:#f0fdf4; color:#15803d; font-size:13px;">₹${fmt(t.collected_amount)}</td>
            </tr>`).join("");

        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(`<!DOCTYPE html><html><head>
        <title>User Collection Report</title>
        <style>
            @page { margin: 10mm; size: A4 landscape; }
            body { font-family: Arial, sans-serif; font-size: 12px; padding: 10px; color: #000; }
            .header { text-align: center; margin-bottom: 15px; }
            .header h2 { margin: 0 0 5px 0; font-size: 22px; text-transform: uppercase; }
            .info-box { display: flex; justify-content: space-between; border: 2px solid #000; padding: 10px 15px; margin-bottom: 15px; background: #f9f9f9; font-weight: bold; }
            table { width: 100%; border-collapse: collapse; text-align: center; margin-bottom: 20px;}
            th, td { border: 1px solid #000; padding: 6px 4px; }
            th { background-color: #e5e5e5; font-size: 11px; text-transform: uppercase; }
            td { font-size: 11px; }
            .summary-container { display: flex; justify-content: flex-end; gap: 15px; flex-wrap: wrap;}
            .summary-box { padding: 10px 15px; border: 2px solid #000; font-size: 13px; font-weight: bold; text-align: right;}
            .bg-green { background: #dcfce7; color: #15803d; }
            .bg-blue { background: #dbeafe; color: #1d4ed8; }
            .bg-dark { background: #f1f5f9; color: #0f172a; }
        </style></head><body>
            <div class="header"><h2>યુઝર કલેક્શન રિપોર્ટ (User Collection Report)</h2></div>
            <div class="info-box">
                <div>Selected User: ${selectedUser === 'all' ? 'All Users' : selectedUser}</div>
                <div>Record Type: ${selectedType === 'all' ? 'All Records' : selectedType}</div>
                <div>Date: ${selectedDate ? fmtDate(selectedDate) : 'All Time (બધી તારીખો)'}</div>
            </div>
            <table>
                <thead>
                    <tr>
                        <th style="width:40px;">Sr.</th>
                        <th>Date</th>
                        <th>Record Type</th>
                        <th>User</th>
                        <th style="text-align:left; padding-left:10px;">Sub Agent</th>
                        <th>Scheme</th>
                        <th>Draw</th>
                        <th>Cash (₹)</th>
                        <th>Online (₹)</th>
                        <th>Total Amount (₹)</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
            <div class="summary-container">
                <div class="summary-box bg-dark">Total Tickets:<br><span style="font-size:16px;">${summary.total_tickets}</span></div>
                <div class="summary-box bg-blue">Total Tickets Collect (SubAgent):<br><span style="font-size:16px;">₹${fmt(summary.ticket_marked_total)}</span></div>
                <div class="summary-box bg-green">Total Admin Deposit:<br><span style="font-size:16px;">₹${fmt(summary.ledger_deposit_total)}</span></div>
                <div class="summary-box bg-green">Cash Deposit:<br><span style="font-size:16px;">₹${fmt(summary.cash_total)}</span></div>
                <div class="summary-box bg-blue">Online Deposit:<br><span style="font-size:16px;">₹${fmt(summary.online_total)}</span></div>
            </div>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);};</script>
        </body></html>`);
        win.document.close();
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <div style={{ maxWidth: "1600px", margin: "0 auto" }}>
                    
                    <Row className="mb-4 g-3">
                        <Col lg={3} sm={6}>
                            <Card className="border-0 shadow-sm bg-primary-subtle text-primary h-100">
                                <CardBody className="d-flex align-items-center">
                                    <div className="flex-grow-1">
                                        <h6 className="fw-bold text-uppercase mb-2" style={{ letterSpacing: "0.5px" }}>Tickets Collection</h6>
                                        <h3 className="fw-bolder mb-0">₹ {fmt(summary.ticket_marked_total)}</h3>
                                        <div className="text-muted small mt-1">SubAgent gathered from Customers</div>
                                    </div>
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-primary rounded fs-3">
                                            <i className="ri-team-line"></i>
                                        </span>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                        <Col lg={3} sm={6}>
                            <Card className="border-0 shadow-sm bg-success-subtle text-success h-100">
                                <CardBody className="d-flex align-items-center">
                                    <div className="flex-grow-1">
                                        <h6 className="fw-bold text-uppercase mb-2" style={{ letterSpacing: "0.5px" }}>Admin Deposits</h6>
                                        <h3 className="fw-bolder mb-0">₹ {fmt(summary.ledger_deposit_total)}</h3>
                                        <div className="text-muted small mt-1">SubAgent submitted to Admin</div>
                                    </div>
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-success rounded fs-3">
                                            <i className="ri-wallet-3-line"></i>
                                        </span>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                        <Col lg={3} sm={6}>
                            <Card className="border-0 shadow-sm bg-info-subtle text-info h-100">
                                <CardBody className="d-flex align-items-center">
                                    <div className="flex-grow-1">
                                        <h6 className="fw-bold text-uppercase mb-2" style={{ letterSpacing: "0.5px" }}>Cash / Online Split</h6>
                                        <h4 className="fw-bolder mb-0 text-success">Cash: ₹ {fmt(summary.cash_total)}</h4>
                                        <h5 className="fw-bolder mb-0 text-info mt-1">Online: ₹ {fmt(summary.online_total)}</h5>
                                    </div>
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-info rounded fs-3">
                                            <i className="ri-bank-card-line"></i>
                                        </span>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                        <Col lg={3} sm={6}>
                            <Card className="border-0 shadow-sm bg-dark-subtle text-dark h-100">
                                <CardBody className="d-flex align-items-center">
                                    <div className="flex-grow-1">
                                        <h6 className="fw-bold text-uppercase mb-2" style={{ letterSpacing: "0.5px" }}>Tickets Processed</h6>
                                        <h3 className="fw-bolder mb-0">{summary.total_tickets}</h3>
                                        <div className="text-muted small mt-1">Total count marked paid</div>
                                    </div>
                                    <div className="avatar-sm flex-shrink-0">
                                        <span className="avatar-title bg-dark rounded fs-3">
                                            <i className="ri-coupon-3-line"></i>
                                        </span>
                                    </div>
                                </CardBody>
                            </Card>
                        </Col>
                    </Row>

                    <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-body">
                        <CardBody className="p-4 p-lg-5">

                            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 border-bottom pb-4">
                                <div className="d-flex align-items-center gap-3">
                                    <Button outline color="secondary" size="sm" onClick={() => navigate(-1)} className="fw-medium">← Back</Button>
                                    <h4 className="mb-0 fw-bold text-body">Daily User Collection</h4>
                                </div>
                                <div className="d-flex flex-wrap align-items-center gap-3">
                                    
                                    <div className="d-flex align-items-center gap-2">
                                        <Label className="fw-bold small text-uppercase mb-0 text-muted">Type:</Label>
                                        <Input type="select" value={selectedType} onChange={e => {setSelectedType(e.target.value); setCurrentPage(1);}} className="fw-bold border-secondary-subtle shadow-sm" style={{ width: "160px" }}>
                                            <option value="all">All Records</option>
                                            <option value="Ticket Marked">Ticket Collection</option>
                                            <option value="Ledger Deposit">Admin Deposit</option>
                                        </Input>
                                    </div>

                                    <div className="d-flex align-items-center gap-2">
                                        <Label className="fw-bold small text-uppercase mb-0 text-muted">Date:</Label>
                                        <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="fw-bold border-secondary-subtle shadow-sm" />
                                        {selectedDate && (
                                            <Button color="light" size="sm" onClick={() => setSelectedDate("")} title="Clear Date">
                                                <i className="ri-close-line"></i>
                                            </Button>
                                        )}
                                    </div>
                                    
                                    <div className="d-flex align-items-center gap-2">
                                        <Label className="fw-bold small text-uppercase mb-0 text-muted">User:</Label>
                                        <Input type="select" value={selectedUser} onChange={e => setSelectedUser(e.target.value)} className="fw-bold border-secondary-subtle shadow-sm" style={{ width: "160px" }}>
                                            <option value="all">All Users</option>
                                            {usersList.map(u => <option key={u} value={u}>{u}</option>)}
                                        </Input>
                                    </div>
                                    <Button color="success" outline onClick={exportToExcel} className="fw-medium bg-body shadow-sm"><i className="ri-file-excel-2-line me-1"></i> Excel</Button>
                                    <Button color="secondary" outline onClick={handlePrint} className="fw-medium bg-body shadow-sm"><i className="ri-printer-line me-1"></i> Print</Button>
                                </div>
                            </div>

                            {loading ? (
                                <div className="text-center py-5"><Spinner color="primary" /></div>
                            ) : filteredData.length === 0 ? (
                                <div className="text-center py-5">
                                    <h4 className="text-muted fw-bold">No Collections Found</h4>
                                    <p className="text-muted">No {selectedType === 'all' ? 'payments' : selectedType} were recorded by {selectedUser === 'all' ? 'any user' : selectedUser} {selectedDate ? `on ${fmtDate(selectedDate)}` : 'in the selected period'}.</p>
                                </div>
                            ) : (
                                <>
                                    <div className="table-responsive shadow-sm rounded-3 border bg-body">
                                        <Table hover className="align-middle text-center mb-0" style={{ whiteSpace: "nowrap" }}>
                                            <thead className="table-light text-muted text-uppercase small">
                                                <tr>
                                                    <th className="py-3" style={{ width: "60px" }}>Sr.</th>
                                                    <th className="py-3">Date</th>
                                                    <th className="py-3 text-start">Record Type</th>
                                                    <th className="py-3 text-start ps-3">User</th>
                                                    <th className="py-3 text-start">Sub Agent</th>
                                                    <th className="py-3">Scheme / Draw</th>
                                                    <th className="py-3">Tickets</th>
                                                    <th className="py-3 text-success">Cash (₹)</th>
                                                    <th className="py-3 text-info">Online (₹)</th>
                                                    <th className="py-3 text-end pe-4">Total Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {paginatedData.map((t, index) => (
                                                    <tr key={t.id}>
                                                        <td className="fw-bold text-muted">{startIndex + index + 1}</td>
                                                        <td className="text-muted small fw-semibold">{fmtDate(t.date)}</td>
                                                        <td className="text-start">
                                                            {t.type === 'Ticket Marked' ? (
                                                                <Badge color="primary" className="px-2 py-1 fs-6"><i className="ri-user-received-2-line"></i> Ticket Collected</Badge>
                                                            ) : (
                                                                <Badge color="warning" className="px-2 py-1 fs-6"><i className="ri-bank-line"></i> Admin Deposit</Badge>
                                                            )}
                                                        </td>
                                                        <td className="text-start ps-3 fw-bold text-dark text-uppercase">{t.user || "System"}</td>
                                                        <td className="text-start fw-bold">
                                                            {t.sub_agent_name}
                                                            <div className="text-muted small fw-normal">Code: <span className="text-dark fw-bold">{t.sub_agent_code}</span></div>
                                                        </td>
                                                        <td className="text-muted fw-medium">
                                                            <div className="text-dark fw-semibold">{t.scheme_name}</div>
                                                            <Badge color="dark" pill>{t.draw_number === 'All' ? 'All Draws' : `Round ${t.draw_number}`}</Badge>
                                                        </td>
                                                        <td className="fw-bold text-dark fs-5">{t.ticket_count || "—"}</td>
                                                        <td className="text-success fw-bold">
                                                            {t.cash_amount ? `₹${fmt(t.cash_amount)}` : "—"}
                                                        </td>
                                                        <td className="text-info fw-bold">
                                                            {t.online_amount ? `₹${fmt(t.online_amount)}` : "—"}
                                                        </td>
                                                        <td className="text-end pe-4 fw-bolder text-success fs-5 bg-success-subtle">
                                                            ₹{fmt(t.collected_amount)}
                                                            {t.nondh && <div className="text-muted fw-normal small text-truncate" style={{ fontSize: '11px', maxWidth: '200px' }} title={t.nondh}>📝 {t.nondh}</div>}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                    </div>

                                    <div className="d-flex flex-wrap align-items-center justify-content-between mt-4 pt-3 border-top">
                                        <div className="d-flex align-items-center gap-3">
                                            <span className="text-muted small fw-semibold">
                                                Showing {startIndex + 1} to {endIndex} of {totalRecords} entries
                                            </span>
                                            <div className="d-flex align-items-center gap-2">
                                                <Label className="mb-0 text-muted small fw-semibold">Rows per page:</Label>
                                                <Input type="select" value={pageSize} onChange={handlePageSizeChange} style={{ width: "70px" }} className="form-select-sm">
                                                    <option value="10">10</option>
                                                    <option value="20">20</option>
                                                    <option value="50">50</option>
                                                    <option value="100">100</option>
                                                </Input>
                                            </div>
                                        </div>
                                        <div className="d-flex align-items-center gap-2 mt-2 mt-sm-0">
                                            <Button color="secondary" size="sm" outline onClick={() => goToPage(1)} disabled={currentPage === 1}><i className="ri-skip-back-mini-fill"></i></Button>
                                            <Button color="secondary" size="sm" outline onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}><i className="ri-arrow-left-s-line"></i></Button>
                                            <span className="mx-2 fw-bold text-muted">Page {currentPage} of {totalPages}</span>
                                            <Button color="secondary" size="sm" outline onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}><i className="ri-arrow-right-s-line"></i></Button>
                                            <Button color="secondary" size="sm" outline onClick={() => goToPage(totalPages)} disabled={currentPage === totalPages}><i className="ri-skip-forward-mini-fill"></i></Button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </CardBody>
                    </Card>
                </div>
            </Container>
        </div>
    );
};

export default UserCollectionReport;
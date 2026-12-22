import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card, CardBody, Container, Table, Spinner,
    Button, Badge, Input, FormGroup, Label, Row, Col,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const api = new APIClient();

/* ─────────────── Types ─────────────── */
interface Scheme {
    id: number;
    scheme_name: string;
    total_draws: number;
}

interface LavajamRow {
    id: number;
    sub_agent_code: string;
    sub_agent_name: string;
    village: string;
    user: string;
    agent_code: string;
    field_master_name: string;
    fm_code: string;
    management_name: string;
    management_code: string;
    ticket_count: number;
    total_amount: number;
    commission: number;
    rent: number;
    net_total: number;
    draw_remaining: number;
    grand_total: number;
    deposit: number;
    remaining: number;
    payment_date: string | null;
}

interface SearchFilters {
    scheme_id: string;
    draw_number: string;
    date: string;
}

/* ─────────────── Safe helpers ─────────────── */
const fmt = (v: any): string => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? "0" : n.toLocaleString("en-IN");
};
const num = (v: any): number => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? 0 : n;
};

/* ═══════════════════════════════════════ COMPONENT ═══════════════════════════════════════ */
const SubscriptionPaymentList: React.FC = () => {
    const navigate = useNavigate();

    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [drawOptions, setDrawOptions] = useState<number[]>([]);
    const [rows, setRows] = useState<LavajamRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [schemesLoading, setSchemesLoading] = useState(true);
    const [searched, setSearched] = useState(false);
    const [selectedSchemeName, setSelectedSchemeName] = useState("");

    const [filters, setFilters] = useState<SearchFilters>({
        scheme_id: "",
        draw_number: "",
        date: "",
    });

    /* ── Load Schemes ── */
    useEffect(() => {
        api.get("/api/admin/schemes?per_page=1000")
            .then((res: any) => {
                const data = res?.data?.data ?? res?.data ?? [];
                setSchemes(data);
            })
            .catch(() => toast.error("Failed to load schemes ❌"))
            .finally(() => setSchemesLoading(false));
    }, []);

    /* ── When scheme changes → update draw options ── */
    const handleSchemeChange = (schemeId: string) => {
        const scheme = schemes.find(s => String(s.id) === schemeId);
        setFilters(prev => ({ ...prev, scheme_id: schemeId, draw_number: "" }));
        setSelectedSchemeName(scheme?.scheme_name ?? "");
        if (scheme && scheme.total_draws > 0) {
            setDrawOptions(Array.from({ length: scheme.total_draws }, (_, i) => i + 1));
        } else {
            setDrawOptions([]);
        }
    };

    /* ── Search ── */
    const handleSearch = useCallback(async () => {
        if (!filters.scheme_id) {
            toast.error("Please select a Scheme ❌");
            return;
        }
        setLoading(true);
        try {
            const queryParams = new URLSearchParams();
            queryParams.append("scheme_id", filters.scheme_id);
            if (filters.draw_number) queryParams.append("draw_number", filters.draw_number);
            if (filters.date) queryParams.append("date", filters.date);

            const url = `/api/admin/subscriptions/payment-list?${queryParams.toString()}`;

            const res: any = await api.get(url);
            const data = res?.data?.data ?? res?.data ?? [];
            setRows(Array.isArray(data) ? data : []);
            setSearched(true);
        } catch (err: any) {
            console.error("API Search Error: ", err);
            toast.error(err?.response?.data?.message || "Search failed. Check console ❌");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    /* ── Totals ── */
    const totals = useMemo(() => ({
        ticket_count: rows.reduce((s, r) => s + num(r.ticket_count), 0),
        total_amount: rows.reduce((s, r) => s + num(r.total_amount), 0),
        commission: rows.reduce((s, r) => s + num(r.commission), 0),
        rent: rows.reduce((s, r) => s + num(r.rent), 0),
        net_total: rows.reduce((s, r) => s + num(r.net_total), 0),
        draw_remaining: rows.reduce((s, r) => s + num(r.draw_remaining), 0),
        grand_total: rows.reduce((s, r) => s + num(r.grand_total), 0),
        deposit: rows.reduce((s, r) => s + num(r.deposit), 0),
        remaining: rows.reduce((s, r) => s + num(r.remaining), 0),
    }), [rows]);

    /* ── Print ── */
    const handlePrint = () => {
        const selectedScheme = schemes.find(s => String(s.id) === filters.scheme_id);
        const drawLabel = filters.draw_number ? `Draw ${filters.draw_number}` : "All Draws";
        const dateLabel = filters.date
            ? new Date(filters.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
            : "";

        const win = window.open("", "_blank");
        if (!win) return;

        const tableRows = rows.map((r, i) => `
            <tr>
                <td class="c">${i + 1}</td>
             <td class="c">${r.management_code || "—"}<br/><small>${r.management_name || ""}</small></td>
<td class="c">${r.fm_code || "—"}<br/><small>${r.field_master_name || ""}</small></td>
                <td class="c">${r.agent_code || "—"}<br/><small>${r.user || ""}</small></td>
                <td class="c"><code>${r.sub_agent_code}</code></td>
                <td>${r.sub_agent_name}</td>
                <td>${r.village || "—"}</td>
                <td class="r">${r.ticket_count}</td>
                <td class="r">${fmt(r.total_amount)}</td>
                <td class="r">${fmt(r.commission)}</td>
                <td class="r">${fmt(r.rent)}</td>
                <td class="r">${fmt(r.net_total)}</td>
                <td class="r">${fmt(r.draw_remaining)}</td>
                <td class="r">${fmt(r.grand_total)}</td>
                <td class="r">${fmt(r.deposit)}</td>
                <td class="r" style="color:${num(r.remaining) > 0 ? '#dc2626' : '#16a34a'}">${fmt(r.remaining)}</td>
                <td class="c" style="font-size:10px">${r.payment_date ? new Date(r.payment_date).toLocaleDateString("en-IN") : "—"}</td>
            </tr>`).join("");

        win.document.write(`
        <html><head><title>Subscription Payment List</title>
        <style>
            body { font-family: Arial, sans-serif; font-size: 11px; padding: 12px; color: #111; }
            .header { text-align: center; border: 2px solid #000; padding: 12px; margin-bottom: 14px; }
            .header h1 { font-size: 22px; font-weight: bold; text-decoration: underline; margin: 0 0 6px; }
            .header p { margin: 2px 0; font-size: 12px; }
            .title { text-align: center; font-size: 16px; font-weight: bold; text-decoration: underline; margin: 10px 0 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th { background: #e5e7eb; padding: 5px 4px; border: 1px solid #aaa; text-align: center; font-size: 10px; }
            td { padding: 3px 4px; border: 1px solid #ddd; }
            .c { text-align: center; }
            .r { text-align: right; }
            tfoot td { background: #d1d5db; font-weight: bold; }
            .filter-info { text-align: center; font-size: 11px; color: #555; margin-bottom: 8px; }
            @media print { body { padding: 0; } }
        </style></head>
        <body>
        <div class="header">
            <h1>Honest Group - Surendranagar</h1>
            <p>Reg. No. GUJ-BVN/11648 &nbsp;&nbsp;&nbsp; <strong>Scheme — ${selectedScheme?.scheme_name ?? ""}</strong></p>
            <p>Office: Ratanpar | WhatsApp: 6361776532</p>
            <p>Surendranagar, Gujarat.</p>
        </div>

        <div class="title">Subscription Payment List</div>
        <div class="filter-info">
            ${selectedScheme?.scheme_name ?? ""} | ${drawLabel} ${dateLabel ? "| Date: " + dateLabel : ""}
        </div>

        <table>
            <thead>
                <tr>
                    <th>No.</th>
                    <th>Management</th>
                    <th>Field Master</th>
                    <th>Main Agent</th>
                    <th>Sub Agent Code</th>
                    <th>Sub Agent Name</th>
                    <th>Village</th>
                    <th>Tickets</th>
                    <th>Total</th>
                    <th>Commission</th>
                    <th>Rent</th>
                    <th>Total</th>
                    <th>Draw-${filters.draw_number || "1"} Pending</th>
                    <th>Total</th>
                    <th>Deposit</th>
                    <th>Remaining</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>${tableRows}</tbody>
            <tfoot>
                <tr>
                   <td colspan="7" class="c"><b>Total</b></td>
                    <td class="r">${totals.ticket_count}</td>
                    <td class="r">${fmt(totals.total_amount)}</td>
                    <td class="r">${fmt(totals.commission)}</td>
                    <td class="r">${fmt(totals.rent)}</td>
                    <td class="r">${fmt(totals.net_total)}</td>
                    <td class="r">${fmt(totals.draw_remaining)}</td>
                    <td class="r">${fmt(totals.grand_total)}</td>
                    <td class="r">${fmt(totals.deposit)}</td>
                    <td class="r">${fmt(totals.remaining)}</td>
                    <td></td>
                </tr>
            </tfoot>
        </table>
        <script>window.print(); setTimeout(() => window.close(), 500);<\/script>
        </body></html>`);
        win.document.close();
    };

    /* ── Selected scheme for display ── */
    const selectedScheme = schemes.find(s => String(s.id) === filters.scheme_id);

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>

                {/* ══ COMPANY HEADER CARD ══ */}
                <Card className="border shadow-sm mb-4 bg-body ">
                    <CardBody className="py-3 text-center rounded">
                        <h3 className="fw-bold text-decoration-underline mb-1 text-body" style={{ fontSize: 24 }}>
                           S N HIGHWAY FOODMALL
                        </h3>
                        <p className="mb-0 text-body-secondary" style={{ fontSize: 13 }}>
                            Reg. No. GUJ-BVN/11648 &nbsp;&nbsp;&nbsp;
                            {selectedScheme && (
                                <strong className="text-body">Scheme — {selectedScheme.scheme_name}</strong>
                            )}
                        </p>
                        <p className="mb-0 text-body-secondary" style={{ fontSize: 12 }}>
                            Office: Ratanpar | WhatsApp: 6361776532
                        </p>
                        <p className="mb-0 text-body-secondary" style={{ fontSize: 12 }}>
                            Surendranagar, Gujarat.
                        </p>
                    </CardBody>
                </Card>

                {/* ══ PAGE TITLE ══ */}
                <div className="text-center mb-4">
                    <h5 className="fw-bold text-decoration-underline text-body" style={{ fontSize: 18 }}>
                        Subscription Payment List
                    </h5>
                </div>

                {/* ══ FILTER CARD ══ */}
                <Card className="border-0 shadow-sm mb-4 bg-body">
                    <CardBody>
                        <Row className="justify-content-center g-4 align-items-end">

                            {/* Scheme dropdown */}
                            <Col md={3} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                                        Scheme <span className="text-danger">*</span>
                                    </Label>
                                    <Input
                                        type="select"
                                        className="bg-body text-body"
                                        value={filters.scheme_id}
                                        onChange={e => handleSchemeChange(e.target.value)}
                                        disabled={schemesLoading}
                                        style={{ height: "38px" }}
                                    >
                                        <option value="">
                                            {schemesLoading ? "Loading..." : "Select Scheme"}
                                        </option>
                                        {schemes.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.scheme_name}
                                            </option>
                                        ))}
                                    </Input>
                                </FormGroup>
                            </Col>

                            {/* Draw dropdown */}
                            <Col md={3} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                                        Draw
                                    </Label>
                                    <Input
                                        type="select"
                                        className="bg-body text-body"
                                        value={filters.draw_number}
                                        onChange={e =>
                                            setFilters(prev => ({
                                                ...prev,
                                                draw_number: e.target.value
                                            }))
                                        }
                                        disabled={!filters.scheme_id || drawOptions.length === 0}
                                        style={{ height: "38px" }}
                                    >
                                        <option value="">Select Draw</option>
                                        {drawOptions.map(dn => (
                                            <option key={dn} value={dn}>
                                                Draw {dn}
                                            </option>
                                        ))}
                                    </Input>
                                </FormGroup>
                            </Col>

                            {/* Date picker */}
                            <Col md={3} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                                        Date
                                    </Label>
                                    <Input
                                        type="date"
                                        className="bg-body text-body"
                                        value={filters.date}
                                        onChange={e =>
                                            setFilters(prev => ({
                                                ...prev,
                                                date: e.target.value
                                            }))
                                        }
                                        style={{ height: "38px" }}
                                    />
                                </FormGroup>
                            </Col>

                            <Col md={2} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 invisible" style={{ fontSize: 13 }}>
                                        Search
                                    </Label>
                                    <Button
                                        color="primary"
                                        className="w-100 fw-medium"
                                        style={{ height: "38px" }}
                                        onClick={handleSearch}
                                        disabled={loading || !filters.scheme_id}
                                    >
                                        {loading
                                            ? <><Spinner size="sm" className="me-2" />Searching...</>
                                            : <><i className="ri-search-line me-2" />Search</>}
                                    </Button>
                                </FormGroup>
                            </Col>

                        </Row>
                    </CardBody>
                </Card>

                {/* ══ RESULTS TABLE ══ */}
                {searched && (
                    <Card className="border-0 shadow-sm mb-4 bg-body">
                        <CardBody className="p-0">

                            {/* Table header bar */}
                            <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
                                <div>
                                    <h6 className="fw-bold mb-0 text-primary">
                                        <i className="ri-list-check me-2" />Scheme
                                        {selectedScheme && (
                                            <Badge color="primary" className="ms-2 badge-soft-primary">
                                                {selectedScheme.scheme_name}
                                            </Badge>
                                        )}
                                        {filters.draw_number && (
                                            <Badge color="" className="ms-2 badge-soft-info">
                                                Draw {filters.draw_number}
                                            </Badge>
                                        )}
                                    </h6>
                                    {rows.length > 0 && (
                                        <small className="text-body-secondary mt-1 d-block">{rows.length} Sub Agents Found</small>
                                    )}
                                </div>
                            </div>

                            {/* Table */}
                            <div className="table-responsive">
                                <Table bordered hover striped className="align-middle mb-0" style={{ fontSize: "12px" }}>
                                    <thead className="text-body">
                                        {/* ✅ Main header row */}
                                        <tr className="bg-body-secondary align-middle text-center">
                                            <th style={{ minWidth: 50 }} rowSpan={2}>Sr. No.</th>
                                            <th style={{ minWidth: 110 }} rowSpan={2}>Management</th>
                                            <th style={{ minWidth: 110 }} rowSpan={2}>Field Master</th>
                                            <th style={{ minWidth: 110 }} rowSpan={2}>Main Agent</th>
                                            <th style={{ minWidth: 120 }} rowSpan={2}>Sub Agent Code</th>
                                            <th style={{ minWidth: 140 }} rowSpan={2}>Sub Agent Name</th>
                                            <th style={{ minWidth: 100 }} rowSpan={2}>Village</th>
                                            <th colSpan={1}>Tickets</th>
                                            <th colSpan={4}>Total / Amount</th>
                                            <th colSpan={1}>
                                                Draw-{filters.draw_number || "1"} Pending
                                            </th>
                                            <th colSpan={3}>Payment</th>
                                            <th rowSpan={2}>Date</th>
                                        </tr>
                                        {/* ✅ Second header row */}
                                        <tr className="bg-body-tertiary align-middle text-center" style={{ fontSize: 11 }}>
                                            <th>Tickets</th>
                                            <th className="text-end">Total</th>
                                            <th className="text-end">Commission</th>
                                            <th className="text-end">Rent</th>
                                            <th className="text-end">Total</th>
                                            <th className="text-end">Pending</th>
                                            <th className="text-end">Total</th>
                                            <th className="text-end">Deposit</th>
                                            <th className="text-end">Remaining</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan={18} className="text-center py-5">
                                                    <Spinner color="primary" size="sm" className="me-2" />
                                                    <span className="text-body-secondary">Loading...</span>
                                                </td>
                                            </tr>
                                        ) : rows.length === 0 ? (
                                            <tr>
                                                <td colSpan={18} className="text-center py-5 text-body-secondary">
                                                    <i className="ri-inbox-line d-block mb-2" style={{ fontSize: 30, opacity: 0.5 }} />
                                                    No data found
                                                </td>
                                            </tr>
                                        ) : rows.map((r, idx) => (
                                            <tr key={r.id}
                                                style={{ cursor: "pointer" }}
                                                onClick={() => navigate(`/subscriptions/deposit/${r.id}`)}
                                                title="Click to view Deposit page"
                                            >
                                                <td className="text-center text-body-secondary fw-medium">{idx + 1}</td>

                                                {/* Management column */}
                                                <td className="text-center" style={{ fontSize: 12 }}>
                                                    {r.management_code ? (
                                                        <span className="fw-semibold text-body">{r.management_code}</span>
                                                    ) : (
                                                        <span className="text-body-secondary">—</span>
                                                    )}
                                                    {r.management_name && (
                                                        <div className="text-body-secondary" style={{ fontSize: 10 }}>
                                                            {r.management_name}
                                                        </div>
                                                    )}
                                                </td>
                                                {/* Field Master column */}
                                                <td className="text-center" style={{ fontSize: 12 }}>
                                                    {r.fm_code ? (
                                                        <span className="fw-semibold text-body">{r.fm_code}</span>
                                                    ) : (
                                                        <span className="text-body-secondary">—</span>
                                                    )}
                                                    {r.field_master_name && (
                                                        <div className="text-body-secondary" style={{ fontSize: 10 }}>
                                                            {r.field_master_name}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Main Agent column */}
                                                <td className="text-center" style={{ fontSize: 12 }}>
                                                    {r.agent_code ? (
                                                        <span className="fw-semibold text-body">{r.agent_code}</span>
                                                    ) : (
                                                        <span className="text-body-secondary">—</span>
                                                    )}
                                                    {r.user && (
                                                        <div className="text-body-secondary" style={{ fontSize: 10 }}>
                                                            {r.user}
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="text-center">
                                                    <code className="bg-primary-subtle text-primary px-2 py-1 rounded fw-bold" style={{ fontSize: 12 }}>
                                                        {r.sub_agent_code}
                                                    </code>
                                                </td>
                                                <td className="fw-semibold text-body" style={{ fontSize: 13 }}>
                                                    {r.sub_agent_name}
                                                </td>
                                                <td className="text-body-secondary" style={{ fontSize: 12 }}>
                                                    {r.village || "—"}
                                                </td>
                                                <td className="text-center fw-semibold">
                                                    <Badge color="" className="badge-soft-info px-2 py-1">
                                                        {r.ticket_count}
                                                    </Badge>
                                                </td>
                                                <td className="text-end text-body">₹{fmt(r.total_amount)}</td>
                                                <td className="text-end text-danger fw-medium">
                                                    -₹{fmt(r.commission)}
                                                </td>
                                                <td className="text-end text-danger fw-medium">
                                                    -₹{fmt(r.rent)}
                                                </td>
                                                <td className="text-end fw-bold text-body">
                                                    ₹{fmt(r.net_total)}
                                                </td>
                                                <td className="text-end">
                                                    <span className={num(r.draw_remaining) > 0 ? "text-danger fw-bold" : "text-success fw-bold"}>
                                                        ₹{fmt(r.draw_remaining)}
                                                    </span>
                                                </td>
                                                <td className="text-end fw-bold text-body">
                                                    ₹{fmt(r.grand_total)}
                                                </td>
                                                <td className="text-end text-success fw-bold">
                                                    ₹{fmt(r.deposit)}
                                                </td>
                                                <td className="text-end">
                                                    <span className={num(r.remaining) > 0 ? "text-danger fw-bold" : "text-success fw-bold"} style={{ fontSize: 13 }}>
                                                        ₹{fmt(r.remaining)}
                                                    </span>
                                                </td>
                                                <td className="text-center text-body-secondary" style={{ fontSize: 11, whiteSpace: "nowrap" }}>
                                                    {r.payment_date
                                                        ? new Date(r.payment_date).toLocaleDateString("en-IN", {
                                                            day: "2-digit", month: "short", year: "numeric",
                                                        })
                                                        : "—"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                    {/* ✅ Footer totals */}
                                    {rows.length > 0 && (
                                        <tfoot>
                                            <tr className="bg-body-secondary fw-bold text-body align-middle" style={{ fontSize: 12 }}>
                                                <td className="text-center" colSpan={8}>Total</td>
                                                <td className="text-end">₹{fmt(totals.total_amount)}</td>
                                                <td className="text-end text-danger">₹{fmt(totals.commission)}</td>
                                                <td className="text-end text-danger">₹{fmt(totals.rent)}</td>
                                                <td className="text-end">₹{fmt(totals.net_total)}</td>
                                                <td className="text-end">₹{fmt(totals.draw_remaining)}</td>
                                                <td className="text-end">₹{fmt(totals.grand_total)}</td>
                                                <td className="text-end text-success">₹{fmt(totals.deposit)}</td>
                                                <td className="text-end text-danger">₹{fmt(totals.remaining)}</td>
                                                <td />
                                            </tr>
                                        </tfoot>
                                    )}
                                </Table>
                            </div>
                        </CardBody>
                    </Card>
                )}

                {/* ══ Empty State (before search) ══ */}
                {!searched && !loading && (
                    <Card className="border-0 shadow-sm bg-body">
                        <CardBody className="text-center py-5">
                            <i className="ri-search-line text-primary" style={{ fontSize: 48, opacity: 0.5 }} />
                            <p className="text-body mt-3 mb-1 fw-medium" style={{ fontSize: 15 }}>
                                Select Scheme and Draw to Search
                            </p>
                            <small className="text-body-secondary">Once selected, click the Search button to view records.</small>
                        </CardBody>
                    </Card>
                )}

                {/* ══ Print + Back buttons ══ */}
                {searched && (
                    <div className="d-flex gap-3 justify-content-center mt-4 mb-4">
                        <Button
                            color="primary"
                            outline
                            className="px-5 fw-medium border-secondary-subtle"
                            onClick={handlePrint}
                            disabled={rows.length === 0}
                        >
                            <i className="ri-printer-line me-2" />Print List
                        </Button>
                        <Button
                            color="secondary"
                            outline
                            className="px-5 fw-medium border-secondary-subtle"
                            onClick={() => navigate("/subscriptions")}
                        >
                            <i className="ri-arrow-left-line me-2" />Go Back
                        </Button>
                    </div>
                )}

            </Container>
        </div>
    );
};

export default SubscriptionPaymentList;
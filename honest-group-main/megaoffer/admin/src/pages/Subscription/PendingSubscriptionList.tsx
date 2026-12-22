import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card, CardBody, Container, Table, Spinner,
    Button, Badge, Input, FormGroup, Label, Row, Col, Modal, ModalHeader, ModalBody,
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

interface DrawPayment {
    draw_number: number;
    paid_tickets: number;   // ✅ how many tickets paid for this draw
    deposit: number;
    remaining: number;
    is_paid: boolean;
    has_record: boolean;
}

interface SubAgentRow {
    id: number;
    rank: number;
    code: string;
    main_agent_name: string;
    sub_agent_code: string;
    sub_agent_name: string;
    commission_rate: number;
    total_tickets: number;
    draw_payments: DrawPayment[];
    cumulative_paid: number;    // ✅ sum of paid tickets across all draws
    total_deposit: number;
    total_remaining: number;
}

interface MemberRow {
    id: number;
    ticket_number: string;
    series: string;
    name: string;
    phone: string;
    village: string;
    status: "paid" | "pending" | "not_paid";
}

interface GrandTotals {
    total_tickets: number;
    draw_totals: Record<number, { deposit: number; remaining: number; paid_tickets: number }>;
}

/* ─────────────── Status Icon ─────────────── */
const StatusIcon: React.FC<{ dp: DrawPayment; totalTickets: number; onClick?: () => void }> = ({ dp, totalTickets, onClick }) => {
    // Show paid_tickets count prominently
    const paid = dp.paid_tickets;
    const total = totalTickets;

    let bgColor = "#fee2e2";   // red = not paid / no record
    let textColor = "#dc2626";
    let borderColor = "#fca5a5";

    if (!dp.has_record && paid === 0) {
        // no record at all
        bgColor = "#fee2e2";
        textColor = "#dc2626";
        borderColor = "#fca5a5";
    } else if (dp.is_paid && paid === total) {
        // fully paid
        bgColor = "#dcfce7";
        textColor = "#16a34a";
        borderColor = "#86efac";
    } else {
        // partial
        bgColor = "#fef9c3";
        textColor = "#ca8a04";
        borderColor = "#fde047";
    }

    return (
        <div
            onClick={onClick}
            title={`Draw ${dp.draw_number}: ${paid}/${total} tickets paid`}
            style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 36,
                height: 30,
                borderRadius: 8,
                border: `1.5px solid ${borderColor}`,
                backgroundColor: bgColor,
                color: textColor,
                fontWeight: 700,
                fontSize: 12,
                cursor: onClick ? "pointer" : "default",
                padding: "0 6px",
                transition: "transform 0.1s",
                userSelect: "none",
            }}
            onMouseEnter={e => onClick && ((e.currentTarget as HTMLElement).style.transform = "scale(1.1)")}
            onMouseLeave={e => onClick && ((e.currentTarget as HTMLElement).style.transform = "scale(1)")}
        >
            {paid > 0 ? paid : "—"}
        </div>
    );
};

/* ═══════════════════════════════════════ COMPONENT ═══════════════════════════════════════ */
const LavajamPendingList: React.FC = () => {
    const navigate = useNavigate();

    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [schemesLoading, setSchemesLoading] = useState(true);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const [drawNumbers, setDrawNumbers] = useState<number[]>([]);
    const [subAgents, setSubAgents] = useState<SubAgentRow[]>([]);
    const [grandTotals, setGrandTotals] = useState<GrandTotals | null>(null);
    const [schemeName, setSchemeName] = useState("");
    const [totalDraws, setTotalDraws] = useState(0);

    const [filters, setFilters] = useState({ scheme_id: "", agent_code: "", fm_code: "" });

    // Member modal state
    const [memberModal, setMemberModal] = useState(false);
    const [memberLoading, setMemberLoading] = useState(false);
    const [members, setMembers] = useState<MemberRow[]>([]);
    const [modalTitle, setModalTitle] = useState("");

    /* ── Load Schemes ── */
    useEffect(() => {
        api.get("/api/admin/schemes?per_page=1000")
            .then((res: any) => setSchemes(res?.data?.data ?? res?.data ?? []))
            .catch(() => toast.error("Failed to load schemes ❌"))
            .finally(() => setSchemesLoading(false));
    }, []);

/* ── Search ── */
    const handleSearch = useCallback(async () => {
        if (!filters.scheme_id) {
            toast.error("Please select a Scheme ❌");
            return;
        }
        setLoading(true);
        try {
            const params = new URLSearchParams({ scheme_id: filters.scheme_id });
            if (filters.agent_code) params.append("agent_code", filters.agent_code);
            if (filters.fm_code) params.append("fm_code", filters.fm_code);

            const res: any = await api.get(`/api/admin/subscriptions/pending-list?${params}`);
            const d = res?.data?.data ?? res?.data ?? {};
            
            // ✅ Sort the sub agents sequentially by 'code' before setting the state
            const fetchedSubAgents = d.sub_agents ?? [];
            const sortedSubAgents = fetchedSubAgents.sort((a: SubAgentRow, b: SubAgentRow) => {
                return Number(a.code) - Number(b.code);
            });

            setSubAgents(sortedSubAgents);
            setDrawNumbers(d.draw_numbers ?? []);
            setGrandTotals(d.grand_totals ?? null);
            setSchemeName(d.scheme_name ?? "");
            setTotalDraws(d.total_draws ?? 0);
            setSearched(true);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Search failed ❌");
        } finally {
            setLoading(false);
        }
    }, [filters]);
    

    /* ── Open member modal ── */
    const openMembers = async (subAgentId: number, drawNumber: number, subAgentName: string) => {
        setModalTitle(`${subAgentName} — Draw ${drawNumber} Members`);
        setMemberModal(true);
        setMemberLoading(true);
        setMembers([]);
        try {
            const res: any = await api.get(
                `/api/admin/subscriptions/member-list/${subAgentId}?draw_number=${drawNumber}&scheme_id=${filters.scheme_id}`
            );
            setMembers(res?.data?.data ?? []);
        } catch {
            toast.error("Failed to load members ❌");
        } finally {
            setMemberLoading(false);
        }
    };

    /* ── Print ── */
    const handlePrint = () => {
        const selectedScheme = schemes.find(s => String(s.id) === filters.scheme_id);
        const cumulativeLabel = `1+${totalDraws}`;

        const headerCells = drawNumbers.map(dn => `<th class="c" style="min-width:38px">${dn}</th>`).join("");

        const tableRows = subAgents.map((sa, i) => {
            const drawCells = drawNumbers.map(dn => {
                const dp = sa.draw_payments.find(d => d.draw_number === dn);
                const paid = dp?.paid_tickets ?? 0;
                let color = "#dc2626";
                if (paid > 0 && paid === sa.total_tickets) color = "#16a34a";
                else if (paid > 0) color = "#ca8a04";
                return `<td class="c" style="color:${color};font-weight:700">${paid || "—"}</td>`;
            }).join("");

            return `<tr>
                <td class="c">${i + 1}</td>
                <td>${sa.code}</td>
                <td>${sa.main_agent_name}</td>
                <td><code>${sa.sub_agent_code}</code></td>
                <td>${sa.sub_agent_name}</td>
                <td class="c"><b>${sa.total_tickets}</b></td>
                ${drawCells}
                <td class="c" style="color:#2563eb;font-weight:700">${sa.cumulative_paid}</td>
            </tr>`;
        }).join("");

        const footerCells = drawNumbers.map(dn => {
            const tot = grandTotals?.draw_totals?.[dn];
            return `<td class="c" style="font-weight:700">${tot?.paid_tickets ?? 0}</td>`;
        }).join("");

        const totalCumulative = subAgents.reduce((s, r) => s + r.cumulative_paid, 0);

        const win = window.open("", "_blank");
        if (!win) return;
        win.document.write(`
        <html><head><title>Lavajam Pending List</title>
        <style>
            body { font-family: Arial, sans-serif; font-size: 11px; padding: 12px; }
            .header { text-align: center; border: 2px solid #000; padding: 10px; margin-bottom: 12px; }
            .header h1 { font-size: 20px; font-weight: bold; text-decoration: underline; margin: 0 0 4px; }
            .title { text-align: center; font-size: 15px; font-weight: bold; text-decoration: underline; margin-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th { background: #e5e7eb; padding: 4px 3px; border: 1px solid #aaa; text-align: center; }
            td { padding: 3px; border: 1px solid #ddd; }
            .c { text-align: center; }
            tfoot td { background: #d1d5db; font-weight: bold; }
            @media print { body { padding: 0; } }
        </style></head><body>
        <div class="header">
            <h1>S N HIGHWAY FOODMALL- Surendranagar</h1>
            <p>Reg. No. GUJ-BVN/11648 &nbsp;&nbsp;&nbsp; <strong>Scheme — ${selectedScheme?.scheme_name ?? ""}</strong></p>
            <p>Office: Ratanpar | WhatsApp: 6361776532 | Surendranagar, Gujarat.</p>
        </div>
        <div class="title">Sub Agent Lavajam List</div>
        <table>
            <thead>
                <tr>
                    <th rowspan="2">No.</th>
                    <th rowspan="2">Code</th>
                    <th rowspan="2">Main Agent</th>
                    <th rowspan="2">Sub Agent Code</th>
                    <th rowspan="2">Sub Agent Name</th>
                    <th rowspan="2">Total Tickets</th>
                    ${headerCells}
                    <th rowspan="2">${cumulativeLabel}</th>
                </tr>
            </thead>
            <tbody>${tableRows}</tbody>
            <tfoot>
                <tr>
                    <td colspan="5" class="c"><b>Total Tickets -</b></td>
                    <td class="c"><b>${grandTotals?.total_tickets ?? 0}</b></td>
                    ${footerCells}
                    <td class="c"><b>${totalCumulative}</b></td>
                </tr>
            </tfoot>
        </table>
        <script>window.print(); setTimeout(() => window.close(), 500);<\/script>
        </body></html>`);
        win.document.close();
    };

    const selectedScheme = schemes.find(s => String(s.id) === filters.scheme_id);
    const cumulativeLabel = totalDraws > 0 ? `1+${totalDraws}` : "Total";

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>

                {/* ══ COMPANY HEADER ══ */}
                <Card className="border shadow-sm mb-4 bg-body">
                    <CardBody className="py-3 text-center">
                        <h3 className="fw-bold text-decoration-underline mb-1 text-body" style={{ fontSize: 22 }}>
                           S N HIGHWAY FOODMALL
                        </h3>
                        <p className="mb-0 text-body-secondary" style={{ fontSize: 13 }}>
                            Reg. No. GUJ-BVN/11648 &nbsp;&nbsp;&nbsp;
                            {selectedScheme && <strong className="text-body">Scheme — {selectedScheme.scheme_name}</strong>}
                        </p>
                        <p className="mb-0 text-body-secondary" style={{ fontSize: 12 }}>
                            Office: Ratanpar | WhatsApp: 6361776532
                        </p>
                        <p className="mb-0 text-body-secondary" style={{ fontSize: 12 }}>Surendranagar, Gujarat.</p>
                    </CardBody>
                </Card>

                {/* ══ PAGE TITLE ══ */}
                <div className="text-center mb-4">
                    <h5 className="fw-bold text-decoration-underline text-body" style={{ fontSize: 18 }}>
                        Sub Agent Lavajam List
                        {searched && (
                            <>
                                <Badge color="success" className="ms-2">{subAgents.length}</Badge>
                                <Badge color="primary" className="ms-2">Total: {grandTotals?.total_tickets ?? 0}</Badge>
                            </>
                        )}
                    </h5>
                </div>

                {/* ══ FILTER CARD ══ */}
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
                                        className="bg-body text-body"
                                        value={filters.scheme_id}
                                        onChange={e => setFilters(p => ({ ...p, scheme_id: e.target.value }))}
                                        disabled={schemesLoading}
                                        style={{ height: 38 }}
                                    >
                                        <option value="">{schemesLoading ? "Loading..." : "Select Scheme"}</option>
                                        {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                    </Input>
                                </FormGroup>
                            </Col>

                            <Col md={3} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                                        <i className="ri-user-line me-1" />Sub Agent Code
                                    </Label>
                                    <Input
                                        type="text"
                                        className="bg-body text-body"
                                        placeholder="Enter sub agent code..."
                                        value={filters.agent_code}
                                        onChange={e => setFilters(p => ({ ...p, agent_code: e.target.value }))}
                                        style={{ height: 38 }}
                                    />
                                </FormGroup>
                            </Col>

                            {/* <Col md={3} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                                        <i className="ri-user-line me-1" />Field Master Code
                                    </Label>
                                    <Input
                                        type="text"
                                        className="bg-body text-body"
                                        placeholder="Enter field master code..."
                                        value={filters.fm_code}
                                        onChange={e => setFilters(p => ({ ...p, fm_code: e.target.value }))}
                                        style={{ height: 38 }}
                                    />
                                </FormGroup>
                            </Col> */}

                            <Col md={2} sm={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-semibold mb-1 invisible" style={{ fontSize: 13 }}>Search</Label>
                                    <Button
                                        color="primary"
                                        className="w-100 fw-medium"
                                        style={{ height: 38 }}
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
                                        <i className="ri-list-check me-2" />
                                        {schemeName}
                                    </h6>
                                    {subAgents.length > 0 && (
                                        <small className="text-body-secondary mt-1 d-block">
                                            {subAgents.length} Sub Agents · {grandTotals?.total_tickets ?? 0} Total Tickets
                                        </small>
                                    )}
                                </div>
                            </div>

                            {/* Legend */}
                            <div className="d-flex gap-4 px-4 py-2 border-bottom" style={{ fontSize: 12 }}>
                                <span>
                                    <span style={{ display: "inline-block", width: 20, height: 16, borderRadius: 4, background: "#dcfce7", border: "1.5px solid #86efac", marginRight: 4 }} />
                                    Paid (all tickets)
                                </span>
                                <span>
                                    <span style={{ display: "inline-block", width: 20, height: 16, borderRadius: 4, background: "#fef9c3", border: "1.5px solid #fde047", marginRight: 4 }} />
                                    Partial / Pending amount
                                </span>
                                <span>
                                    <span style={{ display: "inline-block", width: 20, height: 16, borderRadius: 4, background: "#fee2e2", border: "1.5px solid #fca5a5", marginRight: 4 }} />
                                    Not paid
                                </span>
                                <span className="text-body-secondary">
                                    <i className="ri-information-line me-1" />
                                    Numbers = paid ticket count · Click cell to view members
                                </span>
                            </div>

                            {/* Table */}
                            <div className="table-responsive">
                                <Table bordered hover striped className="align-middle mb-0" style={{ fontSize: "12px" }}>
                                    <thead className="text-body">
                                        <tr className="bg-body-secondary align-middle text-center">
                                            <th style={{ minWidth: 50 }}>No.</th>
                                            <th style={{ minWidth: 90 }}>Code</th>
                                            <th style={{ minWidth: 130 }}>Main Agent</th>
                                            <th style={{ minWidth: 110 }}>Sub Agent Code</th>
                                            <th style={{ minWidth: 140 }}>Sub Agent Name</th>
                                            <th style={{ minWidth: 70 }}>Total Tickets</th>
                                            {drawNumbers.map(dn => (
                                                <th key={dn} style={{ minWidth: 44 }}>{dn}</th>
                                            ))}
                                            {/* ✅ Cumulative column */}
                                            <th style={{ minWidth: 52, background: "#dbeafe", color: "#1d4ed8" }}>
                                                {cumulativeLabel}
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td colSpan={7 + drawNumbers.length + 1} className="text-center py-5">
                                                    <Spinner color="primary" size="sm" className="me-2" />
                                                    <span className="text-body-secondary">Loading...</span>
                                                </td>
                                            </tr>
                                        ) : subAgents.length === 0 ? (
                                            <tr>
                                                <td colSpan={7 + drawNumbers.length + 1} className="text-center py-5 text-body-secondary">
                                                    <i className="ri-inbox-line d-block mb-2" style={{ fontSize: 30, opacity: 0.5 }} />
                                                    No data found
                                                </td>
                                            </tr>
                                        ) : subAgents.map((sa, idx) => (
                                            <tr key={sa.id}>
                                                <td className="text-center text-body-secondary fw-medium">{idx + 1}</td>
                                                <td className="text-center fw-semibold text-primary">{sa.code}</td>
                                                <td className="text-body-secondary" style={{ fontSize: 12 }}>{sa.main_agent_name}</td>
                                                <td className="text-center">
                                                    <code className="bg-primary-subtle text-primary px-2 py-1 rounded fw-bold" style={{ fontSize: 11 }}>
                                                        {sa.sub_agent_code}
                                                    </code>
                                                </td>
                                                <td
                                                    className="fw-semibold text-body"
                                                    style={{ fontSize: 13, cursor: "pointer", color: "#2563eb" }}
                                                    onClick={() => navigate(`/subscriptions/deposit/${sa.id}`)}
                                                    title="Click Here સબ એજન્ટ લિસ્ટ"
                                                >
                                                    {sa.sub_agent_name}
                                                    <small className="d-block text-body-secondary fw-normal" style={{ fontSize: 10 }}>
                                                        Click Here સબ એજન્ટ લિસ્ટ
                                                    </small>
                                                </td>
                                                <td className="text-center">
                                                    <Badge color="" className="badge-soft-info px-2 py-1 fw-bold">
                                                        {sa.total_tickets}
                                                    </Badge>
                                                </td>

                                                {/* ✅ Draw columns: show paid_tickets count with color */}
                                                {sa.draw_payments.map(dp => (
                                                    <td key={dp.draw_number} className="text-center" style={{ padding: "4px 3px" }}>
                                                        <StatusIcon
                                                            dp={dp}
                                                            totalTickets={sa.total_tickets}
                                                            onClick={() => openMembers(sa.id, dp.draw_number, sa.sub_agent_name)}
                                                        />
                                                    </td>
                                                ))}

                                                {/* ✅ Cumulative column */}
                                                <td className="text-center" style={{ background: "#eff6ff", padding: "4px 3px" }}>
                                                    <span style={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        minWidth: 36,
                                                        height: 30,
                                                        borderRadius: 8,
                                                        border: "1.5px solid #93c5fd",
                                                        background: "#dbeafe",
                                                        color: "#1d4ed8",
                                                        fontWeight: 700,
                                                        fontSize: 12,
                                                        padding: "0 6px",
                                                    }}>
                                                        {sa.cumulative_paid}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                    {/* Footer totals */}
                                    {subAgents.length > 0 && (
                                        <tfoot>
                                            <tr className="bg-body-secondary fw-bold text-body align-middle text-center" style={{ fontSize: 12 }}>
                                                <td colSpan={5} className="text-end pe-3">ટોટલ ટિકિટ -</td>
                                                <td>
                                                    <Badge color="primary" className="px-2 py-1">
                                                        {grandTotals?.total_tickets ?? 0}
                                                    </Badge>
                                                </td>
                                                {drawNumbers.map(dn => (
                                                    <td key={dn} style={{ color: "#16a34a" }}>
                                                        {grandTotals?.draw_totals?.[dn]?.paid_tickets ?? 0}
                                                    </td>
                                                ))}
                                                <td style={{ background: "#dbeafe", color: "#1d4ed8" }}>
                                                    {subAgents.reduce((s, r) => s + r.cumulative_paid, 0)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    )}
                                </Table>
                            </div>
                        </CardBody>
                    </Card>
                )}

                {/* ══ Empty State ══ */}
                {!searched && !loading && (
                    <Card className="border-0 shadow-sm bg-body">
                        <CardBody className="text-center py-5">
                            <i className="ri-search-line text-primary" style={{ fontSize: 48, opacity: 0.5 }} />
                            <p className="text-body mt-3 mb-1 fw-medium" style={{ fontSize: 15 }}>
                                Select Scheme to Search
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
                            disabled={subAgents.length === 0}
                        >
                            <i className="ri-printer-line me-2" />Print
                        </Button>
                        <Button
                            color="secondary"
                            outline
                            className="px-5 fw-medium border-secondary-subtle"
                            onClick={() => navigate(-1)}
                        >
                            <i className="ri-arrow-left-line me-2" />Back
                        </Button>
                    </div>
                )}

            </Container>

            {/* ══ MEMBER MODAL ══ */}
            <Modal isOpen={memberModal} toggle={() => setMemberModal(false)} size="lg" centered>
                <ModalHeader toggle={() => setMemberModal(false)} className="fw-bold">
                    {modalTitle}
                </ModalHeader>
                <ModalBody>
                    {memberLoading ? (
                        <div className="text-center py-4">
                            <Spinner color="primary" className="me-2" />
                            <span>Loading members...</span>
                        </div>
                    ) : members.length === 0 ? (
                        <p className="text-center text-body-secondary py-4">No members found.</p>
                    ) : (
                        <Table bordered size="sm" className="align-middle" style={{ fontSize: 12 }}>
                            <thead className="bg-body-secondary text-center">
                                <tr>
                                    <th>No.</th>
                                    <th>Series</th>
                                    <th>Ticket No.</th>
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>Village</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {members.map((m, i) => (
                                    <tr key={m.id}>
                                        <td className="text-center">{i + 1}</td>
                                        <td className="text-center">{m.series}</td>
                                        <td className="text-center fw-bold">{m.ticket_number}</td>
                                        <td>{m.name}</td>
                                        <td>{m.phone}</td>
                                        <td>{m.village || "—"}</td>
                                        <td className="text-center">
                                            {m.status === "paid" ? (
                                                <Badge color="success">Paid</Badge>
                                            ) : m.status === "pending" ? (
                                                <Badge color="warning">Pending</Badge>
                                            ) : (
                                                <Badge color="danger">Not Paid</Badge>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </ModalBody>
            </Modal>
        </div>
    );
};

export default LavajamPendingList;
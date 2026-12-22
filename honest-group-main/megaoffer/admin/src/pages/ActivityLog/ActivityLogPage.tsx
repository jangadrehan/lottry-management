import React, { useEffect, useState, useCallback } from "react";
import {
    Card, CardBody, Container, Row, Col, Input, Label, Button,
    Table, Badge, Spinner, Modal, ModalHeader, ModalBody
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";

const api = new APIClient();

interface LogEntry {
    id: number;
    admin_id: number | null;
    admin_name: string;
    action: "created" | "updated" | "deleted";
    model_type: string;
    model_id: number | null;
    record_label: string | null;
    old_values: Record<string, any> | null;
    new_values: Record<string, any> | null;
    ip_address: string | null;
    created_at: string;
}

interface AdminOption {
    admin_id: number;
    admin_name: string;
}

interface PaginatedResponse {
    data: LogEntry[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
}

const ACTION_BADGE: Record<string, { color: string; icon: string }> = {
    created: { color: "success", icon: "ri-add-circle-line" },
    updated: { color: "warning", icon: "ri-edit-line" },
    deleted: { color: "danger", icon: "ri-delete-bin-line" },
};

const MODEL_LABELS: Record<string, string> = {
    Scheme: "Scheme (યોજના)",
    Customer: "Customer (ગ્રાહક)",
    Agent: "Main Agent",
    SubAgent: "Sub Agent",
    FieldMaster: "Field Master",
    Management: "Management",
    Admin: "Admin User",
    Installment: "Installment (હપ્તો)",
    Prize: "Prize (ઈનામ)",
    Winner: "Winner (વિજેતા)",
    Subscription: "Subscription",
    Expense: "Expense (ખર્ચ)",
    Slider: "Slider",
    Message: "Message (સંદેશ)",
    CommissionRate: "Commission Rate",
    Deposit: "Deposit (જમા)",
    SubAgentPaymentCalculation: "Sub-Agent Payment",
    AgentPaymentCalculation: "Main Agent Payment",
    FieldMasterPaymentCalculation: "Field Master Payment",
    ManagementPaymentCalculation: "Management Payment",
    SubAgentDispatch: "Gift Dispatch",
    PrizeDeclaration: "Prize Declaration",
    AllowedIp: "IP Whitelist",
    Registration: "App User",
    AgentPrize: "Agent Prize",
    AgentWinner: "Agent Winner",
    Complaint: "Complaint / Suggestion",
    ExpenseCategory: "Expense Category",
    AdminRole: "Admin Role Assignment",
};

const ActivityLogPage: React.FC = () => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    // Filters
    const [adminId, setAdminId] = useState("");
    const [action, setAction] = useState("");
    const [modelType, setModelType] = useState("");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [search, setSearch] = useState("");

    // Dropdowns
    const [adminOptions, setAdminOptions] = useState<AdminOption[]>([]);
    const [modelOptions, setModelOptions] = useState<string[]>([]);

    // Detail modal
    const [detailLog, setDetailLog] = useState<LogEntry | null>(null);

    useEffect(() => {
        fetchDropdowns();
    }, []);

    const fetchDropdowns = async () => {
        try {
            const [adminsRes, modelsRes]: any = await Promise.all([
                api.get("/api/admin/activity-logs/admins", {}),
                api.get("/api/admin/activity-logs/models", {}),
            ]);
            setAdminOptions(adminsRes.data || []);
            setModelOptions(modelsRes.data || []);
        } catch (e) {
            console.error("Failed to load dropdowns", e);
        }
    };

    const fetchLogs = useCallback(async (p = 1) => {
        setLoading(true);
        try {
            const params: any = { page: p, per_page: 50 };
            if (adminId) params.admin_id = adminId;
            if (action) params.action = action;
            if (modelType) params.model_type = modelType;
            if (dateFrom) params.date_from = dateFrom;
            if (dateTo) params.date_to = dateTo;
            if (search) params.search = search;

            const res: PaginatedResponse = await api.get("/api/admin/activity-logs", params) as any;
            setLogs(res.data || []);
            setPage(res.current_page);
            setTotalPages(res.last_page);
            setTotalCount(res.total);
        } catch (e) {
            console.error("Failed to load logs", e);
        } finally {
            setLoading(false);
        }
    }, [adminId, action, modelType, dateFrom, dateTo, search]);

    useEffect(() => {
        fetchLogs(1);
    }, [fetchLogs]);

    const handleReset = () => {
        setAdminId("");
        setAction("");
        setModelType("");
        setDateFrom("");
        setDateTo("");
        setSearch("");
    };

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-IN", {
            day: "2-digit", month: "short", year: "numeric",
        }) + " " + d.toLocaleTimeString("en-IN", {
            hour: "2-digit", minute: "2-digit", hour12: true,
        });
    };

    const renderChanges = (log: LogEntry) => {
        if (log.action === "created" && log.new_values) {
            return (
                <Table size="sm" bordered className="mb-0 text-body">
                    <thead className="bg-success-subtle">
                        <tr><th>Field</th><th>Value</th></tr>
                    </thead>
                    <tbody>
                        {Object.entries(log.new_values).map(([key, val]) => (
                            <tr key={key}>
                                <td className="fw-semibold">{key}</td>
                                <td>{typeof val === "object" ? JSON.stringify(val) : String(val ?? "—")}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            );
        }
        if (log.action === "updated" && log.old_values && log.new_values) {
            return (
                <Table size="sm" bordered className="mb-0 text-body">
                    <thead className="bg-warning-subtle">
                        <tr><th>Field</th><th>Old Value</th><th>New Value</th></tr>
                    </thead>
                    <tbody>
                        {Object.keys(log.new_values).map(key => (
                            <tr key={key}>
                                <td className="fw-semibold">{key}</td>
                                <td className="text-danger">{typeof log.old_values![key] === "object" ? JSON.stringify(log.old_values![key]) : String(log.old_values![key] ?? "—")}</td>
                                <td className="text-success">{typeof log.new_values![key] === "object" ? JSON.stringify(log.new_values![key]) : String(log.new_values![key] ?? "—")}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            );
        }
        if (log.action === "deleted" && log.old_values) {
            return (
                <Table size="sm" bordered className="mb-0 text-body">
                    <thead className="bg-danger-subtle">
                        <tr><th>Field</th><th>Deleted Value</th></tr>
                    </thead>
                    <tbody>
                        {Object.entries(log.old_values).map(([key, val]) => (
                            <tr key={key}>
                                <td className="fw-semibold">{key}</td>
                                <td>{typeof val === "object" ? JSON.stringify(val) : String(val ?? "—")}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            );
        }
        return <p className="text-muted mb-0">No change details available.</p>;
    };

    return (
        <div className="page-content">
            <Container fluid>
                {/* Header */}
                <div className="d-flex align-items-center justify-content-between mb-3">
                    <div>
                        <h4 className="fw-bold text-body mb-1">
                            <i className="ri-shield-check-line text-primary me-2"></i>
                            Activity Logs
                        </h4>
                        <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
                            Track all changes — who created, edited, or deleted what and when.
                        </p>
                    </div>
                    <Badge color="primary" className="fs-6 px-3 py-2">
                        {totalCount.toLocaleString()} Total Logs
                    </Badge>
                </div>

                {/* Filters */}
                <Card className="border border-primary-subtle shadow-sm mb-3">
                    <CardBody className="py-3">
                        <Row className="g-2 align-items-end">
                            <Col md={2}>
                                <Label className="fw-semibold mb-1 text-muted" style={{ fontSize: "11px" }}>ADMIN NAME</Label>
                                <Input type="select" bsSize="sm" value={adminId} onChange={e => setAdminId(e.target.value)} className="shadow-none">
                                    <option value="">All Admins</option>
                                    {adminOptions.map(a => (
                                        <option key={a.admin_id} value={a.admin_id}>{a.admin_name}</option>
                                    ))}
                                </Input>
                            </Col>
                            <Col md={2}>
                                <Label className="fw-semibold mb-1 text-muted" style={{ fontSize: "11px" }}>ACTION</Label>
                                <Input type="select" bsSize="sm" value={action} onChange={e => setAction(e.target.value)} className="shadow-none">
                                    <option value="">All Actions</option>
                                    <option value="created">🟢 Created</option>
                                    <option value="updated">🟡 Updated</option>
                                    <option value="deleted">🔴 Deleted</option>
                                </Input>
                            </Col>
                            <Col md={2}>
                                <Label className="fw-semibold mb-1 text-muted" style={{ fontSize: "11px" }}>MODULE</Label>
                                <Input type="select" bsSize="sm" value={modelType} onChange={e => setModelType(e.target.value)} className="shadow-none">
                                    <option value="">All Modules</option>
                                    {modelOptions.map(m => (
                                        <option key={m} value={m}>{MODEL_LABELS[m] || m}</option>
                                    ))}
                                </Input>
                            </Col>
                            <Col md={2}>
                                <Label className="fw-semibold mb-1 text-muted" style={{ fontSize: "11px" }}>FROM DATE</Label>
                                <Input type="date" bsSize="sm" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="shadow-none" />
                            </Col>
                            <Col md={2}>
                                <Label className="fw-semibold mb-1 text-muted" style={{ fontSize: "11px" }}>TO DATE</Label>
                                <Input type="date" bsSize="sm" value={dateTo} onChange={e => setDateTo(e.target.value)} className="shadow-none" />
                            </Col>
                            <Col md={2}>
                                <Label className="fw-semibold mb-1 text-muted" style={{ fontSize: "11px" }}>SEARCH</Label>
                                <div className="d-flex gap-1">
                                    <Input type="text" bsSize="sm" placeholder="Record name..." value={search} onChange={e => setSearch(e.target.value)} className="shadow-none" />
                                    <Button color="secondary" size="sm" outline onClick={handleReset} title="Reset Filters">
                                        <i className="ri-refresh-line"></i>
                                    </Button>
                                </div>
                            </Col>
                        </Row>
                    </CardBody>
                </Card>

                {/* Table */}
                <Card className="border border-dark-subtle shadow-sm">
                    <CardBody className="p-0 table-responsive" style={{ maxHeight: "68vh", overflowY: "auto" }}>
                        {loading ? (
                            <div className="text-center py-5">
                                <Spinner color="primary" />
                                <p className="text-muted mt-2" style={{ fontSize: "13px" }}>Loading activity logs…</p>
                            </div>
                        ) : logs.length === 0 ? (
                            <div className="text-center py-5">
                                <i className="ri-file-search-line text-muted" style={{ fontSize: "48px" }}></i>
                                <p className="text-muted mt-2 fw-bold">No activity logs found.</p>
                            </div>
                        ) : (
                            <Table bordered hover className="align-middle mb-0 text-center" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                                <thead className="position-sticky top-0 shadow-sm bg-body-tertiary" style={{ zIndex: 1 }}>
                                    <tr>
                                        <th style={{ width: "4%" }}>#</th>
                                        <th style={{ width: "16%" }}>Date & Time</th>
                                        <th style={{ width: "14%" }}>Admin</th>
                                        <th style={{ width: "10%" }}>Action</th>
                                        <th style={{ width: "12%" }}>Module</th>
                                        <th style={{ width: "20%" }}>Record</th>
                                        <th style={{ width: "10%" }}>IP Address</th>
                                        <th style={{ width: "8%" }}>Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map((log, idx) => {
                                        const badge = ACTION_BADGE[log.action] || { color: "secondary", icon: "ri-question-line" };
                                        return (
                                            <tr key={log.id}>
                                                <td className="text-muted">{(page - 1) * 50 + idx + 1}</td>
                                                <td className="text-start ps-3">
                                                    <span className="fw-semibold">{formatDate(log.created_at)}</span>
                                                </td>
                                                <td>
                                                    <span className="fw-bold text-body">{log.admin_name}</span>
                                                </td>
                                                <td>
                                                    <Badge color={badge.color} className="px-2 py-1" style={{ fontSize: "11px" }}>
                                                        <i className={`${badge.icon} me-1`}></i>
                                                        {log.action.toUpperCase()}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    <span className="fw-semibold text-primary">
                                                        {MODEL_LABELS[log.model_type] || log.model_type}
                                                    </span>
                                                </td>
                                                <td className="text-start ps-3" style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                    {log.record_label || `ID: ${log.model_id}`}
                                                </td>
                                                <td className="text-muted" style={{ fontSize: "11px" }}>
                                                    {log.ip_address || "—"}
                                                </td>
                                                <td>
                                                    <Button color="info" size="sm" outline onClick={() => setDetailLog(log)} title="View Changes">
                                                        <i className="ri-eye-line"></i>
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </Table>
                        )}
                    </CardBody>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="d-flex justify-content-between align-items-center px-3 py-2 border-top bg-body-tertiary">
                            <span className="text-muted" style={{ fontSize: "12px" }}>
                                Page {page} of {totalPages} ({totalCount} total)
                            </span>
                            <div className="d-flex gap-1">
                                <Button color="secondary" size="sm" outline disabled={page <= 1} onClick={() => fetchLogs(page - 1)}>
                                    <i className="ri-arrow-left-s-line"></i> Prev
                                </Button>
                                <Button color="secondary" size="sm" outline disabled={page >= totalPages} onClick={() => fetchLogs(page + 1)}>
                                    Next <i className="ri-arrow-right-s-line"></i>
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>

                {/* Detail Modal */}
                <Modal isOpen={!!detailLog} toggle={() => setDetailLog(null)} size="lg" centered scrollable>
                    <ModalHeader toggle={() => setDetailLog(null)} className="bg-body-tertiary">
                        <i className="ri-file-list-3-line text-primary me-2"></i>
                        Change Details
                    </ModalHeader>
                    <ModalBody>
                        {detailLog && (
                            <>
                                <Row className="g-2 mb-3">
                                    <Col xs={4}>
                                        <div className="border rounded p-2 bg-body-tertiary">
                                            <small className="text-muted d-block">Admin</small>
                                            <strong>{detailLog.admin_name}</strong>
                                        </div>
                                    </Col>
                                    <Col xs={4}>
                                        <div className="border rounded p-2 bg-body-tertiary">
                                            <small className="text-muted d-block">Action</small>
                                            <Badge color={ACTION_BADGE[detailLog.action]?.color || "secondary"}>
                                                {detailLog.action.toUpperCase()}
                                            </Badge>
                                        </div>
                                    </Col>
                                    <Col xs={4}>
                                        <div className="border rounded p-2 bg-body-tertiary">
                                            <small className="text-muted d-block">Module</small>
                                            <strong>{MODEL_LABELS[detailLog.model_type] || detailLog.model_type}</strong>
                                        </div>
                                    </Col>
                                </Row>
                                <Row className="g-2 mb-3">
                                    <Col xs={6}>
                                        <div className="border rounded p-2 bg-body-tertiary">
                                            <small className="text-muted d-block">Record</small>
                                            <strong>{detailLog.record_label || `ID: ${detailLog.model_id}`}</strong>
                                        </div>
                                    </Col>
                                    <Col xs={6}>
                                        <div className="border rounded p-2 bg-body-tertiary">
                                            <small className="text-muted d-block">Date & Time</small>
                                            <strong>{formatDate(detailLog.created_at)}</strong>
                                        </div>
                                    </Col>
                                </Row>
                                <h6 className="fw-bold text-body mt-3 mb-2">
                                    {detailLog.action === "created" && "✅ Created with these values:"}
                                    {detailLog.action === "updated" && "📝 Fields changed:"}
                                    {detailLog.action === "deleted" && "🗑️ Deleted record had these values:"}
                                </h6>
                                <div style={{ maxHeight: "400px", overflowY: "auto" }}>
                                    {renderChanges(detailLog)}
                                </div>
                            </>
                        )}
                    </ModalBody>
                </Modal>
            </Container>
        </div>
    );
};

export default ActivityLogPage;

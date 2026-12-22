import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
    Card, CardBody, Input, Button, Spinner, Badge, Row, Col 
} from "reactstrap";
import { toast } from "react-toastify";
import { APIClient } from "../../helpers/api_helper";

const api = new APIClient();

interface HierarchyNode {
    name: string;
    code: string;
    phone?: string;
}

interface SubscriptionData {
    id: number;
    scheme_name: string;
    ticket_count: number;
    total_draws: number;
    paid_draws: number[];
    unpaid_draws: number[];
    won_draws?: any[]; 
    hierarchy: {
        management: HierarchyNode | null;
        field_master: HierarchyNode | null;
        main_agent: HierarchyNode | null;
        sub_agent: HierarchyNode | null;
    };
}

interface TrackerData {
    customer: {
        id: number;
        name: string;
        phone: string;
        customer_code?: string;
        series?: string;
        ticket_number?: string;
        village: string | null;
    };
    subscriptions: SubscriptionData[];
}

interface SchemeOption {
    id: number;
    scheme_name: string;
    is_active?: boolean;
}

// ─────────────────────────────────────────────
// DATA EXTRACTION HELPER
// ─────────────────────────────────────────────
const extractData = (res: any): any[] => {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    if (res?.data?.data && Array.isArray(res.data.data)) return res.data.data;
    if (res?.winners && Array.isArray(res.winners)) return res.winners;
    if (res?.data?.winners && Array.isArray(res.data.winners)) return res.data.winners;
    if (res?.result && Array.isArray(res.result)) return res.result;
    return [];
};

// Normalizes strings for bulletproof matching (removes spaces, letters, etc if needed)
const normalizeString = (str: any) => String(str || "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();

const CustomerTracker: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState<TrackerData | null>(null);
    const navigate = useNavigate();

    const [schemes, setSchemes] = useState<SchemeOption[]>([]);
    const [selectedScheme, setSelectedScheme] = useState<string>("");

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res: any = await api.get("/api/admin/schemes");
                const schemeList = extractData(res);
                setSchemes(schemeList);
                if (schemeList.length > 0) {
                    const active = schemeList.find((s: any) => s.is_active === true);
                    setSelectedScheme(active ? String(active.id) : String(schemeList[0].id));
                }
            } catch (err) {
                console.error("Failed to load schemes");
            }
        };
        fetchSchemes();
    }, []);

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!searchQuery.trim()) {
            toast.warning("Please enter a phone number or ticket number.");
            return;
        }

        setLoading(true);
        setData(null);
        
        try {
            // 1. Fetch Customer Ledger
            const response: any = await api.get(`/api/admin/customers/tracker/search?query=${searchQuery.trim()}&scheme_id=${selectedScheme}`);
            let fetchedData = response.data;

            // Ensure won_draws array is initialized
            fetchedData.subscriptions = fetchedData.subscriptions.map((sub: any) => ({ ...sub, won_draws: [] }));

            // 2. Fetch Winners and Cross-Reference
            try {
                const winnersRes: any = await api.get("/api/admin/winners");
                const allWinners = extractData(winnersRes);

                // Normalizing exact ticket and query for safety
                const seriesPart = fetchedData.customer.series ? fetchedData.customer.series + "-" : "";
                const cTicketRaw = seriesPart + (fetchedData.customer.ticket_number || "");
                const cTicket = normalizeString(cTicketRaw);
                const sQuery = normalizeString(searchQuery);

                fetchedData.subscriptions = fetchedData.subscriptions.map((sub: any) => {
                    const myWinners = allWinners.filter((w: any) => {
                        const wTicket = normalizeString(w.ticket_number || w.ticket_no);
                        const wSchemeId = String(w.scheme?.id || w.scheme_id || w.scheme || "");

                        // Rule 1: Scheme must match
                        if (wSchemeId !== String(selectedScheme)) return false;

                        // Rule 2: Match Ticket Number exactly (either customer code or user's search query)
                        if (wTicket && cTicket && wTicket.includes(cTicket)) return true;
                        if (wTicket && sQuery && wTicket.includes(sQuery)) return true;

                        // Rule 3: Match Phone Number as a fallback
                        const wPhone = normalizeString(w.customer?.phone || w.phone);
                        const cPhone = normalizeString(fetchedData.customer.phone);
                        if (wPhone && wPhone === cPhone) return true;

                        return false;
                    });

                    const wonDraws = myWinners.map((w: any) => {
                        const instNum = w.installment?.installment_number || w.installment_number || w.installment?.id || w.installment_id || 1;
                        const pName = w.prize?.prize_name || w.prize_name || "Prize Won";
                        return { draw_number: Number(instNum), prize_name: pName };
                    });

                    return { ...sub, won_draws: wonDraws };
                });
            } catch (err) {
                console.warn("Cross-referencing winners failed", err);
            }

            setData(fetchedData);
            toast.success("Customer ledger fetched successfully!");
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Customer records not found.");
        } finally {
            setLoading(false);
        }
    };

    const getWonRoundDetails = (wonArray: any[] | undefined, drawNum: number) => {
        if (!wonArray || wonArray.length === 0) return null;
        return wonArray.find(w => Number(w?.draw_number) === drawNum);
    };

    return (
        <div className="bg-body-secondary" style={{ minHeight: "100vh", padding: "85px 20px 40px 20px" }}>
            <div style={{ maxWidth: "1300px", margin: "0 auto" }}>
                
                {/* SEARCH BAR CARD */}
                <Card className="border-0 shadow-sm rounded-4 mb-4 bg-body">
                    <CardBody className="p-4 p-md-5">
                        <div className="text-center mb-4">
                            <h3 className="fw-bold text-body">Customer Passbook Lookup</h3>
                            <p className="text-muted">Select a Scheme and enter Customer Mobile or Ticket Number to inspect their ledger.</p>
                        </div>
                        <form onSubmit={handleSearch} className="d-flex justify-content-center w-100">
                            <Row className="g-2 w-100" style={{ maxWidth: "800px" }}>
                                <Col xs={12} md={4}>
                                    <Input 
                                        type="select" 
                                        className="border shadow-sm fw-bold bg-light text-secondary rounded-3"
                                        value={selectedScheme}
                                        onChange={(e) => setSelectedScheme(e.target.value)}
                                        style={{ height: "55px", fontSize: "14px" }}
                                    >
                                        <option value="">-- All Schemes --</option>
                                        {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                    </Input>
                                </Col>
                                <Col xs={12} md={5}>
                                    <Input 
                                        type="text" 
                                        placeholder="Enter Mobile or Ticket No..." 
                                        className="border shadow-sm px-4 fw-medium bg-body rounded-3"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{ height: "55px", fontSize: "16px" }}
                                    />
                                </Col>
                                <Col xs={12} md={3}>
                                    <Button color="primary" type="submit" className="border-0 shadow-sm fw-bold w-100 rounded-3" style={{ height: "55px" }} disabled={loading}>
                                        {loading ? <Spinner size="sm" /> : "Search"}
                                    </Button>
                                </Col>
                            </Row>
                        </form>
                    </CardBody>
                </Card>

                {/* RESULTS PROFILE SECTION */}
                {data && (
                    <>
                        <Card className="border-0 shadow-sm rounded-4 mb-4 border-start border-4 border-primary bg-body">
                            <CardBody className="p-4 d-flex align-items-center gap-4">
                                <div className="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center fs-2 fw-bold shadow-sm" style={{ width: "80px", height: "80px" }}>
                                    {data.customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="text-uppercase fw-bold text-primary small mb-1" style={{ letterSpacing: "0.5px" }}>Customer Identity</div>
                                    <h4 className="fw-bold mb-1">{data.customer.name} <Badge color="light" className="text-dark border ms-2">Ticket Number: {(data.customer.series ? data.customer.series + "-" : "") + (data.customer.ticket_number || "")}</Badge></h4>
                                    <div className="text-muted fw-medium d-flex gap-4 mt-2 flex-wrap" style={{ fontSize: "14px" }}>
                                        <span><i className="ri-phone-line me-1 text-primary"></i><strong>Mobile:</strong> {data.customer.phone}</span>
                                        {data.customer.village && <span><i className="ri-map-pin-line me-1 text-primary"></i><strong>Village:</strong> {data.customer.village}</span>}
                                    </div>
                                </div>
                            </CardBody>
                        </Card>

                        {data.subscriptions.length === 0 ? (
                            <div className="text-center py-5 text-muted fw-bold bg-body rounded-4 border">This client has no active records in this scheme.</div>
                        ) : (
                            data.subscriptions.map(sub => {
                                const totalDrawsArray = Array.from({ length: sub.total_draws }, (_, index) => index + 1);

                                return (
                                    <Card key={sub.id} className="border-0 shadow-sm rounded-4 mb-4 bg-body overflow-hidden">
                                        <div className="p-4 bg-light border-bottom d-flex justify-content-between align-items-center flex-wrap gap-3">
                                            <div>
                                                <Badge color="success" className="mb-2 px-3 py-1 pill fs-7">Ledger Account #{sub.id}</Badge>
                                                <h5 className="fw-bold mb-0 text-body" style={{ fontSize: "19px" }}>{sub.scheme_name}</h5>
                                            </div>
                                            <div className="d-flex flex-wrap gap-2 gap-md-3 text-center mt-2 mt-md-0">
                                                <div className="px-3 py-1 bg-body border rounded-3 flex-grow-1 shadow-sm">
                                                    <div className="text-muted small fw-bold" style={{fontSize:"10px", textTransform:"uppercase"}}>Total</div>
                                                    <div className="fw-bold text-dark fs-5">{sub.total_draws}</div>
                                                </div>
                                                <div className="px-3 py-1 bg-success-subtle border border-success-subtle rounded-3 flex-grow-1 shadow-sm">
                                                    <div className="text-success small fw-bold" style={{fontSize:"10px", textTransform:"uppercase"}}>Paid</div>
                                                    <div className="fw-bold text-success fs-5">{sub.paid_draws.length}</div>
                                                </div>
                                                <div className="px-3 py-1 bg-danger-subtle border border-danger-subtle rounded-3 flex-grow-1 shadow-sm">
                                                    <div className="text-danger small fw-bold" style={{fontSize:"10px", textTransform:"uppercase"}}>Pending</div>
                                                    <div className="fw-bold text-danger fs-5">{sub.unpaid_draws.length}</div>
                                                </div>
                                                <div className="px-3 py-1 bg-warning-subtle border border-warning-subtle rounded-3 flex-grow-1 shadow-sm">
                                                    <div className="text-warning small fw-bold" style={{fontSize:"10px", textTransform:"uppercase"}}>Won</div>
                                                    <div className="fw-bold text-warning fs-5">{sub.won_draws ? sub.won_draws.length : 0}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-4 p-md-5">
                                            {sub.won_draws && sub.won_draws.length > 0 && (
                                                <div className="alert alert-warning d-flex align-items-center mb-4 border-warning shadow-sm rounded-3" style={{ backgroundColor: "#fffbeb" }}>
                                                    <span className="fs-1 me-3">🏆</span>
                                                    <div>
                                                        <h6 className="fw-bold text-warning-emphasis mb-1" style={{ fontSize: "16px" }}>
                                                            Winner Alert for '{sub.scheme_name}'!
                                                        </h6>
                                                        <p className="mb-0 text-warning-emphasis fw-medium" style={{ fontSize: "14px" }}>
                                                            Congratulations! The customer has won prizes in the following rounds: <br/>
                                                            <span className="fs-5 fw-bold bg-warning text-dark px-2 py-1 rounded-2 mt-2 d-inline-block shadow-sm">
                                                                {sub.won_draws.map(w => `Draw ${w.draw_number}`).join(", ")}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {sub.unpaid_draws.length > 0 ? (
                                                <div className="alert alert-danger d-flex align-items-center mb-4 border-danger-subtle shadow-sm rounded-3">
                                                    <span className="fs-1 me-3">⚠️</span>
                                                    <div>
                                                        <h6 className="fw-bold text-danger mb-1" style={{ fontSize: "16px" }}>Pending Payments Detected</h6>
                                                        <p className="mb-0 text-danger fw-medium" style={{ fontSize: "14px" }}>
                                                            The customer has <strong>NOT</strong> paid for the following rounds: <br/>
                                                            <span className="fs-5 fw-bold bg-danger text-white px-2 py-1 rounded-2 mt-2 d-inline-block shadow-sm">
                                                                {sub.unpaid_draws.map(d => `Draw ${d}`).join(", ")}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="alert alert-success d-flex align-items-center mb-4 border-success-subtle shadow-sm rounded-3">
                                                    <span className="fs-1 me-3">✅</span>
                                                    <div>
                                                        <h6 className="fw-bold text-success mb-1" style={{ fontSize: "16px" }}>All Clear!</h6>
                                                        <p className="mb-0 text-success fw-medium" style={{ fontSize: "14px" }}>The customer has successfully paid for all rounds in this scheme.</p>
                                                    </div>
                                                </div>
                                            )}

                                            {/* SEPARATED BOX MATRIX */}
                                            <h6 className="fw-bold text-body mb-3 text-uppercase" style={{ letterSpacing: "0.5px" }}>👉 Passbook Round Statement (ડ્રો સ્ટેટમેન્ટ)</h6>
                                            
                                            <div className="d-flex flex-wrap gap-3 mb-5 mt-2">
                                                {totalDrawsArray.map(drawNum => {
                                                    const isPaid = sub.paid_draws.includes(drawNum);
                                                    const wonDetail = getWonRoundDetails(sub.won_draws, drawNum);
                                                    const isWon = !!wonDetail;

                                                    return (
                                                        <div 
                                                            key={drawNum} 
                                                            className={`border rounded-3 text-center shadow-sm overflow-hidden`}
                                                            style={{ 
                                                                minWidth: "105px", 
                                                                flex: "1 1 100px",
                                                                maxWidth: "140px",
                                                                borderWidth: isWon ? "3px" : "2px",
                                                                borderColor: isWon ? "#f59e0b" : undefined
                                                            }}
                                                        >
                                                            {/* Draw Label Upper Tab */}
                                                            <div className={`py-2 border-bottom fw-bold small ${isWon ? "bg-warning text-dark" : "bg-light text-secondary"}`}>
                                                                Draw {drawNum}
                                                            </div>
                                                            
                                                            {/* Status Box Core Content - Completely Separated Visuals */}
                                                            <div 
                                                                className={`py-3 fw-black fs-5 d-flex flex-column align-items-center justify-content-center h-100`}
                                                                style={{ 
                                                                    backgroundColor: isWon ? "#fffbeb" : (isPaid ? "#e8f5e9" : "#ffebee"),
                                                                    color: isWon ? "#b45309" : (isPaid ? "#2e7d32" : "#c62828"),
                                                                    fontSize: "16px"
                                                                }}
                                                            >
                                                                <span className="fs-4 mb-1">{isWon ? "🏆" : (isPaid ? "🟢" : "🔴")}</span>
                                                                <span className="fw-bold text-uppercase" style={{ fontSize: "11px", letterSpacing: "0.5px" }}>
                                                                    {isWon ? "Winner" : (isPaid ? "જમા છે" : "બાકી છે")}
                                                                </span>
                                                                {isWon && wonDetail?.prize_name && (
                                                                     <span className="fw-bold mt-1 d-block text-truncate w-100 px-1 text-center" style={{ fontSize: "10px", color: "#92400e" }}>
                                                                        {wonDetail.prize_name}
                                                                     </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <hr className="my-4" />

                                            {/* UPLINE HIERARCHY FLOW */}
                                            <h6 className="fw-bold text-muted mb-4 text-center text-uppercase" style={{ letterSpacing: "0.5px" }}>👑 Account Responsible Staff Upline</h6>
                                            <Row className="g-3 text-center">
                                                {/* Management */}
                                                <Col xs={12} sm={6} md={3}>
                                                    <div className="p-3 border rounded-3 bg-body shadow-sm h-100">
                                                        <div className="text-primary fw-bold small text-uppercase mb-1" style={{fontSize: "11px"}}>Level 1: Management</div>
                                                        {sub.hierarchy.management ? (
                                                            <div>
                                                                <div className="fw-bold text-dark">{sub.hierarchy.management.name}</div>
                                                                <Badge color="light" className="text-muted border my-1">Code: {sub.hierarchy.management.code}</Badge>
                                                                {sub.hierarchy.management.phone && <div className="small text-muted mt-1"><i className="ri-phone-line"></i> {sub.hierarchy.management.phone}</div>}
                                                            </div>
                                                        ) : <div className="text-muted small">Not Assigned</div>}
                                                    </div>
                                                </Col>
                                                {/* Field Master */}
                                                <Col xs={12} sm={6} md={3}>
                                                    <div className="p-3 border rounded-3 bg-body shadow-sm h-100">
                                                        <div className="text-info fw-bold small text-uppercase mb-1" style={{fontSize: "11px"}}>Level 2: Field Master</div>
                                                        {sub.hierarchy.field_master ? (
                                                            <div>
                                                                <div className="fw-bold text-dark">{sub.hierarchy.field_master.name}</div>
                                                                <Badge color="light" className="text-muted border my-1">Code: {sub.hierarchy.field_master.code}</Badge>
                                                                {sub.hierarchy.field_master.phone && <div className="small text-muted mt-1"><i className="ri-phone-line"></i> {sub.hierarchy.field_master.phone}</div>}
                                                            </div>
                                                        ) : <div className="text-muted small">Not Assigned</div>}
                                                    </div>
                                                </Col>
                                                {/* Main Agent */}
                                                <Col xs={12} sm={6} md={3}>
                                                    <div className="p-3 border rounded-3 bg-body shadow-sm h-100">
                                                        <div className="text-warning fw-bold small text-uppercase mb-1" style={{fontSize: "11px"}}>Level 3: Main Agent</div>
                                                        {sub.hierarchy.main_agent ? (
                                                            <div>
                                                                <div className="fw-bold text-dark">{sub.hierarchy.main_agent.name}</div>
                                                                <Badge color="light" className="text-muted border my-1">Code: {sub.hierarchy.main_agent.code}</Badge>
                                                                {sub.hierarchy.main_agent.phone && <div className="small text-muted mt-1"><i className="ri-phone-line"></i> {sub.hierarchy.main_agent.phone}</div>}
                                                            </div>
                                                        ) : <div className="text-muted small">Not Assigned</div>}
                                                    </div>
                                                </Col>
                                                {/* Sub Agent */}
                                                <Col xs={12} sm={6} md={3}>
                                                    <div className="p-3 border rounded-3 bg-body shadow-sm h-100">
                                                        <div className="text-success fw-bold small text-uppercase mb-1" style={{fontSize: "11px"}}>Level 4: Sub Agent</div>
                                                        {sub.hierarchy.sub_agent ? (
                                                            <div>
                                                                <div className="fw-bold text-dark">{sub.hierarchy.sub_agent.name}</div>
                                                                <Badge color="light" className="text-muted border my-1">Code: {sub.hierarchy.sub_agent.code}</Badge>
                                                                {sub.hierarchy.sub_agent.phone && <div className="small text-muted mt-1"><i className="ri-phone-line"></i> {sub.hierarchy.sub_agent.phone}</div>}
                                                            </div>
                                                        ) : <div className="text-muted small">Not Assigned</div>}
                                                    </div>
                                                </Col>
                                            </Row>
                                        </div>
                                    </Card>
                                );
                            })
                        )}
                    </>
                )}

                <div className="d-flex gap-3 pt-2">
                    <Button outline color="secondary" size="md" className="fw-medium px-4 border-secondary-subtle bg-body rounded-3 shadow-sm" onClick={() => navigate(-1)}>
                        Go Back
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default CustomerTracker;
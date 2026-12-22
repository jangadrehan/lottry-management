import React, { useEffect, useState } from "react";
import { Card, CardBody, Container, Row, Col, Spinner, Button, Alert, Input } from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

const WinnerDeclarationForm: React.FC = () => {
    const [winnerId, setWinnerId] = useState<string>("");
    const [winnerList, setWinnerList] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [fetchingList, setFetchingList] = useState<boolean>(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        fetchWinnersList();

        const queryParams = new URLSearchParams(window.location.search);
        const id = queryParams.get("id");
        if (id) {
            setWinnerId(id);
            fetchWinnerDetails(id);
        }
    }, []);

    const fetchWinnersList = async () => {
        try {
            setFetchingList(true);
            const res: any = await api.get("/api/admin/winners");
            // if (Array.isArray(res)) {
            //     setWinnerList(res);
            // } else if (res.data) {
            //     setWinnerList(res.data);
            // }
            if (Array.isArray(res)) {
                setWinnerList([...res].sort((a: any, b: any) => (a.id || 0) - (b.id || 0)));
            } else if (res.data) {
                setWinnerList([...res.data].sort((a: any, b: any) => (a.id || 0) - (b.id || 0)));
            }
        } catch (error) {
            toast.error("Failed to load winners list.");
        } finally {
            setFetchingList(false);
        }
    };

    const fetchWinnerDetails = async (id: string) => {
        if (!id) return;

        try {
            setLoading(true);
            setData(null);
            const res: any = await api.get(`/api/admin/winners/${id}/detail`);
            if (res.success) {
                setData(res.data);
            } else {
                toast.error(res.message || "Failed to load details");
            }
        } catch (error) {
            toast.error("Error fetching winner details.");
        } finally {
            setLoading(false);
        }
    };

    const handleWinnerSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const id = e.target.value;
        setWinnerId(id);
        if (id) {
            fetchWinnerDetails(id);
        } else {
            setData(null);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const renderForm = () => {
        if (!data) return null;

        const w = data.winner || {};
        const c = data.customer || {};
        const h = data.hierarchy || {};
        const pStatus = data.payment_status || {};

        const prizeAmount = parseFloat(w.prize?.prize_amount || 0);
        const deduction = prizeAmount * 0.05;
        const payable = prizeAmount - deduction;
        const currentDate = new Date().toISOString().split("T")[0];

        // Logo Formatting
        let schemeLogoUrl = w.scheme?.image_url || "";
        if (schemeLogoUrl && !schemeLogoUrl.startsWith("http")) {
            schemeLogoUrl = `${process.env.REACT_APP_API_URL || ""}/storage/${schemeLogoUrl}`;
        }

        return (
            <div className="printable-form mt-4 bg-body text-body p-4 rounded-3 border shadow-sm">

                {pStatus.has_pending_subscriptions && (
                    <div className="d-print-none">
                        <Alert color="danger" className="fw-bold fs-5 text-center border-2 border-danger shadow-sm">
                            <i className="ri-error-warning-line me-2 fs-3 align-middle"></i>
                            WARNING: Customer has unpaid subscription installments! <br />
                            <small>Pending Rounds: {pStatus.pending_draws.join(", ")}</small>
                        </Alert>
                    </div>
                )}

                <style>
                    {`
                    @media print {
                        /* 1. Reduce default browser page margins */
                        @page { margin: 5mm; } 
                        
                        body * { visibility: hidden; }
                        .printable-form, .printable-form * { visibility: visible; }
                        .printable-form { position: absolute; left: 0; top: 0; width: 100%; padding: 0 !important; margin: 0 !important; }
                        .d-print-none { display: none !important; }
                        
                        /* 2. Make tables tighter */
                        .print-table { border-collapse: collapse; width: 100%; margin-bottom: 5px !important; }
                        .print-table td { border: 1px solid #000 !important; padding: 4px !important; font-size: 13px !important; }
                        
                        /* 3. Tighter typography and spacing */
                        h5.form-title { margin-top: 10px !important; margin-bottom: 10px !important; font-size: 16px !important; }
                        p.declaration-text { margin-top: 10px !important; margin-bottom: 15px !important; font-size: 13px !important; line-height: 1.5 !important; }
                        
                        /* 4. Squash the signature gaps and bottom margins */
                        .signature-box { gap: 15px !important; margin-bottom: 10px !important; }
                        
                        
                        /* 5. Force the footer box to stay tight and avoid breaking */
                        .footer-box { margin-top: 10px !important; padding: 10px !important; font-size: 14px !important; page-break-inside: avoid; border-color: #000 !important; }
                        .signature-box div[style*="borderBottom"] { border-bottom: 1px solid #000 !important; }

                    }
                    /* Screen Defaults */
                    .print-table td { border: 1px solid var(--bs-border-color); padding: 8px; vertical-align: middle; color: inherit; }
                    `}
                </style>

                <table className="print-table">
                    <tbody>
                        <tr>
                            <td className="fw-bold" style={{ width: "15%" }}>સબ એજન્ટ કોડ :</td>
                            <td style={{ width: "25%" }}>{h.sub_agent?.sub_agent_code || "—"}</td>
                            <td rowSpan={4} className="text-center fw-bold fs-5" style={{ width: "30%" }}>
                                ટિકિટ નંબર <br />
                                <span className="fs-3">{w.ticket_number || "—"}</span>
                            </td>
                            <td rowSpan={4} className="text-center align-middle" style={{ width: "30%", padding: "10px" }}>
                                {/* Scheme Logo or Placeholder */}
                                {schemeLogoUrl ? (
                                    <img
                                        src={schemeLogoUrl}
                                        alt="Scheme Logo"
                                        style={{ maxWidth: "100%", maxHeight: "80px", objectFit: "contain" }}
                                    />
                                ) : (
                                    <div className="border border-2 border-secondary border-dashed p-3 d-inline-block text-muted" style={{ fontSize: "11px" }}>
                                        <strong>MEGA OFFER LOGO</strong>
                                    </div>
                                )}

                                {/* Scheme Name */}
                                <div style={{ fontWeight: "bold", fontSize: "15px", marginTop: "10px" }} className="text-body">
                                    {w.scheme?.scheme_name || "—"}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td className="fw-bold">સબ એજન્ટ નામ :</td>
                            <td>{h.sub_agent?.name || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">ગામ :</td>
                            <td>{h.sub_agent?.village || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">મોબાઇલ નંબર :</td>
                            <td>{h.sub_agent?.phone || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">મેઈન એજન્ટ કોડ :</td>
                            <td>{h.agent?.agent_code || "—"}</td>
                            <td className="fw-bold">ફિલ્ડ માસ્ટર કોડ :</td>
                            <td>{h.field_master?.fm_code || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">મેઈન એજન્ટ નામ :</td>
                            <td>{h.agent?.name || "—"}</td>
                            <td className="fw-bold">ફિલ્ડ માસ્ટર નામ :</td>
                            <td>{h.field_master?.name || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">ગામ :</td>
                            <td>{h.agent?.village || "—"}</td>
                            <td className="fw-bold">ગામ :</td>
                            <td>{h.field_master?.village || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">મોબાઇલ નંબર :</td>
                            <td>{h.agent?.phone || "—"}</td>
                            <td className="fw-bold">મોબાઇલ નંબર :</td>
                            <td>{h.field_master?.phone || "—"}</td>
                        </tr>
                    </tbody>
                </table>

                <h5 className="text-center fw-bold form-title my-3" style={{ textDecoration: "underline" }}>
                    મુખ્ય ઈનામ ના વિજેતા ગ્રાહકે ભરવાનું ફોર્મ
                </h5>

                <table className="print-table">
                    <tbody>
                        <tr>
                            <td className="fw-bold" style={{ width: "20%" }}>રાઉન્ડ નંબર :</td>
                            <td style={{ width: "15%" }}>{w.installment?.installment_number || "—"}</td>
                            <td className="fw-bold" style={{ width: "20%" }}>લવાજમ રકમ :</td>
                            <td style={{ width: "15%" }}>{w.installment?.amount || w.scheme?.ticket_price || "—"}</td>
                            <td className="fw-bold" style={{ width: "15%" }}>તારીખ :</td>
                            <td style={{ width: "15%" }}>{currentDate}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold" colSpan={2}>પેમેન્ટ આપેલ તારીખ</td>
                            <td colSpan={4}></td>
                        </tr>
                        <tr>
                            <td className="fw-bold" colSpan={2}>સભ્ય નું નામ</td>
                            <td colSpan={4} className="fw-bold fs-6">{c.name || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold" colSpan={2}>ગામ</td>
                            <td colSpan={4}>{c.village || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold" colSpan={2}>ફોન નંબર</td>
                            <td colSpan={4}>{c.phone || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold" colSpan={2}>મુખ્ય ઈનામ</td>
                            <td colSpan={4} className="fw-bold">{w.prize?.prize_name || "—"}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold" colSpan={2}>કિંમત</td>
                            <td colSpan={4}>{prizeAmount}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold" style={{ width: "15%" }}>નોંધ</td>
                            <td colSpan={2} className="fw-bold text-center bg-body-tertiary">
                                ૫ % બાદ કર્યા પછી આપવા લાયક રકમ
                            </td>
                            <td className="fw-bold text-center" colSpan={2}>
                                બાદ થયેલ રકમ :- {deduction.toFixed(2)}
                            </td>
                            <td className="fw-bold text-center fs-5">{payable.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>

                <p className="fw-bold declaration-text mt-3 mb-4" style={{ fontSize: "14px", lineHeight: "1.8" }}>
                    ઉપરોક્ત મુખ્ય ઈનામ ની માહિતી મુજબ મને ભેટ મળી ગયેલ છે. હવે પછી આ યોજના માં મારો અને મારા વારસદાર નો કોઈ પણ પ્રકાર નો હક્ક રહેતો નથી જે હું રાજીખુશીથી લખી આપુ છું.
                </p>

                <div className="d-flex flex-column signature-box gap-4 mb-5">
                    <div className="d-flex align-items-end"><div className="fw-bold" style={{ width: "160px" }}>સભ્ય ની સહી :</div><div style={{ borderBottom: "1px solid currentColor", flex: 1 }}></div></div>
                    <div className="d-flex align-items-end"><div className="fw-bold" style={{ width: "160px" }}>એજન્ટ ની સહી :</div><div style={{ borderBottom: "1px solid currentColor", flex: 1 }}></div></div>
                    <div className="d-flex align-items-end"><div className="fw-bold" style={{ width: "160px" }}>સાક્ષી ની સહી :</div><div style={{ borderBottom: "1px solid currentColor", flex: 1 }}></div></div>
                    <div className="d-flex align-items-end"><div className="fw-bold" style={{ width: "160px" }}>આયોજક ની સહી :</div><div style={{ borderBottom: "1px solid currentColor", flex: 1 }}></div></div>
                </div>

                <div className="border border-2 text-center fw-bold p-3 fs-5 mt-4 footer-box">
                    ફોર્મ સાથે ફોટો, ચૂંટણી કાર્ડની જેરોક્ષ, ટિકિટ કાર્ડ અને પહોંચ જોડવી ફરજિયાત છે. <br />
                    <span className="fs-3">Yes</span>
                </div>
            </div>
        );
    };

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <div className="d-flex align-items-center justify-content-between mb-3 d-print-none">
                    <h4 className="mb-0">Winner Declaration Form</h4>
                    {data && (
                        <Button color="success" onClick={handlePrint}>
                            <i className="ri-printer-line me-1"></i> Print Form
                        </Button>
                    )}
                </div>

                <Card className="d-print-none shadow-sm mb-4">
                    <CardBody>
                        <Row className="align-items-end">
                            <Col md={8}>
                                <label className="form-label fw-bold">Select Winner (By Customer Name / Ticket Number)</label>
                                {fetchingList ? (
                                    <div className="d-flex align-items-center text-muted">
                                        <Spinner size="sm" className="me-2" /> Loading winners...
                                    </div>
                                ) : (
                                    <Input
                                        type="select"
                                        value={winnerId}
                                        onChange={handleWinnerSelect}
                                        className="form-select-lg"
                                        style={{ fontSize: "15px" }}
                                    >
                                        <option value="">-- Select a Winner to Generate Form --</option>
                                        {winnerList.map((w: any) => (
                                            <option key={w.id} value={w.id}>
                                                {w.customer_name} | Ticket: {w.ticket_number} | Prize: {w.prize?.prize_name} (Round {w.installment?.installment_number})
                                            </option>
                                        ))}
                                    </Input>
                                )}
                            </Col>
                            <Col md={4}>
                                {loading && (
                                    <div className="mt-2 d-flex align-items-center text-primary fw-bold">
                                        <Spinner size="sm" className="me-2" /> Fetching details...
                                    </div>
                                )}
                            </Col>
                        </Row>
                        <p className="text-muted mt-2 mb-0" style={{ fontSize: "13px" }}>
                            Select a winner from the dropdown to automatically generate their printable declaration form.
                        </p>
                    </CardBody>
                </Card>

                {renderForm()}

            </Container>
        </div>
    );
};

export default WinnerDeclarationForm;
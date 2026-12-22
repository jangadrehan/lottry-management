import React, { useEffect, useState, useMemo } from "react";
import { Card, CardBody, Container, Row, Col, Spinner, Button, Input, Alert } from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

const extractData = (res: any): any[] => {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    if (res?.data?.data && Array.isArray(res.data.data)) return res.data.data;
    return [];
};

const AgentWinnerDeclarationForm: React.FC = () => {
    const [subAgentCode, setSubAgentCode] = useState<string>("");
    const [allAgentWinners, setAllAgentWinners] = useState<any[]>([]);
    const [loadingList, setLoadingList] = useState<boolean>(true);

    useEffect(() => {
        const fetchAgentWinners = async () => {
            try {
                setLoadingList(true);
                // Fetching from agent-winners so we ONLY get explicitly declared agent prizes
                const res: any = await api.get("/api/admin/agent-winners");
                const data = extractData(res);
                setAllAgentWinners(data);
            } catch (error) {
                toast.error("Failed to load agent winners list.");
            } finally {
                setLoadingList(false);
            }
        };
        fetchAgentWinners();
        
        // Auto-select agent if coming from AgentWinnerList Print button
        const queryParams = new URLSearchParams(window.location.search);
        const code = queryParams.get("code");
        if (code) {
            setSubAgentCode(code);
        }
    }, []);

    // Group agent winners by Sub Agent
    const groupedAgents = useMemo(() => {
        const validWinners = allAgentWinners.filter(w => w.sub_agent_code && w.sub_agent_code !== '—');
        const map = new Map<string, any>();
        
        validWinners.forEach(w => {
            if (!map.has(w.sub_agent_code)) {
                map.set(w.sub_agent_code, {
                    sub_agent_code: w.sub_agent_code,
                    sub_agent_name: w.sub_agent_name,
                    main_agent_code: w.main_agent_code,
                    main_agent_name: w.main_agent_name,
                    field_master_code: w.field_master_code,
                    field_master_name: w.field_master_name,
                    scheme: w.scheme,
                    won_prizes: []
                });
            }
            map.get(w.sub_agent_code).won_prizes.push(w);
        });
        
        return Array.from(map.values()).sort((a, b) => a.sub_agent_name.localeCompare(b.sub_agent_name));
    }, [allAgentWinners]);

    const selectedAgentData = useMemo(() => {
        if (!subAgentCode) return null;
        return groupedAgents.find(a => a.sub_agent_code === subAgentCode) || null;
    }, [subAgentCode, groupedAgents]);

    const handlePrint = () => {
        window.print();
    };

    const renderForm = () => {
        if (!selectedAgentData) return null;

        const a = selectedAgentData;
        const scheme = a.scheme || {};
        const currentDate = new Date().toISOString().split("T")[0];

        let schemeLogoUrl = scheme.image_url || "";
        if (schemeLogoUrl && !schemeLogoUrl.startsWith("http")) {
            schemeLogoUrl = `${process.env.REACT_APP_API_URL || ""}/storage/${schemeLogoUrl}`;
        }

        // Calculations based on agent_winners table
        const totalGross = a.won_prizes.reduce((sum: number, w: any) => sum + Number(w.prize?.prize_amount || 0), 0);
        const totalDeduction = totalGross * 0.05;
        const totalPayable = totalGross - totalDeduction;

        return (
            <div className="printable-form mt-4" style={{ backgroundColor: "#fff", color: "#000", padding: "20px" }}>
                <style>
                    {`
                    @media print {
                        @page { margin: 5mm; } 
                        body * { visibility: hidden; }
                        .printable-form, .printable-form * { visibility: visible; }
                        .printable-form { position: absolute; left: 0; top: 0; width: 100%; padding: 0 !important; margin: 0 !important; }
                        .d-print-none { display: none !important; }
                        
                        .print-table { border-collapse: collapse; width: 100%; margin-bottom: 5px !important; }
                        .print-table td, .print-table th { border: 1px solid #000 !important; padding: 6px !important; font-size: 13px !important; }
                        .print-table th { background-color: #f0f0f0 !important; -webkit-print-color-adjust: exact; }
                        
                        h5.form-title { margin-top: 10px !important; margin-bottom: 10px !important; font-size: 16px !important; }
                        p.declaration-text { margin-top: 15px !important; margin-bottom: 15px !important; font-size: 13px !important; line-height: 1.5 !important; }
                        
                        .signature-box { gap: 15px !important; margin-top: 25px !important; margin-bottom: 10px !important; }
                    }
                    .print-table th, .print-table td { border: 1px solid #000; padding: 8px; vertical-align: middle; }
                    .print-table th { background-color: #f0f0f0; }
                    `}
                </style>

                <table className="print-table">
                    <tbody>
                        <tr>
                            <td className="fw-bold" style={{ width: "15%" }}>સબ એજન્ટ કોડ :</td>
                            <td style={{ width: "25%" }}>{a.sub_agent_code}</td>
                            <td rowSpan={4} className="text-center align-middle" style={{ width: "60%", padding: "10px" }}>
                                {schemeLogoUrl ? (
                                    <img
                                        src={schemeLogoUrl}
                                        alt="Scheme Logo"
                                        style={{ maxWidth: "100%", maxHeight: "80px", objectFit: "contain" }}
                                    />
                                ) : (
                                    <div style={{ border: "2px dashed #ccc", padding: "20px", display: "inline-block", color: "#999", fontSize: "11px" }}>
                                        <strong>MEGA OFFER LOGO</strong>
                                    </div>
                                )}
                                <div style={{ fontWeight: "bold", fontSize: "15px", marginTop: "10px", color: "#000" }}>
                                    {scheme.scheme_name || "—"}
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <td className="fw-bold">સબ એજન્ટ નામ :</td>
                            <td className="fw-bold fs-6">{a.sub_agent_name}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">મેઈન એજન્ટ કોડ :</td>
                            <td>{a.main_agent_code}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">મેઈન એજન્ટ નામ :</td>
                            <td>{a.main_agent_name}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">ફિલ્ડ માસ્ટર કોડ :</td>
                            <td>{a.field_master_code}</td>
                            <td className="fw-bold d-flex justify-content-between align-items-center" style={{ border: 'none' }}>
                                <span>ફિલ્ડ માસ્ટર નામ :</span>
                                <span className="ms-2 fw-normal text-end">{a.field_master_name}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <h5 className="text-center fw-bold form-title my-4" style={{ textDecoration: "underline" }}>
                    એજન્ટ ઈનામ વિજેતા ડિક્લેરેશન ફોર્મ
                </h5>

                <div className="d-flex justify-content-between mb-2">
                    <span className="fw-bold">કુલ જીતેલા એજન્ટ ઈનામ: {a.won_prizes.length}</span>
                    <span className="fw-bold">તારીખ: {currentDate}</span>
                </div>

                <table className="print-table text-center">
                    <thead>
                        <tr>
                            <th style={{ width: "10%" }}>ક્રમ</th>
                            <th style={{ width: "30%" }}>ગ્રાહક નામ</th>
                            <th style={{ width: "20%" }}>ટિકિટ નંબર</th>
                            <th style={{ width: "20%" }}>એજન્ટ નું ઈનામ</th>
                            <th style={{ width: "20%" }}>ઈનામ ની કિંમત</th>
                        </tr>
                    </thead>
                    <tbody>
                        {a.won_prizes.map((w: any, i: number) => (
                            <tr key={w.id}>
                                <td>{i + 1}</td>
                                <td className="text-start">{w.customer_name}</td>
                                <td className="fw-bold">{w.ticket_number}</td>
                                <td>{w.prize?.prize_name || "-"}</td>
                                <td>{w.prize?.prize_amount || "0.00"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <table className="print-table mt-4">
                    <tbody>
                        <tr>
                            <td className="fw-bold" style={{ width: "25%" }}>કુલ એજન્ટ ઈનામ રકમ:</td>
                            <td style={{ width: "75%" }} className="fs-5">{totalGross.toFixed(2)}</td>
                        </tr>
                        <tr>
                            <td className="fw-bold">૫ % બાદ કર્યા પછી આપવા લાયક રકમ:</td>
                            <td className="fs-5">
                                <span className="me-3">બાદ થયેલ રકમ: {totalDeduction.toFixed(2)}</span> | 
                                <span className="fw-bold ms-3">ચૂકવવા પાત્ર રકમ: {totalPayable.toFixed(2)}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <p className="fw-bold declaration-text mt-4 mb-4" style={{ fontSize: "14px", lineHeight: "1.8" }}>
                    ઉપરોક્ત ગ્રાહકો મારા હાથ નીચે વિજેતા બનેલ છે. યોજના ના નિયમ મુજબ મને એજન્ટ ઈનામ મળી ગયેલ છે. હવે પછી આ યોજના માં મારો અને મારા વારસદાર નો કોઈ પણ પ્રકાર નો હક્ક રહેતો નથી જે હું રાજીખુશીથી લખી આપુ છું.
                </p>

                <div className="d-flex flex-column signature-box gap-5 mb-3" style={{ marginTop: '40px' }}>
                    <div className="d-flex align-items-end"><div className="fw-bold" style={{ width: "160px" }}>સબ એજન્ટ ની સહી :</div><div style={{ borderBottom: "1px dotted black", flex: 1 }}></div></div>
                    <div className="d-flex align-items-end"><div className="fw-bold" style={{ width: "160px" }}>મેઈન એજન્ટ ની સહી :</div><div style={{ borderBottom: "1px dotted black", flex: 1 }}></div></div>
                    <div className="d-flex align-items-end"><div className="fw-bold" style={{ width: "160px" }}>આયોજક ની સહી :</div><div style={{ borderBottom: "1px dotted black", flex: 1 }}></div></div>
                </div>
            </div>
        );
    };

    return (
        <div className="page-content" style={{ paddingTop: "100px" }}>
            <Container fluid>
                <div className="d-flex align-items-center justify-content-between mb-3 d-print-none">
                    <h4 className="mb-0">Agent Winner Declaration Form</h4>
                    {selectedAgentData && (
                        <Button color="primary" onClick={handlePrint}>
                            <i className="ri-printer-line me-1"></i> Print Form
                        </Button>
                    )}
                </div>

                <Card className="d-print-none shadow-sm mb-4">
                    <CardBody>
                        <Row className="align-items-end">
                            <Col md={12}>
                                <label className="form-label fw-bold">Select Sub Agent</label>
                                {loadingList ? (
                                    <div className="d-flex align-items-center text-muted">
                                        <Spinner size="sm" className="me-2" /> Loading sub agents...
                                    </div>
                                ) : (
                                    <Input
                                        type="select"
                                        value={subAgentCode}
                                        onChange={(e) => setSubAgentCode(e.target.value)}
                                        className="form-select-lg border-primary shadow-sm"
                                        style={{ fontSize: "15px", fontWeight: 500 }}
                                    >
                                        <option value="">-- Select a Sub Agent to Generate Form --</option>
                                        {groupedAgents.map((a: any) => (
                                            <option key={a.sub_agent_code} value={a.sub_agent_code}>
                                                {a.sub_agent_name} ({a.sub_agent_code}) - {a.won_prizes.length} Prizes Won
                                            </option>
                                        ))}
                                    </Input>
                                )}
                            </Col>
                        </Row>
                        <p className="text-muted mt-2 mb-0" style={{ fontSize: "13px" }}>
                            Select a sub agent from the dropdown to automatically generate their printable declaration form based on their explicitly won agent prizes.
                        </p>
                    </CardBody>
                </Card>

                {renderForm()}

            </Container>
        </div>
    );
};

export default AgentWinnerDeclarationForm;
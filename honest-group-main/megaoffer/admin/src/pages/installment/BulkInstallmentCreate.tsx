import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    Card, CardBody, CardHeader, Container, Row, Col, Input, Button, Spinner,
    Table, Modal, ModalHeader, ModalBody, ModalFooter
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

interface Scheme {
    id: number;
    scheme_name: string;
    total_draws: number;
    ticket_price: number;
}

interface InstallmentRow {
    installment_number: number;
    amount: number | string;
    draw_date: string; // Reverted back to draw_date for API compatibility
    draw_date_end: string; // Optional second date
}

const BulkInstallmentCreate: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [loadingSchemes, setLoadingSchemes] = useState(true);
    
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | "">("");
    const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
    
    // Popup State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [installments, setInstallments] = useState<InstallmentRow[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    // Fetch active schemes on load
    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res: any = await api.get("/api/admin/schemes");
                const allSchemes = Array.isArray(res) ? res : res.data || [];
                setSchemes(allSchemes);
            } catch {
                toast.error(t("fetch_failed"));
            } finally {
                setLoadingSchemes(false);
            }
        };
        fetchSchemes();
    }, [t]);

    // Handle Scheme Selection -> Auto-generate rows and open popup
    const handleSchemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const schemeId = Number(e.target.value);
        setSelectedSchemeId(schemeId);

        const scheme = schemes.find(s => s.id === schemeId);
        if (scheme) {
            setSelectedScheme(scheme);
            
            // Auto-generate rows based on total_draws with BLANK amounts and dates
            const generatedRows: InstallmentRow[] = Array.from({ length: scheme.total_draws }, (_, index) => ({
                installment_number: index + 1,
                amount: "", 
                draw_date: "",
                draw_date_end: ""
            }));
            
            setInstallments(generatedRows);
            setIsModalOpen(true); 
        }
    };

    // Handle input changes inside the popup table
    const handleRowChange = (index: number, field: keyof InstallmentRow, value: string) => {
        const updated = [...installments];
        updated[index] = { ...updated[index], [field]: value };
        setInstallments(updated);
    };

    // Submit the bulk data
const handleSaveInstallments = async () => {
        // Validate that Amount and primary Draw Date are filled
        const isInvalid = installments.some(inst => !inst.draw_date || inst.amount === "" || Number(inst.amount) <= 0);
        if (isInvalid) {
            toast.warning(t("please_fill_amount_and_date"));
            return;
        }

        try {
            setIsSaving(true);

            // FIXED: If end date is empty, send 'null' to the database instead of copying the start date
            const formattedInstallments = installments.map(inst => ({
                ...inst,
                draw_date_end: inst.draw_date_end ? inst.draw_date_end : null
            }));

            const payload = {
                scheme_id: selectedScheme?.id, // (Note: this is Number(schemeId) in your Edit file)
                installments: formattedInstallments
            };

            await api.create("/api/admin/installments/bulk", payload);
            toast.success(t("save_success"));
            navigate("/installments");
            // ... rest of your navigation/closing modal logic ...
            
        } catch (error: any) {
            toast.error(error.response?.data?.message || t("save_failed"));
        } finally {
            setIsSaving(false);
        }
    };
    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4 pb-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <div className="bg-primary bg-opacity-10 text-primary rounded p-2 d-flex align-items-center justify-content-center" style={{ width: "40px", height: "40px" }}>
                                            <i className="ri-calendar-event-fill fs-4"></i>
                                        </div>
                                        <h4 className="mb-0 fw-semibold">{t("add_bulk_installments")}</h4>
                                    </div>
                                    <Link to="/schemes">
                                        <Button color="light" size="sm" className="px-3 py-2 fw-medium border shadow-none" style={{ fontSize: "14px" }}>
                                            <i className="ri-arrow-left-line me-1 align-bottom"></i> {t("back_to_schemes")}
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            
                            <CardBody className="p-4">
                                <div className="p-5 rounded-3 text-center bg-light border border-dashed">
                                    <div className="mb-4">
                                        <div className="mx-auto bg-body rounded-circle shadow-sm d-flex align-items-center justify-content-center mb-3" style={{ width: "70px", height: "70px" }}>
                                            <i className="ri-folder-open-line text-primary" style={{ fontSize: "32px" }}></i>
                                        </div>
                                        <h5 className="fw-bold fs-4">{t("step_1_select_scheme")}</h5>
                                        <p className="text-muted fs-6 mb-0">{t("step_1_desc")}</p>
                                    </div>
                                    
                                    <Row className="justify-content-center">
                                        <Col md={6}>
                                            {loadingSchemes ? (
                                                <div className="py-2"><Spinner color="primary" /></div>
                                            ) : (
                                                <div className="position-relative">
                                                    <Input
                                                        type="select"
                                                        value={selectedSchemeId}
                                                        onChange={handleSchemeChange}
                                                        className="form-select form-select-lg shadow-sm border-primary"
                                                        style={{ cursor: "pointer", paddingRight: "40px", fontWeight: 500 }}
                                                    >
                                                        <option value="" disabled>{t("select_scheme_placeholder")}</option>
                                                        {schemes.map(s => (
                                                            <option key={s.id} value={s.id}>
                                                                {s.scheme_name}
                                                            </option>
                                                        ))}
                                                    </Input>
                                                </div>
                                            )}
                                        </Col>
                                    </Row>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>

            {/* Modal */}
            <Modal isOpen={isModalOpen} toggle={() => !isSaving && setIsModalOpen(false)} size="lg" centered backdrop="static" className="border-0 shadow-lg">
                <ModalHeader toggle={() => !isSaving && setIsModalOpen(false)} className="border-bottom-0 pb-3 pt-4 px-4">
                    <h5 className="modal-title fw-bold d-flex align-items-center">
                        <i className="ri-settings-4-line text-primary fs-4 me-2"></i>
                        {t("setup_installments_for")} <span className="text-primary ms-2">{selectedScheme?.scheme_name}</span>
                    </h5>
                </ModalHeader>
                
                <ModalBody className="p-0">
                    {/* KPI Cards inside Modal */}
                    <div className="px-4 pb-3 pt-2 border-bottom">
                        <Row className="g-3">
                            <Col sm={6}>
                                <div className="bg-body border rounded p-3 d-flex align-items-center shadow-sm">
                                    <div className="bg-soft-info text-info rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: "45px", height: "45px" }}>
                                        <i className="ri-list-ordered fs-4"></i>
                                    </div>
                                    <div>
                                        <p className="text-muted mb-0 fw-medium" style={{ fontSize: "12px", textTransform: "uppercase" }}>{t("total_required_draws")}</p>
                                        <h5 className="fw-bold mb-0 fs-4">{selectedScheme?.total_draws}</h5>
                                    </div>
                                </div>
                            </Col>
                            <Col sm={6}>
                                <div className="bg-body border rounded p-3 d-flex align-items-center shadow-sm">
                                    <div className="bg-soft-success text-success rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: "45px", height: "45px" }}>
                                        <i className="ri-money-rupee-circle-line fs-4"></i>
                                    </div>
                                    <div>
                                        <p className="text-muted mb-0 fw-medium" style={{ fontSize: "12px", textTransform: "uppercase" }}>{t("default_ticket_price")}</p>
                                        <h5 className="fw-bold mb-0 fs-4">₹{selectedScheme?.ticket_price}</h5>
                                    </div>
                                </div>
                            </Col>
                        </Row>
                    </div>
                    
                    {/* Table */}
                    <div className="table-responsive px-2" style={{ maxHeight: "55vh", overflowY: "auto" }}>
                        <Table hover className="align-middle mb-0 border-0">
                            <thead className="table-light sticky-top" style={{ zIndex: 1 }}>
                                <tr>
                                    <th className="text-center text-muted fw-semibold py-3 border-bottom" style={{ width: "10%", fontSize: "13px", textTransform: "uppercase" }}>{t("inst_no")}</th>
                                    <th className="text-muted fw-semibold py-3 border-bottom" style={{ width: "30%", fontSize: "13px", textTransform: "uppercase" }}>{t("amount")} <span className="text-danger">*</span></th>
                                    <th className="text-muted fw-semibold py-3 border-bottom" style={{ width: "60%", fontSize: "13px", textTransform: "uppercase" }}>{t("draw_date_range")} (Date - Optional End) <span className="text-danger">*</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {installments.map((inst, index) => (
                                    <tr key={index}>
                                        <td className="text-center py-3">
                                            <div className="bg-body text-body border fw-bold rounded d-inline-block py-1 px-3" style={{ fontSize: "15px" }}>
                                                #{inst.installment_number}
                                            </div>
                                        </td>
                                        <td className="py-3">
                                            <Input
                                                type="number"
                                                value={inst.amount}
                                                onChange={(e) => handleRowChange(index, "amount", e.target.value)}
                                                placeholder={t("enter_amount")}
                                                min="0"
                                                className="form-control-lg fs-6 shadow-none"
                                            />
                                        </td>
                                        <td className="py-3">
                                            <div className="d-flex align-items-center gap-2">
                                                <Input
                                                    type="date"
                                                    value={inst.draw_date}
                                                    onChange={(e) => handleRowChange(index, "draw_date", e.target.value)}
                                                    className="form-control-lg fs-6 shadow-none"
                                                    title="Draw Date"
                                                    required
                                                />
                                                <span className="text-muted fw-medium px-1">to</span>
                                                <Input
                                                    type="date"
                                                    value={inst.draw_date_end}
                                                    onChange={(e) => handleRowChange(index, "draw_date_end", e.target.value)}
                                                    className="form-control-lg fs-6 shadow-none"
                                                    title="Optional End Date"
                                                    min={inst.draw_date} // End date cannot be before the start date
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                </ModalBody>
                
                <ModalFooter className="border-top-0 pt-3 pb-4 px-4 d-flex justify-content-between align-items-center">
                    <Button color="light" outline className="px-4 py-2 border shadow-none fw-medium" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
                        {t("cancel")}
                    </Button>
                    <Button color="success" className="px-5 py-2 shadow-sm fw-bold fs-6" onClick={handleSaveInstallments} disabled={isSaving}>
                        {isSaving ? <><Spinner size="sm" className="me-2" /> {t("saving_all")}</> : <><i className="ri-save-3-line me-2 align-bottom fs-5"></i> {t("save_installments", { count: installments.length })}</>}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default BulkInstallmentCreate;
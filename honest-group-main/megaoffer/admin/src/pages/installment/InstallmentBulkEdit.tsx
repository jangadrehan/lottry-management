import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    Card, CardBody, CardHeader, Container, Row, Col, Input, Button, Spinner, Table
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

interface InstallmentRow {
    installment_number: number;
    amount: number | string;
    draw_date: string;
    draw_date_end: string; // Added end date
}

const InstallmentBulkEdit: React.FC = () => {
    const { t } = useTranslation();
    const { schemeId } = useParams();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [schemeData, setSchemeData] = useState<any>(null);
    const [installments, setInstallments] = useState<InstallmentRow[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const fetchExistingData = async () => {
            try {
                // Fetch Scheme Details
                const schemeRes: any = await api.get(`/api/admin/schemes/${schemeId}`);
                setSchemeData(schemeRes.data || schemeRes);

                // Fetch Existing Installments
                const instRes: any = await api.get(`/api/admin/installments/scheme/${schemeId}`);
                const existing = Array.isArray(instRes) ? instRes : instRes.data || [];
                
                // Map existing data, including the new draw_date_end
                const mappedData = existing.map((inst: any) => ({
                    installment_number: inst.installment_number,
                    amount: inst.amount,
                    draw_date: inst.draw_date,
                    draw_date_end: inst.draw_date_end || "" // Default to empty string if null
                }));

                setInstallments(mappedData);
            } catch {
                toast.error(t("fetch_failed"));
                navigate("/installments");
            } finally {
                setLoading(false);
            }
        };

        if (schemeId) fetchExistingData();
    }, [schemeId, navigate, t]);

    // Handle input changes
    const handleRowChange = (index: number, field: keyof InstallmentRow, value: string) => {
        const updated = [...installments];
        updated[index] = { ...updated[index], [field]: value };
        setInstallments(updated);
    };

    const handleSaveChanges = async () => {
        // Validate that Amount and primary Draw Date are filled
        const isInvalid = installments.some(inst => !inst.draw_date || inst.amount === "" || Number(inst.amount) <= 0);
        if (isInvalid) {
            toast.warning(t("please_fill_amount_and_date"));
            return;
        }

        try {
            setIsSaving(true);

            // Format installments: If the optional end date is empty, send 'null' to the database instead of copying the start date
            const formattedInstallments = installments.map(inst => ({
                ...inst,
                draw_date_end: inst.draw_date_end ? inst.draw_date_end : null
            }));

            const payload = {
                scheme_id: Number(schemeId),
                installments: formattedInstallments
            };

            // Assuming bulk edit uses a different endpoint like /update/bulk, adjust this URL if needed based on your backend
            await api.create("/api/admin/installments/bulk", payload); 
            toast.success(t("update_success"));
            navigate("/installments");
            
        } catch (error: any) {
            toast.error(error.response?.data?.message || t("update_failed"));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row className="justify-content-center">
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4 pb-2 bg-light">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h4 className="mb-0 fw-semibold">
                                        <i className="ri-pencil-line me-2 text-primary"></i>
                                        {t("edit_installments_scheme", { scheme_name: schemeData?.scheme_name })}
                                    </h4>
                                    <Link to="/installments">
                                        <Button color="secondary" outline size="sm" className="px-3 py-2" style={{ fontSize: "14px" }}>
                                            {t("cancel")}
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            
                            <CardBody className="p-0">
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        <div className="p-3 bg-soft-info border-bottom">
                                            <Row>
                                                <Col sm={6}><strong>{t("total_required_draws")}:</strong> {schemeData?.total_draws}</Col>
                                                <Col sm={6}><strong>{t("default_ticket_price")}:</strong> ₹{schemeData?.ticket_price}</Col>
                                            </Row>
                                        </div>
                                        
                                        <div className="table-responsive" style={{ maxHeight: "60vh", overflowY: "auto" }}>
                                            <Table hover className="align-middle mb-0">
                                                <thead className="table-light sticky-top" style={{ fontSize: "14px" }}>
                                                    <tr>
                                                        <th className="text-center" style={{ width: "15%" }}>{t("inst_no")}</th>
                                                        <th style={{ width: "35%" }}>{t("amount")} <span className="text-danger">*</span></th>
                                                        <th style={{ width: "50%" }}>{t("draw_date_range")} (Date - Optional End) <span className="text-danger">*</span></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {installments.map((inst, index) => (
                                                        <tr key={index}>
                                                            <td className="text-center fw-bold text-muted bg-light">
                                                                #{inst.installment_number}
                                                            </td>
                                                            <td>
                                                                <Input
                                                                    type="number"
                                                                    value={inst.amount}
                                                                    onChange={(e) => handleRowChange(index, "amount", e.target.value)}
                                                                    placeholder={t("enter_amount")}
                                                                    min="0"
                                                                />
                                                            </td>
                                                            <td>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <Input
                                                                        type="date"
                                                                        value={inst.draw_date}
                                                                        onChange={(e) => handleRowChange(index, "draw_date", e.target.value)}
                                                                        title="Draw Date"
                                                                        required
                                                                    />
                                                                    <span className="text-muted fw-medium px-1">to</span>
                                                                    <Input
                                                                        type="date"
                                                                        value={inst.draw_date_end}
                                                                        onChange={(e) => handleRowChange(index, "draw_date_end", e.target.value)}
                                                                        title="Optional End Date"
                                                                        min={inst.draw_date} // Ensure end date isn't before start date
                                                                    />
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </Table>
                                        </div>

                                        <div className="p-4 bg-light border-top d-flex justify-content-end">
                                            <Button color="primary" size="lg" onClick={handleSaveChanges} disabled={isSaving} className="px-5 shadow-sm">
                                                {isSaving ? <><Spinner size="sm" className="me-2" /> {t("saving_updates")}</> : <><i className="ri-save-3-line me-2"></i> {t("update_installments")}</>}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default InstallmentBulkEdit;
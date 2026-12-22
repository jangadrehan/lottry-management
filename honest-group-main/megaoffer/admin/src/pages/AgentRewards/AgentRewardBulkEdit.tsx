import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    Card, CardBody, CardHeader, Container, Row, Col, Input, Button, Spinner,
    Table, Modal, ModalHeader, ModalBody, ModalFooter
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

interface Scheme { id: number; scheme_name: string; }
interface Installment { 
    id: number; 
    installment_number: number; 
    amount: number; 
    draw_date: string; 
    draw_date_end?: string; 
}
interface RewardRow {
    id?: number; 
    prize_number: string;
    prize_name: string;
    prize_amount: number | string;
    draw_date: string; 
    how_often: number | string;
}

const emptyRow = (defaultDate = ''): RewardRow => ({
    prize_number: "", prize_name: "", prize_amount: "", 
    draw_date: defaultDate, how_often: ""
});

const AgentRewardBulkEdit: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    const params = useParams();
    const [searchParams] = useSearchParams();
    
    const paramSchemeId = params.sId || params.schemeId || params.scheme_id || searchParams.get("scheme_id") || Object.values(params)[0];
    const paramInstId = params.iId || params.installmentId || params.installment_id || searchParams.get("installment_id") || Object.values(params)[1];
    
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [installments, setInstallments] = useState<Installment[]>([]);
    
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | "">("");
    const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);
    const [selectedInstallmentId, setSelectedInstallmentId] = useState<number | "">("");
    const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null);
    
    const [loadingSchemes, setLoadingSchemes] = useState(true);
    const [loadingInstallments, setLoadingInstallments] = useState(false);
    const [fetchingRewards, setFetchingRewards] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [rewards, setRewards] = useState<RewardRow[]>([]);
    const autoLoadDone = useRef(false);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const res: any = await api.get("/api/admin/schemes");
                const schemesData = Array.isArray(res) ? res : res.data || [];
                setSchemes(schemesData);
                setLoadingSchemes(false);

                if (paramSchemeId && paramInstId && !autoLoadDone.current) {
                    autoLoadDone.current = true;
                    
                    const schemeIdNum = Number(paramSchemeId);
                    const instIdNum = Number(paramInstId);
                    
                    setSelectedSchemeId(schemeIdNum);
                    setSelectedInstallmentId(instIdNum);
                    
                    const matchedScheme = schemesData.find((s:any) => s.id === schemeIdNum);
                    if (matchedScheme) setSelectedScheme(matchedScheme);

                    setLoadingInstallments(true);
                    const instRes: any = await api.get(`/api/admin/installments/scheme/${schemeIdNum}`);
                    const instData = Array.isArray(instRes) ? instRes : instRes.data || [];
                    setInstallments(instData);
                    setLoadingInstallments(false);

                    const matchedInst = instData.find((i:any) => i.id === instIdNum);
                    if (matchedInst) setSelectedInstallment(matchedInst);

                    setFetchingRewards(true);
                    const rewRes: any = await api.get(`/api/admin/agent-rewards/scheme/${schemeIdNum}/installment/${instIdNum}`);
                    const existingRewards = Array.isArray(rewRes) ? rewRes : rewRes.data || [];
                    
                    if (existingRewards.length > 0) {
                        setRewards(existingRewards.map((r: any) => ({
                            id: r.id,
                            prize_number: r.prize_number || "",
                            prize_name: r.prize_name || "",
                            prize_amount: r.prize_amount || "",
                            draw_date: r.draw_date || matchedInst?.draw_date || "",
                            how_often: r.how_often || ""
                        })));
                    } else {
                        setRewards([{ ...emptyRow(matchedInst?.draw_date), prize_number: "1st Prize" }]);
                    }
                    setFetchingRewards(false);
                    setIsModalOpen(true);
                }
            } catch {
                toast.error(t("fetch_failed"));
                setLoadingSchemes(false);
            }
        };
        fetchInitialData();
    }, [paramSchemeId, paramInstId, t]);

    const handleSchemeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const schemeId = Number(e.target.value);
        setSelectedSchemeId(schemeId);
        setSelectedInstallmentId(""); 
        setSelectedInstallment(null);
        
        const scheme = schemes.find(s => s.id === schemeId);
        if (scheme) setSelectedScheme(scheme);

        setLoadingInstallments(true);
        try {
            const res: any = await api.get(`/api/admin/installments/scheme/${schemeId}`);
            setInstallments(Array.isArray(res) ? res : res.data || []);
        } catch { toast.error(t("fetch_failed")); } 
        finally { setLoadingInstallments(false); }
    };

    const handleInstallmentChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const instId = Number(e.target.value);
        setSelectedInstallmentId(instId);

        const inst = installments.find(i => i.id === instId);
        if (inst) setSelectedInstallment(inst);

        setFetchingRewards(true);
        try {
            const res: any = await api.get(`/api/admin/agent-rewards/scheme/${selectedSchemeId}/installment/${instId}`);
            const existingRewards = Array.isArray(res) ? res : res.data || [];
            
            if (existingRewards.length > 0) {
                setRewards(existingRewards.map((r: any) => ({
                    id: r.id, 
                    prize_number: r.prize_number || "",
                    prize_name: r.prize_name || "",
                    prize_amount: r.prize_amount || "",
                    draw_date: r.draw_date || inst?.draw_date || "",
                    how_often: r.how_often || ""
                })));
            } else {
                setRewards([{ ...emptyRow(inst?.draw_date), prize_number: "1st Prize" }]);
            }
            setIsModalOpen(true);
        } catch {
            toast.error(t("fetch_failed"));
        } finally {
            setFetchingRewards(false);
        }
    };

    const handleAddRow = () => {
        const refDate = rewards.length > 0 ? rewards[0].draw_date : selectedInstallment?.draw_date || "";
        setRewards([...rewards, emptyRow(refDate)]);
    };

    const handleRemoveRow = (index: number) => {
        if (rewards.length === 1) {
            toast.warning(t("at_least_one_row"));
            return;
        }
        const updated = [...rewards];
        updated.splice(index, 1);
        setRewards(updated);
    };

    const handleRowChange = (index: number, field: keyof RewardRow, value: string) => {
        const updated = [...rewards];
        updated[index] = { ...updated[index], [field]: value };
        setRewards(updated);
    };

    const handleUpdateRewards = async () => {
        const isInvalid = rewards.some(r => !r.prize_name || r.prize_amount === "" || !r.draw_date);
        if (isInvalid) {
            toast.warning(t("please_fill_all_required_fields"));
            return;
        }

        try {
            setIsSaving(true);
            const payload = {
                scheme_id: selectedScheme?.id,
                installment_id: selectedInstallment?.id,
                rewards: rewards
            };

            await api.create("/api/admin/agent-rewards/bulk-update", payload);
            toast.success(t("update_success"));
            setIsModalOpen(false);
            navigate("/agent-rewards"); 
            
        } catch (error: any) {
            toast.error(error.response?.data?.message || t("update_failed"));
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
                                            <i className="ri-edit-box-line fs-4"></i>
                                        </div>
                                        <h4 className="mb-0 fw-semibold">{t("edit_agent_rewards", { defaultValue: "Edit Agent Rewards" })}</h4>
                                    </div>
                                    <Link to="/agent-rewards">
                                        <Button color="light" size="sm" className="px-3 py-2 fw-medium border shadow-none" style={{ fontSize: "14px" }}>
                                            <i className="ri-list-check me-1 align-bottom"></i> {t("view_agent_rewards", { defaultValue: "View Agent Rewards" })}
                                        </Button>
                                    </Link>
                                </div>
                            </CardHeader>
                            
                            <CardBody className="p-4">
                                <div className="p-5 rounded-3 text-center bg-light border border-dashed">
                                    <div className="mb-4">
                                        <div className="mx-auto bg-body rounded-circle shadow-sm d-flex align-items-center justify-content-center mb-3" style={{ width: "70px", height: "70px" }}>
                                            <i className="ri-pencil-ruler-2-line text-primary" style={{ fontSize: "32px" }}></i>
                                        </div>
                                        <h5 className="fw-bold fs-4">{t("edit_agent_reward_config", { defaultValue: "Edit Agent Reward Config" })}</h5>
                                        <p className="text-muted fs-6 mb-0">{t("edit_reward_desc")}</p>
                                    </div>
                                    
                                    <Row className="justify-content-center g-3">
                                        <Col md={5}>
                                            {loadingSchemes ? (
                                                <div className="py-2"><Spinner color="primary" /></div>
                                            ) : (
                                                <Input type="select" value={selectedSchemeId} onChange={handleSchemeChange} className="form-select form-select-lg shadow-sm border-primary" style={{ cursor: "pointer", fontWeight: 500 }}>
                                                    <option value="" disabled>{t("step_1_select_scheme")}</option>
                                                    {schemes.map(s => <option key={s.id} value={s.id}>#{s.id} - {s.scheme_name}</option>)}
                                                </Input>
                                            )}
                                        </Col>

                                        <Col md={5}>
                                            <Input type="select" value={selectedInstallmentId} onChange={handleInstallmentChange} disabled={!selectedSchemeId || loadingInstallments || fetchingRewards} className="form-select form-select-lg shadow-sm border-primary" style={{ cursor: selectedSchemeId ? "pointer" : "not-allowed", fontWeight: 500 }}>
                                                <option value="" disabled>{loadingInstallments ? t("loading_installments") : fetchingRewards ? t("fetching_rewards") : t("step_2_select_installment")}</option>
                                                {installments.map(i => <option key={i.id} value={i.id}>{t("inst_label", { number: i.installment_number })} (₹{i.amount})</option>)}
                                            </Input>
                                        </Col>
                                    </Row>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>

            {/* MATRIX EDIT POPUP */}
            <Modal isOpen={isModalOpen} toggle={() => !isSaving && setIsModalOpen(false)} size="xl" centered backdrop="static" className="border-0 shadow-lg">
                <ModalHeader toggle={() => !isSaving && setIsModalOpen(false)} className="border-bottom-0 pb-3 pt-4 px-4">
                    <h5 className="modal-title fw-bold d-flex align-items-center">
                        <i className="ri-edit-box-line text-primary fs-4 me-2"></i>
                        {t("update_agent_prizes", { defaultValue: "Update Agent Prizes" })} <span className="text-primary ms-2">{selectedScheme?.scheme_name}</span>
                    </h5>
                </ModalHeader>
                
                <ModalBody className="p-0">
                    <div className="px-4 pb-3 pt-2 border-bottom">
                        <Row className="g-3">
                            <Col sm={6}>
                                <div className="bg-body border rounded p-3 shadow-sm">
                                    <div className="d-flex align-items-center mb-2">
                                        <div className="bg-soft-primary text-primary rounded-circle d-flex align-items-center justify-content-center me-2" style={{ width: "35px", height: "35px" }}>
                                            <i className="ri-calendar-event-line fs-5"></i>
                                        </div>
                                        <h5 className="fw-bold mb-0 fs-5">{t("inst_label", { number: selectedInstallment?.installment_number })}</h5>
                                    </div>
                                    <div className="text-muted fw-medium" style={{ fontSize: "13px" }}>
                                        Valid Dates: <span className="text-primary">{selectedInstallment?.draw_date}</span> 
                                        {selectedInstallment?.draw_date_end ? ` to ` : ''} 
                                        <span className="text-primary">{selectedInstallment?.draw_date_end}</span>
                                    </div>
                                </div>
                            </Col>
                            <Col sm={6}>
                                <div className="bg-body border rounded p-3 d-flex align-items-center shadow-sm h-100">
                                    <div className="bg-soft-success text-success rounded-circle d-flex align-items-center justify-content-center me-3" style={{ width: "45px", height: "45px" }}>
                                        <i className="ri-wallet-3-line fs-4"></i>
                                    </div>
                                    <div>
                                        <p className="text-muted mb-0 fw-medium" style={{ fontSize: "12px", textTransform: "uppercase" }}>{t("installment_amount")}</p>
                                        <h5 className="fw-bold mb-0 fs-4">₹{selectedInstallment?.amount}</h5>
                                    </div>
                                </div>
                            </Col>
                        </Row>
                    </div>
                    
                    <div className="table-responsive px-4 pt-3 pb-2" style={{ maxHeight: "55vh", overflowY: "auto", overflowX: "hidden" }}>
                        <Table hover className="align-middle border-0">
                            <thead className="table-light sticky-top" style={{ zIndex: 1 }}>
                                <tr>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "13%", fontSize: "12px", textTransform: "uppercase" }}>{t("prize_no")}</th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "30%", fontSize: "12px", textTransform: "uppercase" }}>{t("prize_name")} <span className="text-danger">*</span></th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "18%", fontSize: "12px", textTransform: "uppercase" }}>{t("prize_amount")} <span className="text-danger">*</span></th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "20%", fontSize: "12px", textTransform: "uppercase" }}>Exact Draw Date <span className="text-danger">*</span></th>
                                    <th className="text-muted fw-semibold py-3" style={{ width: "13%", fontSize: "12px", textTransform: "uppercase" }}>{t("how_often")}</th>
                                    <th className="text-center py-3" style={{ width: "6%" }}><i className="ri-settings-line text-muted"></i></th>
                                </tr>
                            </thead>
                            <tbody>
                                {rewards.map((reward, index) => (
                                    <tr key={index}>
                                        <td>
                                            <Input type="text" value={reward.prize_number} onChange={(e) => handleRowChange(index, "prize_number", e.target.value)} placeholder={t("prize_no")} className="shadow-none border-light" />
                                        </td>
                                        <td>
                                            <Input type="text" value={reward.prize_name} onChange={(e) => handleRowChange(index, "prize_name", e.target.value)} placeholder={t("prize_name")} className="shadow-none" />
                                        </td>
                                        <td>
                                            <Input type="number" value={reward.prize_amount} onChange={(e) => handleRowChange(index, "prize_amount", e.target.value)} placeholder={t("amount")} min="0" className="shadow-none" />
                                        </td>
                                        <td>
                                            <Input 
                                                type="date" 
                                                value={reward.draw_date}
                                                onChange={(e) => handleRowChange(index, 'draw_date', e.target.value)}
                                                min={selectedInstallment?.draw_date} 
                                                max={selectedInstallment?.draw_date_end || selectedInstallment?.draw_date} 
                                                className="shadow-none text-muted" 
                                            />
                                        </td>
                                        <td>
                                            <Input type="number" min="1" value={reward.how_often} onChange={(e) => handleRowChange(index, "how_often", e.target.value)} placeholder={t("how_often")} className="shadow-none" />
                                        </td>
                                        <td className="text-center">
                                            <Button color="soft-danger" className="btn-icon rounded-circle" size="sm" onClick={() => handleRemoveRow(index)}>
                                                <i className="ri-delete-bin-line"></i>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>

                        <div className="mt-2 mb-3">
                            <Button color="soft-primary" className="fw-medium border-dashed w-100 py-2" onClick={handleAddRow}>
                                <i className="ri-add-line me-1 align-bottom"></i> {t("add_row")}
                            </Button>
                        </div>
                    </div>
                </ModalBody>
                
                <ModalFooter className="border-top pt-3 pb-4 px-4 d-flex justify-content-between align-items-center">
                    <Button color="light" outline className="px-4 py-2 shadow-none fw-medium" onClick={() => setIsModalOpen(false)} disabled={isSaving}>
                        {t("cancel")}
                    </Button>
                    <Button color="primary" className="px-5 py-2 shadow-sm fw-bold fs-6" onClick={handleUpdateRewards} disabled={isSaving}>
                        {isSaving ? <><Spinner size="sm" className="me-2" /> {t("updating_matrix")}</> : <><i className="ri-refresh-line me-2 align-bottom fs-5"></i> {t("update_prizes_btn", { count: rewards.length, defaultValue: `Update ${rewards.length} Prizes` })}</>}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default AgentRewardBulkEdit;
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
    Card, CardBody, CardHeader, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const api = new APIClient();

const AgentRewardList: React.FC = () => {
    const { t } = useTranslation();
    const [rewards, setRewards] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [schemeFilter, setSchemeFilter] = useState<string>("");
    const [installmentFilter, setInstallmentFilter] = useState<number | string>(""); 
    const [dateFilter, setDateFilter] = useState<string>("all"); 

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    const fetchRewards = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/agent-rewards");
            setRewards(Array.isArray(res) ? res : res.data || []);
        } catch {
            toast.error(t("fetch_failed"));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => { fetchRewards(); }, [fetchRewards]);

    const filterTabs = useMemo(() => {
        const uniqueSchemes = Array.from(
            new Set(rewards.map(r => r.scheme?.scheme_name).filter(Boolean))
        ).sort((a: any, b: any) => a.localeCompare(b));

        return uniqueSchemes.map(schemeName => ({
            id: schemeName as string,
            label: schemeName as string,
            count: rewards.filter(r => r.scheme?.scheme_name === schemeName).length,
            icon: "ri-layout-grid-line"
        }));
    }, [rewards]);

    useEffect(() => {
        if (filterTabs.length > 0 && !schemeFilter) {
            setSchemeFilter(filterTabs[0].id);
        }
    }, [filterTabs, schemeFilter]);

    const installmentTabs = useMemo(() => {
        const schemeRewards = schemeFilter
            ? rewards.filter(r => r.scheme?.scheme_name === schemeFilter)
            : rewards;

        const uniqueInstallments = Array.from(
            new Set(schemeRewards.map(r => r.installment?.installment_number).filter(v => v !== undefined && v !== null))
        ).sort((a: any, b: any) => Number(a) - Number(b));

        return uniqueInstallments.map(instNum => ({
            id: instNum as number,
            label: `#${instNum}`, 
            count: schemeRewards.filter(r => r.installment?.installment_number === instNum).length,
            icon: "ri-list-ordered"
        }));
    }, [rewards, schemeFilter]);

    useEffect(() => {
        if (installmentTabs.length > 0) {
            const isValid = installmentTabs.some(tab => tab.id === installmentFilter);
            if (!isValid) {
                setInstallmentFilter(installmentTabs[0].id);
            }
        } else {
            setInstallmentFilter("");
        }
    }, [installmentTabs]);

    const availableDates = useMemo(() => {
        let base = rewards;
        if (schemeFilter) {
            base = base.filter(r => r.scheme?.scheme_name === schemeFilter);
        }
        if (installmentFilter !== "") {
            base = base.filter(r => r.installment?.installment_number === installmentFilter);
        }

        const dates = new Set(
            base
                .map(r => r.draw_date || r.installment?.draw_date)
                .filter(Boolean)
        );

        return Array.from(dates).sort(
            (a: any, b: any) => new Date(a).getTime() - new Date(b).getTime()
        ) as string[];
    }, [rewards, schemeFilter, installmentFilter]);

    useEffect(() => {
        setDateFilter("all");
    }, [schemeFilter, installmentFilter]);

    const filteredRewards = useMemo(() => {
        let filtered = rewards;

        if (schemeFilter) {
            filtered = filtered.filter(r => r.scheme?.scheme_name === schemeFilter);
        }

        if (installmentFilter !== "") {
            filtered = filtered.filter(r => r.installment?.installment_number === installmentFilter);
        }

        if (dateFilter !== "all") {
            filtered = filtered.filter(r => (r.draw_date || r.installment?.draw_date) === dateFilter);
        }

        if (search) {
            const lower = search.toLowerCase().trim();
            filtered = filtered.filter(r => {
                const drawDate = r.draw_date || r.installment?.draw_date || "";
                return (
                    r.prize_name?.toLowerCase().includes(lower) ||
                    r.scheme?.scheme_name?.toLowerCase().includes(lower) ||
                    r.prize_number?.toLowerCase().includes(lower) ||
                    r.prize_amount?.toString().includes(lower) ||
                    drawDate.toLowerCase().includes(lower) ||
                    r.how_often?.toLowerCase().includes(lower)
                );
            });
        }

        return [...filtered].sort((a, b) => {
            const instA = a.installment?.installment_number || 0;
            const instB = b.installment?.installment_number || 0;
            if (instA !== instB) return instA - instB;

            const finalDateA = a.draw_date || a.installment?.draw_date;
            const finalDateB = b.draw_date || b.installment?.draw_date;

            const dateA = finalDateA ? new Date(finalDateA).getTime() : 0;
            const dateB = finalDateB ? new Date(finalDateB).getTime() : 0;
            return dateA - dateB;
        });
    }, [rewards, search, schemeFilter, installmentFilter, dateFilter]);

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredRewards.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredRewards.length / itemsPerPage);

    const toggleSelectAll = (e: any) => setSelectedIds(e.target.checked ? currentItems.map((s) => s.id) : []);
    const toggleSelectOne = (id: number) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

    const formatDateLabel = (d: string) => {
        try {
            return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
        } catch {
            return d;
        }
    };

    const exportToExcel = () => {
        const exportData = filteredRewards.map((s, index) => ({
            "No.": index + 1,
            [t("scheme_name")]: s.scheme?.scheme_name || "-",
            [t("installment_no")]: s.installment?.installment_number || "-",
            [t("prize_no")]: s.prize_number || "-",
            [t("prize_name")]: s.prize_name,
            [t("amount")]: s.prize_amount,
            [t("draw_date")]: s.draw_date || s.installment?.draw_date || "-",
            [t("how_often")]: s.how_often || "-"
        }));
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Agent Rewards");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), "Agent_Reward_List.xlsx");
        toast.success(t("excel_exported"));
    };

    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document... Please wait.");
        const doc = new jsPDF();
        let fontName = "helvetica";

        try {
            const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
            const fontRes = await fetch(fontUrl);

            if (fontRes.ok) {
                const buffer = await fontRes.arrayBuffer();
                const bytes = new Uint8Array(buffer);
                let binary = '';
                for (let i = 0; i < bytes.byteLength; i++) {
                    binary += String.fromCharCode(bytes[i]);
                }
                const base64Font = window.btoa(binary);
                doc.addFileToVFS("GujaratiFont.ttf", base64Font);
                doc.addFont("GujaratiFont.ttf", "GujaratiFont", "normal");
                fontName = "GujaratiFont";
            }
        } catch (e) {
            console.warn("Could not load Gujarati Font. Falling back to default font.", e);
        }

        try {
            const tableColumn = [t("sr_no"), t("scheme_name"), t("installment_no"), t("prize_no"), t("prize_name"), t("amount"), t("draw_date"), t("how_often")];
            const tableRows = filteredRewards.map((s, index) => [
                String(index + 1),
                s.scheme?.scheme_name || "-",
                String(s.installment?.installment_number || "-"),
                s.prize_number || "-",
                s.prize_name,
                `₹${s.prize_amount}`,
                s.draw_date || s.installment?.draw_date || "-",
                s.how_often || "-"
            ]);

            doc.setFont(fontName, "normal");
            doc.setFontSize(14);
            doc.text(t("agent_reward_list_title", { defaultValue: "Agent Reward List" }), 14, 15);

            doc.setFontSize(10);
            const dateLabel = dateFilter !== "all" ? formatDateLabel(dateFilter) : t("all");
            doc.text(`Scheme: ${schemeFilter || t("all")}  |  Installment: ${installmentFilter || t("all")}  |  Draw Date: ${dateLabel}`, 14, 21);

            autoTable(doc, {
                head: [tableColumn],
                body: tableRows,
                startY: 26,
                styles: { font: fontName, fontSize: 10 },
                headStyles: { font: 'helvetica', fontStyle: 'bold' }
            });

            doc.save("Agent_Reward_List.pdf");
            toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (error) {
            toast.update(toastId, { render: "Failed to generate PDF.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };

    const handlePrint = () => {
        const dateLabel = dateFilter !== "all" ? formatDateLabel(dateFilter) : t("all");

        const printContent = `
            <html><head><title>${t("agent_reward_list_title", { defaultValue: "Agent Reward List" })}</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; }
                h2 { margin-bottom: 6px; }
                p { margin: 0 0 14px; color: #666; font-size: 12px; }
                table { width: 100%; border-collapse: collapse; }
                th { background: #f3f4f6; padding: 8px 10px; text-align: left; border: 1px solid #ddd; font-size: 12px; }
                td { padding: 7px 10px; border: 1px solid #ddd; font-size: 12px; }
                tr:nth-child(even) { background: #f9fafb; }
            </style></head><body>
            <h2>${t("agent_reward_list_title", { defaultValue: "Agent Reward List" })}</h2>
            <p>${t("printed_on")}: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} &nbsp;|&nbsp; Scheme: ${schemeFilter || t("all")} &nbsp;|&nbsp; Installment: ${installmentFilter || t("all")} &nbsp;|&nbsp; Draw Date: ${dateLabel} &nbsp;|&nbsp; ${t("total")}: ${filteredRewards.length}</p>
            <table>
                <thead>
                    <tr>
                        <th>${t("sr_no")}</th>
                        <th>${t("scheme_name")}</th>
                        <th>${t("installment_no")}</th>
                        <th>${t("prize_no")}</th>
                        <th>${t("prize_name")}</th>
                        <th>${t("amount")}</th>
                        <th>${t("draw_date")}</th>
                        <th>${t("how_often")}</th>
                    </tr>
                </thead>
                <tbody>
                ${filteredRewards.map((s, i) => `<tr>
                    <td>${i + 1}</td>
                    <td>${s.scheme?.scheme_name || "-"}</td>
                    <td>${s.installment?.installment_number || "-"}</td>
                    <td>${s.prize_number || "-"}</td>
                    <td>${s.prize_name}</td>
                    <td>₹${s.prize_amount}</td>
                    <td>${s.draw_date || s.installment?.draw_date || "-"}</td>
                    <td>${s.how_often || "-"}</td>
                </tr>`).join("")}
                </tbody>
            </table>
            </body></html>`;

        const win = window.open("", "_blank");
        if (win) {
            win.document.write(printContent); win.document.close(); win.focus();
            setTimeout(() => { win.print(); win.close(); }, 300);
        }
    };

    const confirmDelete = (id: number) => { setDeleteTargetId(id); setDeleteModal(true); };
    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/agent-rewards/${deleteTargetId}`);
            toast.success(t("reward_deleted", { defaultValue: "Agent Reward Deleted" }));
            setRewards((prev) => prev.filter((s) => s.id !== deleteTargetId));
            setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
        } catch { toast.error(t("delete_failed")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); }
    };

    const confirmBulkDelete = () => { if (selectedIds.length > 0) setBulkDeleteModal(true); };
    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/agent-rewards/${id}`)));
            toast.success(t("bulk_delete_success", { count: selectedIds.length }));
            setRewards((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_delete_failed")); fetchRewards(); }
        finally { setBulkDeleting(false); setBulkDeleteModal(false); }
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4">
                                <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-semibold">{t("agent_reward_list_title", { defaultValue: "Agent Reward List" })}</h4>
                                        <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {filteredRewards.length}
                                        </Badge>
                                    </div>
                                    <div className="d-flex gap-2 flex-wrap align-items-center">
                                        <Link to="/agent-rewards/create">
                                            <Button color="primary" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
                                                <i className="ri-add-line me-1"></i> {t("add_bulk_agent_rewards", { defaultValue: "Add Agent Rewards" })}
                                            </Button>
                                        </Link>

                                        {availableDates.length > 0 && (
                                            <Input
                                                type="select"
                                                value={dateFilter}
                                                onChange={(e) => { setDateFilter(e.target.value); setCurrentPage(1); }}
                                                style={{ width: "170px", height: "42px", cursor: "pointer" }}
                                                className="form-select-sm shadow-none border-secondary-subtle"
                                            >
                                                <option value="all">{t("all_dates", { defaultValue: "All Dates" })}</option>
                                                {availableDates.map((d) => (
                                                    <option key={d} value={d}>
                                                        {formatDateLabel(d)}
                                                    </option>
                                                ))}
                                            </Input>
                                        )}

                                        <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-excel-2-line me-1"></i> {t("excel")}
                                        </Button>
                                        <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-pdf-line me-1"></i> {t("pdf")}
                                        </Button>
                                        <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ fontSize: "15px" }}>
                                            <i className="ri-printer-line me-1"></i> {t("print")}
                                        </Button>
                                        {selectedIds.length > 0 && (
                                            <Button color="danger" size="sm" className="px-3 py-2" onClick={confirmBulkDelete} disabled={bulkDeleting} style={{ fontSize: "15px" }}>
                                                {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}</> : <><i className="ri-delete-bin-line me-1"></i>{t("delete")} ({selectedIds.length})</>}
                                            </Button>
                                        )}
                                        <Input type="text" placeholder={t("search_rewards", { defaultValue: "Search..." })} value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} style={{ width: "230px", height: "42px" }} />
                                    </div>
                                </div>
                            </CardHeader>

                            <div className={`px-4 pt-3 ${installmentTabs.length > 0 ? "pb-2" : "pb-3 border-bottom"} d-flex flex-wrap gap-2 align-items-center`}>
                                <span className="text-muted fw-semibold me-2">{t("scheme", { defaultValue: "Scheme" })}:</span>
                                {filterTabs.map((tab) => {
                                    const isActive = schemeFilter === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => { setSchemeFilter(tab.id); setCurrentPage(1); }}
                                            className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${isActive ? 'btn-success' : 'btn-soft-secondary'}`}
                                            style={{ transition: 'all 0.2s ease-in-out' }}
                                        >
                                            <i className={tab.icon}></i>
                                            <span className="fw-medium">{tab.label}</span>
                                            <span className={`badge rounded-pill ${isActive ? 'bg-white text-success' : 'bg-secondary text-white'}`} style={{ fontSize: "11px" }}>
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {installmentTabs.length > 0 && (
                                <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2 align-items-center">
                                    <span className="text-muted fw-semibold me-2">{t("installment", { defaultValue: "Installment" })}:</span>
                                    {installmentTabs.map((tab) => {
                                        const isActive = installmentFilter === tab.id;
                                        return (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                onClick={() => { setInstallmentFilter(tab.id); setCurrentPage(1); }}
                                                className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${isActive ? 'btn-info' : 'btn-soft-secondary'}`}
                                                style={{ transition: 'all 0.2s ease-in-out' }}
                                            >
                                                <i className={tab.icon}></i>
                                                <span className="fw-medium">{tab.label}</span>
                                                <span className={`badge rounded-pill ${isActive ? 'bg-white text-info' : 'bg-secondary text-white'}`} style={{ fontSize: "11px" }}>
                                                    {tab.count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            <CardBody>
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}><Input type="checkbox" onChange={toggleSelectAll} checked={selectedIds.length === currentItems.length && currentItems.length > 0} /></th>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("scheme_name")}</th>
                                                        <th>{t("installment_no")}</th>
                                                        <th>{t("prize_name_col", { defaultValue: "Prize Name" })}</th>
                                                        <th>{t("amount")}</th>
                                                        <th>{t("draw_date_col", { defaultValue: "Draw Date" })}</th>
                                                        <th>{t("how_often")}</th>
                                                        <th className="text-end" style={{ paddingRight: "65px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? (
                                                        currentItems.map((s, index) => {
                                                            const finalStartDate = s.draw_date || s.installment?.draw_date || "-";

                                                            return (
                                                                <tr key={s.id}>
                                                                    <td><Input type="checkbox" checked={selectedIds.includes(s.id)} onChange={() => toggleSelectOne(s.id)} /></td>
                                                                    <td>{index + indexOfFirst + 1}</td>
                                                                    <td className="fw-medium text-primary">{s.scheme?.scheme_name || "-"}</td>
                                                                    <td><Badge color="light" className="fw-bold text-body">#{s.installment?.installment_number || "-"}</Badge></td>
                                                                    <td>{s.prize_name}</td>
                                                                    <td className="fw-bold">₹{s.prize_amount}</td>
                                                                    <td>{finalStartDate}</td>
                                                                    <td>{s.how_often || "-"}</td>
                                                                    <td className="text-end">
                                                                        <div className="d-flex justify-content-end gap-2">
                                                                            <Link to={`/agent-rewards/edit/${s.scheme_id}/${s.installment_id}`} className="btn btn-soft-primary btn-sm">{t("bulk_edit")}</Link>
                                                                            <Button color="soft-danger" size="sm" onClick={() => confirmDelete(s.id)}>{t("delete")}</Button>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })
                                                    ) : (
                                                        <tr><td colSpan={9} className="text-center py-4 text-muted">{t("no_rewards_found", { defaultValue: "No Agent Rewards found" })}.</td></tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, filteredRewards.length)}</b> {t("of")} <b>{filteredRewards.length}</b> {t("entries")}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>{t("previous")}</button>
                                                    </li>
                                                    {(() => {
                                                        const s = Math.floor((currentPage - 1) / 10) * 10 + 1;
                                                        const e = Math.min(s + 9, totalPages);
                                                        return Array.from({ length: e - s + 1 }, (_, i) => {
                                                            const page = s + i;
                                                            return (
                                                                <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                                                                    <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
                                                                </li>
                                                            );
                                                        });
                                                    })()}
                                                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>{t("next")}</button>
                                                    </li>
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>

            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0"><span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span></ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <h5 className="fw-bold mb-2">{t("delete_agent_reward_question", { defaultValue: "Delete this Agent Reward?" })}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("cannot_be_undone")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px" }}>{deleting ? <Spinner size="sm" /> : t("yes_delete")}</Button>
                    <Button color="light" onClick={() => setDeleteModal(false)}>{t("close")}</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0"><span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_bulk_delete")}</span></ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <h5 className="fw-bold mb-2">{t("delete_n_rewards", { count: selectedIds.length, defaultValue: `Delete ${selectedIds.length} rewards?` })}</h5>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>{bulkDeleting ? <Spinner size="sm" /> : t("yes_delete_all")}</Button>
                    <Button color="light" onClick={() => setBulkDeleteModal(false)}>{t("close")}</Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default AgentRewardList;
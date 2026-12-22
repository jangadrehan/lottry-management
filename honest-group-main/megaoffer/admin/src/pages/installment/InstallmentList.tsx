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

const InstallmentList: React.FC = () => {
    const { t } = useTranslation();
    const [installments, setInstallments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Default to empty string – will show all installments initially
    const [schemeFilter, setSchemeFilter] = useState<string>("");

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    /* ================= FETCH ================= */
    const fetchInstallments = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/installments");
            setInstallments(Array.isArray(res) ? res : res.data || []);
        } catch {
            toast.error(t("fetch_failed"));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => { fetchInstallments(); }, [fetchInstallments]);

    /* ================= DYNAMIC TABS (NO "ALL" TAB) ================= */
    const filterTabs = useMemo(() => {
        const uniqueSchemes = Array.from(
            new Set(installments.map(i => i.scheme?.scheme_name).filter(Boolean))
        ).sort((a: any, b: any) => a.localeCompare(b));

        // Create an array of tabs, one for each scheme
        const tabs = uniqueSchemes.map(schemeName => ({
            id: schemeName as string,
            label: schemeName as string,
            count: installments.filter(i => i.scheme?.scheme_name === schemeName).length,
            icon: "ri-layout-grid-line"
        }));

        return tabs;
    }, [installments]);

    // When schemes load, automatically select the first one
    useEffect(() => {
        if (filterTabs.length > 0 && !schemeFilter) {
            setSchemeFilter(filterTabs[0].id);
        }
    }, [filterTabs, schemeFilter]);

    /* ================= FILTER ================= */
    const filteredInstallments = useMemo(() => {
        let filtered = installments;

        // Only filter if a scheme is selected
        if (schemeFilter) {
            filtered = filtered.filter(i => i.scheme?.scheme_name === schemeFilter);
        }

        if (!search) return filtered;
        const lower = search.toLowerCase().trim();
        return filtered.filter((item, i) => {
            const schemeName = item.scheme?.scheme_name?.toLowerCase() || "";
            if (!isNaN(Number(lower))) return (i + 1) === Number(lower) || item.installment_number === Number(lower);
            
            // Search matching for scheme name, start date, or end date
            return schemeName.includes(lower) || 
                   (item.draw_date && item.draw_date.includes(lower)) || 
                   (item.draw_date_end && item.draw_date_end.includes(lower));
        });
    }, [installments, search, schemeFilter]);

    /* ================= SORTING ================= */
    const sortedInstallments = useMemo(() => {
        return [...filteredInstallments].sort((a, b) => {
            const dateA = new Date(a.draw_date).getTime();
            const dateB = new Date(b.draw_date).getTime();
            if (dateA !== dateB) return dateA - dateB;
            return a.installment_number - b.installment_number;
        });
    }, [filteredInstallments]);

    /* ================= PAGINATION ================= */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = sortedInstallments.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(sortedInstallments.length / itemsPerPage);

    /* ================= CHECKBOX ================= */
    const toggleSelectAll = (e: any) => setSelectedIds(e.target.checked ? currentItems.map((s) => s.id) : []);
    const toggleSelectOne = (id: number) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

    /* ================= EXPORT ================= */
    const exportToExcel = () => {
        const exportData = sortedInstallments.map((s, index) => ({
            "No.": index + 1,
            [t("scheme_name")]: s.scheme?.scheme_name || "-",
            [t("installment_no")]: s.installment_number,
            [t("amount")]: s.amount,
            [t("draw_date")]: s.draw_date,
            [t("draw_date_end")]: s.draw_date_end || "-" // Added End Date to Excel
        }));
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Installments");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), "Installment_List.xlsx");
        toast.success(t("excel_exported"));
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        // Added End Date to PDF Column Headers
        const tableColumn = [t("sr_no"), t("scheme_name"), t("installment_no"), t("amount"), t("draw_date"), t("draw_date_end")];
        const tableRows = sortedInstallments.map((s, index) => [
            index + 1, s.scheme?.scheme_name || "-", s.installment_number, `₹${s.amount}`, s.draw_date, s.draw_date_end || "-"
        ]);
        doc.text(t("installment_list_title"), 14, 15);
        autoTable(doc, { head: [tableColumn], body: tableRows, startY: 20 });
        doc.save("Installment_List.pdf");
        toast.success(t("pdf_exported"));
    };

    /* ================= CUSTOM PRINT ================= */
    const handlePrint = () => {
        const printContent = `
            <html><head><title>${t("installment_list_title")}</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; }
                h2 { margin-bottom: 6px; } 
                p { margin: 0 0 14px; color: #666; font-size: 12px; }
                table { width: 100%; border-collapse: collapse; }
                th { background: #f3f4f6; padding: 8px 10px; text-align: left; border: 1px solid #ddd; font-size: 12px; }
                td { padding: 7px 10px; border: 1px solid #ddd; font-size: 12px; }
                tr:nth-child(even) { background: #f9fafb; }
            </style></head><body>
            <h2>${t("installment_list_title")}</h2>
            <p>${t("printed_on")}: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} &nbsp;|&nbsp; ${t("filter")}: ${schemeFilter || t("all_schemes")} &nbsp;|&nbsp; ${t("total")}: ${sortedInstallments.length}</p>
            <table>
                <thead>
                    <tr>
                        <th>${t("sr_no")}</th>
                        <th>${t("scheme_name")}</th>
                        <th>${t("installment_no")}</th>
                        <th>${t("amount")}</th>
                        <th>${t("draw_date")}</th>
                        <th>${t("draw_date_end")}</th>
                    </tr>
                </thead>
                <tbody>
                ${sortedInstallments.map((s, i) => `<tr>
                    <td>${i + 1}</td>
                    <td>${s.scheme?.scheme_name || "-"}</td>
                    <td>${s.installment_number}</td>
                    <td>₹${s.amount}</td>
                    <td>${s.draw_date}</td>
                    <td>${s.draw_date_end || "-"}</td>
                </tr>`).join("")}
                </tbody>
            </table>
            </body></html>`;
            
        const win = window.open("", "_blank");
        if (win) { 
            win.document.write(printContent); 
            win.document.close(); 
            win.focus(); 
            setTimeout(() => { win.print(); win.close(); }, 300); 
        }
    };

    /* ================= DELETE ================= */
    const confirmDelete = (id: number) => { setDeleteTargetId(id); setDeleteModal(true); };
    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/installments/${deleteTargetId}`);
            toast.success(t("installment_deleted"));
            setInstallments((prev) => prev.filter((s) => s.id !== deleteTargetId));
            setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
        } catch { toast.error(t("delete_failed")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); }
    };

    const confirmBulkDelete = () => { if (selectedIds.length > 0) setBulkDeleteModal(true); };
    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/installments/${id}`)));
            toast.success(t("bulk_delete_success", { count: selectedIds.length }));
            setInstallments((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_delete_failed")); fetchInstallments(); } 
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
                                        <h4 className="mb-0 fw-semibold">{t("installment_list_title")}</h4>
                                        <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>{t("total")}: {sortedInstallments.length}</Badge>
                                    </div>
                                    <div className="d-flex gap-2 flex-wrap align-items-center">
                                        <Link to="/installments/create">
                                            <Button color="success" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
                                                <i className="ri-add-line me-1"></i> {t("add_bulk_installments")}
                                            </Button>
                                        </Link>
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
                                        <Input type="text" placeholder={t("search_placeholder")} value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} style={{ width: "300px", height: "42px" }} />
                                    </div>
                                </div>
                            </CardHeader>

                            {/* ✅ DYNAMIC TABS – NO "ALL" TAB */}
                            <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2">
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
                                            <span className={`badge rounded-pill ${isActive ? 'bg-white text-primary' : 'bg-secondary text-white'}`} style={{ fontSize: "11px" }}>
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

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
                                                        <th>{t("amount")}</th>
                                                        <th>{t("draw_date")}</th>
                                                        <th>End Date</th>
                                                        <th className="text-end" style={{ paddingRight: "65px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? (
                                                        currentItems.map((s, index) => (
                                                            <tr key={s.id}>
                                                                <td><Input type="checkbox" checked={selectedIds.includes(s.id)} onChange={() => toggleSelectOne(s.id)} /></td>
                                                                <td>{index + indexOfFirst + 1}</td>
                                                                <td className="fw-medium text-primary">{s.scheme?.scheme_name || "-"}</td>
                                                                <td><Badge color="light" className="fw-bold text-body">#{s.installment_number}</Badge></td>
                                                                <td className="fw-bold">₹{s.amount}</td>
                                                                <td>{s.draw_date}</td>
                                                                <td>{s.draw_date_end ? s.draw_date_end : <span className="text-muted">-</span>}</td>
                                                                <td className="text-end">
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        <Link to={`/installments/edit-bulk/${s.scheme_id}`} className="btn btn-soft-primary btn-sm">{t("bulk_edit")}</Link>
                                                                        <Button color="soft-danger" size="sm" onClick={() => confirmDelete(s.id)}>{t("delete")}</Button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr><td colSpan={8} className="text-center py-4 text-muted">{t("no_installments_found")}.</td></tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* PAGINATION */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, sortedInstallments.length)}</b> {t("of")} <b>{sortedInstallments.length}</b> {t("entries")}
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

            {/* DELETE MODALS */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0"><span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span></ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <h5 className="fw-bold mb-2">{t("delete_installment_question")}</h5>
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
                    <h5 className="fw-bold mb-2">{t("bulk_delete_confirm", { count: selectedIds.length })}</h5>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>{bulkDeleting ? <Spinner size="sm" /> : t("yes_delete_all")}</Button>
                    <Button color="light" onClick={() => setBulkDeleteModal(false)}>{t("close")}</Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default InstallmentList;
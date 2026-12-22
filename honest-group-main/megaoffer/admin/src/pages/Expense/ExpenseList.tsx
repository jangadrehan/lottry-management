// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { Link } from "react-router-dom";
// import {
//     Card, CardBody, CardHeader, Table, Button, Spinner,
//     Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter,
// } from "reactstrap";
// import { APIClient } from "../../helpers/api_helper";
// import { toast } from "react-toastify";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// const api = new APIClient();

// const ExpenseList: React.FC = () => {
//     const [expenses, setExpenses] = useState<any[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [search, setSearch] = useState("");
//     const [selectedIds, setSelectedIds] = useState<number[]>([]);
//     const [bulkDeleting, setBulkDeleting] = useState(false);
//     const [currentPage, setCurrentPage] = useState(1);
//     const itemsPerPage = 10;

//     /* ── Category Filter ── */
//     const [categoryFilter, setCategoryFilter] = useState<string>("all");

//     /* ── Modals ── */
//     const [viewModal, setViewModal] = useState(false);className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${isActive ? 'btn-success text-white' : 'btn-soft-secondary text-secondary'}`}
//     const [selectedExpense, setSelectedExpense] = useState<any>(null);
//     const [viewLoading, setViewLoading] = useState(false);

//     const [zoomModal, setZoomModal] = useState(false);
//     const [zoomedImage, setZoomedImage] = useState<string>("");

//     const [deleteModal, setDeleteModal] = useState(false);
//     const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
//     const [deleteTargetName, setDeleteTargetName] = useState<string>("");
//     const [deleting, setDeleting] = useState(false);

//     const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

//     const toggleViewModal = () => setViewModal(!viewModal);
//     const toggleZoomModal = () => setZoomModal(!zoomModal);

//     /* ── Fetch ── */
//     const fetchExpenses = useCallback(async () => {
//         try {
//             setLoading(true);
//             const res: any = await api.get("/api/admin/expenses");
//             setExpenses(Array.isArray(res) ? res : res.data || []);
//         } catch {
//             toast.error("Failed to load expenses ❌");
//         } finally {
//             setLoading(false);
//         }
//     }, []);

//     useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

//     /* ── Dynamic Category Tabs ── */
//     const filterTabs = useMemo(() => {
//         const categoryMap: Record<string, number> = {};
//         expenses.forEach((e) => {
//             const name = e.category?.name || "Uncategorised";
//             categoryMap[name] = (categoryMap[name] || 0) + 1;
//         });
//         return [
//             { id: "all", label: "All", count: expenses.length, icon: "ri-list-check-2" },
//             ...Object.entries(categoryMap).map(([name, count]) => ({
//                 id: name,
//                 label: name,
//                 count,
//                 icon: "ri-price-tag-3-line",
//             })),
//         ];
//     }, [expenses]);

//     /* ── Filter + Search ── */
//     const filteredExpenses = useMemo(() => {
//         let filtered = expenses;
//         if (categoryFilter !== "all") {
//             filtered = filtered.filter((e) => (e.category?.name || "Uncategorised") === categoryFilter);
//         }
//         if (!search.trim()) return filtered;
//         const lower = search.toLowerCase().trim();
//         return filtered.filter((e) =>
//             e.name?.toLowerCase().includes(lower) ||
//             e.category?.name?.toLowerCase().includes(lower) ||
//             e.vendor_name?.toLowerCase().includes(lower) ||
//             e.reference_number?.toLowerCase().includes(lower)
//         );
//     }, [expenses, search, categoryFilter]);

//     /* ── Pagination ── */
//     const indexOfLast = currentPage * itemsPerPage;
//     const indexOfFirst = indexOfLast - itemsPerPage;
//     const currentItems = filteredExpenses.slice(indexOfFirst, indexOfLast);
//     const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);

//     /* ── Checkbox ── */
//     const toggleSelectAll = (e: any) => {
//         setSelectedIds(e.target.checked ? currentItems.map((x) => x.id) : []);
//     };
//     const toggleSelectOne = (id: number) => {
//         setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
//     };

//     /* ── Image Zoom ── */
//     const handleImageClick = (url: string) => {
//         setZoomedImage(url);
//         setZoomModal(true);
//     };

//     /* ── Helpers ── */
//     const formatDate = (d: string) => d ? new Date(d).toLocaleDateString("en-IN") : "—";
//     const formatAmount = (a: any) => a != null ? `₹${parseFloat(a).toFixed(2)}` : "—";

//     /* ── Export Excel ── */
//     const exportToExcel = () => {
//         const exportData = filteredExpenses.map((e, i) => ({
//             "No.": i + 1,
//             "Expense Name": e.name,
//             "Category": e.category?.name || "—",
//             "Amount (₹)": parseFloat(e.amount).toFixed(2),
//             "Expense Date": formatDate(e.expense_date),
//             "Vendor": e.vendor_name || "—",
//             "Reference No.": e.reference_number || "—",
//             "Description": e.description || "—",
//         }));
//         const worksheet = XLSX.utils.json_to_sheet(exportData);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");
//         const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
//         saveAs(new Blob([buffer]), "Expense_List.xlsx");
//         toast.success("Excel Exported ✅");
//     };

//     /* ── Export PDF ── */
//     const exportToPDF = () => {
//         const doc = new jsPDF();
//         doc.text("Expense List", 14, 15);
//         autoTable(doc, {
//             head: [["No.", "Expense Name", "Category", "Amount", "Date", "Vendor"]],
//             body: filteredExpenses.map((e, i) => [
//                 i + 1,
//                 e.name,
//                 e.category?.name || "—",
//                 formatAmount(e.amount),
//                 formatDate(e.expense_date),
//                 e.vendor_name || "—",
//             ]),
//             startY: 20,
//         });
//         doc.save("Expense_List.pdf");
//         toast.success("PDF Exported ✅");
//     };

//     /* ── Print ── */
//     const handlePrint = () => {
//         const printContent = `
//             <html><head><title>Expense List</title>
//             <style>
//                 body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; }
//                 h2 { margin-bottom: 6px; }
//                 p { margin: 0 0 14px; color: #666; font-size: 12px; }
//                 table { width: 100%; border-collapse: collapse; }
//                 th { background: #f3f4f6; padding: 8px 10px; text-align: left; border: 1px solid #ddd; font-size: 12px; }
//                 td { padding: 7px 10px; border: 1px solid #ddd; font-size: 12px; }
//                 tr:nth-child(even) { background: #f9fafb; }
//             </style></head><body>
//             <h2>Expense List</h2>
//             <p>Printed on: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} &nbsp;|&nbsp; Total: ${filteredExpenses.length}</p>
//             <table>
//                 <thead><tr>
//                     <th>No.</th><th>Expense Name</th><th>Category</th>
//                     <th>Amount</th><th>Date</th><th>Vendor</th><th>Reference</th>
//                 </tr></thead>
//                 <tbody>
//                 ${filteredExpenses.map((e, i) => `<tr>
//                     <td>${i + 1}</td>
//                     <td><b>${e.name}</b></td>
//                     <td>${e.category?.name || "—"}</td>
//                     <td>${formatAmount(e.amount)}</td>
//                     <td>${formatDate(e.expense_date)}</td>
//                     <td>${e.vendor_name || "—"}</td>
//                     <td>${e.reference_number || "—"}</td>
//                 </tr>`).join("")}
//                 </tbody>
//             </table>
//             </body></html>`;
//         const win = window.open("", "_blank");
//         if (win) {
//             win.document.write(printContent);
//             win.document.close();
//             win.focus();
//             setTimeout(() => { win.print(); win.close(); }, 300);
//         }
//     };

//     /* ── Single Delete ── */
//     const confirmDelete = (id: number, name: string) => {
//         setDeleteTargetId(id);
//         setDeleteTargetName(name);
//         setDeleteModal(true);
//     };

//     const handleConfirmedDelete = async () => {
//         if (!deleteTargetId) return;
//         try {
//             setDeleting(true);
//             await api.delete(`/api/admin/expenses/${deleteTargetId}`);
//             toast.success("Expense deleted successfully 🗑️");
//             setExpenses((prev) => prev.filter((e) => e.id !== deleteTargetId));
//             setSelectedIds((prev) => prev.filter((id) => id !== deleteTargetId));
//         } catch {
//             toast.error("Delete failed ❌");
//         } finally {
//             setDeleting(false);
//             setDeleteModal(false);
//             setDeleteTargetId(null);
//             setDeleteTargetName("");
//         }
//     };

//     /* ── Bulk Delete ── */
//     const confirmBulkDelete = () => { if (selectedIds.length > 0) setBulkDeleteModal(true); };

//     const handleConfirmedBulkDelete = async () => {
//         try {
//             setBulkDeleting(true);
//             await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/expenses/${id}`)));
//             toast.success(`${selectedIds.length} expenses deleted successfully ✅`);
//             setExpenses((prev) => prev.filter((e) => !selectedIds.includes(e.id)));
//             setSelectedIds([]);
//         } catch {
//             toast.error("Bulk delete failed ❌");
//             fetchExpenses();
//         } finally {
//             setBulkDeleting(false);
//             setBulkDeleteModal(false);
//         }
//     };

//     /* ── View ── */
//     const viewExpense = async (id: number) => {
//         try {
//             setViewLoading(true);
//             const res: any = await api.get(`/api/admin/expenses/${id}`);
//             setSelectedExpense(res.data || res);
//             setViewModal(true);
//         } catch {
//             toast.error("Failed to fetch details ❌");
//         } finally {
//             setViewLoading(false);
//         }
//     };

//     /* ── Pagination Pages ── */
//     const getPaginationPages = (): (number | "...")[] => {
//         const pages: (number | "...")[] = [];
//         if (totalPages <= 7) {
//             for (let i = 1; i <= totalPages; i++) pages.push(i);
//         } else {
//             pages.push(1);
//             if (currentPage > 4) pages.push("...");
//             const start = Math.max(2, currentPage - 2);
//             const end = Math.min(totalPages - 1, currentPage + 2);
//             for (let i = start; i <= end; i++) pages.push(i);
//             if (currentPage < totalPages - 3) pages.push("...");
//             pages.push(totalPages);
//         }
//         return pages;
//     };

//     /* ── Total amount of filtered expenses ── */
//     const totalAmount = useMemo(() =>
//         filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0),
//         [filteredExpenses]
//     );

//     return (
//         <div className="page-content" style={{ paddingTop: "110px" }}>
//             <Container fluid>
//                 <Row>
//                     <Col lg={12}>
//                         <Card className="border-0 shadow-sm">
//                             <CardHeader className="border-bottom-0 pt-4">
//                                 <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center">
//                                     <div className="d-flex align-items-center gap-2 flex-wrap">
//                                         <h4 className="mb-0 fw-semibold">Expense Management</h4>
//                                         <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
//                                             Total: {filteredExpenses.length}
//                                         </Badge>
//                                         <Badge color="success" pill style={{ fontSize: "14px", padding: "4px 10px", fontWeight: 600 }}>
//                                             ₹{totalAmount.toFixed(2)}
//                                         </Badge>
//                                     </div>
//                                     <div className="d-flex gap-2 flex-wrap align-items-center">
//                                         <Link to="/Addexpense">
//                                             <Button color="primary" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
//                                                 <i className="ri-add-line me-1"></i> Add New
//                                             </Button>
//                                         </Link>
//                                         <Link to="/ExpenseCategories">
//                                             <Button color="outline-secondary" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
//                                                 <i className="ri-folder-line me-1"></i> Categories
//                                             </Button>
//                                         </Link>
//                                         <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
//                                             <i className="ri-file-excel-2-line me-1"></i> Excel
//                                         </Button>
//                                         <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
//                                             <i className="ri-file-pdf-line me-1"></i> PDF
//                                         </Button>
//                                         <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ fontSize: "15px" }}>
//                                             <i className="ri-printer-line me-1"></i> Print
//                                         </Button>
//                                         {selectedIds.length > 0 && (
//                                             <Button color="danger" size="sm" className="px-3 py-2" onClick={confirmBulkDelete} disabled={bulkDeleting} style={{ fontSize: "15px" }}>
//                                                 {bulkDeleting
//                                                     ? <><Spinner size="sm" className="me-1" />Deleting...</>
//                                                     : <><i className="ri-delete-bin-line me-1"></i>Delete ({selectedIds.length})</>
//                                                 }
//                                             </Button>
//                                         )}
//                                         <Input
//                                             type="text"
//                                             placeholder="Search by name, category, vendor..."
//                                             value={search}
//                                             onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
//                                             style={{ width: "260px", height: "42px" }}
//                                         />
//                                     </div>
//                                 </div>
//                             </CardHeader>

//                             {/* ── Category Filter Tabs ── */}
//                             <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2">
//                                 {filterTabs.map((tab) => {
//                                     const isActive = categoryFilter === tab.id;
//                                     return (
//                                         <button
//                                             key={tab.id}
//                                             type="button"
//                                             onClick={() => { setCategoryFilter(tab.id); setCurrentPage(1); }}
//                                             className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border-0 ${isActive ? "btn-success text-white" : "btn-soft-secondary text-secondary"}`}
//                                             style={{ transition: "all 0.2s ease-in-out" }}
//                                         >
//                                             <i className={tab.icon}></i>
//                                             <span className="fw-medium">{tab.label}</span>
//                                             <span className={`badge rounded-pill ${isActive ? "bg-white text-success" : "bg-secondary text-white"}`} style={{ fontSize: "11px" }}>
//                                                 {tab.count}
//                                             </span>
//                                         </button>
//                                     );
//                                 })}
//                             </div>

//                             <CardBody>
//                                 {loading ? (
//                                     <div className="text-center py-5"><Spinner color="primary" /></div>
//                                 ) : (
//                                     <>
//                                         <div className="table-responsive">
//                                             <Table hover className="align-middle mb-0">
//                                                 <thead className="table-light" style={{ fontSize: "15px" }}>
//                                                     <tr>
//                                                         <th style={{ width: "40px" }}>
//                                                             <Input
//                                                                 type="checkbox"
//                                                                 onChange={toggleSelectAll}
//                                                                 checked={selectedIds.length === currentItems.length && currentItems.length > 0}
//                                                             />
//                                                         </th>
//                                                         <th>Sr. No.</th>
//                                                         <th>Receipt</th>
//                                                         <th>Expense Name</th>
//                                                         <th>Category</th>
//                                                         <th>Amount</th>
//                                                         <th>Vendor</th>
//                                                         <th>Reference No.</th>
//                                                         <th>Date</th>
//                                                         <th className="text-end" style={{ paddingRight: "65px" }}>Actions</th>
//                                                     </tr>
//                                                 </thead>
//                                                 <tbody>
//                                                     {currentItems.length > 0 ? (
//                                                         currentItems.map((e) => (
//                                                             <tr key={e.id}>
//                                                                 <td>
//                                                                     <Input
//                                                                         type="checkbox"
//                                                                         checked={selectedIds.includes(e.id)}
//                                                                         onChange={() => toggleSelectOne(e.id)}
//                                                                     />
//                                                                 </td>
//                                                                 <td>{expenses.findIndex((x) => x.id === e.id) + 1}</td>
//                                                                 <td>
//                                                                     {e.receipt ? (
//                                                                         <img
//                                                                             src={e.receipt}
//                                                                             alt="receipt"
//                                                                             className="rounded shadow-sm"
//                                                                             style={{ width: "45px", height: "45px", objectFit: "cover", border: "1px solid #e2e8f0", cursor: "pointer" }}
//                                                                             onClick={() => handleImageClick(e.receipt)}
//                                                                         />
//                                                                     ) : (
//                                                                         <div
//                                                                             className="bg-light rounded d-flex align-items-center justify-content-center text-muted"
//                                                                             style={{ width: "45px", height: "45px", border: "1px dashed #cbd5e1" }}
//                                                                         >
//                                                                             <i className="ri-receipt-line fs-5"></i>
//                                                                         </div>
//                                                                     )}
//                                                                 </td>
//                                                                 <td className="fw-medium">{e.name}</td>
//                                                                 <td>
//                                                                     {e.category?.name
//                                                                         ? <Badge color="secondary" pill style={{ fontSize: 12 }}>{e.category.name}</Badge>
//                                                                         : <span className="text-muted">—</span>
//                                                                     }
//                                                                 </td>
//                                                                 <td className="fw-semibold text-success">{formatAmount(e.amount)}</td>
//                                                                 <td>{e.vendor_name || <span className="text-muted">—</span>}</td>
//                                                                 <td>
//                                                                     {e.reference_number
//                                                                         ? <Badge color="light" style={{ fontSize: 12, color: "#495057" }}>{e.reference_number}</Badge>
//                                                                         : <span className="text-muted">—</span>
//                                                                     }
//                                                                 </td>
//                                                                 <td>{formatDate(e.expense_date)}</td>
//                                                                 <td className="text-end">
//                                                                     <div className="d-flex justify-content-end gap-2">
//                                                                         <Button color="soft-info" size="sm" onClick={() => viewExpense(e.id)}>View</Button>
//                                                                         {/* Updated path below */}
//                                                                         <Link to={`/edit-expense/${e.id}`} className="btn btn-soft-primary btn-sm">Edit</Link>
//                                                                         <Button color="soft-danger" size="sm" onClick={() => confirmDelete(e.id, e.name)}>Delete</Button>
//                                                                     </div>
//                                                                 </td>
//                                                             </tr>
//                                                         ))
//                                                     ) : (
//                                                         <tr>
//                                                             <td colSpan={10} className="text-center py-5 text-muted">
//                                                                 <i className="ri-inbox-line fs-2 d-block mb-2"></i>
//                                                                 No expenses found.
//                                                             </td>
//                                                         </tr>
//                                                     )}
//                                                 </tbody>
//                                             </Table>
//                                         </div>

//                                         {/* ── Pagination ── */}
//                                         {totalPages > 1 && (
//                                             <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
//                                                 <div className="text-muted small">
//                                                     Showing <b>{indexOfFirst + 1}</b> to <b>{Math.min(indexOfLast, filteredExpenses.length)}</b> of <b>{filteredExpenses.length}</b> entries
//                                                 </div>
//                                                 <ul className="pagination pagination-md mb-0 gap-1">
//                                                     <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
//                                                         <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>Previous</button>
//                                                     </li>
//                                                     {getPaginationPages().map((page, idx) =>
//                                                         page === "..." ? (
//                                                             <li key={`e-${idx}`} className="page-item disabled"><span className="page-link">...</span></li>
//                                                         ) : (
//                                                             <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
//                                                                 <button className="page-link" onClick={() => setCurrentPage(page as number)}>{page}</button>
//                                                             </li>
//                                                         )
//                                                     )}
//                                                     <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
//                                                         <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>Next</button>
//                                                     </li>
//                                                 </ul>
//                                             </div>
//                                         )}
//                                     </>
//                                 )}
//                             </CardBody>
//                         </Card>
//                     </Col>
//                 </Row>
//             </Container>

//             {/* ── VIEW MODAL ── */}
//             <Modal isOpen={viewModal} toggle={toggleViewModal} centered size="md">
//                 <ModalHeader toggle={toggleViewModal}>Expense Details</ModalHeader>
//                 <ModalBody>
//                     {viewLoading ? (
//                         <div className="text-center p-4"><Spinner /></div>
//                     ) : selectedExpense && (
//                         <Table bordered responsive>
//                             <tbody>
//                                 <tr><th style={{ width: "40%" }}>Expense Name</th><td>{selectedExpense.name}</td></tr>
//                                 <tr><th>Category</th><td>{selectedExpense.category?.name || "—"}</td></tr>
//                                 <tr><th>Amount</th><td className="fw-bold text-success">{formatAmount(selectedExpense.amount)}</td></tr>
//                                 <tr><th>Expense Date</th><td>{formatDate(selectedExpense.expense_date)}</td></tr>
//                                 <tr><th>Vendor</th><td>{selectedExpense.vendor_name || "—"}</td></tr>
//                                 <tr><th>Vendor Contact</th><td>{selectedExpense.vendor_contact || "—"}</td></tr>
//                                 <tr><th>Reference No.</th><td>{selectedExpense.reference_number || "—"}</td></tr>
//                                 <tr><th>Description</th><td>{selectedExpense.description || "—"}</td></tr>
//                                 <tr><th>Internal Notes</th><td>{selectedExpense.notes || "—"}</td></tr>
//                                 <tr><th>Created At</th><td>{selectedExpense.created_at ? new Date(selectedExpense.created_at).toLocaleString() : "—"}</td></tr>
//                                 {selectedExpense.receipt && (
//                                     <tr>
//                                         <th className="align-middle">Receipt</th>
//                                         <td>
//                                             <img
//                                                 src={selectedExpense.receipt}
//                                                 alt="Receipt"
//                                                 className="rounded shadow-sm"
//                                                 style={{ maxWidth: "120px", height: "auto", border: "1px solid #e2e8f0", cursor: "zoom-in" }}
//                                                 onClick={() => handleImageClick(selectedExpense.receipt)}
//                                             />
//                                         </td>
//                                     </tr>
//                                 )}
//                             </tbody>
//                         </Table>
//                     )}
//                 </ModalBody>
//                 <ModalFooter>
//                     <Button color="light" onClick={toggleViewModal}>Close</Button>
//                 </ModalFooter>
//             </Modal>

//             {/* ── ZOOM IMAGE MODAL ── */}
//             <Modal isOpen={zoomModal} toggle={toggleZoomModal} centered size="lg" backdrop="static">
//                 <ModalBody className="p-0 position-relative text-center" style={{ backgroundColor: "transparent" }}>
//                     <button
//                         onClick={toggleZoomModal}
//                         className="btn btn-dark rounded-circle position-absolute shadow"
//                         style={{ top: "-15px", right: "-15px", zIndex: 10, width: "32px", height: "32px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid white" }}
//                     >
//                         <i className="ri-close-line fw-bold"></i>
//                     </button>
//                     {zoomedImage && (
//                         <img
//                             src={zoomedImage}
//                             alt="Zoomed Receipt"
//                             className="img-fluid rounded shadow-lg"
//                             style={{ maxHeight: "80vh", width: "100%", objectFit: "contain", backgroundColor: "#1a4a2e" }}
//                         />
//                     )}
//                 </ModalBody>
//             </Modal>

//             {/* ── SINGLE DELETE MODAL ── */}
//             <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
//                 <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
//                     <span className="text-danger fw-bold">
//                         <i className="ri-error-warning-line me-2"></i>Confirm Delete
//                     </span>
//                 </ModalHeader>
//                 <ModalBody className="text-center pt-2 pb-2">
//                     <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
//                         <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
//                     </div>
//                     <h5 className="fw-bold mb-2">Delete Expense?</h5>
//                     {deleteTargetName && (
//                         <p className="mb-2">You are about to delete <strong className="text-danger">{deleteTargetName}</strong>.</p>
//                     )}
//                     <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
//                         This action <strong>cannot be undone</strong>. The expense record will be permanently removed.
//                     </p>
//                 </ModalBody>
//                 <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
//                     <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px" }}>
//                         {deleting ? <><Spinner size="sm" className="me-1" />Deleting...</> : <><i className="ri-delete-bin-line me-1"></i>Yes, Delete</>}
//                     </Button>
//                     <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: "90px" }}>Cancel</Button>
//                 </ModalFooter>
//             </Modal>

//             {/* ── BULK DELETE MODAL ── */}
//             <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
//                 <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
//                     <span className="text-danger fw-bold">
//                         <i className="ri-error-warning-line me-2"></i>Confirm Bulk Delete
//                     </span>
//                 </ModalHeader>
//                 <ModalBody className="text-center pt-2 pb-2">
//                     <div style={{ width: "65px", height: "65px", borderRadius: "50%", background: "linear-gradient(135deg, #fff0f0, #ffe0e0)", border: "2px solid #f5c6cb", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
//                         <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
//                     </div>
//                     <h5 className="fw-bold mb-2">Delete {selectedIds.length} Expenses?</h5>
//                     <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
//                         You are about to permanently delete <strong className="text-danger">{selectedIds.length} selected records</strong>.
//                         This action <strong>cannot be undone</strong>.
//                     </p>
//                 </ModalBody>
//                 <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
//                     <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>
//                         {bulkDeleting ? <><Spinner size="sm" className="me-1" />Deleting...</> : <><i className="ri-delete-bin-line me-1"></i>Yes, Delete All</>}
//                     </Button>
//                     <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: "90px" }}>Cancel</Button>
//                 </ModalFooter>
//             </Modal>
//         </div>
//     );
// };

// export default ExpenseList;




import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    Card,
    CardBody,
    CardHeader,
    Table,
    Button,
    Spinner,
    Container,
    Row,
    Col,
    Input,
    Badge,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useTranslation } from "react-i18next";

const api = new APIClient();

const ExpenseList: React.FC = () => {
    const { t } = useTranslation();
    const [expenses, setExpenses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    /* ── Category Filter ── */
    const [categoryFilter, setCategoryFilter] = useState<string>("all");

    /* ── Modals ── */
    const [viewModal, setViewModal] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<any>(null);
    const [viewLoading, setViewLoading] = useState(false);

    const [zoomModal, setZoomModal] = useState(false);
    const [zoomedImage, setZoomedImage] = useState<string>("");

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleteTargetName, setDeleteTargetName] = useState<string>("");
    const [deleting, setDeleting] = useState(false);

    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    const toggleViewModal = () => setViewModal(!viewModal);
    const toggleZoomModal = () => setZoomModal(!zoomModal);

    /* ── Fetch ── */
    const fetchExpenses = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/expenses");
            setExpenses(Array.isArray(res) ? res : res.data || []);
        } catch {
            toast.error(t("fetch_failed"));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchExpenses();
    }, [fetchExpenses]);

    /* ── Dynamic Category Tabs ── */
    const filterTabs = useMemo(() => {
        const categoryMap: Record<string, number> = {};
        expenses.forEach((e) => {
            const name = e.category?.name || "Uncategorised";
            categoryMap[name] = (categoryMap[name] || 0) + 1;
        });
        return [
            { id: "all", label: t("all"), count: expenses.length, icon: "ri-list-check-2" },
            ...Object.entries(categoryMap).map(([name, count]) => ({
                id: name,
                label: name,
                count,
                icon: "ri-price-tag-3-line",
            })),
        ];
    }, [expenses, t]);

    /* ── Filter + Search ── */
    const filteredExpenses = useMemo(() => {
        let filtered = expenses;
        if (categoryFilter !== "all") {
            filtered = filtered.filter((e) => (e.category?.name || "Uncategorised") === categoryFilter);
        }
        if (!search.trim()) return filtered;
        const lower = search.toLowerCase().trim();
        return filtered.filter((e) =>
            e.name?.toLowerCase().includes(lower) ||
            e.category?.name?.toLowerCase().includes(lower) ||
            e.vendor_name?.toLowerCase().includes(lower) ||
            e.reference_number?.toLowerCase().includes(lower)
        );
    }, [expenses, search, categoryFilter]);

    /* ── Pagination ── */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredExpenses.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);

    /* ── Checkbox ── */
    const toggleSelectAll = (e: any) => {
        setSelectedIds(e.target.checked ? currentItems.map((x) => x.id) : []);
    };
    const toggleSelectOne = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    /* ── Image Zoom ── */
    const handleImageClick = (url: string) => {
        setZoomedImage(url);
        setZoomModal(true);
    };

    /* ── Helpers ── */
    const formatDate = (d: string) =>
        d ? new Date(d).toLocaleDateString("en-IN") : "—";
    const formatAmount = (a: any) =>
        a != null ? `₹${parseFloat(a).toFixed(2)}` : "—";

    /* ── Export Excel ── */
    const exportToExcel = () => {
        const exportData = filteredExpenses.map((e, i) => ({
            "No.": i + 1,
            [t("expense_name")]: e.name,
            [t("category")]: e.category?.name || "—",
            [t("amount")]: parseFloat(e.amount).toFixed(2),
            [t("expense_date")]: formatDate(e.expense_date),
            [t("vendor")]: e.vendor_name || "—",
            [t("reference_no")]: e.reference_number || "—",
            [t("description")]: e.description || "—",
        }));
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Expenses");
        const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([buffer]), "Expense_List.xlsx");
        toast.success(t("export_excel_success"));
    };

    /* ── Export PDF ── */
    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text(t("expense_management"), 14, 15);
        autoTable(doc, {
            head: [[
                "No.",
                t("expense_name"),
                t("category"),
                t("amount"),
                t("expense_date"),
                t("vendor"),
            ]],
            body: filteredExpenses.map((e, i) => [
                i + 1,
                e.name,
                e.category?.name || "—",
                formatAmount(e.amount),
                formatDate(e.expense_date),
                e.vendor_name || "—",
            ]),
            startY: 20,
        });
        doc.save("Expense_List.pdf");
        toast.success(t("export_pdf_success"));
    };

    /* ── Print ── */
    const handlePrint = () => {
        const printContent = `
      <html><head><title>${t("expense_management")}</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 13px; padding: 20px; }
        h2 { margin-bottom: 6px; }
        p { margin: 0 0 14px; color: #666; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f3f4f6; padding: 8px 10px; text-align: left; border: 1px solid #ddd; font-size: 12px; }
        td { padding: 7px 10px; border: 1px solid #ddd; font-size: 12px; }
        tr:nth-child(even) { background: #f9fafb; }
      </style></head><body>
      <h2>${t("expense_management")}</h2>
      <p>${t("showing_entries", { first: 1, last: filteredExpenses.length, total: filteredExpenses.length })}</p>
      <table>
        <thead><tr>
          <th>No.</th><th>${t("expense_name")}</th><th>${t("category")}</th>
          <th>${t("amount")}</th><th>${t("expense_date")}</th><th>${t("vendor")}</th><th>${t("reference_no")}</th>
        </tr></thead>
        <tbody>
        ${filteredExpenses
                .map(
                    (e, i) => `<tr>
            <td>${i + 1}</td>
            <td><b>${e.name}</b></td>
            <td>${e.category?.name || "—"}</td>
            <td>${formatAmount(e.amount)}</td>
            <td>${formatDate(e.expense_date)}</td>
            <td>${e.vendor_name || "—"}</td>
            <td>${e.reference_number || "—"}</td>
          </tr>`
                )
                .join("")}
        </tbody>
      </table>
      </body></html>`;
        const win = window.open("", "_blank");
        if (win) {
            win.document.write(printContent);
            win.document.close();
            win.focus();
            setTimeout(() => {
                win.print();
                win.close();
            }, 300);
        }
    };

    /* ── Single Delete ── */
    const confirmDelete = (id: number, name: string) => {
        setDeleteTargetId(id);
        setDeleteTargetName(name);
        setDeleteModal(true);
    };

    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/expenses/${deleteTargetId}`);
            toast.success(t("expense_deleted"));
            setExpenses((prev) => prev.filter((e) => e.id !== deleteTargetId));
            setSelectedIds((prev) => prev.filter((id) => id !== deleteTargetId));
        } catch {
            toast.error(t("delete_failed"));
        } finally {
            setDeleting(false);
            setDeleteModal(false);
            setDeleteTargetId(null);
            setDeleteTargetName("");
        }
    };

    /* ── Bulk Delete ── */
    const confirmBulkDelete = () => {
        if (selectedIds.length > 0) setBulkDeleteModal(true);
    };

    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(
                selectedIds.map((id) => api.delete(`/api/admin/expenses/${id}`))
            );
            toast.success(t("bulk_delete_success", { count: selectedIds.length }));
            setExpenses((prev) => prev.filter((e) => !selectedIds.includes(e.id)));
            setSelectedIds([]);
        } catch {
            toast.error(t("bulk_delete_failed"));
            fetchExpenses();
        } finally {
            setBulkDeleting(false);
            setBulkDeleteModal(false);
        }
    };

    /* ── View ── */
    const viewExpense = async (id: number) => {
        try {
            setViewLoading(true);
            const res: any = await api.get(`/api/admin/expenses/${id}`);
            setSelectedExpense(res.data || res);
            setViewModal(true);
        } catch {
            toast.error(t("fetch_details_failed"));
        } finally {
            setViewLoading(false);
        }
    };

    /* ── Pagination Pages ── */
    const getPaginationPages = (): (number | "...")[] => {
        const pages: (number | "...")[] = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (currentPage > 4) pages.push("...");
            const start = Math.max(2, currentPage - 2);
            const end = Math.min(totalPages - 1, currentPage + 2);
            for (let i = start; i <= end; i++) pages.push(i);
            if (currentPage < totalPages - 3) pages.push("...");
            pages.push(totalPages);
        }
        return pages;
    };

    /* ── Total amount of filtered expenses ── */
    const totalAmount = useMemo(
        () => filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0),
        [filteredExpenses]
    );

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4">
                                <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center">
                                    <div className="d-flex align-items-center gap-2 flex-wrap">
                                        <h4 className="mb-0 fw-semibold">{t("expense_management")}</h4>
                                        <Badge
                                            color="info"
                                            pill
                                            style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}
                                        >
                                            {t("total", { count: filteredExpenses.length })}
                                        </Badge>
                                        <Badge
                                            color="success"
                                            pill
                                            style={{ fontSize: "14px", padding: "4px 10px", fontWeight: 600 }}
                                        >
                                            ₹{totalAmount.toFixed(2)}
                                        </Badge>
                                    </div>
                                    <div className="d-flex gap-2 flex-wrap align-items-center">
                                        <Link to="/Addexpense">
                                            <Button
                                                color="primary"
                                                size="sm"
                                                className="px-3 py-2"
                                                style={{ fontSize: "15px" }}
                                            >
                                                <i className="ri-add-line me-1"></i> {t("add_new")}
                                            </Button>
                                        </Link>
                                        <Link to="/ExpenseCategories">
                                            <Button
                                                color="outline-secondary"
                                                size="sm"
                                                className="px-3 py-2"
                                                style={{ fontSize: "15px" }}
                                            >
                                                <i className="ri-folder-line me-1"></i> {t("categories")}
                                            </Button>
                                        </Link>
                                        <Button
                                            color="success"
                                            outline
                                            size="sm"
                                            className="px-3 py-2"
                                            onClick={exportToExcel}
                                            style={{ fontSize: "15px" }}
                                        >
                                            <i className="ri-file-excel-2-line me-1"></i> {t("excel")}
                                        </Button>
                                        <Button
                                            color="danger"
                                            outline
                                            size="sm"
                                            className="px-3 py-2"
                                            onClick={exportToPDF}
                                            style={{ fontSize: "15px" }}
                                        >
                                            <i className="ri-file-pdf-line me-1"></i> {t("pdf")}
                                        </Button>
                                        <Button
                                            color="secondary"
                                            outline
                                            size="sm"
                                            className="px-3 py-2"
                                            onClick={handlePrint}
                                            style={{ fontSize: "15px" }}
                                        >
                                            <i className="ri-printer-line me-1"></i> {t("print")}
                                        </Button>
                                        {selectedIds.length > 0 && (
                                            <Button
                                                color="danger"
                                                size="sm"
                                                className="px-3 py-2"
                                                onClick={confirmBulkDelete}
                                                disabled={bulkDeleting}
                                                style={{ fontSize: "15px" }}
                                            >
                                                {bulkDeleting ? (
                                                    <>
                                                        <Spinner size="sm" className="me-1" />
                                                        {t("deleting")}
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="ri-delete-bin-line me-1"></i>
                                                        {t("delete_selected", { count: selectedIds.length })}
                                                    </>
                                                )}
                                            </Button>
                                        )}
                                        <Input
                                            type="text"
                                            placeholder={t("search_placeholder")}
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            style={{ width: "260px", height: "42px" }}
                                        />
                                    </div>
                                </div>
                            </CardHeader>

                            {/* ── Category Filter Tabs ── */}
                            <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2">
                                {filterTabs.map((tab) => {
                                    const isActive = categoryFilter === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => {
                                                setCategoryFilter(tab.id);
                                                setCurrentPage(1);
                                            }}
                                           className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border border-0 ${isActive ? 'btn-success text-white' : 'btn-soft-secondary'}`}
                                            style={{ transition: "all 0.2s ease-in-out" }}
                                        >
                                            <i className={tab.icon}></i>
                                            <span className="fw-medium">{tab.label}</span>
                                            <span
                                                className={`badge rounded-pill ${isActive ? "bg-white text-success" : "bg-secondary text-white"
                                                    }`}
                                                style={{ fontSize: "11px" }}
                                            >
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <CardBody>
                                {loading ? (
                                    <div className="text-center py-5">
                                        <Spinner color="primary" />
                                    </div>
                                ) : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}>
                                                            <Input
                                                                type="checkbox"
                                                                onChange={toggleSelectAll}
                                                                checked={selectedIds.length === currentItems.length && currentItems.length > 0}
                                                            />
                                                        </th>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("receipt")}</th>
                                                        <th>{t("expense_name")}</th>
                                                        <th>{t("category")}</th>
                                                        <th>{t("amount")}</th>
                                                        <th>{t("vendor")}</th>
                                                        <th>{t("reference_no")}</th>
                                                        <th>{t("expense_date")}</th>
                                                        <th className="text-end" style={{ paddingRight: "65px" }}>
                                                            {t("actions")}
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? (
                                                        currentItems.map((e) => (
                                                            <tr key={e.id}>
                                                                <td>
                                                                    <Input
                                                                        type="checkbox"
                                                                        checked={selectedIds.includes(e.id)}
                                                                        onChange={() => toggleSelectOne(e.id)}
                                                                    />
                                                                </td>
                                                                <td>{expenses.findIndex((x) => x.id === e.id) + 1}</td>
                                                                <td>
                                                                    {e.receipt ? (
                                                                        <img
                                                                            src={e.receipt}
                                                                            alt={t("receipt")}
                                                                            className="rounded shadow-sm"
                                                                            style={{
                                                                                width: "45px",
                                                                                height: "45px",
                                                                                objectFit: "cover",
                                                                                border: "1px solid #e2e8f0",
                                                                                cursor: "pointer",
                                                                            }}
                                                                            onClick={() => handleImageClick(e.receipt)}
                                                                        />
                                                                    ) : (
                                                                        <div
                                                                            className="bg-light rounded d-flex align-items-center justify-content-center text-muted"
                                                                            style={{
                                                                                width: "45px",
                                                                                height: "45px",
                                                                                border: "1px dashed #cbd5e1",
                                                                            }}
                                                                        >
                                                                            <i className="ri-receipt-line fs-5"></i>
                                                                        </div>
                                                                    )}
                                                                </td>
                                                                <td className="fw-medium">{e.name}</td>
                                                                <td>
                                                                    {e.category?.name ? (
                                                                        <Badge color="secondary" pill style={{ fontSize: 12 }}>
                                                                            {e.category.name}
                                                                        </Badge>
                                                                    ) : (
                                                                        <span className="text-muted">—</span>
                                                                    )}
                                                                </td>
                                                                <td className="fw-semibold text-success">{formatAmount(e.amount)}</td>
                                                                <td>{e.vendor_name || <span className="text-muted">—</span>}</td>
                                                                <td>
                                                                    {e.reference_number ? (
                                                                        <Badge color="light" style={{ fontSize: 12, color: "#495057" }}>
                                                                            {e.reference_number}
                                                                        </Badge>
                                                                    ) : (
                                                                        <span className="text-muted">—</span>
                                                                    )}
                                                                </td>
                                                                <td>{formatDate(e.expense_date)}</td>
                                                                <td className="text-end">
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        <Button color="soft-info" size="sm" onClick={() => viewExpense(e.id)}>
                                                                            {t("view")}
                                                                        </Button>
                                                                        <Link to={`/edit-expense/${e.id}`} className="btn btn-soft-primary btn-sm">
                                                                            {t("edit")}
                                                                        </Link>
                                                                        <Button
                                                                            color="soft-danger"
                                                                            size="sm"
                                                                            onClick={() => confirmDelete(e.id, e.name)}
                                                                        >
                                                                            {t("delete")}
                                                                        </Button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr>
                                                            <td colSpan={10} className="text-center py-5 text-muted">
                                                                <i className="ri-inbox-line fs-2 d-block mb-2"></i>
                                                                {t("no_expenses_found")}
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* ── Pagination ── */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing_entries", {
                                                        first: indexOfFirst + 1,
                                                        last: Math.min(indexOfLast, filteredExpenses.length),
                                                        total: filteredExpenses.length,
                                                    })}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-1">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>
                                                            {t("previous")}
                                                        </button>
                                                    </li>
                                                    {getPaginationPages().map((page, idx) =>
                                                        page === "..." ? (
                                                            <li key={`e-${idx}`} className="page-item disabled">
                                                                <span className="page-link">...</span>
                                                            </li>
                                                        ) : (
                                                            <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                                                                <button className="page-link" onClick={() => setCurrentPage(page as number)}>
                                                                    {page}
                                                                </button>
                                                            </li>
                                                        )
                                                    )}
                                                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>
                                                            {t("next")}
                                                        </button>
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

            {/* ── VIEW MODAL ── */}
            <Modal isOpen={viewModal} toggle={toggleViewModal} centered size="md">
                <ModalHeader toggle={toggleViewModal}>{t("view_modal_title")}</ModalHeader>
                <ModalBody>
                    {viewLoading ? (
                        <div className="text-center p-4">
                            <Spinner />
                        </div>
                    ) : (
                        selectedExpense && (
                            <Table bordered responsive>
                                <tbody>
                                    <tr>
                                        <th style={{ width: "40%" }}>{t("expense_name")}</th>
                                        <td>{selectedExpense.name}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("category")}</th>
                                        <td>{selectedExpense.category?.name || "—"}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("amount")}</th>
                                        <td className="fw-bold text-success">{formatAmount(selectedExpense.amount)}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("expense_date")}</th>
                                        <td>{formatDate(selectedExpense.expense_date)}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("vendor")}</th>
                                        <td>{selectedExpense.vendor_name || "—"}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("vendor_contact")}</th>
                                        <td>{selectedExpense.vendor_contact || "—"}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("reference_no")}</th>
                                        <td>{selectedExpense.reference_number || "—"}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("description")}</th>
                                        <td>{selectedExpense.description || "—"}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("internal_notes")}</th>
                                        <td>{selectedExpense.notes || "—"}</td>
                                    </tr>
                                    <tr>
                                        <th>{t("created_at")}</th>
                                        <td>
                                            {selectedExpense.created_at
                                                ? new Date(selectedExpense.created_at).toLocaleString()
                                                : "—"}
                                        </td>
                                    </tr>
                                    {selectedExpense.receipt && (
                                        <tr>
                                            <th className="align-middle">{t("receipt")}</th>
                                            <td>
                                                <img
                                                    src={selectedExpense.receipt}
                                                    alt={t("receipt")}
                                                    className="rounded shadow-sm"
                                                    style={{
                                                        maxWidth: "120px",
                                                        height: "auto",
                                                        border: "1px solid #e2e8f0",
                                                        cursor: "zoom-in",
                                                    }}
                                                    onClick={() => handleImageClick(selectedExpense.receipt)}
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </Table>
                        )
                    )}
                </ModalBody>
                <ModalFooter>
                    <Button color="light" onClick={toggleViewModal}>
                        {t("close")}
                    </Button>
                </ModalFooter>
            </Modal>

            {/* ── ZOOM IMAGE MODAL ── */}
            <Modal isOpen={zoomModal} toggle={toggleZoomModal} centered size="lg" backdrop="static">
                <ModalBody className="p-0 position-relative text-center" style={{ backgroundColor: "transparent" }}>
                    <button
                        onClick={toggleZoomModal}
                        className="btn btn-dark rounded-circle position-absolute shadow"
                        style={{
                            top: "-15px",
                            right: "-15px",
                            zIndex: 10,
                            width: "32px",
                            height: "32px",
                            padding: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "2px solid white",
                        }}
                    >
                        <i className="ri-close-line fw-bold"></i>
                    </button>
                    {zoomedImage && (
                        <img
                            src={zoomedImage}
                            alt={t("receipt_zoom")}
                            className="img-fluid rounded shadow-lg"
                            style={{
                                maxHeight: "80vh",
                                width: "100%",
                                objectFit: "contain",
                                backgroundColor: "#1a4a2e",
                            }}
                        />
                    )}
                </ModalBody>
            </Modal>

            {/* ── SINGLE DELETE MODAL ── */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold">
                        <i className="ri-error-warning-line me-2"></i>
                        {t("confirm_delete")}
                    </span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div
                        style={{
                            width: "65px",
                            height: "65px",
                            borderRadius: "50%",
                            background: "linear-gradient(135deg, #fff0f0, #ffe0e0)",
                            border: "2px solid #f5c6cb",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: "14px",
                        }}
                    >
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">{t("delete_expense_confirm")}</h5>
                    {deleteTargetName && (
                        <p className="mb-2">
                            {t("delete_expense_message", { name: deleteTargetName })}
                        </p>
                    )}
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
                        {t("delete_warning")}
                    </p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px" }}>
                        {deleting ? (
                            <>
                                <Spinner size="sm" className="me-1" />
                                {t("deleting")}
                            </>
                        ) : (
                            <>
                                <i className="ri-delete-bin-line me-1"></i>
                                {t("yes_delete")}
                            </>
                        )}
                    </Button>
                    <Button color="light" onClick={() => setDeleteModal(false)} style={{ minWidth: "90px" }}>
                        {t("cancel")}
                    </Button>
                </ModalFooter>
            </Modal>

            {/* ── BULK DELETE MODAL ── */}
            <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold">
                        <i className="ri-error-warning-line me-2"></i>
                        {t("confirm_bulk_delete")}
                    </span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <div
                        style={{
                            width: "65px",
                            height: "65px",
                            borderRadius: "50%",
                            background: "linear-gradient(135deg, #fff0f0, #ffe0e0)",
                            border: "2px solid #f5c6cb",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            marginBottom: "14px",
                        }}
                    >
                        <i className="ri-delete-bin-5-line text-danger" style={{ fontSize: "30px" }}></i>
                    </div>
                    <h5 className="fw-bold mb-2">
                        {t("delete_selected_expenses", { count: selectedIds.length })}
                    </h5>
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
                        {t("bulk_delete_message", { count: selectedIds.length })}
                    </p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>
                        {bulkDeleting ? (
                            <>
                                <Spinner size="sm" className="me-1" />
                                {t("deleting")}
                            </>
                        ) : (
                            <>
                                <i className="ri-delete-bin-line me-1"></i>
                                {t("yes_delete_all")}
                            </>
                        )}
                    </Button>
                    <Button color="light" onClick={() => setBulkDeleteModal(false)} style={{ minWidth: "90px" }}>
                        {t("cancel")}
                    </Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default ExpenseList;
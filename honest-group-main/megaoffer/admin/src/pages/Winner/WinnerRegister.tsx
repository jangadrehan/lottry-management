// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { useTranslation } from "react-i18next";
// import { Link, useNavigate } from "react-router-dom";
// import {
//     Card, CardBody, CardHeader, Table, Button, Spinner,
//     Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter,
// } from "reactstrap";
// import { APIClient } from "../../helpers/api_helper";
// import { toast } from "react-toastify";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";

// const api = new APIClient();

// // Ultra-robust data extractor
// const extractData = (res: any): any[] => {
//     if (Array.isArray(res)) return res;
//     if (res?.data && Array.isArray(res.data)) return res.data;
//     if (res?.data?.data && Array.isArray(res.data.data)) return res.data.data;
//     if (res?.winners && Array.isArray(res.winners)) return res.winners;
//     if (res?.data?.winners && Array.isArray(res.data.winners)) return res.data.winners;
//     if (res?.prizes && Array.isArray(res.prizes)) return res.prizes;
//     if (res?.data?.prizes && Array.isArray(res.data.prizes)) return res.data.prizes;
//     if (res?.installments && Array.isArray(res.installments)) return res.installments;
//     if (res?.data?.installments && Array.isArray(res.data.installments)) return res.data.installments;
//     if (res?.result && Array.isArray(res.result)) return res.result;
//     if (res?.data?.result && Array.isArray(res.data.result)) return res.data.result;
//     if (res?.list && Array.isArray(res.list)) return res.list;
//     if (res?.items && Array.isArray(res.items)) return res.items;
//     if (res?.tickets && Array.isArray(res.tickets)) return res.tickets;
//     if (res?.data?.tickets && Array.isArray(res.data.tickets)) return res.data.tickets;
//     if (res && typeof res === 'object' && res.id) return [res];
//     return [];
// };

// const getPrizeName = (w: any): string => w?.prize?.prize_name || "—";

// const WinnerRegister: React.FC = () => {
//     const { t } = useTranslation();
//     const navigate = useNavigate();
//     const [winners, setWinners] = useState<any[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [search, setSearch] = useState("");
//     const [selectedIds, setSelectedIds] = useState<number[]>([]);
//     const [bulkDeleting, setBulkDeleting] = useState(false);
//     const [currentPage, setCurrentPage] = useState(1);
//     const itemsPerPage = 20;

//     // Filter States
//     const [drawFilter, setDrawFilter] = useState<string>("all");
//     const [schemeFilter, setSchemeFilter] = useState<string>("");

//     // Modal States
//     const [deleteModal, setDeleteModal] = useState(false);
//     const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
//     const [deleting, setDeleting] = useState(false);
//     const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

//     /* ================= FETCH DATA ================= */
//     const fetchWinners = useCallback(async () => {
//         try {
//             setLoading(true);
//             const res: any = await api.get("/api/admin/winners");
//             const data = extractData(res);
//             setWinners(data);
//         } catch (err) {
//             toast.error(t("fetch_failed"));
//         } finally {
//             setLoading(false);
//         }
//     }, [t]);

//     useEffect(() => { fetchWinners(); }, [fetchWinners]);

//     /* ================= DYNAMIC TABS ================= */
//     const filterTabs = useMemo(() => {
//         const uniqueSchemes = Array.from(
//             new Set(winners.map(w => w.scheme?.scheme_name).filter(Boolean))
//         ).sort((a: any, b: any) => a.localeCompare(b));

//         return uniqueSchemes.map(schemeName => ({
//             id: schemeName as string,
//             label: schemeName as string,
//             count: winners.filter(w => w.scheme?.scheme_name === schemeName).length,
//             icon: "ri-layout-grid-line"
//         }));
//     }, [winners]);

//     useEffect(() => {
//         if (filterTabs.length > 0 && !schemeFilter) {
//             setSchemeFilter(filterTabs[0].id);
//         }
//     }, [filterTabs, schemeFilter]);

//     /* ================= DYNAMIC DRAW NUMBERS ================= */
//     const availableDraws = useMemo(() => {
//         let filteredForDraws = winners;
//         if (schemeFilter) {
//             filteredForDraws = filteredForDraws.filter(w => w.scheme?.scheme_name === schemeFilter);
//         }
//         const draws = new Set(filteredForDraws.map(w => w.installment?.installment_number).filter(Boolean));
//         return Array.from(draws).sort((a: any, b: any) => Number(a) - Number(b));
//     }, [winners, schemeFilter]);

//     /* ================= FILTER & SEARCH LOGIC ================= */
//     const filteredWinners = useMemo(() => {
//         let filtered = winners;
//         if (schemeFilter) {
//             filtered = filtered.filter(w => w.scheme?.scheme_name === schemeFilter);
//         }
//         if (drawFilter !== "all") {
//             filtered = filtered.filter(w => String(w.installment?.installment_number) === drawFilter);
//         }
//         if (!search) return filtered;

//         const lower = search.toLowerCase().trim();
//         return filtered.filter(w => {
//             return (
//                 w.ticket_number?.toLowerCase().includes(lower) ||
//                 getPrizeName(w).toLowerCase().includes(lower) ||
//                 w.scheme?.scheme_name?.toLowerCase().includes(lower) ||
//                 w.customer_name?.toLowerCase().includes(lower) ||
//                 w.customer_phone?.toLowerCase().includes(lower) ||
//                 w.sub_agent_name?.toLowerCase().includes(lower)
//             );
//         });
//     }, [winners, search, schemeFilter, drawFilter]);

//     /* ================= PAGINATION ================= */
//     const indexOfLast = currentPage * itemsPerPage;
//     const indexOfFirst = indexOfLast - itemsPerPage;
//     const currentItems = filteredWinners.slice(indexOfFirst, indexOfLast);
//     const totalPages = Math.ceil(filteredWinners.length / itemsPerPage);

//     /* ================= CHECKBOXES ================= */
//     const toggleSelectAll = (e: any) => setSelectedIds(e.target.checked ? currentItems.map((s) => s.id) : []);
//     const toggleSelectOne = (id: number) => setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

//     /* ================= GET HEADER INFO ================= */
//     const getHeaderInfo = () => {
//         const first = filteredWinners[0];
//         const drawDate = first?.prize?.draw_date || first?.installment?.draw_date || new Date().toISOString().split("T")[0];

//         let thumbnailUrl = first?.scheme?.image_url || "";
//         if (thumbnailUrl && !thumbnailUrl.startsWith("http")) {
//             thumbnailUrl = `${process.env.REACT_APP_API_URL || ""}/storage/${thumbnailUrl}`;
//         }

//         const roundDisplay = drawFilter !== "all" ? drawFilter : "-";
//         return { drawDate, thumbnailUrl, roundDisplay };
//     };

//     /* ================= EXPORT TO EXCEL ================= */
//     const exportToExcel = () => {
//         const exportData = filteredWinners.map((w, index) => {
//             const pAmt = Number(w.prize?.prize_amount || 0);
//             const ded = pAmt * 0.05;
//             const net = pAmt - ded;
//             const isUnknown = !w.customer_name || w.customer_name === 'Unknown Customer';

//             return {
//                 "No.": index + 1,
//                 "Ticket No": w.ticket_number,
//                 "Prize Name": w.prize?.prize_name || "—",
//                 "Gross Amount": pAmt,
//                 "Deduction (5%)": ded,
//                 "Net Amount": net,
//                 "Customer Name": isUnknown ? "Unsold Ticket" : w.customer_name,
//                 "Village": isUnknown ? "—" : (w.customer_village || "—"),
//                 "Phone": isUnknown ? "—" : (w.customer_phone || "—"),
//                 "Sub Agent": `${w.sub_agent_name} (${w.sub_agent_code})`,
//                 "Main Agent": `${w.main_agent_name} (${w.main_agent_code})`,
//                 "Field Master": `${w.field_master_name} (${w.field_master_code})`,
//                 "All Installments Paid?": w.all_installments_paid ? "Yes" : "No"
//             };
//         });

//         const worksheet = XLSX.utils.json_to_sheet(exportData);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "Winner_Register");
//         const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
//         saveAs(new Blob([excelBuffer]), "Winner_Register_Export.xlsx");
//         toast.success(t("excel_exported"));
//     };

//     /* ================= PRINT HTML ================= */
//     const handlePrint = () => {
//         const { drawDate, thumbnailUrl, roundDisplay } = getHeaderInfo();
//         const dateStr = drawDate !== "-" ? new Date(drawDate).toLocaleDateString("en-IN", { day: '2-digit', month: '2-digit', year: 'numeric' }) : "—";

//         // Generate the rows as a single HTML string
//         const tableRowsHtml = filteredWinners.map((w, index) => {
//             const pAmt = Number(w.prize?.prize_amount || 0);
//             const ded = pAmt * 0.05;
//             const net = pAmt - ded;
//             const isPaid = w.all_installments_paid ? "Yes" : "No";
//             const isUnknown = !w.customer_name || w.customer_name === 'Unknown Customer';

//             return `
//             <tr>
//                 <td>${index + 1}</td>
//                 <td style="font-weight:bold; font-size:12px;">${w.ticket_number}</td>
//                 <td>${w.prize?.prize_name || "—"}</td>
//                 <td class="amount-cell">
//                     <div>${pAmt}</div>
//                     <div style="border-bottom:1px solid #000;">-${ded}</div>
//                     <div style="font-weight:bold; font-size:11px;">${net}</div>
//                 </td>
//                 <td>
//                     <div style="text-align:left; font-size:8px; margin-bottom:2px;">Chukavel rupiya</div>
//                     <div style="display:flex; gap:5px;">
//                         <div style="border:1px solid #ccc; width:100%; height:18px; background:#fafafa;"></div>
//                         <div style="border:1px solid #000; background:#eee; padding:2px 8px; font-size:9px; cursor:pointer;">Add</div>
//                     </div>
//                 </td>
//                 <td class="text-left">${!isUnknown ? w.customer_name : '<span style="color:#888; font-style:italic;">Unsold Ticket</span>'}</td>
//                 <td>${!isUnknown ? (w.customer_village || "—") : "—"}</td>
//                 <td>${!isUnknown ? (w.customer_phone || "—") : "—"}</td>
//                 <td class="text-left">${w.sub_agent_name}</td>
//                 <td>${w.sub_agent_code}</td>
//                 <td class="text-left">${w.main_agent_name}</td>
//                 <td>${w.main_agent_code}</td>
//                 <td class="text-left">${w.field_master_name}<br/><span class="small-text">${w.field_master_code}</span></td>
//                 <td style="font-weight:bold; font-size:12px;">${isPaid}</td>
//             </tr>
//             `;
//         }).join("");

//         const printContent = `
//             <html>
//             <head>
//                 <title>ફિલ્ડમાસ્ટર મુજબ લાગેલા ઇનામ યાદી</title>
//                 <style>
//                     @page { size: landscape; margin: 8mm; }
//                     body { font-family: Arial, sans-serif; font-size: 11px; margin: 0; padding: 0; color: #000; }
//                     .header-section { text-align: center; margin-bottom: 10px; position: relative; }
//                     .header-section h2 { margin: 4px 0; font-size: 20px; font-weight: bold; }
//                     .header-section h3 { margin: 2px 0; font-size: 16px; text-decoration: underline; }
//                     .header-section h5 { margin: 2px 0; font-size: 12px; font-weight: normal; }
//                     .top-info { position: absolute; right: 0; top: 0; text-align: left; font-size: 11px; font-weight: bold; border: 1px solid #000; padding: 4px 8px; }
//                     .logo { height: 45px; object-fit: contain; margin-bottom: 6px; }
//                     table { width: 100%; border-collapse: collapse; text-align: center; }
//                     th, td { border: 1px solid #000; padding: 5px; vertical-align: middle; }
//                     th { background-color: #f0f0f0; font-weight: bold; font-size: 11px; }
//                     td { font-size: 10px; font-weight: 600; }
//                     .bg-light { background-color: #f9f9f9; }
//                     .text-left { text-align: left; padding-left: 5px; }
//                     .small-text { font-size: 8px; font-weight: normal; color: #555; }
//                     .amount-cell { text-align: right; padding-right: 5px; font-family: monospace; }
//                 </style>
//             </head>
//             <body>
//                 <div class="header-section">
//                     ${thumbnailUrl ? `<img src="${thumbnailUrl}" class="logo" />` : ''}
//                     <h2>ફિલ્ડમાસ્ટર મુજબ લાગેલા ઇનામ યાદી</h2>
//                     <h3>ઓનેસ્ટ ગ્રુપ - સુરેન્દ્રનગર</h3>
//                     <h5>રજીસ્ટર નંબર GUJ-BVN/11648 | ઓફિસ - સુરેન્દ્રનગર<br/>તા. સુરેન્દ્રનગર જી. સુરેન્દ્રનગર, મુ. સુરેન્દ્રનગર</h5>
//                     <div style="background:#000; color:#fff; display:inline-block; padding:3px 20px; font-weight:bold; border-radius:3px; margin-top:5px; font-size:12px;">વિજેતા રજિસ્ટર</div>
//                     <div class="top-info">ડ્રો તારીખ - ${dateStr}</div>
//                 </div>

//                 <table>
//                     <thead>
//                         <tr>
//                             <th style="width:30px;">ક્રમ</th>
//                             <th style="width:60px;">ટિકિટ નંબર</th>
//                             <th style="width:80px;">ઇનામ નામ</th>
//                             <th style="width:80px;">કિંમત</th>
//                             <th style="width:140px;">Chukavel</th>
//                             <th style="width:120px;">સભ્ય નામ</th>
//                             <th style="width:70px;">ગામ</th>
//                             <th style="width:70px;">મોબાઇલ નંબર</th>
//                             <th style="width:80px;">સબ એજન્ટ</th>
//                             <th style="width:50px;">સબ કોડ</th>
//                             <th style="width:90px;">મેઇન એજન્ટ</th>
//                             <th style="width:50px;">મેઇન કોડ</th>
//                             <th style="width:90px;">ફિલ્ડમાસ્ટર</th>
//                             <th style="width:50px;">આવેલ હપ્તા ની વિગત</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                         ${tableRowsHtml}
//                     </tbody>
//                 </table>
//             </body>
//             </html>
//         `;

//         const win = window.open("", "_blank");
//         if (win) {
//             win.document.write(printContent);
//             win.document.close();
//             win.focus();
//             setTimeout(() => { win.print(); win.close(); }, 500);
//         }
//     };

//     /* ================= DELETE FUNCTIONS ================= */
//     const confirmDelete = (id: number) => { setDeleteTargetId(id); setDeleteModal(true); };
//     const handleConfirmedDelete = async () => {
//         if (!deleteTargetId) return;
//         try {
//             setDeleting(true);
//             await api.delete(`/api/admin/winners/${deleteTargetId}`);
//             toast.success(t("delete_success"));
//             setWinners((prev) => prev.filter((s) => s.id !== deleteTargetId));
//             setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
//         } catch { toast.error(t("delete_failed")); }
//         finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); }
//     };

//     const confirmBulkDelete = () => { if (selectedIds.length > 0) setBulkDeleteModal(true); };
//     const handleConfirmedBulkDelete = async () => {
//         try {
//             setBulkDeleting(true);
//             await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/winners/${id}`)));
//             toast.success(t("bulk_delete_success", { count: selectedIds.length }));
//             setWinners((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
//             setSelectedIds([]);
//         } catch { toast.error(t("bulk_delete_failed")); fetchWinners(); }
//         finally { setBulkDeleting(false); setBulkDeleteModal(false); }
//     };

//     return (
//         <div className="page-content" style={{ paddingTop: "110px" }}>
//             <Container fluid>
//                 <Row>
//                     <Col lg={12}>
//                         <Card className="border-0 shadow-sm">
//                             <CardHeader className="border-bottom-0 pt-4">
//                                 <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center">
//                                     <div className="d-flex align-items-center gap-2">
//                                         <h4 className="mb-0 fw-semibold">Winner Register</h4>
//                                         <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
//                                             {t("total")}: {filteredWinners.length}
//                                         </Badge>
//                                     </div>
//                                     <div className="d-flex gap-2 flex-wrap align-items-center">

//                                         {/* DROPDOWN FILTER FOR DRAWS */}
//                                         <Input
//                                             type="select"
//                                             value={drawFilter}
//                                             onChange={(e) => { setDrawFilter(e.target.value); setCurrentPage(1); }}
//                                             style={{ width: "130px", height: "42px", cursor: "pointer" }}
//                                             className="form-select-sm shadow-none border-secondary-subtle"
//                                         >
//                                             <option value="all">All Draws</option>
//                                             {availableDraws.map(draw => (
//                                                 <option key={draw} value={String(draw)}>Draw {draw}</option>
//                                             ))}
//                                         </Input>

//                                         <Link to="/winners/declare">
//                                             <Button color="primary" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
//                                                 <i className="ri-trophy-line me-1"></i> {t("declare_draw_winners")}
//                                             </Button>
//                                         </Link>
//                                         <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
//                                             <i className="ri-file-excel-2-line me-1"></i> {t("excel")}
//                                         </Button>
//                                         <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ fontSize: "15px" }}>
//                                             <i className="ri-printer-line me-1"></i> Print Register
//                                         </Button>
//                                         {selectedIds.length > 0 && (
//                                             <Button color="danger" size="sm" className="px-3 py-2" onClick={confirmBulkDelete} disabled={bulkDeleting} style={{ fontSize: "15px" }}>
//                                                 {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}</> : <><i className="ri-delete-bin-line me-1"></i>{t("delete")} ({selectedIds.length})</>}
//                                             </Button>
//                                         )}
//                                         <Input type="text" placeholder="Search Winner..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} style={{ width: "230px", height: "42px" }} />
//                                     </div>
//                                 </div>
//                             </CardHeader>

//                             {/* DYNAMIC PILL TABS HEADER */}
//                             <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2">
//                                 {filterTabs.map((tab) => {
//                                     const isActive = schemeFilter === tab.id;
//                                     return (
//                                         <button
//                                             key={tab.id}
//                                             type="button"
//                                             onClick={() => { setSchemeFilter(tab.id as any); setDrawFilter("all"); setCurrentPage(1); }}
//                                             className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border ${isActive ? 'btn-success' : 'btn-soft-secondary'}`}
//                                         >
//                                             <i className="ri-layout-grid-line"></i>
//                                             <span className="fw-medium">{tab.label}</span>
//                                             <span className={`badge rounded-pill ${isActive ? 'bg-white text-primary' : 'bg-secondary text-white'}`} style={{ fontSize: "11px" }}>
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
//                                             <Table hover className="align-middle mb-0 text-center" style={{ whiteSpace: "nowrap" }}>
//                                                 <thead className="table-light" style={{ fontSize: "13px" }}>
//                                                     <tr>
//                                                         <th style={{ width: "40px" }}><Input type="checkbox" onChange={toggleSelectAll} checked={selectedIds.length === currentItems.length && currentItems.length > 0} /></th>
//                                                         <th>{t("sr_no")}</th>
//                                                         <th>{t("ticket_no")}</th>
//                                                         <th>{t("prize_name")}</th>
//                                                         <th className="text-end">Amount</th>
//                                                         <th className="text-start ps-3">Customer Info</th>
//                                                         <th className="text-start">Sub Agent</th>
//                                                         <th className="text-start">Main Agent</th>
//                                                         <th className="text-start">Field Master</th>
//                                                         <th>Installments Paid?</th>
//                                                         <th className="text-end pe-4">{t("actions")}</th>
//                                                     </tr>
//                                                 </thead>
//                                                 <tbody>
//                                                     {currentItems.length > 0 ? (
//                                                         currentItems.map((w, index) => {
//                                                             const pAmt = Number(w.prize?.prize_amount || 0);
//                                                             const ded = pAmt * 0.05;
//                                                             const net = pAmt - ded;
//                                                             const isUnknown = !w.customer_name || w.customer_name === 'Unknown Customer';

//                                                             return (
//                                                                 <tr key={w.id}>
//                                                                     <td><Input type="checkbox" checked={selectedIds.includes(w.id)} onChange={() => toggleSelectOne(w.id)} /></td>
//                                                                     <td>{index + indexOfFirst + 1}</td>
//                                                                     <td className="text-danger fw-bold fs-6">{w.ticket_number}</td>
//                                                                     <td className="fw-bold">{w.prize?.prize_name || "—"}</td>

//                                                                     {/* Amount Details */}
//                                                                     <td className="text-end">
//                                                                         <div className="text-body-secondary small">{pAmt}</div>
//                                                                         <div className="text-danger small border-bottom border-secondary-subtle">-{ded}</div>
//                                                                         <div className="fw-bold text-success mt-1">{net}</div>
//                                                                     </td>

//                                                                     {/* Customer Info */}
//                                                                     <td className="text-start ps-3">
//                                                                         {!isUnknown ? (
//                                                                             <>
//                                                                                 <div className="fw-bold text-body">{w.customer_name}</div>
//                                                                                 <div className="text-muted small">Vil: {w.customer_village || "—"}</div>
//                                                                                 <div className="text-muted small">Mob: {w.customer_phone || "—"}</div>
//                                                                             </>
//                                                                         ) : (
//                                                                             <div className="mt-1">
//                                                                                 <Badge color="light" className="text-body-secondary border fw-semibold">
//                                                                                     <i className="ri-error-warning-line align-bottom me-1"></i>
//                                                                                     Unsold Ticket
//                                                                                 </Badge>
//                                                                             </div>
//                                                                         )}
//                                                                     </td>

//                                                                     {/* Sub Agent Info */}
//                                                                     <td className="text-start">
//                                                                         <div className="fw-bold">{w.sub_agent_name}</div>
//                                                                         <div className="text-muted small">Code: {w.sub_agent_code}</div>
//                                                                     </td>

//                                                                     {/* Main Agent Info */}
//                                                                     <td className="text-start">
//                                                                         <div className="fw-bold">{w.main_agent_name}</div>
//                                                                         <div className="text-muted small">Code: {w.main_agent_code}</div>
//                                                                     </td>

//                                                                     {/* Field Master Info */}
//                                                                     <td className="text-start">
//                                                                         <div className="fw-bold">{w.field_master_name}</div>
//                                                                         <div className="text-muted small">Code: {w.field_master_code}</div>
//                                                                     </td>

//                                                                     {/* Inst. Paid? */}
//                                                                     <td>
//                                                                         <Badge color={w.all_installments_paid ? "success" : "danger"} pill style={{ fontSize: "11px", padding: "4px 10px" }}>
//                                                                             {w.all_installments_paid ? "Yes" : "No"}
//                                                                         </Badge>
//                                                                     </td>

//                                                                     <td className="text-end pe-4">
//                                                                         <div className="d-flex justify-content-end gap-2">
//                                                                             <Link
//                                                                                 to={`/winners/declaration-form?id=${w.id}`}
//                                                                                 className="btn btn-soft-success btn-sm fw-bold"
//                                                                             >
//                                                                                 <i className="ri-printer-line me-1"></i> Print Form
//                                                                             </Link>
//                                                                             <Button color="soft-danger" size="sm" className="fw-bold" onClick={() => confirmDelete(w.id)}><i className="ri-delete-bin-line" /></Button>
//                                                                         </div>
//                                                                     </td>
//                                                                 </tr>
//                                                             )
//                                                         })
//                                                     ) : (
//                                                         <tr><td colSpan={11} className="text-center py-4 text-muted">{t("no_winners_found")}.</td></tr>
//                                                     )}
//                                                 </tbody>
//                                             </Table>
//                                         </div>

//                                         {/* ── PAGINATION ── */}
//                                         {totalPages > 1 && (
//                                             <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
//                                                 <div className="text-muted small">
//                                                     {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, filteredWinners.length)}</b> {t("of")} <b>{filteredWinners.length}</b> {t("entries")}
//                                                 </div>
//                                                 <ul className="pagination pagination-md mb-0 gap-2">
//                                                     <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
//                                                         <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>{t("previous")}</button>
//                                                     </li>
//                                                     {(() => {
//                                                         const s = Math.floor((currentPage - 1) / 10) * 10 + 1;
//                                                         const e = Math.min(s + 9, totalPages);
//                                                         return Array.from({ length: e - s + 1 }, (_, i) => {
//                                                             const page = s + i;
//                                                             return (
//                                                                 <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
//                                                                     <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
//                                                                 </li>
//                                                             );
//                                                         });
//                                                     })()}
//                                                     <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
//                                                         <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>{t("next")}</button>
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

//             {/* MODALS */}
//             <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
//                 <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0"><span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span></ModalHeader>
//                 <ModalBody className="text-center pt-2 pb-2">
//                     <h5 className="fw-bold mb-2">{t("delete_ticket_question")}</h5>
//                     <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("cannot_be_undone")}</p>
//                 </ModalBody>
//                 <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
//                     <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px" }}>{deleting ? <Spinner size="sm" /> : t("yes_delete")}</Button>
//                     <Button color="light" onClick={() => setDeleteModal(false)}>{t("close")}</Button>
//                 </ModalFooter>
//             </Modal>

//             <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
//                 <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0"><span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_bulk_delete")}</span></ModalHeader>
//                 <ModalBody className="text-center pt-2 pb-2">
//                     <h5 className="fw-bold mb-2">{t("delete_n_tickets", { count: selectedIds.length })}</h5>
//                 </ModalBody>
//                 <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
//                     <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>{bulkDeleting ? <Spinner size="sm" /> : t("yes_delete_all")}</Button>
//                     <Button color="light" onClick={() => setBulkDeleteModal(false)}>{t("close")}</Button>
//                 </ModalFooter>
//             </Modal>
//         </div>
//     );
// };

// export default WinnerRegister;

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
    Card, CardBody, CardHeader, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import logo from '../../assets/logo/OFFER LOGO.png';

const api = new APIClient();

// Ultra-robust data extractor
const extractData = (res: any): any[] => {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    if (res?.data?.data && Array.isArray(res.data.data)) return res.data.data;
    if (res?.winners && Array.isArray(res.winners)) return res.winners;
    if (res?.data?.winners && Array.isArray(res.data.winners)) return res.data.winners;
    if (res?.prizes && Array.isArray(res.prizes)) return res.prizes;
    if (res?.data?.prizes && Array.isArray(res.data.prizes)) return res.data.prizes;
    if (res?.installments && Array.isArray(res.installments)) return res.installments;
    if (res?.data?.installments && Array.isArray(res.data.installments)) return res.data.installments;
    if (res?.result && Array.isArray(res.result)) return res.result;
    if (res?.data?.result && Array.isArray(res.data.result)) return res.data.result;
    if (res?.list && Array.isArray(res.list)) return res.list;
    if (res?.items && Array.isArray(res.items)) return res.items;
    if (res?.tickets && Array.isArray(res.tickets)) return res.tickets;
    if (res?.data?.tickets && Array.isArray(res.data.tickets)) return res.data.tickets;
    if (res && typeof res === 'object' && res.id) return [res];
    return [];
};

const getPrizeName = (w: any): string => w?.prize?.prize_name || "—";

const WinnerRegister: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [winners, setWinners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    // Filter States
    const [drawFilter, setDrawFilter] = useState<string>("all");
    const [schemeFilter, setSchemeFilter] = useState<string>("");

    // Modal States
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    /* ================= FETCH DATA ================= */
    const fetchWinners = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/winners");
            const data = extractData(res);
            setWinners(data);
        } catch (err) {
            toast.error(t("fetch_failed"));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => { fetchWinners(); }, [fetchWinners]);

    /* ================= DYNAMIC TABS ================= */
    const filterTabs = useMemo(() => {
        const uniqueSchemes = Array.from(
            new Set(winners.map(w => w.scheme?.scheme_name).filter(Boolean))
        ).sort((a: any, b: any) => a.localeCompare(b));

        return uniqueSchemes.map(schemeName => ({
            id: schemeName as string,
            label: schemeName as string,
            count: winners.filter(w =>
                w.scheme?.scheme_name === schemeName &&
                w.customer_name &&
                w.customer_name !== 'Unknown Customer'
            ).length,
            icon: "ri-layout-grid-line"
        }));
    }, [winners]);

    useEffect(() => {
        if (filterTabs.length > 0 && !schemeFilter) {
            setSchemeFilter(filterTabs[0].id);
        }
    }, [filterTabs, schemeFilter]);

    /* ================= DYNAMIC DRAW NUMBERS ================= */
    const availableDraws = useMemo(() => {
        let filteredForDraws = winners;
        if (schemeFilter) {
            filteredForDraws = filteredForDraws.filter(w => w.scheme?.scheme_name === schemeFilter);
        }
        const draws = new Set(filteredForDraws.map(w => w.installment?.installment_number).filter(Boolean));
        return Array.from(draws).sort((a: any, b: any) => Number(a) - Number(b));
    }, [winners, schemeFilter]);

    /* ================= FILTER & SEARCH LOGIC ================= */
    const filteredWinners = useMemo(() => {
        let filtered = winners.filter(w => w.customer_name && w.customer_name !== 'Unknown Customer');

        if (schemeFilter) {
            filtered = filtered.filter(w => w.scheme?.scheme_name === schemeFilter);
        }
        if (drawFilter !== "all") {
            filtered = filtered.filter(w => String(w.installment?.installment_number) === drawFilter);
        }

        if (search) {
            const lower = search.toLowerCase().trim();
            filtered = filtered.filter(w => {
                return (
                    w.ticket_number?.toLowerCase().includes(lower) ||
                    getPrizeName(w).toLowerCase().includes(lower) ||
                    w.scheme?.scheme_name?.toLowerCase().includes(lower) ||
                    w.customer_name?.toLowerCase().includes(lower) ||
                    w.customer_phone?.toLowerCase().includes(lower) ||
                    w.sub_agent_name?.toLowerCase().includes(lower)
                );
            });
        }

        // ✅ Sort: Big Prize → Small Prize
        return [...filtered].sort((a, b) => {
            const amtA = Number(a.prize?.prize_amount || 0);
            const amtB = Number(b.prize?.prize_amount || 0);
            return amtB - amtA;
        });
    }, [winners, search, schemeFilter, drawFilter]);
    /* ================= PAGINATION ================= */
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredWinners.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredWinners.length / itemsPerPage);

    /* ================= CHECKBOXES ================= */
    const toggleSelectAll = (e: any) =>
        setSelectedIds(e.target.checked ? currentItems.map((s) => s.id) : []);
    const toggleSelectOne = (id: number) =>
        setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

    /* ================= GET HEADER INFO (FIXED) ================= */
    // ✅ FIX: Pull draw number and gift round from the actual installment data,
    //         not just from the UI filter string. When "All Draws" is selected,
    //         we fall back to the first winner's installment data.
    const getHeaderInfo = () => {
        const firstWinner = filteredWinners[0];

        // ✅ Scheme name from actual winner data (not draw filter)
        const schemeName =
            firstWinner?.scheme?.scheme_name ||
            schemeFilter ||
            "—";

        // ✅ Gift Round = installment_number from actual winner data
        let giftRound = "—";
        if (drawFilter !== "all") {
            giftRound = firstWinner?.installment?.installment_number
                ? String(firstWinner.installment.installment_number)
                : drawFilter;
        } else if (firstWinner?.installment?.installment_number) {
            giftRound = String(firstWinner.installment.installment_number);
        }

        // Draw date: prefer prize draw_date, then installment draw_date
        const drawDate =
            firstWinner?.prize?.draw_date ||
            firstWinner?.installment?.draw_date ||
            new Date().toISOString().split("T")[0];

        return { drawDate, schemeName, giftRound };
    };

    /* ================= SAVE NOTE ================= */
    const handleNoteBlur = async (id: number, noteValue: string) => {
        try {
            await api.put(`/api/admin/winners/${id}/note`, { note: noteValue });
            setWinners((prev) =>
                prev.map((w) => (w.id === id ? { ...w, note: noteValue } : w))
            );
            toast.success("Note saved");
        } catch {
            toast.error("Failed to save note");
        }
    };

    /* ================= EXPORT TO EXCEL ================= */
    const exportToExcel = () => {
        const exportData = filteredWinners.map((w, index) => {
            const pAmt = Number(w.prize?.prize_amount || 0);
            const ded = pAmt * 0.05;
            const net = pAmt - ded;

            return {
                "No.": index + 1,
                "Ticket No": w.ticket_number,
                "Prize Name": w.prize?.prize_name || "—",
                "Gross Amount": pAmt,
                "Deduction (5%)": ded,
                "Net Amount": net,
                "Customer Name": w.customer_name,
                "Village": w.customer_village || "—",
                "Phone": w.customer_phone || "—",
                "Sub Agent": `${w.sub_agent_name} (${w.sub_agent_code})`,
                "Main Agent": `${w.main_agent_name} (${w.main_agent_code})`,
                "Field Master": `${w.field_master_name} (${w.field_master_code})`,
                "Note": w.note || "",
                "All Installments Paid?": w.all_installments_paid ? "Yes" : "No"
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Winner_Register");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), "Winner_Register_Export.xlsx");
        toast.success(t("excel_exported"));
    };

    /* ================= PRINT HTML (FIXED HEADER) ================= */
    const handlePrint = () => {
        const { drawDate, schemeName, giftRound } = getHeaderInfo();

        const dateStr = drawDate && drawDate !== "-"
            ? new Date(drawDate).toLocaleDateString("en-IN", {
                day: '2-digit', month: '2-digit', year: 'numeric'
            })
            : "—";

        const tableRowsHtml = filteredWinners.map((w, index) => {
            const pAmt = Number(w.prize?.prize_amount || 0);
            const ded = pAmt * 0.05;
            const net = pAmt - ded;
            const isPaid = w.all_installments_paid ? "Yes" : "No";

            return `
            <tr>
                <td>${index + 1}</td>
                <td style="font-weight:bold; font-size:13px;">${w.ticket_number}</td>
                <td>${w.prize?.prize_name || "—"}</td>
                <td class="amount-cell">
                    <div>${pAmt}</div>
                    <div style="border-bottom:1px solid #000;">-${ded}</div>
                   <div style="font-weight:bold; font-size:12px;">${net}</div>
                </td>
                <td class="text-left">${w.customer_name}</td>
                <td>${w.customer_village || "—"}</td>
                <td>${w.customer_phone || "—"}</td>
                <td class="text-left">${w.sub_agent_name}</td>
                <td>${w.sub_agent_code}</td>
                <td class="text-left">${w.main_agent_name}</td>
                <td>${w.main_agent_code}</td>
                <td class="text-left">${w.field_master_name}<br/><span class="small-text">${w.field_master_code}</span></td>
                <td style="font-weight:bold; font-size:13px;">${isPaid}</td>
            </tr>
            `;
        }).join("");
        const totalGross = filteredWinners.reduce((sum, w) => sum + Number(w.prize?.prize_amount || 0), 0);
        const totalDed = totalGross * 0.05;
        const totalNet = totalGross - totalDed;

        const totalRowHtml = `
    <tr style="font-weight:bold; background:#f0f0f0;">
        <td colspan="3" style="text-align:right; font-size:13px;">Total</td>
        <td class="amount-cell">
            <div>${totalGross}</div>
            <div style="border-bottom:1px solid #000;">-${totalDed}</div>
            <div style="font-weight:bold; font-size:12px;">${totalNet}</div>
        </td>
        <td colspan="8"></td>
    </tr>
`;

        // ✅ FIX: Completely redesigned print header with proper positioning.
        //   - Logo centered at top
        //   - "Result" badge below logo
        //   - Draw info in Gujarati script centered below badge
        //   - Date shown at top-right corner absolutely positioned
        const printContent = `
            <html>
            <head>
                <title>Result Register</title>
                <style>
                    @page { size: landscape; margin: 8mm; }
                    body { font-family: Arial, sans-serif; font-size: 13px; margin: 0; padding: 0; color: #000; }

                    /* ── HEADER ── */
                    .print-header {
                        position: relative;
                        text-align: center;
                        padding-bottom: 10px;
                        margin-bottom: 10px;
                        border-bottom: 2px solid #000;
                    }



                    /* Logo */
                    .print-logo {
                        height: 72px;
                        object-fit: contain;
                        display: block;
                        margin: 0 auto 6px;
                    }

                    /* Result badge */
                    .result-badge {
                        display: inline-block;
                        background: #000;
                        color: #fff;
                        padding: 3px 28px;
                        font-weight: bold;
                        border-radius: 3px;
                        font-size: 14px;
                        letter-spacing: 1px;
                        margin-bottom: 6px;
                    }

                    /* Gujarati draw info */
                    .draw-info-guj {
                        font-family: 'Shruti', 'Noto Sans Gujarati', Arial, sans-serif;
                        color: #000;
                        font-weight: bold;
                        font-size: 18px;
                        margin-top: 6px;
                        letter-spacing: 0.5px;
                    }

                    /* ── TABLE ── */
                    table { width: 100%; border-collapse: collapse; text-align: center; margin-top: 6px; }
               th, td { border: 1px solid #000; padding: 5px; vertical-align: middle; }
th { background-color: #f0f0f0; font-weight: bold; font-size: 12px; }
td { font-size: 11px; font-weight: 600; }
.text-left { text-align: left; padding-left: 5px; }
.small-text { font-size: 9px; font-weight: normal; color: #555; }
                    .amount-cell { text-align: right; padding-right: 5px; font-family: monospace; }
                </style>
            </head>
            <body>
                <div class="print-header">

                    <!-- Centered logo -->
                    <img src="${logo}" class="print-logo" alt="Offer Logo" />

                    <!-- Result label -->
                    <div>
                        <span class="result-badge">Result</span>
                    </div>

                    <!-- ✅ Offer = Scheme Name | Gift Round = installment_number -->
                    <div class="draw-info-guj">
                        ઓફર - ${schemeName} &nbsp;&nbsp;|&nbsp;&nbsp; ગીફ્ટ રાઉન્ડ - ${giftRound}
                    </div>

                </div>

                <table>
                    <thead>
                        <tr>
                            <th style="width:30px;">ક્રમ</th>
                            <th style="width:60px;">ટિકિટ નંબર</th>
                            <th style="width:80px;">ઇનામ નામ</th>
                            <th style="width:80px;">કિંમત</th>
                            <th style="width:120px;">સભ્ય નામ</th>
                            <th style="width:70px;">ગામ</th>
                            <th style="width:70px;">મોબાઇલ નંબર</th>
                            <th style="width:80px;">સબ એજન્ટ</th>
                            <th style="width:50px;">સબ કોડ</th>
                            <th style="width:90px;">મેઇન એજન્ટ</th>
                            <th style="width:50px;">મેઇન કોડ</th>
                            <th style="width:90px;">ફિલ્ડમાસ્ટર</th>
                            <th style="width:50px;">આવેલ હપ્તા ની વિગત</th>
                        </tr>
                    </thead>
                    <tbody>
                         ${tableRowsHtml}${totalRowHtml}
                    </tbody>
                </table>
            </body>
            </html>
        `;

        const win = window.open("", "_blank");
        if (win) {
            win.document.write(printContent);
            win.document.close();
            win.focus();
            setTimeout(() => { win.print(); win.close(); }, 500);
        }
    };

    /* ================= DELETE FUNCTIONS ================= */
    const confirmDelete = (id: number) => { setDeleteTargetId(id); setDeleteModal(true); };
    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/winners/${deleteTargetId}`);
            toast.success(t("delete_success"));
            setWinners((prev) => prev.filter((s) => s.id !== deleteTargetId));
            setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
        } catch { toast.error(t("delete_failed")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); }
    };

    const confirmBulkDelete = () => { if (selectedIds.length > 0) setBulkDeleteModal(true); };
    const handleConfirmedBulkDelete = async () => {
        try {
            setBulkDeleting(true);
            await Promise.all(selectedIds.map((id) => api.delete(`/api/admin/winners/${id}`)));
            toast.success(t("bulk_delete_success", { count: selectedIds.length }));
            setWinners((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
            setSelectedIds([]);
        } catch { toast.error(t("bulk_delete_failed")); fetchWinners(); }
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
                                        <h4 className="mb-0 fw-semibold">Winner Register</h4>
                                        <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {filteredWinners.length}
                                        </Badge>
                                    </div>
                                    <div className="d-flex gap-2 flex-wrap align-items-center">

                                        {/* DROPDOWN FILTER FOR DRAWS */}
                                        <Input
                                            type="select"
                                            value={drawFilter}
                                            onChange={(e) => { setDrawFilter(e.target.value); setCurrentPage(1); }}
                                            style={{ width: "130px", height: "42px", cursor: "pointer" }}
                                            className="form-select-sm shadow-none border-secondary-subtle"
                                        >
                                            <option value="all">All Draws</option>
                                            {availableDraws.map(draw => (
                                                <option key={draw} value={String(draw)}>Draw {draw}</option>
                                            ))}
                                        </Input>

                                        <Link to="/winners/declare">
                                            <Button color="primary" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
                                                <i className="ri-trophy-line me-1"></i> {t("declare_draw_winners")}
                                            </Button>
                                        </Link>
                                        <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-excel-2-line me-1"></i> {t("excel")}
                                        </Button>
                                        <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ fontSize: "15px" }}>
                                            <i className="ri-printer-line me-1"></i> Print Result
                                        </Button>
                                        {selectedIds.length > 0 && (
                                            <Button color="danger" size="sm" className="px-3 py-2" onClick={confirmBulkDelete} disabled={bulkDeleting} style={{ fontSize: "15px" }}>
                                                {bulkDeleting
                                                    ? <><Spinner size="sm" className="me-1" />{t("deleting")}</>
                                                    : <><i className="ri-delete-bin-line me-1"></i>{t("delete")} ({selectedIds.length})</>
                                                }
                                            </Button>
                                        )}
                                        <Input
                                            type="text"
                                            placeholder="Search Winner..."
                                            value={search}
                                            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                                            style={{ width: "230px", height: "42px" }}
                                        />
                                    </div>
                                </div>
                            </CardHeader>

                            {/* DYNAMIC PILL TABS HEADER */}
                            <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2">
                                {filterTabs.map((tab) => {
                                    const isActive = schemeFilter === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => { setSchemeFilter(tab.id as any); setDrawFilter("all"); setCurrentPage(1); }}
                                            className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border ${isActive ? 'btn-success' : 'btn-soft-secondary'}`}
                                        >
                                            <i className="ri-layout-grid-line"></i>
                                            <span className="fw-medium">{tab.label}</span>
                                            <span
                                                className={`badge rounded-pill ${isActive ? 'bg-white text-primary' : 'bg-secondary text-white'}`}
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
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="align-middle mb-0 text-center" style={{ whiteSpace: "nowrap" }}>
                                                <thead className="table-light" style={{ fontSize: "13px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}>
                                                            <Input
                                                                type="checkbox"
                                                                onChange={toggleSelectAll}
                                                                checked={selectedIds.length === currentItems.length && currentItems.length > 0}
                                                            />
                                                        </th>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("ticket_no")}</th>
                                                        <th>{t("prize_name")}</th>
                                                        <th className="text-end">Amount</th>
                                                        <th className="text-start ps-3">Customer Info</th>
                                                        <th className="text-start">Sub Agent</th>
                                                        <th className="text-start">Main Agent</th>
                                                        <th className="text-start">Field Master</th>
                                                        <th className="text-start">Note</th>
                                                        <th>Installments Paid?</th>
                                                        <th className="text-end pe-4">{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? (
                                                        currentItems.map((w, index) => {
                                                            const pAmt = Number(w.prize?.prize_amount || 0);
                                                            const ded = pAmt * 0.05;
                                                            const net = pAmt - ded;

                                                            return (
                                                                <tr key={w.id}>
                                                                    <td>
                                                                        <Input
                                                                            type="checkbox"
                                                                            checked={selectedIds.includes(w.id)}
                                                                            onChange={() => toggleSelectOne(w.id)}
                                                                        />
                                                                    </td>
                                                                    <td>{index + indexOfFirst + 1}</td>
                                                                    <td className="text-danger fw-bold fs-6">{w.ticket_number}</td>
                                                                    <td className="fw-bold">{w.prize?.prize_name || "—"}</td>

                                                                    {/* Amount Details */}
                                                                    <td className="text-end">
                                                                        <div className="text-body-secondary small">{pAmt}</div>
                                                                        <div className="text-danger small border-bottom border-secondary-subtle">-{ded}</div>
                                                                        <div className="fw-bold text-success mt-1">{net}</div>
                                                                    </td>

                                                                    {/* Customer Info */}
                                                                    <td className="text-start ps-3">
                                                                        <div className="fw-bold text-body">{w.customer_name}</div>
                                                                        <div className="text-muted small">Vil: {w.customer_village || "—"}</div>
                                                                        <div className="text-muted small">Mob: {w.customer_phone || "—"}</div>
                                                                    </td>

                                                                    {/* Sub Agent Info */}
                                                                    <td className="text-start">
                                                                        <div className="fw-bold">{w.sub_agent_name}</div>
                                                                        <div className="text-muted small">Code: {w.sub_agent_code}</div>
                                                                    </td>

                                                                    {/* Main Agent Info */}
                                                                    <td className="text-start">
                                                                        <div className="fw-bold">{w.main_agent_name}</div>
                                                                        <div className="text-muted small">Code: {w.main_agent_code}</div>
                                                                    </td>

                                                                    {/* Field Master Info */}
                                                                    <td className="text-start">
                                                                        <div className="fw-bold">{w.field_master_name}</div>
                                                                        <div className="text-muted small">Code: {w.field_master_code}</div>
                                                                    </td>

                                                                    {/* Note */}
                                                                    <td>
                                                                        <Input 
                                                                            type="textarea"
                                                                            rows={2}
                                                                            placeholder="Add note..."
                                                                            defaultValue={w.note || ""}
                                                                            onBlur={(e) => {
                                                                                if (e.target.value !== (w.note || "")) {
                                                                                    handleNoteBlur(w.id, e.target.value);
                                                                                }
                                                                            }}
                                                                            style={{ minWidth: "120px", fontSize: "12px", padding: "4px" }}
                                                                        />
                                                                    </td>

                                                                    {/* Inst. Paid? */}
                                                                    <td>
                                                                        <Badge
                                                                            color={w.all_installments_paid ? "success" : "danger"}
                                                                            pill
                                                                            style={{ fontSize: "11px", padding: "4px 10px" }}
                                                                        >
                                                                            {w.all_installments_paid ? "Yes" : "No"}
                                                                        </Badge>
                                                                    </td>

                                                                    <td className="text-end pe-4">
                                                                        <div className="d-flex justify-content-end gap-2">
                                                                            <Link
                                                                                to={`/winners/declaration-form?id=${w.id}`}
                                                                                className="btn btn-soft-success btn-sm fw-bold"
                                                                            >
                                                                                <i className="ri-printer-line me-1"></i> Print Form
                                                                            </Link>
                                                                            <Button
                                                                                color="soft-danger"
                                                                                size="sm"
                                                                                className="fw-bold"
                                                                                onClick={() => confirmDelete(w.id)}
                                                                            >
                                                                                <i className="ri-delete-bin-line" />
                                                                            </Button>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })
                                                    ) : (
                                                        <tr>
                                                            <td colSpan={11} className="text-center py-4 text-muted">
                                                                {t("no_winners_found")}.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {/* ── PAGINATION ── */}
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, filteredWinners.length)}</b> {t("of")} <b>{filteredWinners.length}</b> {t("entries")}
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

            {/* ── MODALS ── */}
            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold">
                        <i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}
                    </span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <h5 className="fw-bold mb-2">{t("delete_ticket_question")}</h5>
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>{t("cannot_be_undone")}</p>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={deleting} onClick={handleConfirmedDelete} style={{ minWidth: "110px" }}>
                        {deleting ? <Spinner size="sm" /> : t("yes_delete")}
                    </Button>
                    <Button color="light" onClick={() => setDeleteModal(false)}>{t("close")}</Button>
                </ModalFooter>
            </Modal>

            <Modal isOpen={bulkDeleteModal} toggle={() => setBulkDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setBulkDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold">
                        <i className="ri-error-warning-line me-2"></i>{t("confirm_bulk_delete")}
                    </span>
                </ModalHeader>
                <ModalBody className="text-center pt-2 pb-2">
                    <h5 className="fw-bold mb-2">{t("delete_n_tickets", { count: selectedIds.length })}</h5>
                </ModalBody>
                <ModalFooter className="justify-content-center border-0 pt-2 pb-4 gap-2">
                    <Button color="danger" disabled={bulkDeleting} onClick={handleConfirmedBulkDelete} style={{ minWidth: "130px" }}>
                        {bulkDeleting ? <Spinner size="sm" /> : t("yes_delete_all")}
                    </Button>
                    <Button color="light" onClick={() => setBulkDeleteModal(false)}>{t("close")}</Button>
                </ModalFooter>
            </Modal>
        </div>
    );
};

export default WinnerRegister;
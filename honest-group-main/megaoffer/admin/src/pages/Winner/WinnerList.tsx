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
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import logo from '../../assets/logo/Sn foodmall.png';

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

// // Safely extract prize name
// const getPrizeName = (w: any): string => {
//     return w?.prize?.prize_name || "-";
// };

// const WinnerList: React.FC = () => {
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

//     /* ================= FILTER, SEARCH & SORT LOGIC ================= */
//     const filteredWinners = useMemo(() => {
//         let filtered = winners;
//         if (schemeFilter) {
//             filtered = filtered.filter(w => w.scheme?.scheme_name === schemeFilter);
//         }
//         if (drawFilter !== "all") {
//             filtered = filtered.filter(w => String(w.installment?.installment_number) === drawFilter);
//         }
//         if (search) {
//             const lower = search.toLowerCase().trim();
//             filtered = filtered.filter(w => {
//                 return (
//                     w.ticket_number?.toLowerCase().includes(lower) ||
//                     getPrizeName(w).toLowerCase().includes(lower) ||
//                     w.scheme?.scheme_name?.toLowerCase().includes(lower) ||
//                     w.prize?.prize_number?.toLowerCase().includes(lower)
//                 );
//             });
//         }

//         // ✅ Ensure Oldest/First-added Rewards appear FIRST.
//         // return [...filtered].sort((a, b) => {
//         //     const prizeNumA = Number(a.prize?.prize_number);
//         //     const prizeNumB = Number(b.prize?.prize_number);

//         //     if (!isNaN(prizeNumA) && !isNaN(prizeNumB) && prizeNumA !== prizeNumB) {
//         //         return prizeNumA - prizeNumB;
//         //     }

//         //     const idA = a.prize?.id || a.prize_id || a.id;
//         //     const idB = b.prize?.id || b.prize_id || b.id;
//         //     return idA - idB;
//         // });

//         return [...filtered].sort((a, b) => {
//             const prizeNumA = Number(a.prize?.prize_number);
//             const prizeNumB = Number(b.prize?.prize_number);

//             if (!isNaN(prizeNumA) && !isNaN(prizeNumB) && prizeNumA !== prizeNumB) {
//                 return prizeNumA - prizeNumB;
//             }

//             // Same prize number? Sort by winner id ascending (oldest first)
//             return (a.id || 0) - (b.id || 0);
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

//     /* ================= HEADER INFO ================= */
//     const getHeaderInfo = () => {
//         const first = filteredWinners[0];

//         const schemeName =
//             first?.scheme?.scheme_name || "";

//         const drawDate =
//             first?.prize?.draw_date ||
//             first?.installment?.draw_date ||
//             "-";

//         let thumbnailUrl = first?.scheme?.image_url || "";

//         if (thumbnailUrl && !thumbnailUrl.startsWith("http")) {
//             thumbnailUrl = `${process.env.REACT_APP_API_URL || ""}/storage/${thumbnailUrl}`;
//         }

//         const roundDisplay =
//             drawFilter !== "all"
//                 ? drawFilter
//                 : first?.installment?.installment_number || "-";

//         return {
//             schemeName,
//             drawDate,
//             thumbnailUrl,
//             roundDisplay
//         };
//     };

//     /* ================= 3-COLUMN DATA CHUNKER ================= */
//     const generateThreeColumnData = () => {
//         const items = filteredWinners;
//         const totalRows = Math.ceil(items.length / 3);
//         const rows = [];

//         for (let i = 0; i < totalRows; i++) {
//             const idx1 = i;
//             const idx2 = i + totalRows;
//             const idx3 = i + 2 * totalRows;

//             const makeCell = (idx: number) => {
//                 if (idx < items.length) {
//                     const w = items[idx];
//                     return { sr: String(idx + 1), ticket: w.ticket_number, prize: getPrizeName(w) };
//                 }
//                 return { sr: "", ticket: "", prize: "" };
//             };

//             rows.push({ col1: makeCell(idx1), col2: makeCell(idx2), col3: makeCell(idx3) });
//         }
//         return rows;
//     };

//     /* ================= EXPORT TO EXCEL ================= */
//     const exportToExcel = () => {
//         const exportData = filteredWinners.map((w, index) => ({
//             "No.": index + 1,
//             [t("scheme_name")]: w.scheme?.scheme_name || "-",
//             [t("inst_no")]: w.installment?.installment_number || "-",
//             [t("prize_name")]: w.prize?.prize_name || "-",
//             [t("draw_date")]: w.prize?.draw_date || w.installment?.draw_date || "-",
//             [t("ticket_no")]: w.ticket_number
//         }));
//         const worksheet = XLSX.utils.json_to_sheet(exportData);
//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "Winners");
//         const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
//         saveAs(new Blob([excelBuffer]), "Winner_List.xlsx");
//         toast.success(t("excel_exported"));
//     };

//     /* ================= PRINT HTML ================= */
//     // Simple print handler for current page
//     /* ================= PRINT HTML ================= */
//     /* ================= PRINT HTML ================= */
//     const handlePrint = () => {
//         const { drawDate, thumbnailUrl, roundDisplay, schemeName } = getHeaderInfo();
//         const rowData = generateThreeColumnData();
//         const targetLogo = thumbnailUrl || logo;

//         const printContent = `
//             <!DOCTYPE html>
//             <html><head><title>${t("winner_list_title")}</title>
//             <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
//             <style>
//                 @page { margin: 0; size: portrait; }
//                 * { box-sizing: border-box; margin: 0; padding: 0; }
//                 body { font-family: 'Noto Sans Gujarati', Arial, sans-serif; font-size: 13px; padding: 20px; position: relative; overflow: hidden; }

//                 /* --- WATERMARK CSS --- */
//                 .watermark-center { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 0; pointer-events: none; text-align: center; }
//                 .watermark-center img { width: 450px; opacity: 0.07; mix-blend-mode: multiply; display: block; }

//                 .watermark-lines { position: fixed; top: -30%; left: -20%; width: 140%; height: 160%; z-index: 0; pointer-events: none; overflow: hidden; transform: rotate(-28deg); }
//                 .wm-line { display: flex; gap: 0; padding: 7px 0; white-space: nowrap; }
//                 .wm-line span { font-size: 9.5px; font-weight: 800; letter-spacing: 2.5px; color: #000; opacity: 0.042; text-transform: uppercase; font-family: Arial, sans-serif; }

//                 .content-wrapper { position: relative; z-index: 1; } /* Ensure content is above watermark */

//                 p { margin: 3px 0; }
//                 .bold { font-weight: bold; }

//                 /* Bordered Header Box Styles */
//                 .header-box { display: flex; width: 100%; border: 1px solid #000; margin-bottom: 8px; min-height: 90px; background: transparent; }
//                 .header-box > div { padding: 8px; text-align: center; }
//                 .box-left { width: 18%; border-right: 1px solid #000; display: flex; flex-direction: column; justify-content: center; }
//                 .box-mid { width: 64%; border-right: 1px solid #000; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 8px; }
//                 .box-right { width: 18%; display: flex; flex-direction: column; justify-content: center; }

//                 .logo { height: 50px; width: auto; object-fit: contain; display: block; margin-bottom: 6px; }
//                 .draw-num { font-size: 24px; font-weight: bold; margin-top: 5px; }
//                 .sub-text { font-size: 13px; margin: 0; }
//                 .winner-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-top: 4px; }
//                 .website { text-align: center; font-size: 12px; margin-bottom: 12px; }

//                 /* Table Styles */
//                 table { width: 100%; border-collapse: collapse; background: transparent; }
//                 th { background: rgba(243, 244, 246, 0.8); padding: 4px; text-align: center; border: 1px solid #ddd; font-size: 10px; }
//                 td { padding: 4px; border: 1px solid #ddd; font-size: 10px; text-align: center; }
//                 .text-left { text-align: left; }
//                 tr:nth-child(even) { background: rgba(249, 250, 251, 0.6); }
//                 .ticket { font-weight: bold; color: #d9534f; }
//             </style></head><body>

//             <!-- Watermark Images & Lines -->
//             <div class="watermark-center">
//                 <img src="${targetLogo}" alt="Watermark" onerror="this.style.display='none'"/>
//             </div>
//             <div class="watermark-lines">
//             ${Array(55).fill(0).map(() =>
//             `<div class="wm-line">${Array(10).fill('<span>SN HIGHWAY FOOD MALL &nbsp;✦&nbsp; REAL TASTE IS BEST &nbsp;✦&nbsp; </span>').join('')}</div>`
//         ).join('\n')}
//             </div>

//             <!-- Foreground Content -->
//             <div class="content-wrapper">
//                 <div class="header-box">
//                     <div class="box-left">
//                         <div class="sub-text">ગીફ્ટ રાઉન્ડ :-</div>
//                         <div class="draw-num">${roundDisplay}</div>
//                     </div>
//                     <div class="box-mid">
//                         <img src="${targetLogo}" class="logo" />
//                         <div class="sub-text" style="font-weight:bold; font-size:15px;">
//                             ઓફર : ${schemeName}
//                         </div>
//                         <div class="winner-title">વિજેતા યાદી</div>
//                     </div>
//                     <div class="box-right">
//                         <div class="sub-text">તારીખ :-</div>
//                         <div class="sub-text bold" style="margin-top: 5px; font-size: 16px;">${drawDate}</div>
//                     </div>
//                 </div>
//                 <div class="website">ઓનલાઈન જોવા માટે www.megaoffer.snhighwayfoodmall.in</div>

//                 <table>
//                     <thead>
//                         <tr>
//                             <th>Sr.</th><th>Ticket No.</th><th class="text-left">Prize Details</th>
//                             <th>Sr.</th><th>Ticket No.</th><th class="text-left">Prize Details</th>
//                             <th>Sr.</th><th>Ticket No.</th><th class="text-left">Prize Details</th>
//                         </tr>
//                     </thead>
//                     <tbody>
//                     ${rowData.map((r) => `
//                         <tr>
//                             <td>${r.col1.sr}</td><td class="ticket">${r.col1.ticket}</td><td class="text-left">${r.col1.prize}</td>
//                             <td>${r.col2.sr}</td><td class="ticket">${r.col2.ticket}</td><td class="text-left">${r.col2.prize}</td>
//                             <td>${r.col3.sr}</td><td class="ticket">${r.col3.ticket}</td><td class="text-left">${r.col3.prize}</td>
//                         </tr>
//                     `).join("")}
//                     </tbody>
//                 </table>
//             </div>
//             </body></html>`;

//         const win = window.open("", "_blank");
//         if (win) {
//             win.document.write(printContent);
//             win.document.close();
//             win.focus();
//             setTimeout(() => { win.print(); win.close(); }, 600);
//         }
//     };


//     /* ================= EXPORT TO PDF ================= */
//     const exportToPDF = async () => {
//         const toastId = toast.loading("Preparing PDF Document... Please wait.");
//         const doc = new jsPDF();
//         let fontName = "helvetica";
//         let fontLoaded = false;

//         try {
//             const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
//             const fontRes = await fetch(fontUrl);

//             if (fontRes.ok) {
//                 const buffer = await fontRes.arrayBuffer();
//                 const bytes = new Uint8Array(buffer);
//                 let binary = '';
//                 for (let i = 0; i < bytes.byteLength; i++) {
//                     binary += String.fromCharCode(bytes[i]);
//                 }
//                 const base64Font = window.btoa(binary);
//                 doc.addFileToVFS("GujaratiFont.ttf", base64Font);
//                 doc.addFont("GujaratiFont.ttf", "GujaratiFont", "normal");
//                 fontName = "GujaratiFont";
//                 fontLoaded = true;
//             }
//         } catch (e) {
//             console.warn("Could not load Gujarati Font.", e);
//         }

//         try {
//             const { schemeName, drawDate, thumbnailUrl, roundDisplay } = getHeaderInfo();
//             const logoToFetch = thumbnailUrl || logo;

//             // --- 1. FETCH NORMAL LOGO (For Header Box) ---
//             let normalLogoBase64 = null;
//             try {
//                 normalLogoBase64 = await fetch(logoToFetch)
//                     .then(res => res.blob())
//                     .then(blob => new Promise<string>((resolve, reject) => {
//                         const reader = new FileReader();
//                         reader.onloadend = () => resolve(reader.result as string);
//                         reader.onerror = reject;
//                         reader.readAsDataURL(blob);
//                     }));
//             } catch (err) {
//                 console.warn("Could not load normal logo for PDF", err);
//             }

//             // --- 2. CREATE FULL-PAGE WATERMARK VIA CANVAS ---
//             let fullWatermarkBase64 = null;
//             try {
//                 fullWatermarkBase64 = await new Promise<string | null>((resolve) => {
//                     const canvas = document.createElement("canvas");
//                     const canvasWidth = 1190;
//                     const canvasHeight = 1684;
//                     canvas.width = canvasWidth;
//                     canvas.height = canvasHeight;
//                     const ctx = canvas.getContext("2d");

//                     if (ctx) {
//                         // --- Draw Diagonal Lines ---
//                         ctx.globalAlpha = 0.042;
//                         ctx.font = "bold 19px Arial";
//                         ctx.fillStyle = "#000000";
//                         ctx.textBaseline = "middle";

//                         const textChunk = "SN HIGHWAY FOOD MALL  ✦  REAL TASTE IS BEST  ✦  ";
//                         const longText = Array(20).fill(textChunk).join("");

//                         ctx.save();
//                         ctx.translate(canvasWidth / 2, canvasHeight / 2);
//                         ctx.rotate(-28 * Math.PI / 180);

//                         for (let y = -canvasHeight; y < canvasHeight; y += 45) {
//                             ctx.fillText(longText, -canvasWidth * 1.5, y);
//                         }
//                         ctx.restore();

//                         // --- Draw Centered Logo ---
//                         const drawLogoAndResolve = (imgObj: HTMLImageElement | null) => {
//                             if (imgObj) {
//                                 ctx.globalAlpha = 0.07;
//                                 const wmWidth = 450;
//                                 const wmHeight = 450;
//                                 const aspect = imgObj.width / imgObj.height;
//                                 const finalW = aspect > 1 ? wmWidth : wmHeight * aspect;
//                                 const finalH = aspect > 1 ? wmWidth / aspect : wmHeight;

//                                 ctx.drawImage(imgObj, (canvasWidth - finalW) / 2, (canvasHeight - finalH) / 2, finalW, finalH);
//                             }
//                             resolve(canvas.toDataURL("image/png"));
//                         };

//                         const img = new Image();
//                         img.crossOrigin = "Anonymous";
//                         img.onload = () => drawLogoAndResolve(img);
//                         img.onerror = () => drawLogoAndResolve(null);
//                         img.src = logoToFetch;
//                     } else {
//                         resolve(null);
//                     }
//                 });
//             } catch (err) {
//                 console.warn("Could not create canvas watermark", err);
//             }

//             // --- 3. DRAW FULL PAGE WATERMARK ---
//             if (fullWatermarkBase64) {
//                 doc.addImage(fullWatermarkBase64, "PNG", 0, 0, 210, 297);
//             }

//             // --- HEADER BOX DRAWING ---
//             const startX = 10;
//             const startY = 10;
//             const boxH = 55;
//             const leftW = 35;
//             const midW = 120;
//             const rightW = 35;

//             doc.setDrawColor(0);
//             doc.setLineWidth(0.3);
//             doc.rect(startX, startY, leftW, boxH);
//             doc.rect(startX + leftW, startY, midW, boxH);
//             doc.rect(startX + leftW + midW, startY, rightW, boxH);

//             // --- LEFT CONTENT ---
//             doc.setFont(fontName, "normal");
//             doc.setFontSize(11);
//             doc.text(fontLoaded ? "ગીફ્ટ રાઉન્ડ :-" : "Gift Round :-", startX + leftW / 2, startY + 24, { align: "center" });
//             doc.setFont("helvetica", "bold");
//             doc.setFontSize(18);
//             doc.text(String(roundDisplay || "-"), startX + leftW / 2, startY + 34, { align: "center" });

//             // --- MIDDLE CONTENT (TOP LOGO + ADDRESS) ---
//             if (normalLogoBase64) {
//                 const logoW = 28;
//                 const logoH = 24;
//                 const logoX = startX + leftW + (midW / 2) - (logoW / 2);
//                 const logoY = startY + 4;
//                 doc.addImage(normalLogoBase64, "PNG", logoX, logoY, logoW, logoH);
//             }

//             const textCenterX = startX + leftW + (midW / 2);
//             const textStartY = normalLogoBase64 ? startY + 38 : startY + 25;

//             doc.setFont(fontName, "normal");
//             doc.setFontSize(12);

//             const offerPrefix = fontLoaded ? "ઓફર :" : "Offer :";
//             doc.text(`${offerPrefix} ${String(schemeName || "")}`, textCenterX, textStartY, { align: "center" });

//             doc.setFont("helvetica", "bold");
//             doc.setFontSize(14);
//             const winnerTitle = "WINNER LIST";
//             doc.text(winnerTitle, textCenterX, textStartY + 8, { align: "center" });

//             let titleWidth = doc.getTextWidth(winnerTitle);
//             doc.line(
//                 textCenterX - titleWidth / 2,
//                 textStartY + 9,
//                 textCenterX + titleWidth / 2,
//                 textStartY + 9
//             );

//             // --- RIGHT CONTENT ---
//             // ✅ FIX: Switch BACK to Gujarati font before drawing the "Date :-" text
//             doc.setFont(fontName, "normal");
//             doc.setFontSize(11);
//             doc.text(fontLoaded ? "તારીખ :-" : "Date :-", startX + leftW + midW + rightW / 2, startY + 24, { align: "center" });

//             doc.setFont("helvetica", "bold");
//             doc.setFontSize(12);
//             doc.text(String(drawDate || "-"), startX + leftW + midW + rightW / 2, startY + 34, { align: "center" });

//             // --- SUB HEADER TEXT ---
//             let yPos = startY + boxH + 6;
//             doc.setFont(fontName, "normal");
//             doc.setFontSize(10);
//             const subHeaderText = fontLoaded ? "ઓનલાઈન જોવા માટે www.megaoffer.snhighwayfoodmall.in" : "Check online at www.megaoffer.snhighwayfoodmall.in";
//             doc.text(subHeaderText, 105, yPos, { align: "center" });

//             yPos += 4;

//             // --- TABLE GENERATION ---
//             const tableColumn = ["Sr.", "Ticket No.", "Prize Details", "Sr.", "Ticket No.", "Prize Details", "Sr.", "Ticket No.", "Prize Details"];
//             const rowData = generateThreeColumnData();

//             const tableRows = rowData.map(r => [
//                 r.col1.sr, String(r.col1.ticket || ""), String(r.col1.prize || ""),
//                 r.col2.sr, String(r.col2.ticket || ""), String(r.col2.prize || ""),
//                 r.col3.sr, String(r.col3.ticket || ""), String(r.col3.prize || "")
//             ]);

//             autoTable(doc, {
//                 head: [tableColumn],
//                 body: tableRows,
//                 startY: yPos,
//                 theme: 'grid',
//                 headStyles: {
//                     fillColor: [240, 240, 240],
//                     textColor: [0, 0, 0],
//                     fontStyle: 'bold',
//                     font: 'helvetica',
//                     fontSize: 8,
//                     halign: 'center'
//                 },
//                 styles: {
//                     font: fontName,
//                     fontSize: 8,
//                     cellPadding: 1.5,
//                     textColor: [0, 0, 0],
//                     lineColor: [200, 200, 200],
//                     lineWidth: 0.1,
//                     valign: 'middle'
//                 },
//                 columnStyles: {
//                     0: { cellWidth: 8, halign: 'center', font: 'helvetica' },
//                     1: { cellWidth: 18, font: 'helvetica', fontStyle: 'bold', textColor: [217, 83, 79] },
//                     2: { cellWidth: 'auto' },
//                     3: { cellWidth: 8, halign: 'center', font: 'helvetica' },
//                     4: { cellWidth: 18, font: 'helvetica', fontStyle: 'bold', textColor: [217, 83, 79] },
//                     5: { cellWidth: 'auto' },
//                     6: { cellWidth: 8, halign: 'center', font: 'helvetica' },
//                     7: { cellWidth: 18, font: 'helvetica', fontStyle: 'bold', textColor: [217, 83, 79] },
//                     8: { cellWidth: 'auto' },
//                 },
//                 margin: { left: 10, right: 10 },
//             });

//             doc.save("Winner_List.pdf");
//             toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
//         } catch (error) {
//             console.error("PDF Generation failed", error);
//             toast.update(toastId, { render: "Failed to generate PDF. Check console.", type: "error", isLoading: false, autoClose: 5000 });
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
//                                         <h4 className="mb-0 fw-semibold">{t("winner_list_title")}</h4>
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
//                                         <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
//                                             <i className="ri-file-pdf-line me-1"></i> {t("pdf")}
//                                         </Button>
//                                         <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ fontSize: "15px" }}>
//                                             <i className="ri-printer-line me-1"></i> {t("print")}
//                                         </Button>
//                                         {selectedIds.length > 0 && (
//                                             <Button color="danger" size="sm" className="px-3 py-2" onClick={confirmBulkDelete} disabled={bulkDeleting} style={{ fontSize: "15px" }}>
//                                                 {bulkDeleting ? <><Spinner size="sm" className="me-1" />{t("deleting")}</> : <><i className="ri-delete-bin-line me-1"></i>{t("delete")} ({selectedIds.length})</>}
//                                             </Button>
//                                         )}
//                                         <Input type="text" placeholder={t("search_winners")} value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} style={{ width: "230px", height: "42px" }} />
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
//                                             <span className={`badge rounded-pill ${isActive ? 'bg-body text-primary' : 'bg-secondary text-white'}`} style={{ fontSize: "11px" }}>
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
//                                                         <th style={{ width: "40px" }}><Input type="checkbox" onChange={toggleSelectAll} checked={selectedIds.length === currentItems.length && currentItems.length > 0} /></th>
//                                                         <th>{t("sr_no")}</th>
//                                                         <th>{t("scheme_name")}</th>
//                                                         <th>{t("inst_no")}</th>
//                                                         <th>{t("prize_name")}</th>
//                                                         <th>{t("draw_date")}</th>
//                                                         <th>{t("ticket_no")}</th>
//                                                         <th className="text-end" style={{ paddingRight: "65px" }}>{t("actions")}</th>
//                                                     </tr>
//                                                 </thead>
//                                                 <tbody>
//                                                     {currentItems.length > 0 ? (
//                                                         currentItems.map((w, index) => (
//                                                             <tr key={w.id}>
//                                                                 <td><Input type="checkbox" checked={selectedIds.includes(w.id)} onChange={() => toggleSelectOne(w.id)} /></td>
//                                                                 <td>{index + indexOfFirst + 1}</td>
//                                                                 <td className="text-primary fw-bold">{w.scheme?.scheme_name || "-"}</td>
//                                                                 <td className="text-body">#{w.installment?.installment_number || "-"}</td>
//                                                                 <td>{w.prize?.prize_name || "-"}</td>
//                                                                 <td>{w.prize?.draw_date || w.installment?.draw_date || "-"}</td>
//                                                                 <td className="text-danger fw-bold fs-6">{w.ticket_number}</td>
//                                                                 <td className="text-end">
//                                                                     <div className="d-flex justify-content-end gap-2">
//                                                                         <Link
//                                                                             to={`/winners/declare/${w.scheme?.id}/${w.installment?.id}`}
//                                                                             className="btn btn-soft-primary btn-sm"
//                                                                         >
//                                                                             {t("bulk_edit")}
//                                                                         </Link>
//                                                                         <Button color="soft-danger" size="sm" onClick={() => confirmDelete(w.id)}>{t("delete")}</Button>
//                                                                     </div>
//                                                                 </td>
//                                                             </tr>
//                                                         ))
//                                                     ) : (
//                                                         <tr><td colSpan={8} className="text-center py-4 text-muted">{t("no_winners_found")}.</td></tr>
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

// export default WinnerList;

import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
    Card, CardBody, CardHeader, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter, Label,
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import logo from '../../assets/logo/OFFER LOGO.png';

const api = new APIClient();

// ─────────────────────────────────────────────
// HELPERS (shared)
// ─────────────────────────────────────────────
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

const getPrizeName = (w: any): string => w?.prize?.prize_name || "-";

// ── Date helpers ──────────────────────────────
const todayISO = (): string => new Date().toISOString().slice(0, 10);

const normalizeDate = (raw: string): string => {
    if (!raw) return "";
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
    const parts = raw.split("-");
    if (parts.length === 3 && parts[0].length <= 2)
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    return raw.slice(0, 10);
};

const formatDateLabel = (d: string) => {
    try {
        return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    } catch { return d; }
};

const getWinnerDate = (w: any): string =>
    normalizeDate(w?.prize?.draw_date || w?.installment?.draw_date || "");

// ─────────────────────────────────────────────
// VOICE / SPEECH HELPERS
// ─────────────────────────────────────────────
const speakGujarati = (text: string) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'gu-IN';
    speech.rate = 1.0;
    speech.volume = 1.0;
    window.speechSynthesis.speak(speech);
};

const gujaratiToEnglishMap: Record<string, string> = {
    '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4', '૫': '5', '૬': '6',
    '૭': '7', '૮': '8', '૯': '9', 'શૂન્ય': '0', 'એક': '1', 'બે': '2',
    'ત્રણ': '3', 'ચાર': '4', 'પાંચ': '5', 'છ': '6', 'સાત': '7', 'આઠ': '8',
    'નવ': '9', 'દસ': '10', 'અગિયાર': '11', 'બાર': '12', 'તેર': '13',
    'ચૌદ': '14', 'પંદર': '15', 'સોળ': '16', 'સત્તર': '17', 'અઢાર': '18',
    'ઓગણીસ': '19', 'વીસ': '20', 'પચ્ચીસ': '25', 'ત્રીસ': '30', 'પચાસ': '50',
    'સો': '100', 'હજાર': '1000', 'લાખ': '100000',
    'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
    'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
    'ten': '10', 'eleven': '11', 'twelve': '12', 'twenty': '20',
    'fifty': '50', 'hundred': '100', 'thousand': '1000',
};

const transliterateGujarati = (text: string): string => {
    let result = text.trim();
    const sortedKeys = Object.keys(gujaratiToEnglishMap).sort((a, b) => b.length - a.length);
    for (const key of sortedKeys) {
        const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        result = result.replace(new RegExp(escaped, 'gi'), gujaratiToEnglishMap[key]);
    }
    return result.trim();
};

const extractDigits = (text: string): string => {
    const translated = transliterateGujarati(text);
    return translated.replace(/\D/g, '');
};

const NEXT_COMMANDS = ['next', 'નેક્સ્ટ', 'આગળ', 'નેક્સટ', 'nextt'];
const STOP_COMMANDS = ['cancel', 'stop', 'બંધ', 'કેન્સલ', 'stopp'];
const CLEAR_COMMANDS = ['remove', 'delete', 'clear', 'રદ', 'હટાવો', 'ભૂંસો', 'ક્લિયર'];

const matchesCommand = (lower: string, cmds: string[]): boolean =>
    cmds.some(cmd => lower.includes(cmd.toLowerCase()));

const detectSeriesLetter = (raw: string, available: string[]): string | null => {
    if (!available.length) return null;
    const tokens = raw.toUpperCase().match(/[A-Z]/g) || [];
    for (const t of tokens) {
        if (available.includes(t)) return t;
    }
    return null;
};

const generateSeriesOptions = (start?: string, end?: string): string[] => {
    if (!start || !end) return [];
    const s = start.trim().toUpperCase();
    const e = end.trim().toUpperCase();
    if (s.length !== 1 || e.length !== 1) return [];
    const startCode = s.charCodeAt(0);
    const endCode = e.charCodeAt(0);
    if (startCode > endCode) return [];
    const out: string[] = [];
    for (let c = startCode; c <= endCode; c++) out.push(String.fromCharCode(c));
    return out;
};

// ─────────────────────────────────────────────
// INTERFACES
// ─────────────────────────────────────────────
interface WinnerSlot {
    id?: number | null;
    prize_id: number;
    sr_no: number;
    prize_name: string;
    prize_amount: number | string;
    ticket_number: string;
    series?: string;
    winnerName?: string;
    draw_date?: string;
    subIndex?: number;
    totalSubCount?: number;
    isSaved: boolean;
}

type VerifyStatus = 'idle' | 'checking' | 'found' | 'not_found';
interface VerifyState {
    status: VerifyStatus;
    data?: { name?: string; village?: string; phone?: string; ticket_number?: string } | null;
}

interface EditModalState {
    isOpen: boolean;
    schemeId: number | null;
    installmentId: number | null;
    schemeName: string;
    installmentNumber: number | null;
    schemeData: any | null;
    targetSlotKey?: string;
}

const slotKey = (s: { prize_id: number; subIndex?: number }) => `${s.prize_id}_${s.subIndex ?? 1}`;

// ─────────────────────────────────────────────
// EDIT DRAW MODAL COMPONENT
// ─────────────────────────────────────────────
interface EditDrawModalProps {
    editState: EditModalState;
    onClose: () => void;
    onComplete: () => void;
}

const EditDrawModal: React.FC<EditDrawModalProps> = ({ editState, onClose, onComplete }) => {
    const { t } = useTranslation();

    const [allSlots, setAllSlots] = useState<WinnerSlot[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeSlotKey, setActiveSlotKey] = useState<string>("");
    const [ticketInput, setTicketInput] = useState("");
    const [saving, setSaving] = useState(false);
    const [inputError, setInputError] = useState(false);
    const [verify, setVerify] = useState<VerifyState>({ status: 'idle' });
    const [isListening, setIsListening] = useState(false);
    const [lastHeard, setLastHeard] = useState('');
    const [isInitialized, setIsInitialized] = useState(false);

    const verifyTokenRef = useRef<string>("");
    const recognitionRef = useRef<any>(null);
    const isListeningRef = useRef(false);
    const lastFinalRef = useRef('');
    const ticketInputRef = useRef<HTMLInputElement | null>(null);
    const ticketInputValRef = useRef("");
    const activeSlotKeyRef = useRef("");
    const verifyRef = useRef<VerifyState>({ status: 'idle' });
    const availableSeriesRef = useRef<string[]>([]);

    useEffect(() => { ticketInputValRef.current = ticketInput; }, [ticketInput]);
    useEffect(() => { activeSlotKeyRef.current = activeSlotKey; }, [activeSlotKey]);
    useEffect(() => { verifyRef.current = verify; }, [verify]);

    const availableSeries = generateSeriesOptions(
        editState.schemeData?.start_series,
        editState.schemeData?.end_series
    );
    useEffect(() => { availableSeriesRef.current = availableSeries; }, [availableSeries]);

    const sortedSlots = [...allSlots].sort((a, b) => a.sr_no - b.sr_no);
    const pendingSlots = sortedSlots.filter(s => !s.isSaved);
    const savedSlots = sortedSlots.filter(s => s.isSaved);
    const savedCount = savedSlots.length;
    const totalCount = allSlots.length;
    const activeSlot = allSlots.find(s => slotKey(s) === activeSlotKey) || null;

    const resetEntryBox = useCallback(() => {
        setTicketInput("");
        setInputError(false);
        setVerify({ status: 'idle' });
    }, []);

    const loadSlotIntoBox = useCallback((slot: WinnerSlot) => {
        const fullTicket = (slot.ticket_number || '').trim().toUpperCase();
        setTicketInput(fullTicket);
        setInputError(false);
        if (fullTicket && slot.isSaved) {
            setVerify({ status: 'found', data: { name: slot.winnerName || 'Existing winner', ticket_number: fullTicket } });
        } else {
            setVerify({ status: 'idle' });
        }
    }, []);

    const handleSlotChange = useCallback((key: string) => {
        setActiveSlotKey(key);
        const slot = allSlots.find(s => slotKey(s) === key);
        if (slot) {
            if (slot.isSaved) loadSlotIntoBox(slot);
            else resetEntryBox();
        } else {
            resetEntryBox();
        }
    }, [allSlots, loadSlotIntoBox, resetEntryBox]);

    // Modal Cleanup on Close
    useEffect(() => {
        if (!editState.isOpen) {
            setIsInitialized(false);
            setActiveSlotKey("");
            setTicketInput("");
            setVerify({ status: 'idle' });
            setAllSlots([]);
        }
    }, [editState.isOpen]);

    // Initialize exactly the slot selected for Edit
    useEffect(() => {
        if (!editState.isOpen || allSlots.length === 0 || isInitialized) return;

        let target = null;
        if (editState.targetSlotKey) {
            target = allSlots.find(s => slotKey(s) === editState.targetSlotKey);
        }
        if (!target) {
            target = pendingSlots[0] || sortedSlots[0];
        }

        if (target) {
            setActiveSlotKey(slotKey(target));
            if (target.isSaved) loadSlotIntoBox(target);
            else resetEntryBox();
            setIsInitialized(true);
        }
    }, [editState.isOpen, allSlots, editState.targetSlotKey, isInitialized, loadSlotIntoBox, resetEntryBox, pendingSlots, sortedSlots]);

    useEffect(() => {
        if (activeSlotKey && editState.isOpen) setTimeout(() => ticketInputRef.current?.focus(), 80);
    }, [activeSlotKey, editState.isOpen]);

    useEffect(() => {
        if (!editState.isOpen || !editState.schemeId || !editState.installmentId) return;
        const load = async () => {
            setLoading(true);
            try {
                const prizesRes: any = await api.get(`/api/admin/rewards/scheme/${editState.schemeId}/installment/${editState.installmentId}`);
                const prizes = extractData(prizesRes);
                let existingWinnersMap: Record<number, any[]> = {};
                try {
                    const winnersRes: any = await api.get(`/api/admin/winners/scheme/${editState.schemeId}/installment/${editState.installmentId}`);
                    const winners = extractData(winnersRes);
                    winners.forEach((w: any) => { const pid = Number(w.prize_id || w.prize?.id); if (pid) { if (!existingWinnersMap[pid]) existingWinnersMap[pid] = []; existingWinnersMap[pid].push(w); } });
                } catch {
                    try {
                        const allRes: any = await api.get("/api/admin/winners");
                        const allWinners = extractData(allRes);
                        allWinners.filter((w: any) => Number(w.scheme?.id || w.scheme_id) === editState.schemeId && Number(w.installment?.id || w.installment_id) === editState.installmentId)
                            .forEach((w: any) => { const pid = Number(w.prize_id || w.prize?.id); if (pid) { if (!existingWinnersMap[pid]) existingWinnersMap[pid] = []; existingWinnersMap[pid].push(w); } });
                    } catch { }
                }
                const slots: WinnerSlot[] = [];
                let globalSr = 1;
                prizes.forEach((prize: any) => {
                    const count = Number(prize.how_often) || 1;
                    const winnersForPrize = existingWinnersMap[Number(prize.id)] || [];
                    const winnerBySubIndex: Record<number, any> = {};
                    winnersForPrize.forEach((w: any) => { const idx = Number(w.sub_index) || 1; winnerBySubIndex[idx] = w; });
                    for (let i = 1; i <= count; i++) {
                        const existing = winnerBySubIndex[i];
                        const fetchedTicket = existing ? (existing.ticket_number || existing.ticket_no || "").trim().toUpperCase() : "";
                        slots.push({ prize_id: prize.id, sr_no: globalSr++, prize_name: prize.prize_name, prize_amount: prize.prize_amount, ticket_number: fetchedTicket, series: existing?.series, winnerName: existing?.customer_name || existing?.name, draw_date: prize.draw_date || "", id: existing ? existing.id : null, subIndex: count > 1 ? i : undefined, totalSubCount: count > 1 ? count : undefined, isSaved: !!fetchedTicket });
                    }
                });
                setAllSlots(slots);
            } catch { toast.error(t("fetch_failed")); }
            finally { setLoading(false); }
        };
        load();
    }, [editState.isOpen, editState.schemeId, editState.installmentId]);

    useEffect(() => {
        if (!editState.schemeId || !editState.installmentId || !editState.isOpen) return;
        const poll = setInterval(async () => {
            try {
                const winnersRes: any = await api.get(`/api/admin/winners/scheme/${editState.schemeId}/installment/${editState.installmentId}`);
                const freshWinners = extractData(winnersRes);
                const savedMap: Record<string, { ticket: string; id: any; series?: string; winnerName?: string }> = {};
                freshWinners.forEach((w: any) => { const ticket = (w.ticket_number || w.ticket_no || "").trim(); if (!ticket) return; const pid = Number(w.prize_id || w.prize?.id); if (!pid) return; const subIdx = Number(w.sub_index || 1); savedMap[`${pid}_${subIdx}`] = { ticket: ticket.toUpperCase(), id: w.id, series: w.series, winnerName: w.customer_name || w.name }; });
                setAllSlots(prev => {
                    let changed = false;
                    const updated = prev.map(slot => { const key = slotKey(slot); const match = savedMap[key]; if (match && !slot.isSaved) { changed = true; if (key === activeSlotKeyRef.current) toast.info(`⚡ ${slot.prize_name} ticket entered: ${match.ticket}`, { autoClose: 2000 }); return { ...slot, ticket_number: match.ticket, id: match.id, series: match.series ?? slot.series, winnerName: match.winnerName ?? slot.winnerName, isSaved: true }; } if (match && slot.isSaved && match.ticket !== slot.ticket_number) { changed = true; return { ...slot, ticket_number: match.ticket, id: match.id, series: match.series ?? slot.series }; } return slot; });
                    return changed ? updated : prev;
                });
            } catch { }
        }, 2000);
        return () => clearInterval(poll);
    }, [editState.schemeId, editState.installmentId, editState.isOpen]);

    useEffect(() => {
        if (!editState.isOpen || !activeSlotKey || !editState.schemeId) { setVerify({ status: 'idle' }); return; }
        const ticketStr = ticketInput.trim();
        if (!ticketStr) { setVerify({ status: 'idle' }); return; }
        setVerify({ status: 'checking' });
        const token = `${ticketStr}_${Date.now()}`;
        verifyTokenRef.current = token;
        const handle = setTimeout(async () => {
            try {
                const res: any = await api.get(`/api/admin/winners/verify-ticket?scheme_id=${editState.schemeId}&ticket_number=${encodeURIComponent(ticketStr)}`);
                if (verifyTokenRef.current !== token) return;
                if (res?.found) { setVerify({ status: 'found', data: res.data }); } else { setVerify({ status: 'not_found', data: null }); }
            } catch { if (verifyTokenRef.current !== token) return; setVerify({ status: 'not_found', data: null }); }
        }, 450);
        return () => clearTimeout(handle);
    }, [ticketInput, editState.isOpen, activeSlotKey, editState.schemeId]);

    const saveActiveSlot = async (): Promise<boolean> => {
        const slot = allSlots.find(s => slotKey(s) === activeSlotKeyRef.current);
        if (!slot) return false;
        const ticketStr = ticketInputValRef.current.trim().toUpperCase();
        if (!ticketStr) { setInputError(true); return false; }

        // ── NEW: Only validate Series & Scheme Range ──
        const seriesMatch = ticketStr.match(/^[A-Z]+/i);
        const parsedSeries = seriesMatch ? seriesMatch[0].toUpperCase() : "";
        const parsedNumberStr = ticketStr.replace(/^[A-Z]+/i, '');
        const parsedNumber = Number(parsedNumberStr);

        // 1. Validate Series based on Scheme Range
        if (availableSeriesRef.current.length > 0) {
            if (!parsedSeries || !availableSeriesRef.current.includes(parsedSeries)) {
                toast.error(`❌ Invalid Series! Valid series range: ${availableSeriesRef.current[0]} to ${availableSeriesRef.current[availableSeriesRef.current.length - 1]}.`);
                setInputError(true);
                return false;
            }
        }

        // 2. Validate Ticket Number based on Scheme Data
        if (!parsedNumberStr || isNaN(parsedNumber)) {
            toast.error(`❌ Invalid Ticket Number format!`);
            setInputError(true);
            return false;
        }

        const schemeStartNo = Number(editState.schemeData?.start_ticket ?? editState.schemeData?.start_number ?? editState.schemeData?.start_ticket_number);
        const schemeEndNo = Number(editState.schemeData?.end_ticket ?? editState.schemeData?.end_number ?? editState.schemeData?.end_ticket_number);

        if (!isNaN(schemeStartNo) && schemeStartNo > 0 && !isNaN(schemeEndNo) && schemeEndNo > 0) {
            if (parsedNumber < schemeStartNo || parsedNumber > schemeEndNo) {
                toast.error(`❌ Ticket number must be between ${schemeStartNo} and ${schemeEndNo} as per scheme.`);
                setInputError(true);
                return false;
            }
        }

        // 3. Duplicate Check across already saved tickets
        const isDuplicate = allSlots.some(s => {
            if (slotKey(s) === slotKey(slot)) return false;
            const exactTicket = verifyRef.current.data?.ticket_number || ticketStr;
            return s.isSaved && s.ticket_number.trim().toUpperCase() === exactTicket.toUpperCase();
        });
        if (isDuplicate) { toast.error(`Ticket ${ticketStr} is already used for another prize!`); setInputError(true); return false; }

        setSaving(true);
        try {
            const payload = {
                scheme_id: editState.schemeId,
                installment_id: editState.installmentId,
                prize_id: slot.prize_id,
                ticket_number: ticketStr,
                sub_index: slot.subIndex ?? 1
            };

            let res: any;
            if (slot.id) {
                // Execute proper Update logic for existing winner individually
                try {
                    res = await (api.update ? api.update(`/api/admin/winners/${slot.id}`, payload) : (api as any).put(`/api/admin/winners/${slot.id}`, payload));
                } catch (err) {
                    res = await api.create(`/api/admin/winners/${slot.id}`, { ...payload, _method: 'PUT' })
                        .catch(() => api.create("/api/admin/winners/auto-save", { ...payload, id: slot.id }));
                }
            } else {
                // New winner save
                res = await api.create("/api/admin/winners/auto-save", payload);
            }

            if (res?.success === false || res?.data?.success === false) {
                const msg = res?.message || res?.data?.message || "Failed to save ticket ❌";
                toast.error(msg); setInputError(true); return false;
            }

            const body = res?.data ?? res;
            const newId = body?.id ?? slot.id;
            const actualSubIndex = Number(body?.sub_index ?? (slot.subIndex ?? 1));
            // Allow unregistered/fake naming
            const winnerName = verifyRef.current.data?.name || body?.customer_name || 'Unsold / Fake Ticket';
            const returnedTicket = body?.ticket_number || ticketStr;

            setAllSlots(prev => {
                const targetKey = `${slot.prize_id}_${actualSubIndex}`;
                let matched = false;
                const updated = prev.map(s => {
                    if (slotKey(s) === targetKey) {
                        matched = true; return { ...s, ticket_number: returnedTicket, winnerName, id: newId, isSaved: true };
                    } return s;
                });
                if (!matched) return prev.map(s => slotKey(s) === slotKey(slot) ? { ...s, ticket_number: returnedTicket, winnerName, id: newId, isSaved: true } : s);
                return updated;
            });

            const isEdit = slot.isSaved;
            toast.success(isEdit ? `✏️ Updated: ${slot.prize_name} → ${returnedTicket}!` : `✅ Saved: ${slot.prize_name} → ${returnedTicket}!`, { autoClose: 1500 });
            return true;
        } catch (error: any) { setInputError(true); toast.error(error?.response?.data?.message || "Failed to save ticket ❌"); return false; }
        finally { setSaving(false); }
    };

    const handleTicketKeyDown = async (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault(); e.stopPropagation();
            const isEditingExisting = activeSlot?.isSaved;
            const ok = await saveActiveSlot();
            if (ok) {
                if (isEditingExisting) { setVerify({ status: 'found', data: { name: verifyRef.current.data?.name || 'Updated', ticket_number: ticketInputValRef.current } }); }
                else { resetEntryBox(); const currentKey = activeSlotKeyRef.current; const nextPending = pendingSlots.find(s => slotKey(s) !== currentKey); if (nextPending) handleSlotChange(slotKey(nextPending)); }
            }
        }
    };

    const stopListening = useCallback(() => {
        isListeningRef.current = false; setIsListening(false); setLastHeard(''); lastFinalRef.current = '';
        if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch { } recognitionRef.current = null; }
        speakGujarati('વૉઇસ બંધ');
    }, []);

    const processSpeech = useCallback((transcript: string) => {
        const raw = transcript.trim(); const lower = raw.toLowerCase();
        if (raw === lastFinalRef.current) return;
        lastFinalRef.current = raw; setLastHeard(raw);
        if (matchesCommand(lower, STOP_COMMANDS)) { stopListening(); return; }
        if (matchesCommand(lower, CLEAR_COMMANDS)) { setTicketInput(""); setInputError(false); speakGujarati('ભૂંસ્યું'); return; }
        let isNextTriggered = false; let cleanedValue = raw;
        for (const cmd of NEXT_COMMANDS) { if (lower.includes(cmd.toLowerCase())) { isNextTriggered = true; cleanedValue = cleanedValue.replace(new RegExp(cmd, 'gi'), '').trim(); } }
        let newAppend = "";
        const letterMatch = detectSeriesLetter(cleanedValue, availableSeriesRef.current);
        if (letterMatch) newAppend += letterMatch;
        const digits = extractDigits(cleanedValue);
        if (digits) newAppend += digits;
        if (newAppend) setTicketInput(prev => (prev + newAppend).toUpperCase());
        if (isNextTriggered) { speakGujarati('આગળ'); saveActiveSlot().then(ok => { if (ok) resetEntryBox(); }); }
    }, [stopListening]);

    const startListening = async () => {
        if (isListeningRef.current) return;
        try { await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { alert('Microphone permission denied.'); return; }
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) return;
        const recognition = new SpeechRecognition();
        recognition.lang = 'gu-IN'; recognition.continuous = true; recognition.interimResults = true; recognition.maxAlternatives = 3;
        let restartTimer: any = null;
        recognition.onstart = () => { isListeningRef.current = true; setIsListening(true); };
        recognition.onresult = (event: any) => {
            let finalTranscript = '', interimTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) { if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript; else interimTranscript += event.results[i][0].transcript; }
            if (interimTranscript.trim() && !finalTranscript) setLastHeard(interimTranscript.trim());
            if (finalTranscript.trim()) processSpeech(finalTranscript.trim());
        };
        recognition.onerror = (event: any) => { if (!isListeningRef.current) return; if (event.error === 'no-speech' || event.error === 'aborted') return; clearTimeout(restartTimer); restartTimer = setTimeout(() => { if (isListeningRef.current && recognitionRef.current) { try { recognition.start(); } catch { } } }, 500); };
        recognition.onend = () => { if (isListeningRef.current) { clearTimeout(restartTimer); restartTimer = setTimeout(() => { if (isListeningRef.current) { try { recognition.start(); } catch { } } }, 200); } };
        recognitionRef.current = recognition; lastFinalRef.current = '';
        try { recognition.start(); speakGujarati('વૉઇસ ચાલુ. પ્રથમ સીરીઝ અને ટિકિટ નંબર બોલો'); } catch { }
    };

    useEffect(() => { return () => { isListeningRef.current = false; if (recognitionRef.current) try { recognitionRef.current.stop(); } catch { } }; }, []);

    const handleClose = () => { stopListening(); onClose(); };

    return (
        <Modal isOpen={editState.isOpen} toggle={handleClose} size="lg" centered backdrop={true} keyboard={true} className="border-0 shadow-lg edit-draw-modal">
            <style>{`
                @keyframes voicePulse { 0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.5);opacity:.5} }
                @keyframes livePulse { 0%,100%{opacity:1}50%{opacity:0.3} }
                .saved-slot-row { transition: background 0.3s; }
                .saved-slot-row:hover { background: #f0fdf4 !important; }
                .pending-slot-row { background: var(--bs-warning-bg-subtle); }
            `}</style>
            <ModalHeader className="border-bottom-0 pb-2 pt-4 px-4" toggle={handleClose}>
                <div className="d-flex flex-column w-100">
                    <div className="d-flex justify-content-between align-items-center w-100 flex-wrap gap-2">
                        <h5 className="modal-title fw-bold d-flex align-items-center mb-0">
                            <i className="ri-edit-2-line text-warning fs-4 me-2"></i>
                            Edit Draw — {editState.schemeName}
                        </h5>
                        <div className="d-flex align-items-center gap-2">
                            <div className="bg-success-subtle text-success border border-success" style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px', padding: '4px 10px', fontSize: '0.76rem' }}>
                                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'livePulse 2s infinite' }} />
                                <strong>LIVE EDIT</strong>
                            </div>
                        </div>
                    </div>
                    <p className="text-muted mb-0 mt-1" style={{ fontSize: '13px' }}>Draw #{editState.installmentNumber} &nbsp;•&nbsp; {savedCount}/{totalCount} declared</p>
                </div>
            </ModalHeader>
            <ModalBody className="px-4 pt-2 pb-3">
                <div className="mb-3">
                    <div style={{ height: '8px', borderRadius: '4px', background: 'var(--bs-secondary-bg)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: totalCount ? `${(savedCount / totalCount) * 100}%` : '0%', background: 'linear-gradient(90deg,#22c55e,#16a34a)', transition: 'width 0.4s ease' }} />
                    </div>
                    <div className="d-flex justify-content-between mt-1" style={{ fontSize: '11px', color: '#6b7280' }}>
                        <span>{savedCount} saved</span><span>{pendingSlots.length} pending</span>
                    </div>
                </div>
                {loading ? (
                    <div className="text-center py-5"><Spinner color="success" /><p className="text-muted mt-2" style={{ fontSize: '13px' }}>Loading prizes & existing winners…</p></div>
                ) : (
                    <Row className="g-3">
                        <Col md={6}>
                            <div className="border rounded-3 p-3 h-100 bg-body-tertiary">
                                <Label className="fw-semibold text-muted mb-1" style={{ fontSize: '12px', textTransform: 'uppercase' }}>Select Prize to Fill/Edit</Label>
                                <Input type="select" value={activeSlotKey} onChange={e => handleSlotChange(e.target.value)} className="form-select form-select-lg shadow-sm border-warning mb-3" style={{ fontWeight: 600 }}>
                                    {sortedSlots.map(slot => (<option key={slotKey(slot)} value={slotKey(slot)}>#{slot.sr_no} — {slot.prize_name}{slot.subIndex ? ` (${slot.subIndex}/${slot.totalSubCount})` : ''} {slot.isSaved ? '✅ (Saved)' : '⏳ (Pending)'}</option>))}
                                </Input>
                                {activeSlot && (
                                    <>
                                        <Row className="g-2 mb-3">
                                            <Col xs={4}><div className="border rounded p-2 text-center bg-body h-100"><p className="text-muted mb-1" style={{ fontSize: '10px', textTransform: 'uppercase' }}>Sr No</p><h5 className="fw-bold mb-0 text-warning">{activeSlot.sr_no}</h5></div></Col>
                                            <Col xs={8}><div className="border rounded p-2 bg-body h-100"><p className="text-muted mb-1" style={{ fontSize: '10px', textTransform: 'uppercase' }}>Prize Amount</p><h5 className="fw-bold mb-0">₹{activeSlot.prize_amount}</h5></div></Col>
                                        </Row>
                                        <Row className="g-2 mb-2">
                                            <Col xs={12}>
                                                <Label className="fw-semibold text-muted mb-1" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Ticket No. <span className="text-danger">*</span></Label>
                                                <div className="position-relative">
                                                    <Input innerRef={ticketInputRef} type="text" value={ticketInput} onChange={e => { setTicketInput(e.target.value.toUpperCase()); setInputError(false); }} onKeyDown={handleTicketKeyDown} placeholder="e.g. 3431 or A3431" autoFocus disabled={saving} className={`form-control-lg fs-6 fw-bold shadow-none ${inputError && !ticketInput ? 'border-danger' : 'border-warning'}`} style={{ letterSpacing: '1px', ...(isListening ? { boxShadow: '0 0 0 0.2rem rgba(234,179,8,0.25)' } : {}) }} />
                                                    {saving && <div className="position-absolute top-50 end-0 translate-middle-y pe-3"><Spinner size="sm" color="warning" /></div>}
                                                </div>
                                            </Col>
                                        </Row>
                                        <div className="mb-2" style={{ minHeight: '30px' }}>
                                            {verify.status === 'checking' && <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: '12px' }}><Spinner size="sm" color="secondary" /> Checking customer records…</div>}
                                            {verify.status === 'found' && <div className="d-flex align-items-center gap-2 text-success fw-semibold" style={{ fontSize: '12px' }}><i className="ri-checkbox-circle-fill"></i>Matched: {verify.data?.name || 'Customer'}{verify.data?.village ? ` • ${verify.data.village}` : ''}</div>}
                                            {verify.status === 'not_found' && <div className="d-flex align-items-center gap-2 text-warning fw-semibold" style={{ fontSize: '12px' }}><i className="ri-information-fill"></i>Unregistered customer — saving as Fake/Unsold ticket</div>}
                                        </div>
                                        <p className="text-muted mb-2" style={{ fontSize: '11px' }}>Press <strong>Enter</strong> to save.</p>
                                        <Button color="warning" className="w-100 fw-bold text-white" disabled={saving || verify.status === 'checking'} onClick={async () => { const ok = await saveActiveSlot(); if (ok && !activeSlot.isSaved) resetEntryBox(); }}>
                                            {saving ? <Spinner size="sm" /> : <><i className="ri-save-line me-1"></i> Save Update</>}
                                        </Button>
                                    </>
                                )}
                                <div className="d-flex gap-2 mt-3 flex-wrap">
                                    <Button color="success" size="sm" outline onClick={startListening} disabled={isListening} style={{ borderRadius: '8px' }}>🎤 {t("start_voice")}</Button>
                                    <Button color="danger" size="sm" outline onClick={stopListening} disabled={!isListening} style={{ borderRadius: '8px' }}>🛑 {t("stop_voice")}</Button>
                                    {isListening && lastHeard && <span className="text-muted align-self-center" style={{ fontSize: '11px' }}>🗣 "{lastHeard}"</span>}
                                </div>
                            </div>
                        </Col>
                        <Col md={6}>
                            <div className="border rounded-3 p-3 h-100 bg-body-tertiary" style={{ maxHeight: '420px', overflowY: 'auto' }}>
                                <p className="fw-semibold text-muted mb-2" style={{ fontSize: '12px', textTransform: 'uppercase' }}><i className="ri-checkbox-circle-line text-success me-1"></i>Saved Winners ({savedCount})</p>
                                {savedSlots.length === 0 ? <p className="text-muted text-center py-3" style={{ fontSize: '12px' }}>No winners saved yet for this draw.</p> : (
                                    <div className="table-responsive">
                                        <table className="table table-sm mb-0" style={{ fontSize: '12px' }}>
                                            <thead className="bg-body-secondary" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                                                <tr><th style={{ fontWeight: 700, color: '#6b7280', fontSize: '11px' }}>#</th><th style={{ fontWeight: 700, color: '#6b7280', fontSize: '11px' }}>Prize</th><th style={{ fontWeight: 700, color: '#6b7280', fontSize: '11px' }}>Ticket</th></tr>
                                            </thead>
                                            <tbody>
                                                {savedSlots.map(slot => (
                                                    <tr key={slotKey(slot)} className="saved-slot-row" onClick={() => handleSlotChange(slotKey(slot))} style={{ cursor: 'pointer' }}>
                                                        <td className="text-muted">{slot.sr_no}</td>
                                                        <td className="fw-semibold" style={{ maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{slot.prize_name}</td>
                                                        <td><span className="badge bg-danger-subtle text-danger fw-bold" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>{slot.series ? `${slot.series}-` : ''}{slot.ticket_number}</span></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                                {pendingSlots.length > 0 && (
                                    <>
                                        <hr className="my-2" />
                                        <p className="fw-semibold text-muted mb-2" style={{ fontSize: '12px', textTransform: 'uppercase' }}><i className="ri-time-line text-warning me-1"></i>Pending ({pendingSlots.length})</p>
                                        <div className="d-flex flex-wrap gap-1">
                                            {pendingSlots.map(slot => (
                                                <span key={slotKey(slot)} onClick={() => handleSlotChange(slotKey(slot))} className={slotKey(slot) === activeSlotKey ? 'bg-warning-subtle text-warning border border-warning' : 'bg-body text-body border border-secondary'} style={{ cursor: 'pointer', fontSize: '11px', padding: '2px 8px', borderRadius: '12px', fontWeight: slotKey(slot) === activeSlotKey ? 700 : 400 }}>
                                                    #{slot.sr_no} {slot.prize_name.length > 12 ? slot.prize_name.slice(0, 12) + '…' : slot.prize_name}
                                                </span>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </Col>
                    </Row>
                )}
            </ModalBody>
            <ModalFooter className="border-top pt-3 pb-4 px-4 d-flex justify-content-between align-items-center">
                <div style={{ fontSize: '13px', color: '#6b7280' }}>{pendingSlots.length > 0 ? <span>⏳ {pendingSlots.length} prize{pendingSlots.length > 1 ? 's' : ''} remaining</span> : <span className="text-success fw-bold">✅ Complete</span>}</div>
                <div className="d-flex gap-2">
                    <Button color="light" onClick={handleClose}>Cancel</Button>
                    <Button color="warning" className="px-4 py-2 fw-bold text-white" onClick={() => { stopListening(); onComplete(); }}>
                        <i className="ri-check-double-line me-2 align-bottom fs-5"></i>
                        {pendingSlots.length > 0 ? "Save & Exit" : "Done ✓"}
                    </Button>
                </div>
            </ModalFooter>
        </Modal>
    );
};

// ─────────────────────────────────────────────
// WINNER LIST (MAIN COMPONENT)
// ─────────────────────────────────────────────
const WinnerList: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [winners, setWinners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    const [drawFilter, setDrawFilter] = useState<string>("all");
    const [schemeFilter, setSchemeFilter] = useState<string>("");

    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [bulkDeleteModal, setBulkDeleteModal] = useState(false);

    const [editModal, setEditModal] = useState<EditModalState>({
        isOpen: false, schemeId: null, installmentId: null,
        schemeName: '', installmentNumber: null, schemeData: null, targetSlotKey: ''
    });
    const [loadingSchemeDetails, setLoadingSchemeDetails] = useState(false);

    const fetchWinners = useCallback(async () => {
        try {
            setLoading(true);
            const res: any = await api.get("/api/admin/winners");
            const data = extractData(res);
            setWinners(data);
        } catch (err) { toast.error(t("fetch_failed")); }
        finally { setLoading(false); }
    }, [t]);

    useEffect(() => { fetchWinners(); }, [fetchWinners]);

    // ── Scheme tabs ───────────────────────────────
    const filterTabs = useMemo(() => {
        const uniqueSchemes = Array.from(new Set(winners.map(w => w.scheme?.scheme_name).filter(Boolean))).sort((a: any, b: any) => a.localeCompare(b));
        return uniqueSchemes.map(schemeName => ({ id: schemeName as string, label: schemeName as string, count: winners.filter(w => w.scheme?.scheme_name === schemeName).length, icon: "ri-layout-grid-line" }));
    }, [winners]);

    useEffect(() => { if (filterTabs.length > 0 && !schemeFilter) setSchemeFilter(filterTabs[0].id); }, [filterTabs, schemeFilter]);

    // ── Available draws for selected scheme ───────
    const availableDraws = useMemo(() => {
        let base = winners;
        if (schemeFilter) base = base.filter(w => w.scheme?.scheme_name === schemeFilter);
        const draws = new Set(base.map(w => w.installment?.installment_number).filter(Boolean));
        return Array.from(draws).sort((a: any, b: any) => Number(a) - Number(b));
    }, [winners, schemeFilter]);

    // ── Filtered winners (scheme + draw + search) for UI Table ──
    const filteredWinners = useMemo(() => {
        let filtered = winners;
        if (schemeFilter) filtered = filtered.filter(w => w.scheme?.scheme_name === schemeFilter);
        if (drawFilter !== "all") filtered = filtered.filter(w => String(w.installment?.installment_number) === drawFilter);
        if (search) {
            const lower = search.toLowerCase().trim();
            filtered = filtered.filter(w =>
                w.ticket_number?.toLowerCase().includes(lower) ||
                getPrizeName(w).toLowerCase().includes(lower) ||
                w.scheme?.scheme_name?.toLowerCase().includes(lower) ||
                w.prize?.prize_number?.toLowerCase().includes(lower)
            );
        }
        return [...filtered].sort((a, b) => {
            // When specific draw is selected, show entry wise (oldest/first-added reward / winner id order)
            if (drawFilter !== "all") {
                const prizeNumA = Number(a.prize?.prize_number);
                const prizeNumB = Number(b.prize?.prize_number);
                if (!isNaN(prizeNumA) && !isNaN(prizeNumB) && prizeNumA !== prizeNumB) {
                    return prizeNumA - prizeNumB;
                }
                return (a.id || 0) - (b.id || 0);
            }

            // When All Draws is selected, keep existing sequence (A, B, C, D series-wise with numeric increment: A1, A2... B1, B2...)
            const parseTicket = (ticketStr: string) => {
                const raw = (ticketStr || "").toString().trim().toUpperCase();
                const series = raw.replace(/[^A-Z]/g, '');
                const num = parseInt(raw.replace(/[^0-9]/g, '') || '0', 10);
                return { series, num, raw };
            };

            const tA = parseTicket(a.ticket_number);
            const tB = parseTicket(b.ticket_number);

            if (tA.series !== tB.series) {
                return tA.series.localeCompare(tB.series);
            }
            if (tA.num !== tB.num) {
                return tA.num - tB.num;
            }

            return (a.id || 0) - (b.id || 0);
        });
    }, [winners, search, schemeFilter, drawFilter]);

    // ── Winners in exact entry sequence for Print and PDF exports ──
    const printWinners = useMemo(() => {
        let filtered = winners;
        if (schemeFilter) filtered = filtered.filter(w => w.scheme?.scheme_name === schemeFilter);
        if (drawFilter !== "all") filtered = filtered.filter(w => String(w.installment?.installment_number) === drawFilter);
        if (search) {
            const lower = search.toLowerCase().trim();
            filtered = filtered.filter(w =>
                w.ticket_number?.toLowerCase().includes(lower) ||
                getPrizeName(w).toLowerCase().includes(lower) ||
                w.scheme?.scheme_name?.toLowerCase().includes(lower) ||
                w.prize?.prize_number?.toLowerCase().includes(lower)
            );
        }
        return [...filtered].sort((a, b) => {
            // For a single draw, maintain entry sequence (id order)
            if (drawFilter !== "all") {
                const prizeNumA = Number(a.prize?.prize_number);
                const prizeNumB = Number(b.prize?.prize_number);
                if (!isNaN(prizeNumA) && !isNaN(prizeNumB) && prizeNumA !== prizeNumB) {
                    return prizeNumA - prizeNumB;
                }
                return (a.id || 0) - (b.id || 0);
            }

            // For "All Draws" consolidated PDF, sort A-B-C-D wise
            const parseTicket = (ticketStr: string) => {
                const raw = (ticketStr || "").toString().trim().toUpperCase();
                const series = raw.replace(/[^A-Z]/g, '');
                const num = parseInt(raw.replace(/[^0-9]/g, '') || '0', 10);
                return { series, num, raw };
            };
            const tA = parseTicket(a.ticket_number);
            const tB = parseTicket(b.ticket_number);

            if (tA.series !== tB.series) return tA.series.localeCompare(tB.series);
            if (tA.num !== tB.num) return tA.num - tB.num;
            return (a.id || 0) - (b.id || 0);
        });
    }, [winners, search, schemeFilter, drawFilter]);

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = filteredWinners.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredWinners.length / itemsPerPage);

    const toggleSelectAll = (e: any) => setSelectedIds(e.target.checked ? currentItems.map(s => s.id) : []);
    const toggleSelectOne = (id: number) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

    const handleBulkEdit = async (w: any) => {
        const schemeId = w.scheme?.id || w.scheme_id;
        const installmentId = w.installment?.id || w.installment_id;
        const schemeName = w.scheme?.scheme_name || '';
        const installmentNumber = w.installment?.installment_number || null;
        const prizeId = w.prize?.id || w.prize_id;
        const subIndex = w.sub_index || 1;
        const targetSlotKey = `${prizeId}_${subIndex}`;
        if (!schemeId || !installmentId) { toast.error("Cannot open edit — missing scheme or installment info."); return; }
        setLoadingSchemeDetails(true);
        let schemeData: any = null;
        try { const res: any = await api.get(`/api/admin/schemes/${schemeId}`); schemeData = extractData(res)[0] || res?.data?.data || res?.data || null; }
        catch { } finally { setLoadingSchemeDetails(false); }
        setEditModal({ isOpen: true, schemeId, installmentId, schemeName, installmentNumber, schemeData, targetSlotKey });
    };

    const handleEditModalClose = () => setEditModal(prev => ({ ...prev, isOpen: false }));
    const handleEditModalComplete = () => { setEditModal(prev => ({ ...prev, isOpen: false })); fetchWinners(); toast.success("Draw updated! Winner list refreshed.", { autoClose: 2000 }); };

    // ── Header info for exports (respects filters) ──
    const getHeaderInfo = () => {
        const first = printWinners[0] || filteredWinners[0];
        const schemeName = first?.scheme?.scheme_name || schemeFilter || "";
        const rawDate = first?.prize?.draw_date || first?.installment?.draw_date || "";
        const drawDate = rawDate ? formatDateLabel(rawDate) : "-";
        let thumbnailUrl = first?.scheme?.image_url || "";
        if (thumbnailUrl && !thumbnailUrl.startsWith("http")) thumbnailUrl = `${process.env.REACT_APP_API_URL || ""}/storage/${thumbnailUrl}`;
        const roundDisplay = drawFilter !== "all" ? drawFilter : "All";
        return { schemeName, drawDate, thumbnailUrl, roundDisplay };
    };

    const generateThreeColumnData = () => {
        const items = printWinners;
        const totalRows = Math.ceil(items.length / 3);
        const rows = [];
        for (let i = 0; i < totalRows; i++) {
            const makeCell = (idx: number) => {
                if (idx < items.length) { const w = items[idx]; return { sr: String(idx + 1), ticket: w.ticket_number || "", prize: getPrizeName(w) }; }
                return { sr: "", ticket: "", prize: "" };
            };
            rows.push({ col1: makeCell(i), col2: makeCell(i + totalRows), col3: makeCell(i + 2 * totalRows) });
        }
        return rows;
    };

    const exportToExcel = () => {
        const exportData = filteredWinners.map((w, index) => ({
            "No.": index + 1,
            [t("scheme_name")]: w.scheme?.scheme_name || "-",
            [t("inst_no")]: w.installment?.installment_number || "-",
            [t("prize_name")]: w.prize?.prize_name || "-",
            [t("draw_date")]: w.prize?.draw_date || w.installment?.draw_date || "-",
            [t("ticket_no")]: w.ticket_number
        }));
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Winners");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), "Winner_List.xlsx");
        toast.success(t("excel_exported"));
    };

    const handlePrint = () => {
        const { drawDate, thumbnailUrl, roundDisplay, schemeName } = getHeaderInfo();
        const targetLogo = thumbnailUrl || logo;
        const dateLabel = drawDate;
        const showPrizeDetails = drawFilter !== "all";

        const items = printWinners;
        const chunks: any[][] = [];
        let currentIndex = 0;
        while (currentIndex < items.length) {
            const limit = currentIndex === 0 ? 111 : 123; // 37 rows on page 1, 41 rows on page 2+
            chunks.push(items.slice(currentIndex, currentIndex + limit));
            currentIndex += limit;
        }
        if (chunks.length === 0) chunks.push([]);

        const htmlChunks: string[] = [];
        let currentStartIndex = 0;

        chunks.forEach((chunk, pageIndex) => {
            const startIndex = currentStartIndex;
            currentStartIndex += chunk.length;

            const totalRows = Math.ceil(chunk.length / 3);
            const rows = [];
            for (let i = 0; i < totalRows; i++) {
                const makeCell = (idx: number) => {
                    if (idx < chunk.length) { 
                        const w = chunk[idx];
                        const sr = String(startIndex + idx + 1);
                        return { sr, ticket: w.ticket_number || "", prize: getPrizeName(w) }; 
                    }
                    return { sr: "", ticket: "", prize: "" };
                };
                rows.push({ col1: makeCell(i), col2: makeCell(i + totalRows), col3: makeCell(i + 2 * totalRows) });
            }

            const tableRowsHtml = rows.map((r, rowIdx) => {
                const isOdd = rowIdx % 2 === 0;
                const rowBg = isOdd ? '#fdf6e3' : '#ffffff';
                const srStyle = `style="padding:5px 4px;border:1px solid #e8d9b5;font-size:10px;text-align:center;font-weight:800;color:#8a6a2a;background-color:rgba(197,160,89,0.25);${!showPrizeDetails ? 'width:8%;' : 'width:6%;'}"`;
                const ticketStyle = `style="padding:5px 4px;border:1px solid #e8d9b5;font-size:10px;text-align:center;font-weight:800;color:#a32d2a;background-color:${rowBg};${!showPrizeDetails ? 'width:25%;' : 'width:14%;'}"`;
                const prizeStyle = `style="padding:5px 4px;border:1px solid #e8d9b5;font-size:10px;text-align:left;font-weight:600;color:#4a3a1a;background-color:${rowBg};width:13.3%;"`;
                
                const makeRowCells = (cell: { sr: string; ticket: string; prize: string }) => {
                    if (showPrizeDetails) {
                        return `<td ${srStyle}>${cell.sr}</td><td ${ticketStyle}>${cell.ticket}</td><td ${prizeStyle}>${cell.prize}</td>`;
                    }
                    return `<td ${srStyle}>${cell.sr}</td><td ${ticketStyle}>${cell.ticket}</td>`;
                };
                
                return `<tr style="background-color:${rowBg};">${makeRowCells(r.col1)}${makeRowCells(r.col2)}${makeRowCells(r.col3)}</tr>`;
            }).join("");

            const thPrize = showPrizeDetails ? `<th class="text-left" style="width:13.3%;">Prize Details</th>` : '';
            const thSrWidth = !showPrizeDetails ? 'style="width:8%;"' : 'style="width:6%;"';
            const thTicketWidth = !showPrizeDetails ? 'style="width:25%;"' : 'style="width:14%;"';
            const thRow = `<tr><th ${thSrWidth}>Sr.</th><th ${thTicketWidth}>Ticket No.</th>${thPrize}<th ${thSrWidth}>Sr.</th><th ${thTicketWidth}>Ticket No.</th>${thPrize}<th ${thSrWidth}>Sr.</th><th ${thTicketWidth}>Ticket No.</th>${thPrize}</tr>`;
            
            const pageBreakStyle = pageIndex > 0 ? ' style="page-break-before: always;"' : '';
            
            const headerBoxHtml = pageIndex === 0 ? `
            <div class="header-box">
            <div class="box-left"><div class="sub-text">ગીફ્ટ રાઉન્ડ :-</div><div class="draw-num">${roundDisplay}</div></div>
            <div class="box-mid"><img src="${targetLogo}" class="logo" onerror="this.style.display='none'" /><div class="sub-text" style="font-weight:bold;font-size:15px;">ઓફર : ${schemeName}</div><div class="winner-title">Result</div></div>
            <div class="box-right"><div class="sub-text">તારીખ :-</div><div class="sub-text" style="margin-top:5px;font-size:16px;font-weight:bold;">${dateLabel}</div></div>
            </div>
            <div class="website">ઓનલાઈન જોવા માટે www.megaoffer.snhighwayfoodmall.in</div>
            ` : `
            <div class="header-box" style="min-height:50px;margin-bottom:6px;">
            <div class="box-left" style="padding:4px;"><div class="sub-text">ગીફ્ટ રાઉન્ડ : <b>${roundDisplay}</b></div></div>
            <div class="box-mid" style="padding:4px;"><div style="font-weight:bold;font-size:13px;">ઓફર : ${schemeName} — Result (Contd.)</div></div>
            <div class="box-right" style="padding:4px;"><div class="sub-text">તારીખ : <b>${dateLabel}</b></div></div>
            </div>
            `;
            
            htmlChunks.push(`
            <div${pageBreakStyle}>
                ${headerBoxHtml}
                <table><thead>${thRow}</thead><tbody>${tableRowsHtml}</tbody></table>
            </div>`);
        });

        const isSpecificDraw = drawFilter !== "all";

        const watermarkStyles = isSpecificDraw ? `
.watermark-center{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);opacity:0.04;z-index:0;pointer-events:none}
.watermark-center img{width:450px;height:auto}
.watermark-lines{position:fixed;top:0;left:-50%;width:200%;height:200%;transform:rotate(-28deg);z-index:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between}
.wm-line{display:flex;gap:0;padding:7px 0;white-space:nowrap}
.wm-line span{font-size:9.5px;font-weight:800;letter-spacing:2.5px;color:#000;opacity:0.042;text-transform:uppercase;font-family:Arial,sans-serif}
` : '';

        const watermarkHtml = isSpecificDraw ? `
<div class="watermark-center"><img src="${targetLogo}" alt="wm" onerror="this.style.display='none'"/></div>
<div class="watermark-lines">${Array(55).fill(0).map(() => `<div class="wm-line">${Array(10).fill('<span>SN HIGHWAY FOOD MALL &nbsp;✦&nbsp; REAL TASTE IS BEST &nbsp;✦&nbsp; </span>').join('')}</div>`).join('\n')}</div>
` : '';

        const printContent = `<!DOCTYPE html><html><head><title>${t("winner_list_title")}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
<style>
@media print { @page { size: A4 portrait; margin: 6mm; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
body { font-family: 'Noto Sans Gujarati', Arial, sans-serif; margin: 0; padding: 0; color: #000; position: relative; }
${watermarkStyles}
.content-wrapper{position:relative;z-index:1}
.header-box{display:flex;width:100%;border:1px solid #000;margin-bottom:8px;min-height:90px}
.box-left{width:18%;border-right:1px solid #000;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:8px;text-align:center}
.box-mid{width:64%;border-right:1px solid #000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;text-align:center}
.box-right{width:18%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:8px;text-align:center}
.logo{height:50px;width:auto;object-fit:contain;display:block;margin-bottom:6px}
.draw-num{font-size:24px;font-weight:bold;margin-top:5px}
.sub-text{font-size:13px;margin:0}
.winner-title{font-size:16px;font-weight:bold;text-decoration:underline;margin-top:4px}
.website{text-align:center;font-size:12px;margin-bottom:12px}
table{width:100%;border-collapse:collapse;border:1.5px solid #8a6a2a}
thead tr{background-color:#8a6a2a!important}
th{color:#ffffff!important;background-color:#8a6a2a!important;padding:6px 4px;text-align:center;border:1px solid #a9854a;font-size:10.5px;font-weight:700;letter-spacing:0.3px;text-transform:uppercase}
th.text-left{text-align:left}
</style></head><body>
${watermarkHtml}
<div class="content-wrapper">
${htmlChunks.join("")}
</div></body></html>`;

        const win = window.open("", "_blank");
        if (win) { win.document.write(printContent); win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 800); }
    };

// ── EXPORT PDF (html2canvas — fixes Gujarati text mismatch, same pattern as FieldMasterList) ──
    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document... Please wait.");
        try {
            const html2canvas = (await import("html2canvas")).default;
            const { drawDate, thumbnailUrl, roundDisplay, schemeName } = getHeaderInfo();
            const targetLogo = thumbnailUrl || logo;
            const dateLabel = drawDate;
            const showPrizeDetails = drawFilter !== "all";

            const items = printWinners;
            const chunks: any[][] = [];
            let currentIndex = 0;
            while (currentIndex < items.length) {
                const limit = currentIndex === 0 ? 111 : 123;
                chunks.push(items.slice(currentIndex, currentIndex + limit));
                currentIndex += limit;
            }
            if (chunks.length === 0) chunks.push([]);

            const doc = new jsPDF("portrait", "pt", "a4");
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 15;

            const buildThreeColRows = (chunkItems: any[], startIndex: number) => {
                const totalRows = Math.ceil(chunkItems.length / 3);
                const rows: string[] = [];
                for (let r = 0; r < totalRows; r++) {
                    const makeCell = (idx: number) => {
                        if (idx < chunkItems.length) {
                            const w = chunkItems[idx];
                            return { sr: String(startIndex + idx + 1), ticket: w.ticket_number || "", prize: getPrizeName(w) };
                        }
                        return { sr: "", ticket: "", prize: "" };
                    };
                    const c1 = makeCell(r);
                    const c2 = makeCell(r + totalRows);
                    const c3 = makeCell(r + 2 * totalRows);

                    const isOdd = r % 2 === 0;
                    const rowBg = isOdd ? '#fdf6e3' : '#ffffff';
                    const srStyle = `style="padding:6px 4px;border:1px solid #e8d9b5;text-align:center;font-weight:800;color:#8a6a2a;background-color:rgba(197,160,89,0.25);${!showPrizeDetails ? 'width:8%;' : 'width:6%;'}"`;
                    const ticketStyle = `style="padding:6px 4px;border:1px solid #e8d9b5;text-align:center;font-weight:800;color:#a32d2a;background-color:${rowBg};${!showPrizeDetails ? 'width:25%;' : 'width:14%;'}"`;
                    const prizeStyle = `style="padding:6px 4px;border:1px solid #e8d9b5;text-align:left;font-weight:600;color:#4a3a1a;background-color:${rowBg};width:13.3%;"`;

                    const makeCells = (cell: { sr: string; ticket: string; prize: string }) => {
                        if (showPrizeDetails) {
                            return `<td ${srStyle}>${cell.sr}</td><td ${ticketStyle}>${cell.ticket}</td><td ${prizeStyle}>${cell.prize}</td>`;
                        }
                        return `<td ${srStyle}>${cell.sr}</td><td ${ticketStyle}>${cell.ticket}</td>`;
                    };

                    rows.push(`
                        <tr style="background-color:${rowBg};">
                            ${makeCells(c1)}
                            ${makeCells(c2)}
                            ${makeCells(c3)}
                        </tr>`);
                }
                return rows.join("");
            };

            const thPrize = showPrizeDetails ? `<th style="padding:6px;border:1px solid #a9854a;font-size:11px;text-align:left;width:13.3%;">Prize Details</th>` : '';
            const thSrWidth = !showPrizeDetails ? 'style="padding:6px;border:1px solid #a9854a;font-size:11px;text-align:center;width:8%;"' : 'style="padding:6px;border:1px solid #a9854a;font-size:11px;text-align:center;width:6%;"';
            const thTicketWidth = !showPrizeDetails ? 'style="padding:6px;border:1px solid #a9854a;font-size:11px;text-align:center;width:25%;"' : 'style="padding:6px;border:1px solid #a9854a;font-size:11px;text-align:center;width:14%;"';
            const headerHtml = `
                <tr style="background:#8a6a2a;color:#fff;">
                    <th ${thSrWidth}>Sr.</th>
                    <th ${thTicketWidth}>Ticket No.</th>
                    ${thPrize}
                    <th ${thSrWidth}>Sr.</th>
                    <th ${thTicketWidth}>Ticket No.</th>
                    ${thPrize}
                    <th ${thSrWidth}>Sr.</th>
                    <th ${thTicketWidth}>Ticket No.</th>
                    ${thPrize}
                </tr>`;

            let currentStartIndex = 0;
            for (let pageIdx = 0; pageIdx < chunks.length; pageIdx++) {
                const chunk = chunks[pageIdx];
                const startIndex = currentStartIndex;
                currentStartIndex += chunk.length;

                const container = document.createElement("div");
                container.style.position = "fixed";
                container.style.top = "-99999px";
                container.style.left = "0";
                container.style.width = "760px";
                container.style.background = "#ffffff";
                container.style.padding = "12px";
                container.style.fontFamily = "'Noto Sans Gujarati', 'Hind Vadodara', Arial, sans-serif";
                container.style.color = "#000";

                container.innerHTML = `
                    ${pageIdx === 0 ? `
                        <div style="display:flex;border:1px solid #000;margin-bottom:10px;min-height:80px;">
                            <div style="width:18%;border-right:1px solid #000;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:8px;text-align:center;">
                                <div style="font-size:12px;">ગીફ્ટ રાઉન્ડ :-</div>
                                <div style="font-size:22px;font-weight:bold;margin-top:4px;">${roundDisplay}</div>
                            </div>
                            <div style="width:64%;border-right:1px solid #000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;text-align:center;">
                                <img src="${targetLogo}" style="height:44px;object-fit:contain;margin-bottom:5px;" onerror="this.style.display='none'" />
                                <div style="font-weight:bold;font-size:14px;">ઓફર : ${schemeName}</div>
                                <div style="font-size:15px;font-weight:bold;text-decoration:underline;margin-top:3px;">WINNER LIST</div>
                            </div>
                            <div style="width:18%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:8px;text-align:center;">
                                <div style="font-size:12px;">તારીખ :-</div>
                                <div style="font-size:14px;font-weight:bold;margin-top:4px;">${dateLabel}</div>
                            </div>
                        </div>
                        <div style="text-align:center;font-size:11px;margin-bottom:10px;">ઓનલાઈન જોવા માટે www.megaoffer.snhighwayfoodmall.in</div>
                    ` : ""}
                    <table style="width:100%;border-collapse:collapse;font-size:11.5px;border:1.5px solid #8a6a2a;">
                        <thead>${headerHtml}</thead>
                        <tbody>${buildThreeColRows(chunk, startIndex)}</tbody>
                    </table>
                `;

                document.body.appendChild(container);

                try {
                    const canvas = await html2canvas(container, {
                        scale: 1.5,
                        useCORS: true,
                        backgroundColor: "#ffffff",
                    });

                    const imgData = canvas.toDataURL("image/jpeg", 0.92);
                    const imgWidth = pageWidth - margin * 2;
                    const imgHeight = (canvas.height * imgWidth) / canvas.width;

                    if (pageIdx > 0) doc.addPage();
                    doc.addImage(imgData, margin, margin, imgWidth, Math.min(imgHeight, pageHeight - margin * 2));
                } finally {
                    document.body.removeChild(container);
                }
            }

            doc.save("Winner_List.pdf");
            toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            console.error(e);
            toast.update(toastId, { render: "Failed to export PDF.", type: "error", isLoading: false, autoClose: 3000 });
        }
    };

    const confirmDelete = (id: number) => { setDeleteTargetId(id); setDeleteModal(true); };
    const handleConfirmedDelete = async () => {
        if (!deleteTargetId) return;
        try {
            setDeleting(true);
            await api.delete(`/api/admin/winners/${deleteTargetId}`);
            toast.success(t("delete_success"));
            setWinners(prev => prev.filter(s => s.id !== deleteTargetId));
            setSelectedIds(prev => prev.filter(id => id !== deleteTargetId));
        } catch { toast.error(t("delete_failed")); }
        finally { setDeleting(false); setDeleteModal(false); setDeleteTargetId(null); }
    };

    return (
        <div className="page-content winner-list-page" style={{ paddingTop: "110px" }}>
            <style>{`
                .winner-list-page { min-height: 100vh; }
                .winner-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
                .winner-toolbar .winner-search, .winner-toolbar .winner-draw-select { width: 180px; }
                .winner-tabs { overflow-x: auto; flex-wrap: nowrap !important; -webkit-overflow-scrolling: touch; scrollbar-width: thin; }
                .winner-tabs::-webkit-scrollbar { height: 6px; }
                .winner-tabs button { flex: 0 0 auto; white-space: nowrap; }
                .edit-draw-btn { transition: all 0.15s; }
                .edit-draw-btn:hover { transform: translateY(-1px); box-shadow: 0 2px 8px rgba(234,179,8,0.3) !important; }
                @media (max-width: 991.98px) {
                    .winner-list-page { padding-top: 90px !important; }
                    .winner-toolbar { width: 100%; }
                    .winner-toolbar .winner-draw-select { width: 48%; }
                    .winner-toolbar .winner-search { width: 100%; order: 99; }
                    .winner-toolbar > a, .winner-toolbar > button { flex: 1 1 auto; }
                }
                @media (max-width: 575.98px) {
                    .winner-header-top { flex-direction: column; align-items: flex-start !important; }
                    .winner-toolbar .winner-draw-select { width: 100%; }
                    .winner-toolbar > a, .winner-toolbar > button { width: 100%; }
                    .winner-toolbar > a > button { width: 100%; }
                }
            `}</style>

            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4">
                                <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center winner-header-top">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-semibold">{t("winner_list_title")}</h4>
                                        <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {filteredWinners.length}
                                        </Badge>
                                    </div>
                                    <div className="winner-toolbar">
                                        {/* All Draws Button */}
                                        <Button
                                            type="button"
                                            color={drawFilter === "all" ? "success" : "soft-secondary"}
                                            className={`px-3 py-2 fw-medium d-flex align-items-center gap-1 shadow-none ${drawFilter === "all" ? "text-white" : ""}`}
                                            style={{ height: "42px", borderRadius: "8px", fontSize: "14px" }}
                                            onClick={() => { setDrawFilter("all"); setCurrentPage(1); }}
                                        >
                                            <i className="ri-layout-grid-line"></i>
                                            <span>All Draws</span>
                                        </Button>

                                        {/* Specific Draw Dropdown (No All Draws inside) */}
                                        <Input
                                            type="select"
                                            value={drawFilter === "all" ? "" : drawFilter}
                                            onChange={e => { if (e.target.value) { setDrawFilter(e.target.value); setCurrentPage(1); } }}
                                            style={{ height: "42px", cursor: "pointer", width: "150px", borderRadius: "8px" }}
                                            className={`form-select-sm shadow-none winner-draw-select ${drawFilter !== "all" ? "border-success fw-semibold text-success" : "border-secondary-subtle"}`}
                                        >
                                            <option value="" disabled>Specific Draw...</option>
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
                                        <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-pdf-line me-1"></i> {t("pdf")}
                                        </Button>
                                        <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={() => handlePrint()} style={{ fontSize: "15px" }}>
                                            <i className="ri-printer-line me-1"></i> {t("print")}
                                        </Button>
                                        <Input type="text" placeholder={t("search_winners")} value={search}
                                            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                                            style={{ height: "42px" }} className="winner-search" />
                                    </div>
                                </div>
                            </CardHeader>

                            <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2 winner-tabs">
                                {filterTabs.map(tab => {
                                    const isActive = schemeFilter === tab.id;
                                    return (
                                        <button key={tab.id} type="button"
                                            onClick={() => { setSchemeFilter(tab.id as any); setDrawFilter("all"); setCurrentPage(1); }}
                                            className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border ${isActive ? 'btn-success' : 'btn-soft-secondary'}`}>
                                            <i className="ri-layout-grid-line"></i>
                                            <span className="fw-medium">{tab.label}</span>
                                            <span className={`badge rounded-pill ${isActive ? 'bg-body text-primary' : 'bg-secondary text-white'}`} style={{ fontSize: "11px" }}>{tab.count}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <CardBody>
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : (
                                    <>
                                        {drawFilter !== "all" && (
                                            <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
                                                <span className="text-muted" style={{ fontSize: '12px' }}>Showing:</span>
                                                {schemeFilter && <Badge color="success" pill>{schemeFilter}</Badge>}
                                                {drawFilter !== "all" && <Badge color="info" pill>Draw {drawFilter}</Badge>}
                                                <span className="text-muted" style={{ fontSize: '12px' }}>— {filteredWinners.length} winner{filteredWinners.length !== 1 ? 's' : ''}</span>
                                            </div>
                                        )}

                                        <div className="table-responsive">
                                            <Table hover className="align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "15px" }}>
                                                    <tr>
                                                        <th style={{ width: "40px" }}>
                                                            <Input type="checkbox" onChange={toggleSelectAll} checked={selectedIds.length === currentItems.length && currentItems.length > 0} />
                                                        </th>
                                                        <th>{t("sr_no")}</th>
                                                        <th>{t("scheme_name")}</th>
                                                        <th>{t("inst_no")}</th>
                                                        <th>{t("prize_name")}</th>
                                                        <th>{t("draw_date")}</th>
                                                        <th>{t("ticket_no")}</th>
                                                        <th className="text-end" style={{ paddingRight: "65px" }}>{t("actions")}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? (
                                                        currentItems.map((w, index) => (
                                                            <tr key={w.id}>
                                                                <td><Input type="checkbox" checked={selectedIds.includes(w.id)} onChange={() => toggleSelectOne(w.id)} /></td>
                                                                <td>{index + indexOfFirst + 1}</td>
                                                                <td className="text-primary fw-bold">{w.scheme?.scheme_name || "-"}</td>
                                                                <td className="text-body">#{w.installment?.installment_number || "-"}</td>
                                                                <td>{w.prize?.prize_name || "-"}</td>
                                                                <td>{w.prize?.draw_date || w.installment?.draw_date || "-"}</td>
                                                                <td className="text-danger fw-bold fs-6">{w.ticket_number}</td>
                                                                <td className="text-end">
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        <Button color="warning" size="sm" className="edit-draw-btn text-white fw-semibold"
                                                                            disabled={loadingSchemeDetails} onClick={() => handleBulkEdit(w)}
                                                                            title={`Edit draw for ${w.scheme?.scheme_name} — Draw #${w.installment?.installment_number}`}>
                                                                            {loadingSchemeDetails ? <Spinner size="sm" /> : <><i className="ri-edit-2-line me-1"></i>{t("bulk_edit")}</>}
                                                                        </Button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr><td colSpan={8} className="text-center py-4 text-muted">{t("no_winners_found")}.</td></tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    {t("showing")} <b>{indexOfFirst + 1}</b> {t("to")} <b>{Math.min(indexOfLast, filteredWinners.length)}</b> {t("of")} <b>{filteredWinners.length}</b> {t("entries")}
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage(p => p - 1)}>{t("previous")}</button>
                                                    </li>
                                                    {(() => {
                                                        const s = Math.floor((currentPage - 1) / 10) * 10 + 1;
                                                        const e = Math.min(s + 9, totalPages);
                                                        return Array.from({ length: e - s + 1 }, (_, i) => {
                                                            const page = s + i;
                                                            return (<li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}><button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button></li>);
                                                        });
                                                    })()}
                                                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage(p => p + 1)}>{t("next")}</button>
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

            <EditDrawModal editState={editModal} onClose={handleEditModalClose} onComplete={handleEditModalComplete} />

            <Modal isOpen={deleteModal} toggle={() => setDeleteModal(false)} centered size="sm">
                <ModalHeader toggle={() => setDeleteModal(false)} className="border-0 pb-0">
                    <span className="text-danger fw-bold"><i className="ri-error-warning-line me-2"></i>{t("confirm_delete")}</span>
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
        </div>
    );
};

export default WinnerList;
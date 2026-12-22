// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import {
//   Card, CardBody, Container, Table, Spinner,
//   Button, Input, FormGroup, Label, Row, Col, InputGroup
// } from "reactstrap";
// import { APIClient } from "../../helpers/api_helper";
// import { toast } from "react-toastify";
// import * as XLSX from "xlsx";
// import { saveAs } from "file-saver";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import logo from '../../assets/logo/OFFER LOGO.png';
// 
// const api = new APIClient();
// 
// /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Types & Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
// export interface Scheme { id: number; scheme_name: string; }
// export interface Installment { id: number; installment_name: string; }
// 
// export interface SubAgentGiftRow {
//   id: number;
//   fm_code: string;
//   agent_code: string;
//   sub_agent_code: string;
//   sub_agent_name: string;
//   phone: string;
//   village: string;
//   bill_no?: string;
//   note?: string;
//   is_saved?: boolean;
//   total_gifts: number;
//   gifts: Record<string, number>;
// }
// 
// const getArrayData = (res: any) => {
//     if (!res) return [];
//     if (Array.isArray(res)) return res;
//     if (res.data && Array.isArray(res.data)) return res.data;
//     if (res.data?.data && Array.isArray(res.data.data)) return res.data.data;
//     return [];
// };
// 
// /* // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• MAIN COMPONENT â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• //
// const SubAgentGiftReport: React.FC = () => {
//   const [schemes, setSchemes] = useState<Scheme[]>([]);
//   const [installments, setInstallments] = useState<Installment[]>([]);
//   
//   // Hierarchy Dropdowns
//   const [allManagements, setAllManagements] = useState<any[]>([]);
//   const [allFieldMasters, setAllFieldMasters] = useState<any[]>([]);
//   const [allAgents, setAllAgents] = useState<any[]>([]);
//   const [allSubAgents, setAllSubAgents] = useState<any[]>([]);
// 
//   const [loading, setLoading] = useState<boolean>(false);
//   const [searched, setSearched] = useState<boolean>(false);
// 
//   const [reportData, setReportData] = useState<SubAgentGiftRow[]>([]);
//   const [dynamicGiftCols, setDynamicGiftCols] = useState<string[]>([]);
//   const [newCustomGift, setNewCustomGift] = useState<string>("");
// 
//   const [filters, setFilters] = useState({
//     scheme_id: "",
//     installment_id: "", 
//     search_text: ""
//   });
// 
//   // Print Details
//   const [printDetails, setPrintDetails] = useState({
//       printDate: new Date().toISOString().split('T')[0],
//   });
// 
//   // â”€â”€ 1. Load Initial Data â”€â”€ //
//   const fetchInstallments = async (schemeId: string) => {
//     try {
//       const res = await api.get(`/api/admin/installments/scheme/${schemeId}`);
//       const fetched = getArrayData(res).map((item: any) => ({
//                  id: item.id,
//                  installment_name: item.installment_name || `Draw ${item.installment_number || item.id}`
//              }));
//       setInstallments(fetched);
//       
//       // Auto-select first installment in background to satisfy strict backend validations
//       if (fetched.length > 0) {
//         setFilters(prev => ({ ...prev, installment_id: String(fetched[0].id) }));
//       } else {
//         setFilters(prev => ({ ...prev, installment_id: "" }));
//       }
//     } catch (err) {
//       console.error(err);
//       setInstallments([]);
//     }
//   };
// 
//   useEffect(() => {
//     const fetchInitialData = async () => {
//         try {
//             const sRes = await api.get("/api/admin/schemes?per_page=1000");
//             const parsedSchemes = getArrayData(sRes);
//             setSchemes(parsedSchemes);
//             if (parsedSchemes.length > 0) {
//                 const sId = String(parsedSchemes[0].id);
//                 setFilters(p => ({ ...p, scheme_id: sId }));
//                 fetchInstallments(sId);
//             }
// 
//             const mRes = await api.get('/api/admin/managements?per_page=1000');
//             setAllManagements(getArrayData(mRes));
// 
//             const fmRes = await api.get('/api/admin/field-masters?per_page=1000');
//             setAllFieldMasters(getArrayData(fmRes));
// 
//             const aRes = await api.get('/api/admin/agents?per_page=1000');
//             setAllAgents(getArrayData(aRes));
// 
//             const saRes = await api.get('/api/admin/sub-agents?per_page=1000');
//             setAllSubAgents(getArrayData(saRes));
// 
//         } catch (error) {
//             toast.error("Failed to load initial data.");
//         }
//     };
//     fetchInitialData();
//   }, []);
// 
//   // â”€â”€ 3. Master Fetch Logic (Fix Duplicate Records Bug) â”€â”€ //
//   const handleSearch = useCallback(async () => {
//     if (!filters.scheme_id) {
//       toast.error("Please select a Scheme");
//       return;
//     }
// 
//     setLoading(true);
//     setReportData([]);
//     setDynamicGiftCols([]);
//     
//     try {
//       const params: any = { scheme_id: filters.scheme_id, per_page: 10000 };
//       if (filters.installment_id) params.installment_id = filters.installment_id;
// 
//       const [custRes, winRes, dispatchRes] = await Promise.all([
//           api.get(`/api/admin/customers?scheme_id=${filters.scheme_id}&per_page=10000${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null),
//           api.get(`/api/admin/winners?scheme_id=${filters.scheme_id}&per_page=10000`).catch(() => null),
//           api.get(`/api/admin/sub-agent-dispatches?scheme_id=${filters.scheme_id}&per_page=10000${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null)
//       ]);
// 
//       const customers = getArrayData(custRes);
//       const winners = getArrayData(winRes);
//       const dispatches = getArrayData(dispatchRes);
//       const dispatchMap = new Map<string, any>();
//       dispatches.forEach((d: any) => dispatchMap.set(String(d.sub_agent_id), d));
// 
//       let masterGiftList: string[] = [];
// 
//       const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
//       const schemeGifts = (activeScheme as any)?.gifts;
//       if (schemeGifts) {
//           try {
//               const parsed = JSON.parse(schemeGifts);
//               if (Array.isArray(parsed)) {
//                   parsed.forEach(g => {
//                       let gName = typeof g === 'string' ? g : (g?.name || g?.gift_name || g?.title);
//                       if (gName) {
//                           gName = String(gName).trim();
//                           if (!masterGiftList.includes(gName)) masterGiftList.push(gName);
//                       }
//                   });
//               }
//           } catch(e) { }
//       }
// 
//       const ticketToPrizeMap: Record<string, string> = {};
//       winners.forEach((w: any) => {
//           let pName = w.prize?.name || w.prize?.prize_name;
//           if (pName) {
//               pName = String(pName).trim();
//               if (w.ticket_number) ticketToPrizeMap[String(w.ticket_number)] = pName;
//               if (w.customer_id) ticketToPrizeMap[`cust_${w.customer_id}`] = pName;
//           }
//       });
// 
//       const fmDict: Record<number, string> = {};
//       allFieldMasters.forEach((fm: any) => fmDict[fm.id] = fm.fm_code || "-");
// 
//       const agDict: Record<number, { code: string, fm_code: string }> = {};
//       allAgents.forEach((ag: any) => {
//           const fmCode = ag.field_master?.fm_code || fmDict[ag.field_master_id] || "-";
//           agDict[ag.id] = { code: ag.agent_code || "-", fm_code: fmCode };
//       });
// 
//       // âœ… FIX 1: Pre-map all valid sub-agents to guarantee uniqueness and prevent rogue rows
//       const saMap = new Map<string, SubAgentGiftRow>();
//       const validSaIds = new Set<string>();
//       if (custRes && custRes.data && custRes.data.data) {
//           custRes.data.data.forEach((c: any) => {
//               if (c.sub_agent_id) validSaIds.add(String(c.sub_agent_id));
//           });
//       }
//       
//       allSubAgents.forEach((sa: any) => {
//           const agentInfo = agDict[sa.agent_id] || { code: "-", fm_code: "-" };
//           const fmCode = sa.agent?.field_master?.fm_code || agentInfo.fm_code;
//           const agentCode = sa.agent?.agent_code || agentInfo.code;
// 
//           saMap.set(String(sa.id), {
//               id: Number(sa.id),
//               fm_code: fmCode,
//               agent_code: agentCode,
//               sub_agent_code: sa.sub_agent_code || "-",
//               sub_agent_name: sa.name || "-",
//               phone: sa.phone || "-",
//               village: sa.village || "-",
//               bill_no: "",
//               note: "",
//               is_saved: false,
//               total_gifts: 0,
//               gifts: {}
//           });
//       });
// 
//       // âœ… FIX 2: Deduplicate customers (in case backend returns joined duplicates)
//       const seenCustomers = new Set();
// 
//       customers.forEach((c: any) => {
//           if (seenCustomers.has(c.id)) return;
//           seenCustomers.add(c.id);
// 
//           // âœ… FIX 3: Safe ID Extraction to prevent "[object Object]" bug
//           const saId = String(c.sub_agent?.id || c.sub_agent_id);
//           if (!saId || saId === "null" || saId === "undefined" || saId === "[object Object]") return;
// 
//           // Only process customers belonging to the filtered sub-agents
//           if (!saMap.has(saId)) return;
// 
//           const sa = saMap.get(saId)!;
//           
//           let gift = "No Choice";
//           if (c.ticket_number && ticketToPrizeMap[String(c.ticket_number)]) gift = ticketToPrizeMap[String(c.ticket_number)];
//           else if (c.id && ticketToPrizeMap[`cust_${c.id}`]) gift = ticketToPrizeMap[`cust_${c.id}`];
//           else if (c.prize?.name || c.prize?.prize_name) gift = c.prize.name || c.prize.prize_name;
//           else if (c.gift_choice || c.prize_name || c.gift_name || c.gift) gift = c.gift_choice || c.prize_name || c.gift_name || c.gift;
// 
//           gift = String(gift).trim();
//           if (!gift || gift === "null" || gift.toLowerCase() === "no choice selected") gift = "No Choice";
// 
//           if (!masterGiftList.includes(gift)) masterGiftList.push(gift);
// 
//           sa.gifts[gift] = (sa.gifts[gift] || 0) + 1;
//           sa.total_gifts += 1;
//       });
// 
//       // Apply saved dispatches
//       saMap.forEach((sa, saId) => {
//           if (dispatchMap.has(saId)) {
//               const d = dispatchMap.get(saId);
//               sa.bill_no = d.bill_no || "";
//               sa.is_saved = true;
//               if (d.gifts_data) {
//                   // Extract note if it exists in gifts_data
//                   if (d.gifts_data['Print NOTE'] !== undefined) {
//                       sa.note = String(d.gifts_data['Print NOTE']);
//                       delete d.gifts_data['Print NOTE'];
//                   } else if (d.gifts_data['__PRINT_NOTE__'] !== undefined) {
//                       sa.note = String(d.gifts_data['__PRINT_NOTE__']);
//                       delete d.gifts_data['__PRINT_NOTE__'];
//                   } else {
//                       sa.note = "";
//                   }
//                   
//                   // Override dynamic gifts with saved ones
//                   sa.gifts = { ...sa.gifts, ...d.gifts_data };
//                   sa.total_gifts = Object.values(sa.gifts).reduce((sum: any, val: any) => sum + (Number(val) || 0), 0);
//                   
//                   // Ensure saved gifts are in headers
//                   Object.keys(d.gifts_data).forEach(g => {
//                       if (!masterGiftList.includes(g)) masterGiftList.push(g);
//                   });
//               }
//           }
//       });
// 
//       // Clean headers from artifacts
//       masterGiftList = Array.from(new Set(masterGiftList.filter(g => g && g.trim() !== '' && g.trim() !== '.' && g !== 'Print NOTE' && !g.startsWith('__'))));
//       if (!masterGiftList.includes("No Choice")) { masterGiftList.push("No Choice"); }
// 
//       // Filter out sub-agents that have no customers in this scheme, 0 gifts, and no saved dispatch
//       let allRows = Array.from(saMap.values());
//       allRows = allRows.filter(r => r.total_gifts > 0 || r.is_saved || validSaIds.has(String(r.id)));
//       
//       allRows.sort((a, b) => a.sub_agent_code.localeCompare(b.sub_agent_code));
// 
//       setDynamicGiftCols(masterGiftList.sort());
//       setReportData(allRows);
//       setSearched(true);
// 
//       if (allRows.length === 0) toast.info("No sub-agents or customers found for these filters.");
// 
//     } catch (err: any) {
//       toast.error("Search failed âŒ");
//     } finally {
//       setLoading(false);
//     }
//   }, [filters, schemes, allFieldMasters, allAgents, allSubAgents]);
// 
//   // â”€â”€ 4. HANDLE ADDING CUSTOM GIFT COLUMN â”€â”€ //
//   const handleAddCustomGift = () => {
//       const formattedGift = newCustomGift.trim();
//       if (!formattedGift) return;
// 
//       if (dynamicGiftCols.includes(formattedGift)) {
//           toast.warning("This gift column already exists!");
//           return;
//       }
// 
//       setDynamicGiftCols(prev => [...prev, formattedGift]);
//       setNewCustomGift(""); 
//       toast.success(`Added new column for: ${formattedGift}`);
//   };
// 
//   // â”€â”€ 5. HANDLE MANUAL EDITS IN GRID â”€â”€ //
//   const handleGiftEdit = (saId: number, field: string, value: string) => {
//       setReportData(prev => prev.map(row => {
//           if (row.id === saId) {
//               if (field === 'bill_no') {
//                   return { ...row, bill_no: value };
//               } else if (field === 'note') {
//                   return { ...row, note: value };
//               } else {
//                   const numVal = value === "" ? 0 : parseInt(value, 10);
//                   const updatedGifts = { ...row.gifts, [field]: numVal };
//                   const newTotal = Object.values(updatedGifts).reduce((sum, val) => sum + (val || 0), 0);
//                   return { ...row, gifts: updatedGifts, total_gifts: newTotal };
//               }
//           }
//           return row;
//       }));
//   };
// 
//   const handleSaveDispatches = async () => {
//       try {
//           const payload = reportData.filter(r => r.bill_no || r.note || r.total_gifts > 0).map(r => {
//               const finalGifts = { ...r.gifts };
//               if (r.note) {
//                   finalGifts['Print NOTE'] = r.note as any;
//               }
//               const hasGifts = Object.keys(finalGifts).length > 0;
//               return {
//                   sub_agent_id: r.id,
//                   bill_no: r.bill_no ? r.bill_no : null,
//                   gifts_data: hasGifts ? finalGifts : null
//               };
//           });
// 
//           if (payload.length === 0) {
//               toast.info("No entries to save.");
//               return;
//           }
// 
//           await api.post('/api/admin/sub-agent-dispatches/save', {
//               scheme_id: filters.scheme_id,
//               installment_id: filters.installment_id || null,
//               dispatches: payload
//           });
//           toast.success("Sub Agent dispatch entries saved successfully!");
//           handleSearch();
//       } catch (error) {
//           console.error("Error saving sub-agent dispatches:", error);
//           toast.error("Failed to save dispatch entries.");
//       }
//   };
// 
//   const filteredData = useMemo(() => {
//     if (!filters.search_text) return reportData;
//     const term = filters.search_text.toLowerCase().trim();
//     return reportData.filter(r => 
//       r.sub_agent_code?.toLowerCase().includes(term) || r.sub_agent_name?.toLowerCase().includes(term) ||
//       r.fm_code?.toLowerCase().includes(term) || r.agent_code?.toLowerCase().includes(term) ||
//       r.phone?.toLowerCase().includes(term) || r.village?.toLowerCase().includes(term)
//     );
//   }, [reportData, filters.search_text]);
// 
//   // â”€â”€ 6. Exports â”€â”€ //
//   const exportToExcel = () => {
//       const wsData = filteredData.map((r, i) => {
//           const row: any = {
//               "Sr": i + 1, "FM Code": r.fm_code, "Agent": r.agent_code, 
//               "Sub Agent Name": r.sub_agent_name, "SA Code": r.sub_agent_code,
//               "Phone": r.phone, "Village": r.village, "Bill No": r.bill_no || ""
//           };
//           dynamicGiftCols.forEach(g => row[g] = r.gifts[g] || 0);
//           row["Print Note"] = r.note || "";
//           row["Total Gifts"] = r.total_gifts;
//           return row;
//       });
//       const ws = XLSX.utils.json_to_sheet(wsData);
//       const wb = XLSX.utils.book_new();
//       XLSX.utils.book_append_sheet(wb, ws, "Agent_Delivery");
//       saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Agent_Gift_Delivery.xlsx");
//   };
// 
//   // â”€â”€ 7. Advanced PDF Export (Golden/Gujarati Theme) â”€â”€ //
//   const exportToPDF = async () => {
//       const toastId = toast.loading("Preparing PDF Document... Please wait.");
//       const doc = new jsPDF('landscape');
//       let fontName = "helvetica";
//       let fontLoaded = false;
// 
//       try {
//           const fontUrlNormal = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
//           const fontUrlBold = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Bold.ttf';
//           
//           const [resNormal, resBold] = await Promise.all([
//               fetch(fontUrlNormal), fetch(fontUrlBold)
//           ]);
// 
//           if (resNormal.ok && resBold.ok) {
//               const bufNormal = await resNormal.arrayBuffer();
//               const bytesNormal = new Uint8Array(bufNormal);
//               let binNormal = '';
//               for (let i = 0; i < bytesNormal.byteLength; i++) binNormal += String.fromCharCode(bytesNormal[i]);
//               doc.addFileToVFS("GujaratiFont-Normal.ttf", window.btoa(binNormal));
//               doc.addFont("GujaratiFont-Normal.ttf", "GujaratiFont", "normal");
// 
//               const bufBold = await resBold.arrayBuffer();
//               const bytesBold = new Uint8Array(bufBold);
//               let binBold = '';
//               for (let i = 0; i < bytesBold.byteLength; i++) binBold += String.fromCharCode(bytesBold[i]);
//               doc.addFileToVFS("GujaratiFont-Bold.ttf", window.btoa(binBold));
//               doc.addFont("GujaratiFont-Bold.ttf", "GujaratiFont", "bold");
// 
//               fontName = "GujaratiFont";
//               fontLoaded = true;
//           }
//       } catch (e) { console.warn("Could not load Gujarati Font.", e); }
// 
//       try {
//           const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
//           const schemeName = activeScheme?.scheme_name || "N/A";
//           
//           let normalLogoBase64 = null;
//           try {
//               normalLogoBase64 = await fetch(logo).then(res => res.blob()).then(blob => new Promise<string>((resolve, reject) => {
//                   const reader = new FileReader();
//                   reader.onloadend = () => resolve(reader.result as string);
//                   reader.onerror = reject;
//                   reader.readAsDataURL(blob);
//               }));
//           } catch (err) { console.warn("Could not load logo", err); }
// 
//           let fullWatermarkBase64 = null;
//           try {
//               fullWatermarkBase64 = await new Promise<string | null>((resolve) => {
//                   const canvas = document.createElement("canvas");
//                   canvas.width = 1684; canvas.height = 1190; // Landscape sizes
//                   const ctx = canvas.getContext("2d");
//                   if (ctx) {
//                       ctx.globalAlpha = 0.042; ctx.font = "bold 19px Arial"; ctx.fillStyle = "#000000"; ctx.textBaseline = "middle";
//                       const textChunk = "SN HIGHWAY FOOD MALL  âœ¦  REAL TASTE IS BEST  âœ¦  ";
//                       const longText = Array(20).fill(textChunk).join("");
//                       ctx.save(); ctx.translate(1684 / 2, 1190 / 2); ctx.rotate(-28 * Math.PI / 180);
//                       for (let y = -1684; y < 1684; y += 45) ctx.fillText(longText, -1684 * 1.5, y);
//                       ctx.restore();
//                       const img = new Image(); img.crossOrigin = "Anonymous";
//                       img.onload = () => { ctx.globalAlpha = 0.07; const aspect = img.width / img.height; const finalW = aspect > 1 ? 450 : 450 * aspect; const finalH = aspect > 1 ? 450 / aspect : 450; ctx.drawImage(img, (1684 - finalW) / 2, (1190 - finalH) / 2, finalW, finalH); resolve(canvas.toDataURL("image/png")); };
//                       img.onerror = () => resolve(canvas.toDataURL("image/png"));
//                       img.src = logo;
//                   } else resolve(null);
//               });
//           } catch (err) { console.warn("Watermark error", err); }
// 
//           if (fullWatermarkBase64) doc.addImage(fullWatermarkBase64, "PNG", 0, 0, 297, 210);
// 
//           const startX = 10, startY = 10, boxH = 22, leftW = 45, midW = 187, rightW = 45;
//           doc.setDrawColor(0); doc.setLineWidth(0.3);
//           doc.rect(startX, startY, leftW, boxH);
//           doc.rect(startX + leftW, startY, midW, boxH);
//           doc.rect(startX + leftW + midW, startY, rightW, boxH);
// 
//           doc.setFont(fontName, "normal"); doc.setFontSize(10);
//           doc.text("", startX + leftW / 2, startY + 8, { align: "center" });
//           doc.setFont("helvetica", "bold"); doc.setFontSize(14);
//           doc.text("", startX + leftW / 2, startY + 16, { align: "center" });
// 
//           if (normalLogoBase64) { doc.addImage(normalLogoBase64, "PNG", startX + leftW + (midW / 2) - 10, startY + 2, 20, 18); }
// 
//           const textCenterX = startX + leftW + (midW / 2);
//           doc.setFont(fontName, "normal"); doc.setFontSize(11);
//           doc.text(`${fontLoaded ? "àª“àª«àª° :" : "Offer :"} ${String(schemeName || "")}`, textCenterX - 35, startY + 14, { align: "center" });
//           doc.setFont("helvetica", "bold"); doc.setFontSize(12);
//           const winnerTitle = "Sub Agent Delivery Ledger";
//           doc.text(winnerTitle, textCenterX + 45, startY + 14, { align: "center" });
//           const titleWidth = doc.getTextWidth(winnerTitle);
//           doc.line(textCenterX + 45 - titleWidth / 2, startY + 15, textCenterX + 45 + titleWidth / 2, startY + 15);
// 
//           doc.setFont(fontName, "normal"); doc.setFontSize(10);
//           doc.text(fontLoaded ? "àª¤àª¾àª°à«€àª– :-" : "Date :-", startX + leftW + midW + rightW / 2, startY + 8, { align: "center" });
//           doc.setFont("helvetica", "bold"); doc.setFontSize(12);
//           doc.text(String(printDetails.printDate || "-"), startX + leftW + midW + rightW / 2, startY + 16, { align: "center" });
// 
//           let yPos = startY + boxH + 6;
//           doc.setFont(fontName, "normal"); doc.setFontSize(9);
//           doc.text(fontLoaded ? "àª“àª¨àª²àª¾àªˆàª¨ àªœà«‹àªµàª¾ àª®àª¾àªŸà«‡ www.megaoffer.snhighwayfoodmall.in" : "Check online at www.megaoffer.snhighwayfoodmall.in", 148, yPos, { align: "center" });
//           yPos += 4;
// 
//           const head = [["Sr", "FM", "Agent", "Sub Agent Details", "Built / Bill No.", ...dynamicGiftCols, "Print NOTE", "Total"]];
//           const body = filteredData.map((r, i) => [
//               i + 1, r.fm_code, r.agent_code, `${r.sub_agent_name} - ${r.sub_agent_code}\n${r.phone} | ${r.village}`, r.bill_no || "",
//               ...dynamicGiftCols.map(g => r.gifts[g] || 0), r.note || "", r.total_gifts
//           ]);
// 
//           autoTable(doc, { 
//               head, body, startY: yPos, theme: 'grid',
//               styles: { font: fontName, fontSize: 8, lineColor: [232, 217, 181], lineWidth: 0.1, textColor: [74, 58, 26], valign: 'middle' }, 
//               headStyles: { fillColor: [138, 106, 42], textColor: [255,255,255], fontStyle: 'bold', font: 'helvetica', halign: 'center' },
//               alternateRowStyles: { fillColor: [253, 246, 227] },
//               columnStyles: {
//                   0: { halign: 'center', fontStyle: 'bold', textColor: [138, 106, 42] },
//                   1: { halign: 'center' },
//                   2: { halign: 'center' },
//                   3: { cellWidth: 50 },
//               }
//           });
//           
//           
//           doc.save(`Agent_Gift_Delivery.pdf`);
//           toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
//       } catch (error) {
//           console.error("PDF Generation failed", error);
//           toast.update(toastId, { render: "Failed to generate PDF.", type: "error", isLoading: false, autoClose: 5000 });
//       }
//   };
// 
//   // â”€â”€ 8. Print Functionality (Beautiful Golden/Gujarati Ledger UI) â”€â”€ //
//   const handlePrint = () => {
//         const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
// 
//         let giftHeaders = dynamicGiftCols.map(g => `<th>${g}</th>`).join('');
//         giftHeaders += `<th>Print NOTE</th>`;
// 
//         let rowsHtml = filteredData.map((r, i) => {
//             const isOdd = i % 2 === 0;
//             const rowBg = r.is_saved ? '#d1e7dd' : (isOdd ? '#fdf6e3' : '#ffffff');
//             let giftCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:${rowBg};">${r.gifts[g] || 0}</td>`).join('');
//             giftCells += `<td style="background-color:${rowBg};">${r.note || ''}</td>`;
//             
//             return `
//                 <tr style="background-color:${rowBg};">
//                     <td class="sr-cell">${i + 1}</td>
//                     <td>${r.fm_code}</td>
//                     <td>${r.agent_code}</td>
//                     <td class="text-left">
//                         <strong>${r.sub_agent_name} - ${r.sub_agent_code}</strong><br/>
//                         <span style="font-size:10px;color:#666;">${r.phone} &nbsp;|&nbsp; ${r.village}</span>
//                     </td>
//                     <td>${r.bill_no || ''}</td>
//                     ${giftCells}
//                     <td class="gift-cell" style="background-color:${rowBg}; font-size: 14px;">${r.total_gifts}</td>
//                 </tr>
//             `;
//         }).join('');
// 
//         let totalCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:#e8d9b5;">${filteredData.reduce((sum, r) => sum + (r.gifts[g] || 0), 0)}</td>`).join('');
//         totalCells += `<td style="background-color:#e8d9b5;"></td>`;
//         let grandTotal = filteredData.reduce((sum, r) => sum + r.total_gifts, 0);
// 
//         const win = window.open("", "_blank");
//         if (!win) return;
// 
//         win.document.write(`
//         <!DOCTYPE html>
//         <html>
//         <head>
//             <meta charset="utf-8">
//             <title>Delivery Ledger</title>
//             <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
//             <style>
//                 @page { margin: 0; size: landscape; }
//                 * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact!important; print-color-adjust: exact!important; }
//                 body { font-family: 'Noto Sans Gujarati', Arial, sans-serif; font-size: 12px; padding: 15px; background: #fff; position: relative; overflow: hidden; }
//                 
//                 // Watermark Layer //
//                 .watermark-center { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); z-index: 0; pointer-events: none; text-align: center; }
//                 .watermark-center img { width: 450px; opacity: 0.07; mix-blend-mode: multiply; display: block; }
//                 .watermark-lines { position: fixed; top: -50%; left: -30%; width: 160%; height: 200%; z-index: 0; pointer-events: none; overflow: hidden; transform: rotate(-28deg); }
//                 .wm-line { display: flex; gap: 0; padding: 7px 0; white-space: nowrap; }
//                 .wm-line span { font-size: 10px; font-weight: 800; letter-spacing: 2.5px; color: #000; opacity: 0.042; text-transform: uppercase; font-family: Arial, sans-serif; }
//                 
//                 .content-wrapper { position: relative; z-index: 1; }
//                 
//                 // Header Box Matches WinnerList //
//                 .header-box { display: flex; width: 100%; border: 1px solid #000; margin-bottom: 8px; min-height: 80px; background: #fff; }
//                 .box-left, .box-right { width: 15%; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 8px; text-align: center; border-right: 1px solid #000; }
//                 .box-right { border-right: none; border-left: 1px solid #000; }
//                 .box-mid { width: 70%; display: flex; flex-direction: row; align-items: center; justify-content: center; padding: 8px; text-align: center; gap: 20px; }
//                 .logo { height: 45px; width: auto; object-fit: contain; display: block; }
//                 .draw-num { font-size: 18px; font-weight: bold; margin-top: 5px; }
//                 .sub-text { font-size: 13px; margin: 0; font-weight: bold; }
//                 .winner-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-top: 4px; }
//                 .website { text-align: center; font-size: 12px; margin-bottom: 10px; font-weight: bold; }
//                 
//                 // Table Matches WinnerList //
//                 table { width: 100%; border-collapse: collapse; border: 1.5px solid #8a6a2a; margin-bottom: 15px; }
//                 thead tr { background-color: #8a6a2a !important; }
//                 th { color: #ffffff !important; background-color: #8a6a2a !important; padding: 6px 4px; text-align: center; border: 1px solid #a9854a; font-size: 11px; font-weight: 700; letter-spacing: 0.3px; text-transform: uppercase; }
//                 td { padding: 4px 4px; border: 1px solid #e8d9b5; font-size: 11px; text-align: center; font-weight: 600; color: #4a3a1a; vertical-align: middle; }
//                 .sr-cell { font-weight: 800; color: #8a6a2a; background-color: rgba(197,160,89,0.15); }
//                 .gift-cell { font-weight: 800; color: #a32d2a; font-size: 12px; }
//                 .text-left { text-align: left; padding-left: 10px; }
//                 
//                 // Footer Blocks //
//                 .footer-note { border: 1px solid #8a6a2a; padding: 8px; font-size: 11px; font-weight: bold; background: #fdf6e3; color: #4a3a1a; }
//                 .signatures { display: flex; justify-content: space-between; margin-top: 40px; padding: 0 40px; font-weight: bold; font-size: 12px; color: #4a3a1a; text-transform: uppercase; }
//             </style>
//         </head>
//         <body>
//             <div class="watermark-center"><img src="${logo}" /></div>
//             <div class="watermark-lines">
//                 ${Array(60).fill(0).map(() => `<div class="wm-line">${Array(20).fill('<span>SN HIGHWAY FOOD MALL &nbsp;âœ¦&nbsp; REAL TASTE IS BEST &nbsp;âœ¦&nbsp; </span>').join('')}</div>`).join('\n')}
//             </div>
//             
//             <div class="content-wrapper">
//                 <div class="header-box">
//                     <div class="box-left">
//                         <div class="sub-text"></div>
//                         <div class="draw-num"></div>
//                     </div>
//                     <div class="box-mid">
//                         <img src="${logo}" class="logo" onerror="this.style.display='none'" />
//                         <div>
//                             <div class="sub-text" style="font-size:15px;">àª“àª«àª° : ${activeScheme?.scheme_name || 'N/A'}</div>
//                             <div class="winner-title">Sub Agent Delivery Ledger</div>
//                         </div>
//                     </div>
//                     <div class="box-right">
//                         <div class="sub-text">àª¤àª¾àª°à«€àª– :-</div>
//                         <div class="sub-text" style="margin-top:5px;font-size:15px;">${printDetails.printDate}</div>
//                     </div>
//                 </div>
//                 
//                 <div class="website">àª“àª¨àª²àª¾àªˆàª¨ àªœà«‹àªµàª¾ àª®àª¾àªŸà«‡ www.megaoffer.snhighwayfoodmall.in</div>
//                 
//                 <table>
//                     <thead>
//                         <tr>
//                             <th style="width:3%;">Sr.</th>
//                             <th style="width:5%;">FM</th>
//                             <th style="width:5%;">Agent</th>
//                             <th class="text-left" style="width:18%;">Sub Agent Details</th>
//                             <th style="width:10%;">Built / Bill No.</th>
//                             ${giftHeaders}
//                             <th style="width:5%;">Total</th>
//                         </tr>
//                     </thead>
//                     <tbody>${rowsHtml}</tbody>
//                     <tfoot>
//                         <tr style="background-color:#e8d9b5;">
//                             <td colspan="5" style="text-align:right; font-weight:900; font-size:12px; color:#4a3a1a; padding-right: 15px;">GRAND TOTAL:</td>
//                             ${totalCells}
//                             <td class="gift-cell" style="font-size:14px; background-color:#e8d9b5;">${grandTotal}</td>
//                         </tr>
//                     </tfoot>
//                 </table>
// 
//                 <div class="signatures">
//                     <div>Receiver's Signature</div>
//                     <div>Authorized Signatory</div>
//                 </div>
//             </div>
//             <script>window.onload=function(){window.print();setTimeout(function(){window.close();},500);};</script>
//         </body>
//         </html>
//         `);
//         win.document.close();
//   };
// 
//   return (
//     <div className="page-content" style={{ paddingTop: "110px" }}>
//       <Container fluid>
// 
//         {// â•â• DATA FILTER SECTION â•â• //}
//         <Card className="border-0 shadow-sm mb-3 bg-body rounded-4">
//           <CardBody>
//             <Row className="g-3 align-items-end">
//               <Col md={2}>
//                 <FormGroup className="mb-0">
//                   <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Scheme <span className="text-danger">*</span></Label>
//                   <Input type="select" bsSize="sm" className="shadow-none border-secondary-subtle" value={filters.scheme_id} onChange={(e) => { 
//                     setFilters(prev => ({ ...prev, scheme_id: e.target.value })); 
//                     setSearched(false); 
//                     if (e.target.value) fetchInstallments(e.target.value);
//                     else { setInstallments([]); setFilters(prev => ({ ...prev, installment_id: "" })); }
//                   }}>
//                     <option value="">Select Scheme</option>
//                     {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
//                   </Input>
//                 </FormGroup>
//               </Col>
// 
//               <Col md={3}>
//                 <FormGroup className="mb-0">
//                   <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Quick Search Agent...</Label>
//                   <Input type="text" bsSize="sm" className="shadow-none border-secondary-subtle" placeholder="Code or Name..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
//                 </FormGroup>
//               </Col>
//             </Row>
//             <div className="mt-3 text-end">
//                 <Button color="dark" className="fw-bold px-5 shadow-sm" onClick={handleSearch} disabled={loading || !filters.scheme_id}>
//                   {loading ? <Spinner size="sm" /> : <><i className="ri-search-line me-1"></i> Load Report</>}
//                 </Button>
//             </div>
//           </CardBody>
//         </Card>
// 
//         {// â•â• PRINT SETTINGS & CUSTOM COLUMN SECTION â•â• //}
//         {searched && filteredData.length > 0 && (
//           <Card className="border border-success-subtle shadow-sm mb-4 rounded-4 bg-body-tertiary">
//             <CardBody className="py-3">
//               <h6 className="fw-bold text-success mb-3 border-bottom border-success-subtle pb-2"><i className="ri-printer-line me-1"></i> Print Settings & Details</h6>
//               <Row className="g-3 align-items-end">
//                 <Col md={2}>
//                   <FormGroup className="mb-0">
//                     <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>Report Date</Label>
//                     <Input type="date" bsSize="sm" className="shadow-none border-success-subtle" value={printDetails.printDate} onChange={(e) => setPrintDetails({...printDetails, printDate: e.target.value})} />
//                   </FormGroup>
//                 </Col>
// 
//                 <Col md={4}>
//                   <FormGroup className="mb-0 text-start">
//                     <Label className="fw-bold mb-1 text-primary" style={{ fontSize: 12 }}>Directly Add Gift Column</Label>
//                     <InputGroup size="md" className="shadow-sm">
//                         <Input 
//                             type="text" 
//                             className="border-primary-subtle shadow-none" 
//                             placeholder="e.g. LCD TV 12 inch..." 
//                             value={newCustomGift} 
//                             onChange={e => setNewCustomGift(e.target.value)} 
//                             onKeyPress={e => e.key === 'Enter' && handleAddCustomGift()}
//                         />
//                         <Button color="primary" className="fw-bold" onClick={handleAddCustomGift}>
//                             <i className="ri-add-line"></i> Add
//                         </Button>
//                     </InputGroup>
//                   </FormGroup>
//                 </Col>
// 
//                 <Col md={6} className="d-flex align-items-end justify-content-end gap-2">
//                   <Button color="success" size="md" onClick={handleSaveDispatches} className="fw-bold shadow-sm px-4">
//                       <i className="ri-save-3-line me-1"></i> Save Entries
//                   </Button>
//                   <Button color="success" size="md" outline onClick={exportToExcel} className="fw-bold shadow-sm bg-body" title="Export Excel"><i className="ri-file-excel-2-line"></i> Excel</Button>
//                   <Button color="danger" size="md" outline onClick={exportToPDF} className="fw-bold shadow-sm bg-body" title="Export PDF"><i className="ri-file-pdf-line"></i> PDF</Button>
//                   <Button color="primary" size="md" onClick={handlePrint} className="fw-bold shadow-lg"><i className="ri-printer-fill me-1"></i> Print Invoice</Button>
//                 </Col>
//               </Row>
//             </CardBody>
//           </Card>
//         )}
// 
//         {// â•â• EDITABLE GRID UI â•â• //}
//         {searched && (
//           <div>
//             <div className="d-flex justify-content-between align-items-center mb-2">
//                 <div className="alert alert-info py-2 m-0 fw-medium shadow-sm border-0 bg-opacity-25" style={{ fontSize: '13px' }}>
//                     <i className="ri-information-line me-2 fs-5 align-middle"></i>
//                     You can directly enter gift quantities in the table below before printing. Use the "Add Column" above to add missing gifts.
//                 </div>
//                 <div style={{ width: '250px' }}>
//                     <Input type="text" bsSize="sm" className="shadow-sm border-dark-subtle" placeholder="Quick Filter Rows..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
//                 </div>
//             </div>
// 
//             <Card className="border border-dark-subtle shadow-sm rounded-0">
//               <CardBody className="p-0 table-responsive" style={{ maxHeight: "65vh", overflowY: "auto" }}>
//                 <Table bordered hover className="align-middle mb-0 text-center m-0" style={{ fontSize: "13px", whiteSpace: "nowrap", borderCollapse: 'collapse' }}>
//                   <thead className="position-sticky top-0 shadow-sm bg-body-tertiary" style={{ zIndex: 1, borderBottom: '2px solid var(--bs-border-color)' }}>
//                     <tr>
//                       <th className="py-2 text-body fw-bold border-secondary" style={{ width: '40px' }}>Sr.</th>
//                       <th className="py-2 text-body fw-bold border-secondary">FM Code</th>
//                       <th className="py-2 text-body fw-bold border-secondary">Agent</th>
//                       <th className="py-2 text-body fw-bold border-secondary text-start ps-3">Sub Agent Details</th>
//                       <th className="py-2 text-body fw-bold border-secondary bg-warning bg-opacity-10" style={{ width: '120px' }}>Built / Bill No.</th>
//                       {dynamicGiftCols.map(gift => (
//                           <th key={gift} className="py-2 text-primary fw-bold border-dark bg-primary bg-opacity-10" style={{ minWidth: '90px', maxWidth: '140px', whiteSpace: 'normal', lineHeight: '1.2' }}>{gift}</th>
//                       ))}
//                       <th className="py-2 text-body fw-bold border-secondary bg-info bg-opacity-10" style={{ width: '150px' }}>Print NOTE</th>
//                       <th className="py-2 text-body fw-bold border-secondary bg-secondary bg-opacity-10">Total</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredData.length === 0 ? (
//                       <tr><td colSpan={5 + dynamicGiftCols.length} className="text-center py-5 text-muted fw-bold">No data found.</td></tr>
//                     ) : (
//                       filteredData.map((row, idx) => (
//                         <tr key={row.id} className={row.is_saved ? "bg-success-subtle" : ""}>
//                           <td className="text-center fw-medium border-dark-subtle text-muted">{idx + 1}</td>
//                           <td className="fw-bold border-dark-subtle">{row.fm_code}</td>
//                           <td className="fw-bold border-dark-subtle">{row.agent_code}</td>
//                           <td className="text-start ps-3 border-dark-subtle">
//                               <span className="fw-bold text-dark">{row.sub_agent_name} - {row.sub_agent_code}</span> <br/>
//                               <span className="text-muted small">{row.phone}</span> <br/>
//                               <span className="text-muted small">{row.village}</span>
//                           </td>
//                           <td className="border-dark-subtle p-1 bg-body">
//                               <Input 
//                                 type="text" 
//                                 bsSize="sm" 
//                                 className="border-0 text-center fw-bold shadow-none" 
//                                 placeholder="Bill No..." 
//                                 value={row.bill_no || ''} 
//                                 onChange={(e) => handleGiftEdit(row.id, 'bill_no', e.target.value)}
//                               />
//                           </td>
// 
//                           {// EDITABLE INPUT FIELDS FOR GIFTS //}
//                           {dynamicGiftCols.map(gift => (
//                               <td key={gift} className="border-dark-subtle p-1 bg-body">
//                                   <Input 
//                                       type="number" 
//                                       min="0"
//                                       bsSize="sm" 
//                                       className="text-center fw-bold text-danger border-danger-subtle shadow-none mx-auto" 
//                                       style={{ width: '65px' }} className="bg-danger-subtle text-danger"
//                                       value={row.gifts[gift] !== undefined && row.gifts[gift] !== 0 ? row.gifts[gift] : ''} 
//                                       onChange={(e) => handleGiftEdit(row.id, gift, e.target.value)}
//                                   />
//                               </td>
//                           ))}
// 
//                           <td className="border-dark-subtle p-1 bg-body">
//                               <Input 
//                                 type="text" 
//                                 bsSize="sm" 
//                                 className="border-0 text-center fw-bold shadow-none" 
//                                 placeholder="Note..." 
//                                 value={row.note || ''} 
//                                 onChange={(e) => handleGiftEdit(row.id, 'note', e.target.value)}
//                               />
//                           </td>
// 
//                           <td className="text-center fw-bold bg-secondary bg-opacity-10 border-dark-subtle fs-6">
//                               {row.total_gifts}
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                   {filteredData.length > 0 && (
//                       <tfoot className="fw-bold position-sticky bottom-0 shadow-sm" style={{ backgroundColor: '#e9ecef', borderTop: '2px solid #000' }}>
//                           <tr>
//                               <td colSpan={4} className="text-end pe-4 text-dark border-dark">GRAND TOTAL:</td>
//                               {// COLUMN TOTALS //}
//                               {dynamicGiftCols.map(gift => (
//                                   <td key={gift} className="text-danger fs-6 border-dark bg-primary bg-opacity-10">
//                                       {filteredData.reduce((sum, r) => sum + (r.gifts[gift] || 0), 0)}
//                                   </td>
//                               ))}
//                               <td className="border-dark bg-info bg-opacity-10"></td>
//                               <td className="text-dark fs-5 border-dark bg-secondary bg-opacity-25">
//                                   {filteredData.reduce((sum, r) => sum + r.total_gifts, 0)}
//                               </td>
//                           </tr>
//                       </tfoot>
//                   )}
//                 </Table>
//               </CardBody>
//             </Card>
//           </div>
//         )}
// 
//       </Container>
//     </div>
//   );
// };
// 
// export default SubAgentGiftReport;
// */
// 
// /* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• MAIN COMPONENT â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
// const SubAgentGiftReport: React.FC = () => {
//   const [schemes, setSchemes] = useState<Scheme[]>([]);
//   const [installments, setInstallments] = useState<Installment[]>([]);
//   
//   // Hierarchy Dropdowns
//   const [allManagements, setAllManagements] = useState<any[]>([]);
//   const [allFieldMasters, setAllFieldMasters] = useState<any[]>([]);
//   const [allAgents, setAllAgents] = useState<any[]>([]);
//   const [allSubAgents, setAllSubAgents] = useState<any[]>([]);
// 
//   const [loading, setLoading] = useState<boolean>(false);
//   const [searched, setSearched] = useState<boolean>(false);
// 
//   const [reportData, setReportData] = useState<SubAgentGiftRow[]>([]);
//   const [dynamicGiftCols, setDynamicGiftCols] = useState<string[]>([]);
//   const [newCustomGift, setNewCustomGift] = useState<string>("");
// 
//   const [filters, setFilters] = useState({
//     scheme_id: "",
//     installment_id: "", 
//     search_text: ""
//   });
// 
//   // Print Details
//   const [printDetails, setPrintDetails] = useState({
//       printDate: new Date().toISOString().split('T')[0],
//   });
// 
//   /* â”€â”€ 1. Load Initial Data â”€â”€ */
//   const fetchInstallments = async (schemeId: string) => {
//     try {
//       const res = await api.get(`/api/admin/installments/scheme/${schemeId}`);
//       const fetched = getArrayData(res).map((item: any) => ({
//                  id: item.id,
//                  installment_name: item.installment_name || `Draw ${item.installment_number || item.id}`
//              }));
//       setInstallments(fetched);
//       
//       // Auto-select first installment in background to satisfy strict backend validations
//       if (fetched.length > 0) {
//         setFilters(prev => ({ ...prev, installment_id: String(fetched[0].id) }));
//       } else {
//         setFilters(prev => ({ ...prev, installment_id: "" }));
//       }
//     } catch (err) {
//       console.error(err);
//       setInstallments([]);
//     }
//   };
// 
//   useEffect(() => {
//     const fetchInitialData = async () => {
//         try {
//             const sRes = await api.get("/api/admin/schemes?per_page=1000");
//             const parsedSchemes = getArrayData(sRes);
//             setSchemes(parsedSchemes);
//             if (parsedSchemes.length > 0) {
//                 const sId = String(parsedSchemes[0].id);
//                 setFilters(p => ({ ...p, scheme_id: sId }));
//                 fetchInstallments(sId);
//             }
// 
//             const mRes = await api.get('/api/admin/managements?per_page=1000');
//             setAllManagements(getArrayData(mRes));
// 
//             const fmRes = await api.get('/api/admin/field-masters?per_page=1000');
//             setAllFieldMasters(getArrayData(fmRes));
// 
//             const aRes = await api.get('/api/admin/agents?per_page=1000');
//             setAllAgents(getArrayData(aRes));
// 
//             const saRes = await api.get('/api/admin/sub-agents?per_page=1000');
//             setAllSubAgents(getArrayData(saRes));
// 
//         } catch (error) {
//             toast.error("Failed to load initial data.");
//         }
//     };
//     fetchInitialData();
//   }, []);
// 
//   /* â”€â”€ 3. Master Fetch Logic (Fix Duplicate Records Bug) â”€â”€ */
//   const handleSearch = useCallback(async () => {
//     // Removed scheme check
// 
// 
//     setLoading(true);
//     setReportData([]);
//     setDynamicGiftCols([]);
//     
//     try {
//       const params: any = { per_page: 10000 };
//       if (filters.installment_id) params.installment_id = filters.installment_id;
// 
//       const [custRes, winRes, dispatchRes] = await Promise.all([
//           api.get(`/api/admin/customers?per_page=10000${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null),
//           api.get(`/api/admin/winners?per_page=10000`).catch(() => null),
//           api.get(`/api/admin/sub-agent-dispatches?per_page=10000${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null)
//       ]);
// 
//       const customers = getArrayData(custRes);
//       const winners = getArrayData(winRes);
//       const dispatches = getArrayData(dispatchRes);
//       const dispatchMap = new Map<string, any>();
//       dispatches.forEach((d: any) => dispatchMap.set(String(d.sub_agent_id), d));
// 
//       let masterGiftList: string[] = [];
// 
//       const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
//       const schemeGifts = (activeScheme as any)?.gifts;
//       if (schemeGifts) {
//           try {
//               const parsed = JSON.parse(schemeGifts);
//               if (Array.isArray(parsed)) {
//                   parsed.forEach(g => {
//                       let gName = typeof g === 'string' ? g : (g?.name || g?.gift_name || g?.title);
//                       if (gName) {
//                           gName = String(gName).trim();
//                           if (!masterGiftList.includes(gName)) masterGiftList.push(gName);
//                       }
//                   });
//               }
//           } catch(e) { }
//       }
// 
//       const ticketToPrizeMap: Record<string, string> = {};
//       winners.forEach((w: any) => {
//           let pName = w.prize?.name || w.prize?.prize_name;
//           if (pName) {
//               pName = String(pName).trim();
//               if (w.ticket_number) ticketToPrizeMap[String(w.ticket_number)] = pName;
//               if (w.customer_id) ticketToPrizeMap[`cust_${w.customer_id}`] = pName;
//           }
//       });
// 
//       const fmDict: Record<number, string> = {};
//       allFieldMasters.forEach((fm: any) => fmDict[fm.id] = fm.fm_code || "-");
// 
//       const agDict: Record<number, { code: string, fm_code: string }> = {};
//       allAgents.forEach((ag: any) => {
//           const fmCode = ag.field_master?.fm_code || fmDict[ag.field_master_id] || "-";
//           agDict[ag.id] = { code: ag.agent_code || "-", fm_code: fmCode };
//       });
// 
//       // âœ… FIX 1: Pre-map all valid sub-agents to guarantee uniqueness and prevent rogue rows
//       const saMap = new Map<string, SubAgentGiftRow>();
//       const validSaIds = new Set<string>();
//       if (custRes && custRes.data && custRes.data.data) {
//           custRes.data.data.forEach((c: any) => {
//               if (c.sub_agent_id) validSaIds.add(String(c.sub_agent_id));
//           });
//       }
//       
//       allSubAgents.forEach((sa: any) => {
//           const agentInfo = agDict[sa.agent_id] || { code: "-", fm_code: "-" };
//           const fmCode = sa.agent?.field_master?.fm_code || agentInfo.fm_code;
//           const agentCode = sa.agent?.agent_code || agentInfo.code;
// 
//           saMap.set(String(sa.id), {
//               id: Number(sa.id),
//               fm_code: fmCode,
//               agent_code: agentCode,
//               sub_agent_code: sa.sub_agent_code || "-",
//               sub_agent_name: sa.name || "-",
//               phone: sa.phone || "-",
//               village: sa.village || "-",
//               bill_no: "",
//               note: "",
//               is_saved: false,
//               total_gifts: 0,
//               gifts: {}
//           });
//       });
// 
//       // âœ… FIX 2: Deduplicate customers (in case backend returns joined duplicates)
//       const seenCustomers = new Set();
// 
//       customers.forEach((c: any) => {
//           if (seenCustomers.has(c.id)) return;
//           seenCustomers.add(c.id);
// 
//           // âœ… FIX 3: Safe ID Extraction to prevent "[object Object]" bug
//           const saId = String(c.sub_agent?.id || c.sub_agent_id);
//           if (!saId || saId === "null" || saId === "undefined" || saId === "[object Object]") return;
// 
//           // Only process customers belonging to the filtered sub-agents
//           if (!saMap.has(saId)) return;
// 
//           const sa = saMap.get(saId)!;
//           
//           let gift = "No Choice";
//           if (c.ticket_number && ticketToPrizeMap[String(c.ticket_number)]) gift = ticketToPrizeMap[String(c.ticket_number)];
//           else if (c.id && ticketToPrizeMap[`cust_${c.id}`]) gift = ticketToPrizeMap[`cust_${c.id}`];
//           else if (c.prize?.name || c.prize?.prize_name) gift = c.prize.name || c.prize.prize_name;
//           else if (c.gift_choice || c.prize_name || c.gift_name || c.gift) gift = c.gift_choice || c.prize_name || c.gift_name || c.gift;
// 
//           gift = String(gift).trim();
//           if (!gift || gift === "null" || gift.toLowerCase() === "no choice selected") gift = "No Choice";
// 
//           if (!masterGiftList.includes(gift)) masterGiftList.push(gift);
// 
//           sa.gifts[gift] = (sa.gifts[gift] || 0) + 1;
//           sa.total_gifts += 1;
//       });
// 
//       // Apply saved dispatches
//       saMap.forEach((sa, saId) => {
//           if (dispatchMap.has(saId)) {
//               const d = dispatchMap.get(saId);
//               sa.bill_no = d.bill_no || "";
//               sa.is_saved = true;
//               if (d.gifts_data) {
//                   // Extract note if it exists in gifts_data
//                   if (d.gifts_data['Print NOTE'] !== undefined) {
//                       sa.note = String(d.gifts_data['Print NOTE']);
//                       delete d.gifts_data['Print NOTE'];
//                   } else if (d.gifts_data['__PRINT_NOTE__'] !== undefined) {
//                       sa.note = String(d.gifts_data['__PRINT_NOTE__']);
//                       delete d.gifts_data['__PRINT_NOTE__'];
//                   } else {
//                       sa.note = "";
//                   }
//                   
//                   // Override dynamic gifts with saved ones
//                   sa.gifts = { ...sa.gifts, ...d.gifts_data };
//                   sa.total_gifts = Object.values(sa.gifts).reduce((sum: any, val: any) => sum + (Number(val) || 0), 0);
//                   
//                   // Ensure saved gifts are in headers
//                   Object.keys(d.gifts_data).forEach(g => {
//                       if (!masterGiftList.includes(g)) masterGiftList.push(g);
//                   });
//               }
//           }
//       });
// 
//       // Clean headers from artifacts
//       masterGiftList = Array.from(new Set(masterGiftList.filter(g => g && g.trim() !== '' && g.trim() !== '.' && g !== 'Print NOTE' && !g.startsWith('__'))));
//       if (!masterGiftList.includes("No Choice")) { masterGiftList.push("No Choice"); }
// 
//       // Filter out sub-agents that have no customers in this scheme, 0 gifts, and no saved dispatch
//       let allRows = Array.from(saMap.values());
//       allRows = allRows.filter(r => r.total_gifts > 0 || r.is_saved || validSaIds.has(String(r.id)));
//       
//       allRows.sort((a, b) => a.sub_agent_code.localeCompare(b.sub_agent_code));
// 
//       setDynamicGiftCols(masterGiftList.sort());
//       setReportData(allRows);
//       setSearched(true);
// 
//       if (allRows.length === 0) toast.info("No sub-agents or customers found for these filters.");
// 
//     } catch (err: any) {
//       toast.error("Search failed âŒ");
//     } finally {
//       setLoading(false);
//     }
//   }, [filters, schemes, allFieldMasters, allAgents, allSubAgents]);
// 
//   /* â”€â”€ 4. HANDLE ADDING CUSTOM GIFT COLUMN â”€â”€ */
//   const handleAddCustomGift = () => {
//       const formattedGift = newCustomGift.trim();
//       if (!formattedGift) return;
// 
//       if (dynamicGiftCols.includes(formattedGift)) {
//           toast.warning("This gift column already exists!");
//           return;
//       }
// 
//       setDynamicGiftCols(prev => [...prev, formattedGift]);
//       setNewCustomGift(""); 
//       toast.success(`Added new column for: ${formattedGift}`);
//   };
// 
//   /* â”€â”€ 5. HANDLE MANUAL EDITS IN GRID â”€â”€ */
//   const handleGiftEdit = (saId: number, field: string, value: string) => {
//       setReportData(prev => prev.map(row => {
//           if (row.id === saId) {
//               if (field === 'bill_no') {
//                   return { ...row, bill_no: value };
//               } else if (field === 'note') {
//                   return { ...row, note: value };
//               } else {
//                   const numVal = value === "" ? 0 : parseInt(value, 10);
//                   const updatedGifts = { ...row.gifts, [field]: numVal };
//                   const newTotal = Object.values(updatedGifts).reduce((sum, val) => sum + (val || 0), 0);
//                   return { ...row, gifts: updatedGifts, total_gifts: newTotal };
//               }
//           }
//           return row;
//       }));
//   };
// 
//   const handleSaveDispatches = async () => {
//       try {
//           const payload = reportData.filter(r => r.bill_no || r.note || r.total_gifts > 0).map(r => {
//               const finalGifts = { ...r.gifts };
//               if (r.note) {
//                   finalGifts['Print NOTE'] = r.note as any;
//               }
//               const hasGifts = Object.keys(finalGifts).length > 0;
//               return {
//                   sub_agent_id: r.id,
//                   bill_no: r.bill_no ? r.bill_no : null,
//                   gifts_data: hasGifts ? finalGifts : null
//               };
//           });
// 
//           if (payload.length === 0) {
//               toast.info("No entries to save.");
//               return;
//           }
// 
//           await api.post('/api/admin/sub-agent-dispatches/save', {
//               scheme_id: filters.scheme_id,
//               installment_id: filters.installment_id || null,
//               dispatches: payload
//           });
//           toast.success("Sub Agent dispatch entries saved successfully!");
//           handleSearch();
//       } catch (error) {
//           console.error("Error saving sub-agent dispatches:", error);
//           toast.error("Failed to save dispatch entries.");
//       }
//   };
// 
//   const filteredData = useMemo(() => {
//     if (!filters.search_text) return reportData;
//     const term = filters.search_text.toLowerCase().trim();
//     return reportData.filter(r => 
//       r.sub_agent_code?.toLowerCase().includes(term) || r.sub_agent_name?.toLowerCase().includes(term) ||
//       r.fm_code?.toLowerCase().includes(term) || r.agent_code?.toLowerCase().includes(term) ||
//       r.phone?.toLowerCase().includes(term) || r.village?.toLowerCase().includes(term)
//     );
//   }, [reportData, filters.search_text]);
// 
//   /* â”€â”€ 6. Exports â”€â”€ */
//   const exportToExcel = () => {
//       const wsData = filteredData.map((r, i) => {
//           const row: any = {
//               "Sr": i + 1, "FM Code": r.fm_code, "Agent": r.agent_code, 
//               "Sub Agent Name": r.sub_agent_name, "SA Code": r.sub_agent_code,
//               "Phone": r.phone, "Village": r.village, "Bill No": r.bill_no || ""
//           };
//           dynamicGiftCols.forEach(g => row[g] = r.gifts[g] || 0);
//           row["Print Note"] = r.note || "";
//           row["Total Gifts"] = r.total_gifts;
//           return row;
//       });
//       const ws = XLSX.utils.json_to_sheet(wsData);
//       const wb = XLSX.utils.book_new();
//       XLSX.utils.book_append_sheet(wb, ws, "Agent_Delivery");
//       saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Agent_Gift_Delivery.xlsx");
//   };
// 
//   /* â”€â”€ 7. Advanced PDF Export (Golden/Gujarati Theme) â”€â”€ */
//   const exportToPDF = async () => {
//       const toastId = toast.loading("Preparing PDF Document... Please wait.");
//       const doc = new jsPDF('landscape');
//       let fontName = "helvetica";
//       let fontLoaded = false;
// 
//       try {
//           const fontUrlNormal = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
//           const fontUrlBold = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Bold.ttf';
//           
//           const [resNormal, resBold] = await Promise.all([
//               fetch(fontUrlNormal), fetch(fontUrlBold)
//           ]);
// 
//           if (resNormal.ok && resBold.ok) {
//               const bufNormal = await resNormal.arrayBuffer();
//               const bytesNormal = new Uint8Array(bufNormal);
//               let binNormal = '';
//               for (let i = 0; i < bytesNormal.byteLength; i++) binNormal += String.fromCharCode(bytesNormal[i]);
//               doc.addFileToVFS("GujaratiFont-Normal.ttf", window.btoa(binNormal));
//               doc.addFont("GujaratiFont-Normal.ttf", "GujaratiFont", "normal");
// 
//               const bufBold = await resBold.arrayBuffer();
//               const bytesBold = new Uint8Array(bufBold);
//               let binBold = '';
//               for (let i = 0; i < bytesBold.byteLength; i++) binBold += String.fromCharCode(bytesBold[i]);
//               doc.addFileToVFS("GujaratiFont-Bold.ttf", window.btoa(binBold));
//               doc.addFont("GujaratiFont-Bold.ttf", "GujaratiFont", "bold");
// 
//               fontName = "GujaratiFont";
//               fontLoaded = true;
//           }
//       } catch (e) { console.warn("Could not load Gujarati Font.", e); }
// 
//       try {
//           const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
//           const schemeName = activeScheme?.scheme_name || "N/A";
//           
//           let normalLogoBase64 = null;
//           try {
//               normalLogoBase64 = await fetch(logo).then(res => res.blob()).then(blob => new Promise<string>((resolve, reject) => {
//                   const reader = new FileReader();
//                   reader.onloadend = () => resolve(reader.result as string);
//                   reader.onerror = reject;
//                   reader.readAsDataURL(blob);
//               }));
//           } catch (err) { console.warn("Could not load logo", err); }
// 
//           let fullWatermarkBase64 = null;
//           try {
//               fullWatermarkBase64 = await new Promise<string | null>((resolve) => {
//                   const canvas = document.createElement("canvas");
//                   canvas.width = 1684; canvas.height = 1190; // Landscape sizes
//                   const ctx = canvas.getContext("2d");
//                   if (ctx) {
//                       ctx.globalAlpha = 0.042; ctx.font = "bold 19px Arial"; ctx.fillStyle = "#000000"; ctx.textBaseline = "middle";
//                       const textChunk = "SN HIGHWAY FOOD MALL  âœ¦  REAL TASTE IS BEST  âœ¦  ";
//                       const longText = Array(20).fill(textChunk).join("");
//                       ctx.save(); ctx.translate(1684 / 2, 1190 / 2); ctx.rotate(-28 * Math.PI / 180);
//                       for (let y = -1684; y < 1684; y += 45) ctx.fillText(longText, -1684 * 1.5, y);
//                       ctx.restore();
//                       const img = new Image(); img.crossOrigin = "Anonymous";
//                       img.onload = () => { ctx.globalAlpha = 0.07; const aspect = img.width / img.height; const finalW = aspect > 1 ? 450 : 450 * aspect; const finalH = aspect > 1 ? 450 / aspect : 450; ctx.drawImage(img, (1684 - finalW) / 2, (1190 - finalH) / 2, finalW, finalH); resolve(canvas.toDataURL("image/png")); };
//                       img.onerror = () => resolve(canvas.toDataURL("image/png"));
//                       img.src = logo;
//                   } else resolve(null);
//               });
//           } catch (err) { console.warn("Watermark error", err); }
// 
//           if (fullWatermarkBase64) doc.addImage(fullWatermarkBase64, "PNG", 0, 0, 297, 210);
// 
//           const startX = 10, startY = 10, boxH = 22, leftW = 45, midW = 187, rightW = 45;
//           doc.setDrawColor(0); doc.setLineWidth(0.3);
//           doc.rect(startX, startY, leftW, boxH);
//           doc.rect(startX + leftW, startY, midW, boxH);
//           doc.rect(startX + leftW + midW, startY, rightW, boxH);
// 
//           doc.setFont(fontName, "normal"); doc.setFontSize(10);
//           doc.text("", startX + leftW / 2, startY + 8, { align: "center" });
//           doc.setFont("helvetica", "bold"); doc.setFontSize(14);
//           doc.text("", startX + leftW / 2, startY + 16, { align: "center" });
// 
//           if (normalLogoBase64) { doc.addImage(normalLogoBase64, "PNG", startX + leftW + (midW / 2) - 10, startY + 2, 20, 18); }
// 
//           const textCenterX = startX + leftW + (midW / 2);
//           doc.setFont(fontName, "normal"); doc.setFontSize(11);
//           doc.text(`${fontLoaded ? "àª“àª«àª° :" : "Offer :"} ${String(schemeName || "")}`, textCenterX - 35, startY + 14, { align: "center" });
//           doc.setFont("helvetica", "bold"); doc.setFontSize(12);
//           const winnerTitle = "Sub Agent Delivery Ledger";
//           doc.text(winnerTitle, textCenterX + 45, startY + 14, { align: "center" });
//           const titleWidth = doc.getTextWidth(winnerTitle);
//           doc.line(textCenterX + 45 - titleWidth / 2, startY + 15, textCenterX + 45 + titleWidth / 2, startY + 15);
// 
//           doc.setFont(fontName, "normal"); doc.setFontSize(10);
//           doc.text(fontLoaded ? "àª¤àª¾àª°à«€àª– :-" : "Date :-", startX + leftW + midW + rightW / 2, startY + 8, { align: "center" });
//           doc.setFont("helvetica", "bold"); doc.setFontSize(12);
//           doc.text(String(printDetails.printDate || "-"), startX + leftW + midW + rightW / 2, startY + 16, { align: "center" });
// 
//           let yPos = startY + boxH + 6;
//           doc.setFont(fontName, "normal"); doc.setFontSize(9);
//           doc.text(fontLoaded ? "àª“àª¨àª²àª¾àªˆàª¨ àªœà«‹àªµàª¾ àª®àª¾àªŸà«‡ www.megaoffer.snhighwayfoodmall.in" : "Check online at www.megaoffer.snhighwayfoodmall.in", 148, yPos, { align: "center" });
//           yPos += 4;
// 
//           const head = [["Sr", "FM", "Agent", "Sub Agent Details", "Built / Bill No.", ...dynamicGiftCols, "Print NOTE", "Total"]];
//           const body = filteredData.map((r, i) => [
//               i + 1, r.fm_code, r.agent_code, `${r.sub_agent_name} - ${r.sub_agent_code}\n${r.phone} | ${r.village}`, r.bill_no || "",
//               ...dynamicGiftCols.map(g => r.gifts[g] || 0), r.note || "", r.total_gifts
//           ]);
// 
//           autoTable(doc, { 
//               head, body, startY: yPos, theme: 'grid',
//               styles: { font: fontName, fontSize: 8, lineColor: [232, 217, 181], lineWidth: 0.1, textColor: [74, 58, 26], valign: 'middle' }, 
//               headStyles: { fillColor: [138, 106, 42], textColor: [255,255,255], fontStyle: 'bold', font: 'helvetica', halign: 'center' },
//               alternateRowStyles: { fillColor: [253, 246, 227] },
//               columnStyles: {
//                   0: { halign: 'center', fontStyle: 'bold', textColor: [138, 106, 42] },
//                   1: { halign: 'center' },
//                   2: { halign: 'center' },
//                   3: { cellWidth: 50 },
//               }
//           });
//           
//           
//           doc.save(`Agent_Gift_Delivery.pdf`);
//           toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
//       } catch (error) {
//           console.error("PDF Generation failed", error);
//           toast.update(toastId, { render: "Failed to generate PDF.", type: "error", isLoading: false, autoClose: 5000 });
//       }
//   };
// 
//   /* â”€â”€ 8. Print Functionality (Beautiful Golden/Gujarati Ledger UI) â”€â”€ */
//   const handlePrint = () => {
//         const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
// 
//         let giftHeaders = dynamicGiftCols.map(g => `<th>${g}</th>`).join('');
//         giftHeaders += `<th>Print NOTE</th>`;
// 
//         let rowsHtml = filteredData.map((r, i) => {
//             const isOdd = i % 2 === 0;
//             const rowBg = r.is_saved ? '#d1e7dd' : (isOdd ? '#fdf6e3' : '#ffffff');
//             let giftCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:${rowBg};">${r.gifts[g] || 0}</td>`).join('');
//             giftCells += `<td style="background-color:${rowBg};">${r.note || ''}</td>`;
//             
//             return `
//                 <tr style="background-color:${rowBg};">
//                     <td class="sr-cell">${i + 1}</td>
//                     <td>${r.fm_code}</td>
//                     <td>${r.agent_code}</td>
//                     <td class="text-left">
//                         <strong>${r.sub_agent_name} - ${r.sub_agent_code}</strong><br/>
//                         <span style="font-size:10px;color:#666;">${r.phone} &nbsp;|&nbsp; ${r.village}</span>
//                     </td>
//                     <td>${r.bill_no || ''}</td>
//                     ${giftCells}
//                     <td class="gift-cell" style="background-color:${rowBg}; font-size: 14px;">${r.total_gifts}</td>
//                 </tr>
//             `;
//         }).join('');
// 
//         let totalCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:#e8d9b5;">${filteredData.reduce((sum, r) => sum + (r.gifts[g] || 0), 0)}</td>`).join('');
//         totalCells += `<td style="background-color:#e8d9b5;"></td>`;
//         let grandTotal = filteredData.reduce((sum, r) => sum + r.total_gifts, 0);
// 
//         const win = window.open("", "_blank");
//         if (!win) return;
// 
//         win.document.write(`
//         <!DOCTYPE html>
//         <html>
//         <head>
//             <meta charset="utf-8">
//             <title>Delivery Ledger</title>
//             <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
//             <style>
//                 @page { margin: 0; size: landscape; }
//                 * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact!important; print-color-adjust: exact!important; }
//                 body { font-family: 'Noto Sans Gujarati', Arial, sans-serif; font-size: 12px; padding: 15px; background: #fff; position: relative; overflow: hidden; }
//                 
//                 /* Watermark Layer */
//                 .watermark-center { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); z-index: 0; pointer-events: none; text-align: center; }
//                 .watermark-center img { width: 450px; opacity: 0.07; mix-blend-mode: multiply; display: block; }
//                 .watermark-lines { position: fixed; top: -50%; left: -30%; width: 160%; height: 200%; z-index: 0; pointer-events: none; overflow: hidden; transform: rotate(-28deg); }
//                 .wm-line { display: flex; gap: 0; padding: 7px 0; white-space: nowrap; }
//                 .wm-line span { font-size: 10px; font-weight: 800; letter-spacing: 2.5px; color: #000; opacity: 0.042; text-transform: uppercase; font-family: Arial, sans-serif; }
//                 
//                 .content-wrapper { position: relative; z-index: 1; }
//                 
//                 /* Header Box Matches WinnerList */
//                 .header-box { display: flex; width: 100%; border: 1px solid #000; margin-bottom: 8px; min-height: 80px; background: #fff; }
//                 .box-left, .box-right { width: 15%; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 8px; text-align: center; border-right: 1px solid #000; }
//                 .box-right { border-right: none; border-left: 1px solid #000; }
//                 .box-mid { width: 70%; display: flex; flex-direction: row; align-items: center; justify-content: center; padding: 8px; text-align: center; gap: 20px; }
//                 .logo { height: 45px; width: auto; object-fit: contain; display: block; }
//                 .draw-num { font-size: 18px; font-weight: bold; margin-top: 5px; }
//                 .sub-text { font-size: 13px; margin: 0; font-weight: bold; }
//                 .winner-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-top: 4px; }
//                 .website { text-align: center; font-size: 12px; margin-bottom: 10px; font-weight: bold; }
//                 
//                 /* Table Matches WinnerList */
//                 table { width: 100%; border-collapse: collapse; border: 1.5px solid #8a6a2a; margin-bottom: 15px; }
//                 thead tr { background-color: #8a6a2a !important; }
//                 th { color: #ffffff !important; background-color: #8a6a2a !important; padding: 6px 4px; text-align: center; border: 1px solid #a9854a; font-size: 11px; font-weight: 700; letter-spacing: 0.3px; text-transform: uppercase; }
//                 td { padding: 4px 4px; border: 1px solid #e8d9b5; font-size: 11px; text-align: center; font-weight: 600; color: #4a3a1a; vertical-align: middle; }
//                 .sr-cell { font-weight: 800; color: #8a6a2a; background-color: rgba(197,160,89,0.15); }
//                 .gift-cell { font-weight: 800; color: #a32d2a; font-size: 12px; }
//                 .text-left { text-align: left; padding-left: 10px; }
//                 
//                 /* Footer Blocks */
//                 .footer-note { border: 1px solid #8a6a2a; padding: 8px; font-size: 11px; font-weight: bold; background: #fdf6e3; color: #4a3a1a; }
//                 .signatures { display: flex; justify-content: space-between; margin-top: 40px; padding: 0 40px; font-weight: bold; font-size: 12px; color: #4a3a1a; text-transform: uppercase; }
//             </style>
//         </head>
//         <body>
//             <div class="watermark-center"><img src="${logo}" /></div>
//             <div class="watermark-lines">
//                 ${Array(60).fill(0).map(() => `<div class="wm-line">${Array(20).fill('<span>SN HIGHWAY FOOD MALL &nbsp;âœ¦&nbsp; REAL TASTE IS BEST &nbsp;âœ¦&nbsp; </span>').join('')}</div>`).join('\n')}
//             </div>
//             
//             <div class="content-wrapper">
//                 <div class="header-box">
//                     <div class="box-left">
//                         <div class="sub-text"></div>
//                         <div class="draw-num"></div>
//                     </div>
//                     <div class="box-mid">
//                         <img src="${logo}" class="logo" onerror="this.style.display='none'" />
//                         <div>
//                             <div class="sub-text" style="font-size:15px;">àª“àª«àª° : ${activeScheme?.scheme_name || 'N/A'}</div>
//                             <div class="winner-title">Sub Agent Delivery Ledger</div>
//                         </div>
//                     </div>
//                     <div class="box-right">
//                         <div class="sub-text">àª¤àª¾àª°à«€àª– :-</div>
//                         <div class="sub-text" style="margin-top:5px;font-size:15px;">${printDetails.printDate}</div>
//                     </div>
//                 </div>
//                 
//                 <div class="website">àª“àª¨àª²àª¾àªˆàª¨ àªœà«‹àªµàª¾ àª®àª¾àªŸà«‡ www.megaoffer.snhighwayfoodmall.in</div>
//                 
//                 <table>
//                     <thead>
//                         <tr>
//                             <th style="width:3%;">Sr.</th>
//                             <th style="width:5%;">FM</th>
//                             <th style="width:5%;">Agent</th>
//                             <th class="text-left" style="width:18%;">Sub Agent Details</th>
//                             <th style="width:10%;">Built / Bill No.</th>
//                             ${giftHeaders}
//                             <th style="width:5%;">Total</th>
//                         </tr>
//                     </thead>
//                     <tbody>${rowsHtml}</tbody>
//                     <tfoot>
//                         <tr style="background-color:#e8d9b5;">
//                             <td colspan="5" style="text-align:right; font-weight:900; font-size:12px; color:#4a3a1a; padding-right: 15px;">GRAND TOTAL:</td>
//                             ${totalCells}
//                             <td class="gift-cell" style="font-size:14px; background-color:#e8d9b5;">${grandTotal}</td>
//                         </tr>
//                     </tfoot>
//                 </table>
// 
//                 <div class="signatures">
//                     <div>Receiver's Signature</div>
//                     <div>Authorized Signatory</div>
//                 </div>
//             </div>
//             <script>window.onload=function(){window.print();setTimeout(function(){window.close();},500);};</script>
//         </body>
//         </html>
//         `);
//         win.document.close();
//   };
// 
//   return (
//     <div className="page-content" style={{ paddingTop: "110px" }}>
//       <Container fluid>
// 
//         {/* â•â• DATA FILTER SECTION â•â• */}
//         <Card className="border-0 shadow-sm mb-3 bg-body rounded-4">
//           <CardBody>
//             <Row className="g-3 align-items-end">
//               <Col md={2}>
//                 <FormGroup className="mb-0">
//                   <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Scheme <span className="text-danger">*</span></Label>
//                   <Input type="select" bsSize="sm" className="shadow-none border-secondary-subtle" value={filters.scheme_id} onChange={(e) => { 
//                     setFilters(prev => ({ ...prev, scheme_id: e.target.value })); 
//                     setSearched(false); 
//                     if (e.target.value) fetchInstallments(e.target.value);
//                     else { setInstallments([]); setFilters(prev => ({ ...prev, installment_id: "" })); }
//                   }}>
//                     <option value="">Select Scheme</option>
//                     {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
//                   </Input>
//                 </FormGroup>
//               </Col>
// 
//               <Col md={3}>
//                 <FormGroup className="mb-0">
//                   <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Quick Search Agent...</Label>
//                   <Input type="text" bsSize="sm" className="shadow-none border-secondary-subtle" placeholder="Code or Name..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
//                 </FormGroup>
//               </Col>
//             </Row>
//             <div className="mt-3 text-end">
//                 <Button color="dark" className="fw-bold px-5 shadow-sm" onClick={handleSearch} disabled={loading || !filters.scheme_id}>
//                   {loading ? <Spinner size="sm" /> : <><i className="ri-search-line me-1"></i> Load Report</>}
//                 </Button>
//             </div>
//           </CardBody>
//         </Card>
// 
//         {/* â•â• PRINT SETTINGS & CUSTOM COLUMN SECTION â•â• */}
//         {searched && filteredData.length > 0 && (
//           <Card className="border border-success-subtle shadow-sm mb-4 rounded-4 bg-body-tertiary">
//             <CardBody className="py-3">
//               <h6 className="fw-bold text-success mb-3 border-bottom border-success-subtle pb-2"><i className="ri-printer-line me-1"></i> Print Settings & Details</h6>
//               <Row className="g-3 align-items-end">
//                 <Col md={2}>
//                   <FormGroup className="mb-0">
//                     <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>Report Date</Label>
//                     <Input type="date" bsSize="sm" className="shadow-none border-success-subtle" value={printDetails.printDate} onChange={(e) => setPrintDetails({...printDetails, printDate: e.target.value})} />
//                   </FormGroup>
//                 </Col>
// 
//                 <Col md={4}>
//                   <FormGroup className="mb-0 text-start">
//                     <Label className="fw-bold mb-1 text-primary" style={{ fontSize: 12 }}>Directly Add Gift Column</Label>
//                     <InputGroup size="md" className="shadow-sm">
//                         <Input 
//                             type="text" 
//                             className="border-primary-subtle shadow-none" 
//                             placeholder="e.g. LCD TV 12 inch..." 
//                             value={newCustomGift} 
//                             onChange={e => setNewCustomGift(e.target.value)} 
//                             onKeyPress={e => e.key === 'Enter' && handleAddCustomGift()}
//                         />
//                         <Button color="primary" className="fw-bold" onClick={handleAddCustomGift}>
//                             <i className="ri-add-line"></i> Add
//                         </Button>
//                     </InputGroup>
//                   </FormGroup>
//                 </Col>
// 
//                 <Col md={6} className="d-flex align-items-end justify-content-end gap-2">
//                   <Button color="success" size="md" onClick={handleSaveDispatches} className="fw-bold shadow-sm px-4">
//                       <i className="ri-save-3-line me-1"></i> Save Entries
//                   </Button>
//                   <Button color="success" size="md" outline onClick={exportToExcel} className="fw-bold shadow-sm bg-body" title="Export Excel"><i className="ri-file-excel-2-line"></i> Excel</Button>
//                   <Button color="danger" size="md" outline onClick={exportToPDF} className="fw-bold shadow-sm bg-body" title="Export PDF"><i className="ri-file-pdf-line"></i> PDF</Button>
//                   <Button color="primary" size="md" onClick={handlePrint} className="fw-bold shadow-lg"><i className="ri-printer-fill me-1"></i> Print Invoice</Button>
//                 </Col>
//               </Row>
//             </CardBody>
//           </Card>
//         )}
// 
//         {/* â•â• EDITABLE GRID UI â•â• */}
//         {searched && (
//           <div>
//             <div className="d-flex justify-content-between align-items-center mb-2">
//                 <div className="alert alert-info py-2 m-0 fw-medium shadow-sm border-0 bg-opacity-25" style={{ fontSize: '13px' }}>
//                     <i className="ri-information-line me-2 fs-5 align-middle"></i>
//                     You can directly enter gift quantities in the table below before printing. Use the "Add Column" above to add missing gifts.
//                 </div>
//                 <div style={{ width: '250px' }}>
//                     <Input type="text" bsSize="sm" className="shadow-sm border-dark-subtle" placeholder="Quick Filter Rows..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
//                 </div>
//             </div>
// 
//             <Card className="border border-dark-subtle shadow-sm rounded-0">
//               <CardBody className="p-0 table-responsive" style={{ maxHeight: "65vh", overflowY: "auto" }}>
//                 <Table bordered hover className="align-middle mb-0 text-center m-0" style={{ fontSize: "13px", whiteSpace: "nowrap", borderCollapse: 'collapse' }}>
//                   <thead className="position-sticky top-0 shadow-sm bg-body-tertiary" style={{ zIndex: 1, borderBottom: '2px solid var(--bs-border-color)' }}>
//                     <tr>
//                       <th className="py-2 text-body fw-bold border-secondary" style={{ width: '40px' }}>Sr.</th>
//                       <th className="py-2 text-body fw-bold border-secondary">FM Code</th>
//                       <th className="py-2 text-body fw-bold border-secondary">Agent</th>
//                       <th className="py-2 text-body fw-bold border-secondary text-start ps-3">Sub Agent Details</th>
//                       <th className="py-2 text-body fw-bold border-secondary bg-warning bg-opacity-10" style={{ width: '120px' }}>Built / Bill No.</th>
//                       {dynamicGiftCols.map(gift => (
//                           <th key={gift} className="py-2 text-primary fw-bold border-dark bg-primary bg-opacity-10" style={{ minWidth: '90px', maxWidth: '140px', whiteSpace: 'normal', lineHeight: '1.2' }}>{gift}</th>
//                       ))}
//                       <th className="py-2 text-body fw-bold border-secondary bg-info bg-opacity-10" style={{ width: '150px' }}>Print NOTE</th>
//                       <th className="py-2 text-body fw-bold border-secondary bg-secondary bg-opacity-10">Total</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredData.length === 0 ? (
//                       <tr><td colSpan={5 + dynamicGiftCols.length} className="text-center py-5 text-muted fw-bold">No data found.</td></tr>
//                     ) : (
//                       filteredData.map((row, idx) => (
//                         <tr key={row.id} className={row.is_saved ? "bg-success-subtle" : ""}>
//                           <td className="text-center fw-medium border-dark-subtle text-muted">{idx + 1}</td>
//                           <td className="fw-bold border-dark-subtle">{row.fm_code}</td>
//                           <td className="fw-bold border-dark-subtle">{row.agent_code}</td>
//                           <td className="text-start ps-3 border-dark-subtle">
//                               <span className="fw-bold text-dark">{row.sub_agent_name} - {row.sub_agent_code}</span> <br/>
//                               <span className="text-muted small">{row.phone}</span> <br/>
//                               <span className="text-muted small">{row.village}</span>
//                           </td>
//                           <td className="border-dark-subtle p-1 bg-body">
//                               <Input 
//                                 type="text" 
//                                 bsSize="sm" 
//                                 className="border-0 text-center fw-bold shadow-none" 
//                                 placeholder="Bill No..." 
//                                 value={row.bill_no || ''} 
//                                 onChange={(e) => handleGiftEdit(row.id, 'bill_no', e.target.value)}
//                               />
//                           </td>
// 
//                           {/* EDITABLE INPUT FIELDS FOR GIFTS */}
//                           {dynamicGiftCols.map(gift => (
//                               <td key={gift} className="border-dark-subtle p-1 bg-body">
//                                   <Input 
//                                       type="number" 
//                                       min="0"
//                                       bsSize="sm" 
//                                       className="text-center fw-bold text-danger border-danger-subtle shadow-none mx-auto" 
//                                       style={{ width: '65px' }} className="bg-danger-subtle text-danger"
//                                       value={row.gifts[gift] !== undefined && row.gifts[gift] !== 0 ? row.gifts[gift] : ''} 
//                                       onChange={(e) => handleGiftEdit(row.id, gift, e.target.value)}
//                                   />
//                               </td>
//                           ))}
// 
//                           <td className="border-dark-subtle p-1 bg-body">
//                               <Input 
//                                 type="text" 
//                                 bsSize="sm" 
//                                 className="border-0 text-center fw-bold shadow-none" 
//                                 placeholder="Note..." 
//                                 value={row.note || ''} 
//                                 onChange={(e) => handleGiftEdit(row.id, 'note', e.target.value)}
//                               />
//                           </td>
// 
//                           <td className="text-center fw-bold bg-secondary bg-opacity-10 border-dark-subtle fs-6">
//                               {row.total_gifts}
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                   {filteredData.length > 0 && (
//                       <tfoot className="fw-bold position-sticky bottom-0 shadow-sm" style={{ backgroundColor: '#e9ecef', borderTop: '2px solid #000' }}>
//                           <tr>
//                               <td colSpan={4} className="text-end pe-4 text-dark border-dark">GRAND TOTAL:</td>
//                               {/* COLUMN TOTALS */}
//                               {dynamicGiftCols.map(gift => (
//                                   <td key={gift} className="text-danger fs-6 border-dark bg-primary bg-opacity-10">
//                                       {filteredData.reduce((sum, r) => sum + (r.gifts[gift] || 0), 0)}
//                                   </td>
//                               ))}
//                               <td className="border-dark bg-info bg-opacity-10"></td>
//                               <td className="text-dark fs-5 border-dark bg-secondary bg-opacity-25">
//                                   {filteredData.reduce((sum, r) => sum + r.total_gifts, 0)}
//                               </td>
//                           </tr>
//                       </tfoot>
//                   )}
//                 </Table>
//               </CardBody>
//             </Card>
//           </div>
//         )}
// 
//       </Container>
//     </div>
//   );
// };
// 
// export default SubAgentGiftReport;

// ==================== NEW ACTIVE CODE ====================

import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Card, CardBody, Container, Table, Spinner,
  Button, Input, FormGroup, Label, Row, Col, InputGroup,
  Modal, ModalHeader, ModalBody, ModalFooter
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from '../../assets/logo/OFFER LOGO.png';

const api = new APIClient();

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Types & Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export interface Scheme { id: number; scheme_name: string; }
export interface Installment { id: number; installment_name: string; }

export interface SubAgentGiftRow {
  id: number;
  fm_code: string;
  agent_code: string;
  sub_agent_code: string;
  sub_agent_name: string;
  phone: string;
  village: string;
  bill_no?: string;
  note?: string;
  is_saved?: boolean;
  total_gifts: number;
  gifts: Record<string, number>;
}

const getArrayData = (res: any) => {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    if (res.data && Array.isArray(res.data)) return res.data;
    if (res.data?.data && Array.isArray(res.data.data)) return res.data.data;
    return [];
};

/* // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• MAIN COMPONENT â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• //
const SubAgentGiftReport: React.FC = () => {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);
  
  // Hierarchy Dropdowns
  const [allManagements, setAllManagements] = useState<any[]>([]);
  const [allFieldMasters, setAllFieldMasters] = useState<any[]>([]);
  const [allAgents, setAllAgents] = useState<any[]>([]);
  const [allSubAgents, setAllSubAgents] = useState<any[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);

  const [reportData, setReportData] = useState<SubAgentGiftRow[]>([]);
  const [dynamicGiftCols, setDynamicGiftCols] = useState<string[]>([]);
  const [newCustomGift, setNewCustomGift] = useState<string>("");

  const [filters, setFilters] = useState({
    scheme_id: "",
    installment_id: "", 
    search_text: ""
  });

  // Print Details
  const [printDetails, setPrintDetails] = useState({
      printDate: new Date().toISOString().split('T')[0],
  });

  // â”€â”€ 1. Load Initial Data â”€â”€ //
  const fetchInstallments = async (schemeId: string) => {
    try {
      const res = await api.get(`/api/admin/installments/scheme/${schemeId}`);
      const fetched = getArrayData(res).map((item: any) => ({
                 id: item.id,
                 installment_name: item.installment_name || `Draw ${item.installment_number || item.id}`
             }));
      setInstallments(fetched);
      
      // Auto-select first installment in background to satisfy strict backend validations
      if (fetched.length > 0) {
        setFilters(prev => ({ ...prev, installment_id: String(fetched[0].id) }));
      } else {
        setFilters(prev => ({ ...prev, installment_id: "" }));
      }
    } catch (err) {
      console.error(err);
      setInstallments([]);
    }
  };

  useEffect(() => {
    const fetchInitialData = async () => {
        try {
            const sRes = await api.get("/api/admin/schemes?per_page=1000");
            const parsedSchemes = getArrayData(sRes);
            setSchemes(parsedSchemes);
            if (parsedSchemes.length > 0) {
                const sId = String(parsedSchemes[0].id);
                setFilters(p => ({ ...p, scheme_id: sId }));
                fetchInstallments(sId);
            }

            const mRes = await api.get('/api/admin/managements?per_page=1000');
            setAllManagements(getArrayData(mRes));

            const fmRes = await api.get('/api/admin/field-masters?per_page=1000');
            setAllFieldMasters(getArrayData(fmRes));

            const aRes = await api.get('/api/admin/agents?per_page=1000');
            setAllAgents(getArrayData(aRes));

            const saRes = await api.get('/api/admin/sub-agents?per_page=1000');
            setAllSubAgents(getArrayData(saRes));

        } catch (error) {
            toast.error("Failed to load initial data.");
        }
    };
    fetchInitialData();
  }, []);

  // â”€â”€ 3. Master Fetch Logic (Fix Duplicate Records Bug) â”€â”€ //
  const handleSearch = useCallback(async () => {
    if (!filters.scheme_id) {
      toast.error("Please select a Scheme");
      return;
    }

    setLoading(true);
    setReportData([]);
    setDynamicGiftCols([]);
    
    try {
      const params: any = { scheme_id: filters.scheme_id, per_page: 10000 };
      if (filters.installment_id) params.installment_id = filters.installment_id;

      const [custRes, winRes, dispatchRes] = await Promise.all([
          api.get(`/api/admin/customers?scheme_id=${filters.scheme_id}&per_page=10000${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null),
          api.get(`/api/admin/winners?scheme_id=${filters.scheme_id}&per_page=10000`).catch(() => null),
          api.get(`/api/admin/sub-agent-dispatches?scheme_id=${filters.scheme_id}&per_page=10000${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null)
      ]);

      const customers = getArrayData(custRes);
      const winners = getArrayData(winRes);
      const dispatches = getArrayData(dispatchRes);
      const dispatchMap = new Map<string, any>();
      dispatches.forEach((d: any) => dispatchMap.set(String(d.sub_agent_id), d));

      let masterGiftList: string[] = [];

      const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
      const schemeGifts = (activeScheme as any)?.gifts;
      if (schemeGifts) {
          try {
              const parsed = JSON.parse(schemeGifts);
              if (Array.isArray(parsed)) {
                  parsed.forEach(g => {
                      let gName = typeof g === 'string' ? g : (g?.name || g?.gift_name || g?.title);
                      if (gName) {
                          gName = String(gName).trim();
                          if (!masterGiftList.includes(gName)) masterGiftList.push(gName);
                      }
                  });
              }
          } catch(e) { }
      }

      const ticketToPrizeMap: Record<string, string> = {};
      winners.forEach((w: any) => {
          let pName = w.prize?.name || w.prize?.prize_name;
          if (pName) {
              pName = String(pName).trim();
              if (w.ticket_number) ticketToPrizeMap[String(w.ticket_number)] = pName;
              if (w.customer_id) ticketToPrizeMap[`cust_${w.customer_id}`] = pName;
          }
      });

      const fmDict: Record<number, string> = {};
      allFieldMasters.forEach((fm: any) => fmDict[fm.id] = fm.fm_code || "-");

      const agDict: Record<number, { code: string, fm_code: string }> = {};
      allAgents.forEach((ag: any) => {
          const fmCode = ag.field_master?.fm_code || fmDict[ag.field_master_id] || "-";
          agDict[ag.id] = { code: ag.agent_code || "-", fm_code: fmCode };
      });

      // âœ… FIX 1: Pre-map all valid sub-agents to guarantee uniqueness and prevent rogue rows
      const saMap = new Map<string, SubAgentGiftRow>();
      const validSaIds = new Set<string>();
      if (custRes && custRes.data && custRes.data.data) {
          custRes.data.data.forEach((c: any) => {
              if (c.sub_agent_id) validSaIds.add(String(c.sub_agent_id));
          });
      }
      
      allSubAgents.forEach((sa: any) => {
          const agentInfo = agDict[sa.agent_id] || { code: "-", fm_code: "-" };
          const fmCode = sa.agent?.field_master?.fm_code || agentInfo.fm_code;
          const agentCode = sa.agent?.agent_code || agentInfo.code;

          saMap.set(String(sa.id), {
              id: Number(sa.id),
              fm_code: fmCode,
              agent_code: agentCode,
              sub_agent_code: sa.sub_agent_code || "-",
              sub_agent_name: sa.name || "-",
              phone: sa.phone || "-",
              village: sa.village || "-",
              bill_no: "",
              note: "",
              is_saved: false,
              total_gifts: 0,
              gifts: {}
          });
      });

      // âœ… FIX 2: Deduplicate customers (in case backend returns joined duplicates)
      const seenCustomers = new Set();

      customers.forEach((c: any) => {
          if (seenCustomers.has(c.id)) return;
          seenCustomers.add(c.id);

          // âœ… FIX 3: Safe ID Extraction to prevent "[object Object]" bug
          const saId = String(c.sub_agent?.id || c.sub_agent_id);
          if (!saId || saId === "null" || saId === "undefined" || saId === "[object Object]") return;

          // Only process customers belonging to the filtered sub-agents
          if (!saMap.has(saId)) return;

          const sa = saMap.get(saId)!;
          
          let gift = "No Choice";
          if (c.ticket_number && ticketToPrizeMap[String(c.ticket_number)]) gift = ticketToPrizeMap[String(c.ticket_number)];
          else if (c.id && ticketToPrizeMap[`cust_${c.id}`]) gift = ticketToPrizeMap[`cust_${c.id}`];
          else if (c.prize?.name || c.prize?.prize_name) gift = c.prize.name || c.prize.prize_name;
          else if (c.gift_choice || c.prize_name || c.gift_name || c.gift) gift = c.gift_choice || c.prize_name || c.gift_name || c.gift;

          gift = String(gift).trim();
          if (!gift || gift === "null" || gift.toLowerCase() === "no choice selected") gift = "No Choice";

          if (!masterGiftList.includes(gift)) masterGiftList.push(gift);

          sa.gifts[gift] = (sa.gifts[gift] || 0) + 1;
          sa.total_gifts += 1;
      });

      // Apply saved dispatches
      saMap.forEach((sa, saId) => {
          if (dispatchMap.has(saId)) {
              const d = dispatchMap.get(saId);
              sa.bill_no = d.bill_no || "";
              sa.is_saved = true;
              if (d.gifts_data) {
                  // Extract note if it exists in gifts_data
                  if (d.gifts_data['Print NOTE'] !== undefined) {
                      sa.note = String(d.gifts_data['Print NOTE']);
                      delete d.gifts_data['Print NOTE'];
                  } else if (d.gifts_data['__PRINT_NOTE__'] !== undefined) {
                      sa.note = String(d.gifts_data['__PRINT_NOTE__']);
                      delete d.gifts_data['__PRINT_NOTE__'];
                  } else {
                      sa.note = "";
                  }
                  
                  // Override dynamic gifts with saved ones
                  sa.gifts = { ...sa.gifts, ...d.gifts_data };
                  sa.total_gifts = Object.values(sa.gifts).reduce((sum: any, val: any) => sum + (Number(val) || 0), 0);
                  
                  // Ensure saved gifts are in headers
                  Object.keys(d.gifts_data).forEach(g => {
                      if (!masterGiftList.includes(g)) masterGiftList.push(g);
                  });
              }
          }
      });

      // Clean headers from artifacts
      masterGiftList = Array.from(new Set(masterGiftList.filter(g => g && g.trim() !== '' && g.trim() !== '.' && g !== 'Print NOTE' && !g.startsWith('__'))));
      if (!masterGiftList.includes("No Choice")) { masterGiftList.push("No Choice"); }

      // Filter out sub-agents that have no customers in this scheme, 0 gifts, and no saved dispatch
      let allRows = Array.from(saMap.values());
      allRows = allRows.filter(r => r.total_gifts > 0 || r.is_saved || validSaIds.has(String(r.id)));
      
      allRows.sort((a, b) => a.sub_agent_code.localeCompare(b.sub_agent_code));

      setDynamicGiftCols(masterGiftList.sort());
      setReportData(allRows);
      setSearched(true);

      if (allRows.length === 0) toast.info("No sub-agents or customers found for these filters.");

    } catch (err: any) {
      toast.error("Search failed âŒ");
    } finally {
      setLoading(false);
    }
  }, [filters, schemes, allFieldMasters, allAgents, allSubAgents]);

  // â”€â”€ 4. HANDLE ADDING CUSTOM GIFT COLUMN â”€â”€ //
  const handleAddCustomGift = () => {
      const formattedGift = newCustomGift.trim();
      if (!formattedGift) return;

      if (dynamicGiftCols.includes(formattedGift)) {
          toast.warning("This gift column already exists!");
          return;
      }

      setDynamicGiftCols(prev => [...prev, formattedGift]);
      setNewCustomGift(""); 
      toast.success(`Added new column for: ${formattedGift}`);
  };

  // â”€â”€ 5. HANDLE MANUAL EDITS IN GRID â”€â”€ //
  const handleGiftEdit = (saId: number, field: string, value: string) => {
      setReportData(prev => prev.map(row => {
          if (row.id === saId) {
              if (field === 'bill_no') {
                  return { ...row, bill_no: value };
              } else if (field === 'note') {
                  return { ...row, note: value };
              } else {
                  const numVal = value === "" ? 0 : parseInt(value, 10);
                  const updatedGifts = { ...row.gifts, [field]: numVal };
                  const newTotal = Object.values(updatedGifts).reduce((sum, val) => sum + (val || 0), 0);
                  return { ...row, gifts: updatedGifts, total_gifts: newTotal };
              }
          }
          return row;
      }));
  };

  const handleSaveDispatches = async () => {
      try {
          const payload = reportData.filter(r => r.bill_no || r.note || r.total_gifts > 0).map(r => {
              const finalGifts = { ...r.gifts };
              if (r.note) {
                  finalGifts['Print NOTE'] = r.note as any;
              }
              const hasGifts = Object.keys(finalGifts).length > 0;
              return {
                  sub_agent_id: r.id,
                  bill_no: r.bill_no ? r.bill_no : null,
                  gifts_data: hasGifts ? finalGifts : null
              };
          });

          if (payload.length === 0) {
              toast.info("No entries to save.");
              return;
          }

          await api.post('/api/admin/sub-agent-dispatches/save', {
              scheme_id: filters.scheme_id,
              installment_id: filters.installment_id || null,
              dispatches: payload
          });
          toast.success("Sub Agent dispatch entries saved successfully!");
          handleSearch();
      } catch (error) {
          console.error("Error saving sub-agent dispatches:", error);
          toast.error("Failed to save dispatch entries.");
      }
  };

  const filteredData = useMemo(() => {
    if (!filters.search_text) return reportData;
    const term = filters.search_text.toLowerCase().trim();
    return reportData.filter(r => 
      r.sub_agent_code?.toLowerCase().includes(term) || r.sub_agent_name?.toLowerCase().includes(term) ||
      r.fm_code?.toLowerCase().includes(term) || r.agent_code?.toLowerCase().includes(term) ||
      r.phone?.toLowerCase().includes(term) || r.village?.toLowerCase().includes(term)
    );
  }, [reportData, filters.search_text]);

  // â”€â”€ 6. Exports â”€â”€ //
  const exportToExcel = () => {
      const wsData = filteredData.map((r, i) => {
          const row: any = {
              "Sr": i + 1, "FM Code": r.fm_code, "Agent": r.agent_code, 
              "Sub Agent Name": r.sub_agent_name, "SA Code": r.sub_agent_code,
              "Phone": r.phone, "Village": r.village, "Bill No": r.bill_no || ""
          };
          dynamicGiftCols.forEach(g => row[g] = r.gifts[g] || 0);
          row["Print Note"] = r.note || "";
          row["Total Gifts"] = r.total_gifts;
          return row;
      });
      const ws = XLSX.utils.json_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Agent_Delivery");
      saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Agent_Gift_Delivery.xlsx");
  };

  // â”€â”€ 7. Advanced PDF Export (Golden/Gujarati Theme) â”€â”€ //
  const exportToPDF = async () => {
      const toastId = toast.loading("Preparing PDF Document... Please wait.");
      const doc = new jsPDF('landscape');
      let fontName = "helvetica";
      let fontLoaded = false;

      try {
          const fontUrlNormal = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
          const fontUrlBold = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Bold.ttf';
          
          const [resNormal, resBold] = await Promise.all([
              fetch(fontUrlNormal), fetch(fontUrlBold)
          ]);

          if (resNormal.ok && resBold.ok) {
              const bufNormal = await resNormal.arrayBuffer();
              const bytesNormal = new Uint8Array(bufNormal);
              let binNormal = '';
              for (let i = 0; i < bytesNormal.byteLength; i++) binNormal += String.fromCharCode(bytesNormal[i]);
              doc.addFileToVFS("GujaratiFont-Normal.ttf", window.btoa(binNormal));
              doc.addFont("GujaratiFont-Normal.ttf", "GujaratiFont", "normal");

              const bufBold = await resBold.arrayBuffer();
              const bytesBold = new Uint8Array(bufBold);
              let binBold = '';
              for (let i = 0; i < bytesBold.byteLength; i++) binBold += String.fromCharCode(bytesBold[i]);
              doc.addFileToVFS("GujaratiFont-Bold.ttf", window.btoa(binBold));
              doc.addFont("GujaratiFont-Bold.ttf", "GujaratiFont", "bold");

              fontName = "GujaratiFont";
              fontLoaded = true;
          }
      } catch (e) { console.warn("Could not load Gujarati Font.", e); }

      try {
          const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
          const schemeName = activeScheme?.scheme_name || "N/A";
          
          let normalLogoBase64 = null;
          try {
              normalLogoBase64 = await fetch(logo).then(res => res.blob()).then(blob => new Promise<string>((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onloadend = () => resolve(reader.result as string);
                  reader.onerror = reject;
                  reader.readAsDataURL(blob);
              }));
          } catch (err) { console.warn("Could not load logo", err); }

          let fullWatermarkBase64 = null;
          try {
              fullWatermarkBase64 = await new Promise<string | null>((resolve) => {
                  const canvas = document.createElement("canvas");
                  canvas.width = 1684; canvas.height = 1190; // Landscape sizes
                  const ctx = canvas.getContext("2d");
                  if (ctx) {
                      ctx.globalAlpha = 0.042; ctx.font = "bold 19px Arial"; ctx.fillStyle = "#000000"; ctx.textBaseline = "middle";
                      const textChunk = "SN HIGHWAY FOOD MALL  âœ¦  REAL TASTE IS BEST  âœ¦  ";
                      const longText = Array(20).fill(textChunk).join("");
                      ctx.save(); ctx.translate(1684 / 2, 1190 / 2); ctx.rotate(-28 * Math.PI / 180);
                      for (let y = -1684; y < 1684; y += 45) ctx.fillText(longText, -1684 * 1.5, y);
                      ctx.restore();
                      const img = new Image(); img.crossOrigin = "Anonymous";
                      img.onload = () => { ctx.globalAlpha = 0.07; const aspect = img.width / img.height; const finalW = aspect > 1 ? 450 : 450 * aspect; const finalH = aspect > 1 ? 450 / aspect : 450; ctx.drawImage(img, (1684 - finalW) / 2, (1190 - finalH) / 2, finalW, finalH); resolve(canvas.toDataURL("image/png")); };
                      img.onerror = () => resolve(canvas.toDataURL("image/png"));
                      img.src = logo;
                  } else resolve(null);
              });
          } catch (err) { console.warn("Watermark error", err); }

          if (fullWatermarkBase64) doc.addImage(fullWatermarkBase64, "PNG", 0, 0, 297, 210);

          const startX = 10, startY = 10, boxH = 22, leftW = 45, midW = 187, rightW = 45;
          doc.setDrawColor(0); doc.setLineWidth(0.3);
          doc.rect(startX, startY, leftW, boxH);
          doc.rect(startX + leftW, startY, midW, boxH);
          doc.rect(startX + leftW + midW, startY, rightW, boxH);

          doc.setFont(fontName, "normal"); doc.setFontSize(10);
          doc.text("", startX + leftW / 2, startY + 8, { align: "center" });
          doc.setFont("helvetica", "bold"); doc.setFontSize(14);
          doc.text("", startX + leftW / 2, startY + 16, { align: "center" });

          if (normalLogoBase64) { doc.addImage(normalLogoBase64, "PNG", startX + leftW + (midW / 2) - 10, startY + 2, 20, 18); }

          const textCenterX = startX + leftW + (midW / 2);
          doc.setFont(fontName, "normal"); doc.setFontSize(11);
          doc.text(`${fontLoaded ? "àª“àª«àª° :" : "Offer :"} ${String(schemeName || "")}`, textCenterX - 35, startY + 14, { align: "center" });
          doc.setFont("helvetica", "bold"); doc.setFontSize(12);
          const winnerTitle = "Sub Agent Delivery Ledger";
          doc.text(winnerTitle, textCenterX + 45, startY + 14, { align: "center" });
          const titleWidth = doc.getTextWidth(winnerTitle);
          doc.line(textCenterX + 45 - titleWidth / 2, startY + 15, textCenterX + 45 + titleWidth / 2, startY + 15);

          doc.setFont(fontName, "normal"); doc.setFontSize(10);
          doc.text(fontLoaded ? "àª¤àª¾àª°à«€àª– :-" : "Date :-", startX + leftW + midW + rightW / 2, startY + 8, { align: "center" });
          doc.setFont("helvetica", "bold"); doc.setFontSize(12);
          doc.text(String(printDetails.printDate || "-"), startX + leftW + midW + rightW / 2, startY + 16, { align: "center" });

          let yPos = startY + boxH + 6;
          doc.setFont(fontName, "normal"); doc.setFontSize(9);
          doc.text(fontLoaded ? "àª“àª¨àª²àª¾àªˆàª¨ àªœà«‹àªµàª¾ àª®àª¾àªŸà«‡ www.megaoffer.snhighwayfoodmall.in" : "Check online at www.megaoffer.snhighwayfoodmall.in", 148, yPos, { align: "center" });
          yPos += 4;

          const head = [["Sr", "FM", "Agent", "Sub Agent Details", "Built / Bill No.", ...dynamicGiftCols, "Print NOTE", "Total"]];
          const body = filteredData.map((r, i) => [
              i + 1, r.fm_code, r.agent_code, `${r.sub_agent_name} - ${r.sub_agent_code}\n${r.phone} | ${r.village}`, r.bill_no || "",
              ...dynamicGiftCols.map(g => r.gifts[g] || 0), r.note || "", r.total_gifts
          ]);

          autoTable(doc, { 
              head, body, startY: yPos, theme: 'grid',
              styles: { font: fontName, fontSize: 8, lineColor: [232, 217, 181], lineWidth: 0.1, textColor: [74, 58, 26], valign: 'middle' }, 
              headStyles: { fillColor: [138, 106, 42], textColor: [255,255,255], fontStyle: 'bold', font: 'helvetica', halign: 'center' },
              alternateRowStyles: { fillColor: [253, 246, 227] },
              columnStyles: {
                  0: { halign: 'center', fontStyle: 'bold', textColor: [138, 106, 42] },
                  1: { halign: 'center' },
                  2: { halign: 'center' },
                  3: { cellWidth: 50 },
              }
          });
          
          
          doc.save(`Agent_Gift_Delivery.pdf`);
          toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
      } catch (error) {
          console.error("PDF Generation failed", error);
          toast.update(toastId, { render: "Failed to generate PDF.", type: "error", isLoading: false, autoClose: 5000 });
      }
  };

  // â”€â”€ 8. Print Functionality (Beautiful Golden/Gujarati Ledger UI) â”€â”€ //
  const handlePrint = () => {
        const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);

        let giftHeaders = dynamicGiftCols.map(g => `<th>${g}</th>`).join('');
        giftHeaders += `<th>Print NOTE</th>`;

        let rowsHtml = filteredData.map((r, i) => {
            const isOdd = i % 2 === 0;
            const rowBg = r.is_saved ? '#d1e7dd' : (isOdd ? '#fdf6e3' : '#ffffff');
            let giftCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:${rowBg};">${r.gifts[g] || 0}</td>`).join('');
            giftCells += `<td style="background-color:${rowBg};">${r.note || ''}</td>`;
            
            return `
                <tr style="background-color:${rowBg};">
                    <td class="sr-cell">${i + 1}</td>
                    <td>${r.fm_code}</td>
                    <td>${r.agent_code}</td>
                    <td class="text-left">
                        <strong>${r.sub_agent_name} - ${r.sub_agent_code}</strong><br/>
                        <span style="font-size:10px;color:#666;">${r.phone} &nbsp;|&nbsp; ${r.village}</span>
                    </td>
                    <td>${r.bill_no || ''}</td>
                    ${giftCells}
                    <td class="gift-cell" style="background-color:${rowBg}; font-size: 14px;">${r.total_gifts}</td>
                </tr>
            `;
        }).join('');

        let totalCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:#e8d9b5;">${filteredData.reduce((sum, r) => sum + (r.gifts[g] || 0), 0)}</td>`).join('');
        totalCells += `<td style="background-color:#e8d9b5;"></td>`;
        let grandTotal = filteredData.reduce((sum, r) => sum + r.total_gifts, 0);

        const win = window.open("", "_blank");
        if (!win) return;

        win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Delivery Ledger</title>
            <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
            <style>
                @page { margin: 0; size: landscape; }
                * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact!important; print-color-adjust: exact!important; }
                body { font-family: 'Noto Sans Gujarati', Arial, sans-serif; font-size: 12px; padding: 15px; background: #fff; position: relative; overflow: hidden; }
                
                // Watermark Layer //
                .watermark-center { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); z-index: 0; pointer-events: none; text-align: center; }
                .watermark-center img { width: 450px; opacity: 0.07; mix-blend-mode: multiply; display: block; }
                .watermark-lines { position: fixed; top: -50%; left: -30%; width: 160%; height: 200%; z-index: 0; pointer-events: none; overflow: hidden; transform: rotate(-28deg); }
                .wm-line { display: flex; gap: 0; padding: 7px 0; white-space: nowrap; }
                .wm-line span { font-size: 10px; font-weight: 800; letter-spacing: 2.5px; color: #000; opacity: 0.042; text-transform: uppercase; font-family: Arial, sans-serif; }
                
                .content-wrapper { position: relative; z-index: 1; }
                
                // Header Box Matches WinnerList //
                .header-box { display: flex; width: 100%; border: 1px solid #000; margin-bottom: 8px; min-height: 80px; background: #fff; }
                .box-left, .box-right { width: 15%; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 8px; text-align: center; border-right: 1px solid #000; }
                .box-right { border-right: none; border-left: 1px solid #000; }
                .box-mid { width: 70%; display: flex; flex-direction: row; align-items: center; justify-content: center; padding: 8px; text-align: center; gap: 20px; }
                .logo { height: 45px; width: auto; object-fit: contain; display: block; }
                .draw-num { font-size: 18px; font-weight: bold; margin-top: 5px; }
                .sub-text { font-size: 13px; margin: 0; font-weight: bold; }
                .winner-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-top: 4px; }
                .website { text-align: center; font-size: 12px; margin-bottom: 10px; font-weight: bold; }
                
                // Table Matches WinnerList //
                table { width: 100%; border-collapse: collapse; border: 1.5px solid #8a6a2a; margin-bottom: 15px; }
                thead tr { background-color: #8a6a2a !important; }
                th { color: #ffffff !important; background-color: #8a6a2a !important; padding: 6px 4px; text-align: center; border: 1px solid #a9854a; font-size: 11px; font-weight: 700; letter-spacing: 0.3px; text-transform: uppercase; }
                td { padding: 4px 4px; border: 1px solid #e8d9b5; font-size: 11px; text-align: center; font-weight: 600; color: #4a3a1a; vertical-align: middle; }
                .sr-cell { font-weight: 800; color: #8a6a2a; background-color: rgba(197,160,89,0.15); }
                .gift-cell { font-weight: 800; color: #a32d2a; font-size: 12px; }
                .text-left { text-align: left; padding-left: 10px; }
                
                // Footer Blocks //
                .footer-note { border: 1px solid #8a6a2a; padding: 8px; font-size: 11px; font-weight: bold; background: #fdf6e3; color: #4a3a1a; }
                .signatures { display: flex; justify-content: space-between; margin-top: 40px; padding: 0 40px; font-weight: bold; font-size: 12px; color: #4a3a1a; text-transform: uppercase; }
            </style>
        </head>
        <body>
            <div class="watermark-center"><img src="${logo}" /></div>
            <div class="watermark-lines">
                ${Array(60).fill(0).map(() => `<div class="wm-line">${Array(20).fill('<span>SN HIGHWAY FOOD MALL &nbsp;âœ¦&nbsp; REAL TASTE IS BEST &nbsp;âœ¦&nbsp; </span>').join('')}</div>`).join('\n')}
            </div>
            
            <div class="content-wrapper">
                <div class="header-box">
                    <div class="box-left">
                        <div class="sub-text"></div>
                        <div class="draw-num"></div>
                    </div>
                    <div class="box-mid">
                        <img src="${logo}" class="logo" onerror="this.style.display='none'" />
                        <div>
                            <div class="sub-text" style="font-size:15px;">àª“àª«àª° : ${activeScheme?.scheme_name || 'N/A'}</div>
                            <div class="winner-title">Sub Agent Delivery Ledger</div>
                        </div>
                    </div>
                    <div class="box-right">
                        <div class="sub-text">àª¤àª¾àª°à«€àª– :-</div>
                        <div class="sub-text" style="margin-top:5px;font-size:15px;">${printDetails.printDate}</div>
                    </div>
                </div>
                
                <div class="website">àª“àª¨àª²àª¾àªˆàª¨ àªœà«‹àªµàª¾ àª®àª¾àªŸà«‡ www.megaoffer.snhighwayfoodmall.in</div>
                
                <table>
                    <thead>
                        <tr>
                            <th style="width:3%;">Sr.</th>
                            <th style="width:5%;">FM</th>
                            <th style="width:5%;">Agent</th>
                            <th class="text-left" style="width:18%;">Sub Agent Details</th>
                            <th style="width:10%;">Built / Bill No.</th>
                            ${giftHeaders}
                            <th style="width:5%;">Total</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                    <tfoot>
                        <tr style="background-color:#e8d9b5;">
                            <td colspan="5" style="text-align:right; font-weight:900; font-size:12px; color:#4a3a1a; padding-right: 15px;">GRAND TOTAL:</td>
                            ${totalCells}
                            <td class="gift-cell" style="font-size:14px; background-color:#e8d9b5;">${grandTotal}</td>
                        </tr>
                    </tfoot>
                </table>

                <div class="signatures">
                    <div>Receiver's Signature</div>
                    <div>Authorized Signatory</div>
                </div>
            </div>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},500);};</script>
        </body>
        </html>
        `);
        win.document.close();
  };

  return (
    <div className="page-content" style={{ paddingTop: "110px" }}>
      <Container fluid>

        {// â•â• DATA FILTER SECTION â•â• //}
        <Card className="border-0 shadow-sm mb-3 bg-body rounded-4">
          <CardBody>
            <Row className="g-3 align-items-end">
              <Col md={2}>
                <FormGroup className="mb-0">
                  <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Scheme <span className="text-danger">*</span></Label>
                  <Input type="select" bsSize="sm" className="shadow-none border-secondary-subtle" value={filters.scheme_id} onChange={(e) => { 
                    setFilters(prev => ({ ...prev, scheme_id: e.target.value })); 
                    setSearched(false); 
                    if (e.target.value) fetchInstallments(e.target.value);
                    else { setInstallments([]); setFilters(prev => ({ ...prev, installment_id: "" })); }
                  }}>
                    <option value="">Select Scheme</option>
                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                  </Input>
                </FormGroup>
              </Col>

              <Col md={3}>
                <FormGroup className="mb-0">
                  <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Quick Search Agent...</Label>
                  <Input type="text" bsSize="sm" className="shadow-none border-secondary-subtle" placeholder="Code or Name..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
                </FormGroup>
              </Col>
            </Row>
            <div className="mt-3 text-end">
                <Button color="dark" className="fw-bold px-5 shadow-sm" onClick={handleSearch} disabled={loading || !filters.scheme_id}>
                  {loading ? <Spinner size="sm" /> : <><i className="ri-search-line me-1"></i> Load Report</>}
                </Button>
            </div>
          </CardBody>
        </Card>

        {// â•â• PRINT SETTINGS & CUSTOM COLUMN SECTION â•â• //}
        {searched && filteredData.length > 0 && (
          <Card className="border border-success-subtle shadow-sm mb-4 rounded-4 bg-body-tertiary">
            <CardBody className="py-3">
              <h6 className="fw-bold text-success mb-3 border-bottom border-success-subtle pb-2"><i className="ri-printer-line me-1"></i> Print Settings & Details</h6>
              <Row className="g-3 align-items-end">
                <Col md={2}>
                  <FormGroup className="mb-0">
                    <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>Report Date</Label>
                    <Input type="date" bsSize="sm" className="shadow-none border-success-subtle" value={printDetails.printDate} onChange={(e) => setPrintDetails({...printDetails, printDate: e.target.value})} />
                  </FormGroup>
                </Col>
  

                //remaining columns for other print settings can be added here
                <Col md={4}>
                  <FormGroup className="mb-0 text-start">
                    <Label className="fw-bold mb-1 text-primary" style={{ fontSize: 12 }}>Directly Add Gift Column</Label>
                    <InputGroup size="md" className="shadow-sm">
                        <Input 
                            type="text" 
                            className="border-primary-subtle shadow-none" 
                            placeholder="e.g. LCD TV 12 inch..." 
                            value={newCustomGift} 
                            onChange={e => setNewCustomGift(e.target.value)} 
                            onKeyPress={e => e.key === 'Enter' && handleAddCustomGift()}
                        />
                        <Button color="primary" className="fw-bold" onClick={handleAddCustomGift}>
                            <i className="ri-add-line"></i> Add
                        </Button>
                    </InputGroup>
                  </FormGroup>
                </Col>

                <Col md={6} className="d-flex align-items-end justify-content-end gap-2">
                  <Button color="success" size="md" onClick={handleSaveDispatches} className="fw-bold shadow-sm px-4">
                      <i className="ri-save-3-line me-1"></i> Save Entries
                  </Button>
                  <Button color="success" size="md" outline onClick={exportToExcel} className="fw-bold shadow-sm bg-body" title="Export Excel"><i className="ri-file-excel-2-line"></i> Excel</Button>
                  <Button color="danger" size="md" outline onClick={exportToPDF} className="fw-bold shadow-sm bg-body" title="Export PDF"><i className="ri-file-pdf-line"></i> PDF</Button>
                  <Button color="primary" size="md" onClick={handlePrint} className="fw-bold shadow-lg"><i className="ri-printer-fill me-1"></i> Print Invoice</Button>
                </Col>
              </Row>
            </CardBody>
          </Card>
        )}

        {// â•â• EDITABLE GRID UI â•â• //}
        {searched && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="alert alert-info py-2 m-0 fw-medium shadow-sm border-0 bg-opacity-25" style={{ fontSize: '13px' }}>
                    <i className="ri-information-line me-2 fs-5 align-middle"></i>
                    You can directly enter gift quantities in the table below before printing. Use the "Add Column" above to add missing gifts.
                </div>
                <div style={{ width: '250px' }}>
                    <Input type="text" bsSize="sm" className="shadow-sm border-dark-subtle" placeholder="Quick Filter Rows..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
                </div>
            </div>

            <Card className="border border-dark-subtle shadow-sm rounded-0">
              <CardBody className="p-0 table-responsive" style={{ maxHeight: "65vh", overflowY: "auto" }}>
                <Table bordered hover className="align-middle mb-0 text-center m-0" style={{ fontSize: "13px", whiteSpace: "nowrap", borderCollapse: 'collapse' }}>
                  <thead className="position-sticky top-0 shadow-sm bg-body-tertiary" style={{ zIndex: 1, borderBottom: '2px solid var(--bs-border-color)' }}>
                    <tr>
                      <th className="py-2 text-body fw-bold border-secondary" style={{ width: '40px' }}>Sr.</th>
                      <th className="py-2 text-body fw-bold border-secondary">FM Code</th>
                      <th className="py-2 text-body fw-bold border-secondary">Agent</th>
                      <th className="py-2 text-body fw-bold border-secondary text-start ps-3">Sub Agent Details</th>
                      <th className="py-2 text-body fw-bold border-secondary bg-warning bg-opacity-10" style={{ width: '120px' }}>Built / Bill No.</th>
                      {dynamicGiftCols.map(gift => (
                          <th key={gift} className="py-2 text-primary fw-bold border-dark bg-primary bg-opacity-10" style={{ minWidth: '90px', maxWidth: '140px', whiteSpace: 'normal', lineHeight: '1.2' }}>{gift}</th>
                      ))}
                      <th className="py-2 text-body fw-bold border-secondary bg-info bg-opacity-10" style={{ width: '150px' }}>Print NOTE</th>
                      <th className="py-2 text-body fw-bold border-secondary bg-secondary bg-opacity-10">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr><td colSpan={5 + dynamicGiftCols.length} className="text-center py-5 text-muted fw-bold">No data found.</td></tr>
                    ) : (
                      filteredData.map((row, idx) => (
                        <tr key={row.id} className={row.is_saved ? "bg-success-subtle" : ""}>
                          <td className="text-center fw-medium border-dark-subtle text-muted">{idx + 1}</td>
                          <td className="fw-bold border-dark-subtle">{row.fm_code}</td>
                          <td className="fw-bold border-dark-subtle">{row.agent_code}</td>
                          <td className="text-start ps-3 border-dark-subtle">
                              <span className="fw-bold text-dark">{row.sub_agent_name} - {row.sub_agent_code}</span> <br/>
                              <span className="text-muted small">{row.phone}</span> <br/>
                              <span className="text-muted small">{row.village}</span>
                          </td>
                          <td className="border-dark-subtle p-1 bg-body">
                              <Input 
                                type="text" 
                                bsSize="sm" 
                                className="border-0 text-center fw-bold shadow-none" 
                                placeholder="Bill No..." 
                                value={row.bill_no || ''} 
                                onChange={(e) => handleGiftEdit(row.id, 'bill_no', e.target.value)}
                              />
                          </td>

                          {// EDITABLE INPUT FIELDS FOR GIFTS //}
                          {dynamicGiftCols.map(gift => (
                              <td key={gift} className="border-dark-subtle p-1 bg-body">
                                  <Input 
                                      type="number" 
                                      min="0"
                                      bsSize="sm" 
                                      className="text-center fw-bold text-danger border-danger-subtle shadow-none mx-auto bg-danger-subtle" style={{ width: '65px' }}
                                      value={row.gifts[gift] !== undefined && row.gifts[gift] !== 0 ? row.gifts[gift] : ''} 
                                      onChange={(e) => handleGiftEdit(row.id, gift, e.target.value)}
                                  />
                              </td>
                          ))}

                          <td className="border-dark-subtle p-1 bg-body">
                              <Input 
                                type="text" 
                                bsSize="sm" 
                                className="border-0 text-center fw-bold shadow-none" 
                                placeholder="Note..." 
                                value={row.note || ''} 
                                onChange={(e) => handleGiftEdit(row.id, 'note', e.target.value)}
                              />
                          </td>

                          <td className="text-center fw-bold bg-secondary bg-opacity-10 border-dark-subtle fs-6">
                              {row.total_gifts}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {filteredData.length > 0 && (
                      <></>
                  )}
                </Table>
              </CardBody>
            </Card>
          </div>
        )}

      </Container>
    </div>
  );
};

export default SubAgentGiftReport;
*/

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• MAIN COMPONENT â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const SubAgentGiftReport: React.FC = () => {
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);
  
  // Hierarchy Dropdowns
  const [allManagements, setAllManagements] = useState<any[]>([]);
  const [allFieldMasters, setAllFieldMasters] = useState<any[]>([]);
  const [allAgents, setAllAgents] = useState<any[]>([]);
  const [allSubAgents, setAllSubAgents] = useState<any[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);

  const [reportData, setReportData] = useState<SubAgentGiftRow[]>([]);
  const [dynamicGiftCols, setDynamicGiftCols] = useState<string[]>([]);
  const [newCustomGift, setNewCustomGift] = useState<string>("");
  const [editGiftModal, setEditGiftModal] = useState<boolean>(false);
  const [editGiftOldName, setEditGiftOldName] = useState<string>("");
  const [editGiftNewName, setEditGiftNewName] = useState<string>("");
  
  const [deleteGiftModal, setDeleteGiftModal] = useState<boolean>(false);
  const [giftToDelete, setGiftToDelete] = useState<string>("");

  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

  const [globalAliasMap, setGlobalAliasMap] = useState<any>({});
  const [globalCustomCols, setGlobalCustomCols] = useState<string[]>([]);

  const [filters, setFilters] = useState({
    scheme_id: "",
    installment_id: "", 
    search_text: ""
  });

  // Print Details
  const [printDetails, setPrintDetails] = useState({
      printDate: new Date().toISOString().split('T')[0],
  });

  /* â”€â”€ 1. Load Initial Data â”€â”€ */
  const fetchInstallments = async (schemeId: string) => {
    try {
      const res = await api.get(`/api/admin/installments/scheme/${schemeId}`);
      const fetched = getArrayData(res).map((item: any) => ({
                 id: item.id,
                 installment_name: item.installment_name || `Draw ${item.installment_number || item.id}`
             }));
      setInstallments(fetched);
      
      // Auto-select first installment in background to satisfy strict backend validations
      if (fetched.length > 0) {
        setFilters(prev => ({ ...prev, installment_id: String(fetched[0].id) }));
      } else {
        setFilters(prev => ({ ...prev, installment_id: "" }));
      }
    } catch (err) {
      console.error(err);
      setInstallments([]);
    }
  };

  useEffect(() => {
    const fetchInitialData = async () => {
        try {
            const sRes = await api.get("/api/admin/schemes?per_page=1000");
            const parsedSchemes = getArrayData(sRes);
            setSchemes(parsedSchemes);
            if (parsedSchemes.length > 0) {
                const sId = String(parsedSchemes[0].id);
                setFilters(p => ({ ...p, scheme_id: sId }));
                fetchInstallments(sId);
            }

            const mRes = await api.get('/api/admin/managements?per_page=1000');
            setAllManagements(getArrayData(mRes));

            const fmRes = await api.get('/api/admin/field-masters?per_page=1000');
            setAllFieldMasters(getArrayData(fmRes));

            const aRes = await api.get('/api/admin/agents?per_page=1000');
            setAllAgents(getArrayData(aRes));

            const saRes = await api.get('/api/admin/sub-agents?per_page=1000');
            setAllSubAgents(getArrayData(saRes));

        } catch (error) {
            toast.error("Failed to load initial data.");
        }
    };
    fetchInitialData();
  }, []);

  /* â”€â”€ 3. Master Fetch Logic (Fix Duplicate Records Bug) â”€â”€ */
  const handleSearch = useCallback(async () => {
    // Removed scheme check


    setLoading(true);
    setReportData([]);
    setDynamicGiftCols([]);
    
    try {
      const params: any = { per_page: 10000 };
      if (filters.installment_id) params.installment_id = filters.installment_id;

      const [custRes, winRes, dispatchRes] = await Promise.all([
          api.get(`/api/admin/customers?per_page=10000&scheme_id=${filters.scheme_id}${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null),
          api.get(`/api/admin/winners?per_page=10000&scheme_id=${filters.scheme_id}`).catch(() => null),
          api.get(`/api/admin/sub-agent-dispatches?per_page=10000&scheme_id=${filters.scheme_id}${filters.installment_id ? `&installment_id=${filters.installment_id}` : ''}`).catch(() => null)
      ]);

      const customers = getArrayData(custRes);
      const winners = getArrayData(winRes);
      const dispatches = getArrayData(dispatchRes);
      const dispatchMap = new Map<string, any>();
      dispatches.forEach((d: any) => dispatchMap.set(String(d.sub_agent_id), d));

      let masterGiftList: string[] = [];

      const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
      const schemeGifts = (activeScheme as any)?.gifts;
      if (schemeGifts) {
          try {
              const parsed = JSON.parse(schemeGifts);
              if (Array.isArray(parsed)) {
                  parsed.forEach(g => {
                      let gName = typeof g === 'string' ? g : (g?.name || g?.gift_name || g?.title);
                      if (gName) {
                          gName = String(gName).trim();
                          if (!masterGiftList.includes(gName)) masterGiftList.push(gName);
                      }
                  });
              }
          } catch(e) { }
      }

      const ticketToPrizeMap: Record<string, string> = {};
      winners.forEach((w: any) => {
          let pName = w.prize?.name || w.prize?.prize_name;
          if (pName) {
              pName = String(pName).trim();
              if (w.ticket_number) ticketToPrizeMap[String(w.ticket_number)] = pName;
              if (w.customer_id) ticketToPrizeMap[`cust_${w.customer_id}`] = pName;
          }
      });

      const fmDict: Record<number, string> = {};
      allFieldMasters.forEach((fm: any) => fmDict[fm.id] = fm.fm_code || "-");

      const agDict: Record<number, { code: string, fm_code: string }> = {};
      allAgents.forEach((ag: any) => {
          const fmCode = ag.field_master?.fm_code || fmDict[ag.field_master_id] || "-";
          agDict[ag.id] = { code: ag.agent_code || "-", fm_code: fmCode };
      });

      // âœ… FIX 1: Pre-map all valid sub-agents to guarantee uniqueness and prevent rogue rows
      const saMap = new Map<string, SubAgentGiftRow>();
      const validSaIds = new Set<string>();
      if (custRes && custRes.data && custRes.data.data) {
          custRes.data.data.forEach((c: any) => {
              if (c.sub_agent_id) validSaIds.add(String(c.sub_agent_id));
          });
      }
      
      allSubAgents.forEach((sa: any) => {
          const agentInfo = agDict[sa.agent_id] || { code: "-", fm_code: "-" };
          const fmCode = sa.agent?.field_master?.fm_code || agentInfo.fm_code;
          const agentCode = sa.agent?.agent_code || agentInfo.code;

          saMap.set(String(sa.id), {
              id: Number(sa.id),
              fm_code: fmCode,
              agent_code: agentCode,
              sub_agent_code: sa.sub_agent_code || "-",
              sub_agent_name: sa.name || "-",
              phone: sa.phone || "-",
              village: sa.village || "-",
              bill_no: "",
              note: "",
              is_saved: false,
              total_gifts: 0,
              gifts: {}
          });
      });

      // Extract global UI settings (aliases/custom cols) from the database payloads
      let aliasMap: any = {};
      let customCols: string[] = [];
      dispatchMap.forEach(d => {
          if (d.gifts_data) {
              if (d.gifts_data['__ALIASES__']) {
                  try {
                      const parsed = typeof d.gifts_data['__ALIASES__'] === 'string' ? JSON.parse(d.gifts_data['__ALIASES__']) : d.gifts_data['__ALIASES__'];
                      aliasMap = { ...aliasMap, ...parsed };
                      delete d.gifts_data['__ALIASES__'];
                  } catch(e) {}
              }
              if (d.gifts_data['__CUSTOM_COLS__']) {
                  try {
                      const parsed = typeof d.gifts_data['__CUSTOM_COLS__'] === 'string' ? JSON.parse(d.gifts_data['__CUSTOM_COLS__']) : d.gifts_data['__CUSTOM_COLS__'];
                      customCols = Array.from(new Set([...customCols, ...parsed]));
                      delete d.gifts_data['__CUSTOM_COLS__'];
                  } catch(e) {}
              }
          }
      });
      setGlobalAliasMap(aliasMap);
      setGlobalCustomCols(customCols);

      // âœ… FIX 2: Deduplicate customers (in case backend returns joined duplicates)
      const seenCustomers = new Set();

      customers.forEach((c: any) => {
          if (seenCustomers.has(c.id)) return;
          seenCustomers.add(c.id);

          // âœ… FIX 3: Safe ID Extraction to prevent "[object Object]" bug
          const saId = String(c.sub_agent?.id || c.sub_agent_id);
          if (!saId || saId === "null" || saId === "undefined" || saId === "[object Object]") return;

          // Only process customers belonging to the filtered sub-agents
          if (!saMap.has(saId)) return;

          const sa = saMap.get(saId)!;
          
          let gift = "No Choice";
          if (c.ticket_number && ticketToPrizeMap[String(c.ticket_number)]) gift = ticketToPrizeMap[String(c.ticket_number)];
          else if (c.id && ticketToPrizeMap[`cust_${c.id}`]) gift = ticketToPrizeMap[`cust_${c.id}`];
          else if (c.prize?.name || c.prize?.prize_name) gift = c.prize.name || c.prize.prize_name;
          else if (c.gift_choice || c.prize_name || c.gift_name || c.gift) gift = c.gift_choice || c.prize_name || c.gift_name || c.gift;

          gift = String(gift).trim();
          if (!gift || gift === "null" || gift.toLowerCase() === "no choice selected") gift = "No Choice";
          
          if (aliasMap[gift]) {
              gift = aliasMap[gift];
          }

          if (!masterGiftList.includes(gift)) masterGiftList.push(gift);

          sa.gifts[gift] = (sa.gifts[gift] || 0) + 1;
          sa.total_gifts += 1;
      });

      // Apply saved dispatches
      saMap.forEach((sa, saId) => {
          if (dispatchMap.has(saId)) {
              const d = dispatchMap.get(saId);
              sa.bill_no = d.bill_no || "";
              sa.is_saved = true;
              if (d.gifts_data) {
                  // Extract note if it exists in gifts_data
                  if (d.gifts_data['Print NOTE'] !== undefined) {
                      sa.note = String(d.gifts_data['Print NOTE']);
                      delete d.gifts_data['Print NOTE'];
                  } else if (d.gifts_data['__PRINT_NOTE__'] !== undefined) {
                      sa.note = String(d.gifts_data['__PRINT_NOTE__']);
                      delete d.gifts_data['__PRINT_NOTE__'];
                  } else {
                      sa.note = "";
                  }
                  
                  // Apply aliases to saved gifts data
                  const aliasedGiftsData: any = {};
                  Object.keys(d.gifts_data).forEach(g => {
                      const finalG = aliasMap[g] || g;
                      aliasedGiftsData[finalG] = (aliasedGiftsData[finalG] || 0) + Number(d.gifts_data[g]);
                  });

                  // Override dynamic gifts with saved ones
                  sa.gifts = { ...sa.gifts, ...aliasedGiftsData };
                  sa.total_gifts = Object.values(sa.gifts).reduce((sum: any, val: any) => sum + (Number(val) || 0), 0);
                  
                  // Ensure saved gifts are in headers
                  Object.keys(aliasedGiftsData).forEach(g => {
                      if (!masterGiftList.includes(g)) masterGiftList.push(g);
                  });
              }
          }
      });

      // Clean headers from artifacts
      masterGiftList = Array.from(new Set(masterGiftList.filter(g => g && g.trim() !== '' && g.trim() !== '.' && g !== 'Print NOTE' && !g.startsWith('__') && g !== 'No Choice')));
      // Filter out sub-agents that have no customers in this scheme, 0 gifts, and no saved dispatch
      let allRows = Array.from(saMap.values());
      // Show ALL sub agents regardless of whether they have gifts/saved data
      // allRows = allRows.filter(r => r.total_gifts > 0 || r.is_saved || validSaIds.has(String(r.id)));
      
      allRows.sort((a, b) => {
          const aFm = String(a.fm_code || "").trim();
          const bFm = String(b.fm_code || "").trim();
          const aIsMissing = aFm === "" || aFm === "-";
          const bIsMissing = bFm === "" || bFm === "-";

          if (aIsMissing && !bIsMissing) return 1;
          if (!aIsMissing && bIsMissing) return -1;

          const fmComp = aFm.localeCompare(bFm, undefined, { numeric: true });
          if (fmComp !== 0) return fmComp;

          return (String(a.sub_agent_code || "")).localeCompare(String(b.sub_agent_code || ""), undefined, { numeric: true });
      });

      // Separate dynamic columns (from DB)
      let dynamicCols = masterGiftList.filter(g => !customCols.includes(g)); 

      let finalGiftCols = [...dynamicCols];
      customCols.forEach((g: string) => {
          if (!finalGiftCols.includes(g)) finalGiftCols.push(g);
      });

      setDynamicGiftCols(finalGiftCols);
      setReportData(allRows);
      setSelectedRows(new Set());
      setSearched(true);

      if (allRows.length === 0) toast.info("No sub-agents or customers found for these filters.");

    } catch (err: any) {
      toast.error("Search failed âŒ");
    } finally {
      setLoading(false);
    }
  }, [filters, schemes, allFieldMasters, allAgents, allSubAgents]);

  /* â”€â”€ 4. HANDLE ADDING CUSTOM GIFT COLUMN â”€â”€ */
  const handleAddCustomGift = () => {
      const formattedGift = newCustomGift.trim();
      if (!formattedGift) return;

      if (dynamicGiftCols.includes(formattedGift)) {
          toast.warning("This gift column already exists!");
          return;
      }

      setGlobalCustomCols(prev => [...prev, formattedGift]);
      setDynamicGiftCols(prev => [...prev, formattedGift]);
      
      // âœ… FIX: Force the new column into the database by attaching it to the first row with a 0 value
      setReportData(prev => {
          if (prev.length === 0) return prev;
          const newData = [...prev];
          newData[0] = {
              ...newData[0],
              is_saved: true, // Forces it to be included in the save payload
              gifts: { ...newData[0].gifts, [formattedGift]: 0 }
          };
          return newData;
      });

      setNewCustomGift(""); 
      toast.success(`Added new column for: ${formattedGift}`);
  };

  const handleGiftNameEdit = (oldName: string) => {
      setEditGiftOldName(oldName);
      setEditGiftNewName(oldName);
      setEditGiftModal(true);
  };

  const saveGiftNameEdit = () => {
      const newName = editGiftNewName;
      const oldName = editGiftOldName;
      
      if (!newName || newName.trim() === "" || newName === oldName) {
          setEditGiftModal(false);
          return;
      }
      
      const formattedName = newName.trim();
      
      if (dynamicGiftCols.includes(formattedName)) {
          toast.warning("This gift column already exists!");
          return;
      }

      // Fix alias mapping to allow chaining
      setGlobalAliasMap((prev: any) => {
          const newMap = { ...prev };
          let found = false;
          // If oldName was already an alias target, update the original source
          Object.keys(newMap).forEach(key => {
              if (newMap[key] === oldName) {
                  newMap[key] = formattedName;
                  found = true;
              }
          });
          if (!found) {
              newMap[oldName] = formattedName;
          }
          return newMap;
      });

      setGlobalCustomCols((prev: string[]) => {
          let updated = [...prev];
          if (updated.includes(oldName)) {
              updated = updated.map(c => c === oldName ? formattedName : c);
          }
          return updated;
      });

      setDynamicGiftCols(prev => prev.map(g => g === oldName ? formattedName : g));
      
      setReportData(prev => prev.map(row => {
          if (row.gifts && row.gifts[oldName] !== undefined) {
              const newGifts = { ...row.gifts };
              newGifts[formattedName] = newGifts[oldName];
              delete newGifts[oldName];
              return { ...row, gifts: newGifts };
          }
          return row;
      }));
      toast.success("Gift name updated successfully.");
      setEditGiftModal(false);
  };

  const openDeleteGiftModal = (giftName: string) => {
      setGiftToDelete(giftName);
      setDeleteGiftModal(true);
  };

  const confirmGiftDelete = () => {
      const giftName = giftToDelete;
      setGlobalCustomCols(prev => prev.filter(c => c !== giftName));
      setDynamicGiftCols(prev => prev.filter(g => g !== giftName));
      setReportData(prev => prev.map(row => {
          if (row.gifts && row.gifts[giftName] !== undefined) {
              const newGifts = { ...row.gifts };
              delete newGifts[giftName];
              const newTotal = Object.values(newGifts).reduce((sum: any, val: any) => sum + (Number(val) || 0), 0);
              return { ...row, gifts: newGifts, total_gifts: newTotal };
          }
          return row;
      }));
      toast.success(`Gift column "${giftName}" removed. Click 'Save Entries' to apply changes to database.`);
      setDeleteGiftModal(false);
  };

  /* â”€â”€ 5. HANDLE MANUAL EDITS IN GRID â”€â”€ */
  const handleGiftEdit = (saId: number, field: string, value: string) => {
      setReportData(prev => prev.map(row => {
          if (row.id === saId) {
              if (field === 'bill_no') {
                  return { ...row, bill_no: value };
              } else if (field === 'note') {
                  return { ...row, note: value };
              } else {
                  const numVal = value === "" ? 0 : parseInt(value, 10);
                  const updatedGifts = { ...row.gifts, [field]: numVal };
                  const newTotal = Object.values(updatedGifts).reduce((sum, val) => sum + (val || 0), 0);
                  return { ...row, gifts: updatedGifts, total_gifts: newTotal };
              }
          }
          return row;
      }));
  };

  const handleSaveDispatches = async () => {
      try {
          const payload = reportData.filter(r => r.bill_no || r.note || r.total_gifts > 0 || r.is_saved).map(r => {
              const finalGifts: any = {};
              if (r.gifts) {
                  Object.keys(r.gifts).forEach(k => {
                      if (r.gifts[k] !== undefined && r.gifts[k] !== null && String(r.gifts[k]) !== "") {
                          finalGifts[k] = Number(r.gifts[k]);
                      }
                  });
              }
              if (r.note) {
                  finalGifts['Print NOTE'] = r.note;
              }
              const hasGifts = Object.keys(finalGifts).length > 0;
              return {
                  sub_agent_id: r.id,
                  bill_no: r.bill_no ? r.bill_no : null,
                  gifts_data: hasGifts ? finalGifts : null
              };
          });

          if (payload.length === 0 && reportData.length > 0) {
              // Force saving at least one row just to persist global settings if there's nothing else
              payload.push({
                  sub_agent_id: reportData[0].id,
                  bill_no: reportData[0].bill_no || null,
                  gifts_data: {}
              });
          }

          if (payload.length === 0) {
              toast.info("No entries to save.");
              return;
          }

          // Inject global settings into EVERY saved row to ensure they aren't lost
          
          payload.forEach(p => {
              p.gifts_data = p.gifts_data || {};
              p.gifts_data['__ALIASES__'] = globalAliasMap;
              p.gifts_data['__CUSTOM_COLS__'] = globalCustomCols;
          });

          await api.post('/api/admin/sub-agent-dispatches/save', {
              scheme_id: filters.scheme_id,
              installment_id: filters.installment_id || null,
              dispatches: payload
          });
          toast.success("Sub Agent dispatch entries saved successfully!");
          handleSearch();
      } catch (error) {
          console.error("Error saving sub-agent dispatches:", error);
          toast.error("Failed to save dispatch entries.");
      }
  };

  const filteredData = useMemo(() => {
    if (!filters.search_text) return reportData;
    const term = filters.search_text.toLowerCase().trim();
    return reportData.filter(r => 
      r.sub_agent_code?.toLowerCase().includes(term) || r.sub_agent_name?.toLowerCase().includes(term) ||
      r.fm_code?.toLowerCase().includes(term) || r.agent_code?.toLowerCase().includes(term) ||
      r.phone?.toLowerCase().includes(term) || r.village?.toLowerCase().includes(term)
    );
  }, [reportData, filters.search_text]);

  /* â”€â”€ 6. Exports â”€â”€ */
  const exportToExcel = () => {
      const dataToExport = selectedRows.size > 0 ? filteredData.filter(r => selectedRows.has(r.id)) : filteredData;
      const wsData = dataToExport.map((r, i) => {
          const row: any = {
              "Sr": i + 1, "FM Code": r.fm_code, "Agent": r.agent_code, 
              "Sub Agent Name": r.sub_agent_name, "SA Code": r.sub_agent_code,
              "Phone": r.phone, "Village": r.village, "Bill No": r.bill_no || ""
          };
          dynamicGiftCols.forEach(g => row[g] = r.gifts[g] || 0);
          row["Print Note"] = r.note || "";
          row["Total Gifts"] = r.total_gifts;
          return row;
      });
      const ws = XLSX.utils.json_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Agent_Delivery");
      saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Agent_Gift_Delivery.xlsx");
  };

  /* â”€â”€ 7. Advanced PDF Export (Golden/Gujarati Theme) â”€â”€ */
  const exportToPDF = async () => {
      const toastId = toast.loading("Preparing PDF Document... Please wait.");
      const doc = new jsPDF('landscape');
      let fontName = "helvetica";
      let fontLoaded = false;

      try {
          const fontUrlNormal = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
          const fontUrlBold = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Bold.ttf';
          
          const [resNormal, resBold] = await Promise.all([
              fetch(fontUrlNormal), fetch(fontUrlBold)
          ]);

          if (resNormal.ok && resBold.ok) {
              const bufNormal = await resNormal.arrayBuffer();
              const bytesNormal = new Uint8Array(bufNormal);
              let binNormal = '';
              for (let i = 0; i < bytesNormal.byteLength; i++) binNormal += String.fromCharCode(bytesNormal[i]);
              doc.addFileToVFS("GujaratiFont-Normal.ttf", window.btoa(binNormal));
              doc.addFont("GujaratiFont-Normal.ttf", "GujaratiFont", "normal");

              const bufBold = await resBold.arrayBuffer();
              const bytesBold = new Uint8Array(bufBold);
              let binBold = '';
              for (let i = 0; i < bytesBold.byteLength; i++) binBold += String.fromCharCode(bytesBold[i]);
              doc.addFileToVFS("GujaratiFont-Bold.ttf", window.btoa(binBold));
              doc.addFont("GujaratiFont-Bold.ttf", "GujaratiFont", "bold");

              fontName = "GujaratiFont";
              fontLoaded = true;
          }
      } catch (e) { console.warn("Could not load Gujarati Font.", e); }

      try {
          const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);
          const schemeName = activeScheme?.scheme_name || "N/A";
          
          let normalLogoBase64 = null;
          try {
              normalLogoBase64 = await fetch(logo).then(res => res.blob()).then(blob => new Promise<string>((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onloadend = () => resolve(reader.result as string);
                  reader.onerror = reject;
                  reader.readAsDataURL(blob);
              }));
          } catch (err) { console.warn("Could not load logo", err); }

          let fullWatermarkBase64 = null;
          try {
              fullWatermarkBase64 = await new Promise<string | null>((resolve) => {
                  const canvas = document.createElement("canvas");
                  canvas.width = 1684; canvas.height = 1190; // Landscape sizes
                  const ctx = canvas.getContext("2d");
                  if (ctx) {
                      ctx.globalAlpha = 0.042; ctx.font = "bold 19px Arial"; ctx.fillStyle = "#000000"; ctx.textBaseline = "middle";
                      const textChunk = "SN HIGHWAY FOOD MALL  âœ¦  REAL TASTE IS BEST  âœ¦  ";
                      const longText = Array(20).fill(textChunk).join("");
                      ctx.save(); ctx.translate(1684 / 2, 1190 / 2); ctx.rotate(-28 * Math.PI / 180);
                      for (let y = -1684; y < 1684; y += 45) ctx.fillText(longText, -1684 * 1.5, y);
                      ctx.restore();
                      const img = new Image(); img.crossOrigin = "Anonymous";
                      img.onload = () => { ctx.globalAlpha = 0.07; const aspect = img.width / img.height; const finalW = aspect > 1 ? 450 : 450 * aspect; const finalH = aspect > 1 ? 450 / aspect : 450; ctx.drawImage(img, (1684 - finalW) / 2, (1190 - finalH) / 2, finalW, finalH); resolve(canvas.toDataURL("image/png")); };
                      img.onerror = () => resolve(canvas.toDataURL("image/png"));
                      img.src = logo;
                  } else resolve(null);
              });
          } catch (err) { console.warn("Watermark error", err); }

          if (fullWatermarkBase64) doc.addImage(fullWatermarkBase64, "PNG", 0, 0, 297, 210);

          const startX = 10, startY = 10, boxH = 22, leftW = 45, midW = 187, rightW = 45;
          doc.setDrawColor(0); doc.setLineWidth(0.3);
          doc.rect(startX, startY, leftW, boxH);
          doc.rect(startX + leftW, startY, midW, boxH);
          doc.rect(startX + leftW + midW, startY, rightW, boxH);

          doc.setFont(fontName, "normal"); doc.setFontSize(10);
          doc.text("", startX + leftW / 2, startY + 8, { align: "center" });
          doc.setFont("helvetica", "bold"); doc.setFontSize(14);
          doc.text("", startX + leftW / 2, startY + 16, { align: "center" });

          if (normalLogoBase64) { doc.addImage(normalLogoBase64, "PNG", startX + leftW + (midW / 2) - 10, startY + 2, 20, 18); }

          const textCenterX = startX + leftW + (midW / 2);
          doc.setFont(fontName, "normal"); doc.setFontSize(11);
          doc.text(`${fontLoaded ? "ઓફર :" : "Offer :"} ${String(schemeName || "")}`, textCenterX - 35, startY + 14, { align: "center" });
          doc.setFont("helvetica", "bold"); doc.setFontSize(12);
          const winnerTitle = "Sub Agent Delivery Ledger";
          doc.text(winnerTitle, textCenterX + 45, startY + 14, { align: "center" });
          const titleWidth = doc.getTextWidth(winnerTitle);
          doc.line(textCenterX + 45 - titleWidth / 2, startY + 15, textCenterX + 45 + titleWidth / 2, startY + 15);

          doc.setFont(fontName, "normal"); doc.setFontSize(10);
          doc.text(fontLoaded ? "તારીખ :-" : "Date :-", startX + leftW + midW + rightW / 2, startY + 8, { align: "center" });
          doc.setFont("helvetica", "bold"); doc.setFontSize(12);
          doc.text(String(printDetails.printDate || "-"), startX + leftW + midW + rightW / 2, startY + 16, { align: "center" });

          let yPos = startY + boxH + 6;
          doc.setFont(fontName, "normal"); doc.setFontSize(9);
          doc.text(fontLoaded ? "ઓનલાઇન જોવા માટે www.megaoffer.snhighwayfoodmall.in" : "Check online at www.megaoffer.snhighwayfoodmall.in", 148, yPos, { align: "center" });
          yPos += 4;

          const dataToExport = selectedRows.size > 0 ? filteredData.filter(r => selectedRows.has(r.id)) : filteredData;

          const head = [["Sr", "FM", "Agent", "Sub Agent Details", "Built / Bill No.", ...dynamicGiftCols, "Print NOTE", "Total"]];
          const body = dataToExport.map((r, i) => [
              i + 1, r.fm_code, r.agent_code, `${r.sub_agent_name} - ${r.sub_agent_code}\n${r.phone} | ${r.village}`, r.bill_no || "",
              ...dynamicGiftCols.map(g => r.gifts[g] || 0), r.note || "", r.total_gifts
          ]);

          autoTable(doc, { 
              head, body, startY: yPos, theme: 'grid',
              styles: { font: fontName, fontSize: 8, lineColor: [232, 217, 181], lineWidth: 0.1, textColor: [74, 58, 26], valign: 'middle' }, 
              headStyles: { fillColor: [138, 106, 42], textColor: [255,255,255], fontStyle: 'bold', font: fontName, halign: 'center' },
              alternateRowStyles: { fillColor: [253, 246, 227] },
              columnStyles: {
                  0: { halign: 'center', fontStyle: 'bold', textColor: [138, 106, 42] },
                  1: { halign: 'center' },
                  2: { halign: 'center' },
                  3: { cellWidth: 50 },
              }
          });
          
          
          doc.save(`Agent_Gift_Delivery.pdf`);
          toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
      } catch (error) {
          console.error("PDF Generation failed", error);
          toast.update(toastId, { render: "Failed to generate PDF.", type: "error", isLoading: false, autoClose: 5000 });
      }
  };

  /* â”€â”€ 8. Print Functionality (Beautiful Golden/Gujarati Ledger UI) â”€â”€ */
  const handlePrint = () => {
        const activeScheme = schemes.find(s => String(s.id) === filters.scheme_id);

        let giftHeaders = dynamicGiftCols.map(g => `<th>${g}</th>`).join('');
        giftHeaders += `<th>Print NOTE</th>`;

        const dataToExport = selectedRows.size > 0 ? filteredData.filter(r => selectedRows.has(r.id)) : filteredData;

        let rowsHtml = dataToExport.map((r, i) => {
            const isOdd = i % 2 === 0;
            const rowBg = r.is_saved ? '#d1e7dd' : (isOdd ? '#fdf6e3' : '#ffffff');
            let giftCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:${rowBg};">${r.gifts[g] || 0}</td>`).join('');
            giftCells += `<td style="background-color:${rowBg};">${r.note || ''}</td>`;
            
            return `
                <tr style="background-color:${rowBg};">
                    <td class="sr-cell">${i + 1}</td>
                    <td>${r.fm_code}</td>
                    <td>${r.agent_code}</td>
                    <td class="text-left">
                        <strong>${r.sub_agent_name} - ${r.sub_agent_code}</strong><br/>
                        <span style="font-size:10px;color:#666;">${r.phone} &nbsp;|&nbsp; ${r.village}</span>
                    </td>
                    <td>${r.bill_no || ''}</td>
                    ${giftCells}
                    <td class="gift-cell" style="background-color:${rowBg}; font-size: 14px;">${r.total_gifts}</td>
                </tr>
            `;
        }).join('');

        let totalCells = dynamicGiftCols.map(g => `<td class="gift-cell" style="background-color:#e8d9b5;">${dataToExport.reduce((sum, r) => sum + (r.gifts[g] || 0), 0)}</td>`).join('');
        totalCells += `<td style="background-color:#e8d9b5;"></td>`;
        let grandTotal = dataToExport.reduce((sum, r) => sum + r.total_gifts, 0);

        const win = window.open("", "_blank");
        if (!win) return;

        win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Delivery Ledger</title>
            <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
            <style>
                @page { margin: 0; size: landscape; }
                * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact!important; print-color-adjust: exact!important; }
                body { font-family: 'Noto Sans Gujarati', Arial, sans-serif; font-size: 12px; padding: 15px; background: #fff; position: relative; overflow: hidden; }
                
                /* Watermark Layer */
                .watermark-center { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); z-index: 0; pointer-events: none; text-align: center; }
                .watermark-center img { width: 450px; opacity: 0.07; mix-blend-mode: multiply; display: block; }
                .watermark-lines { position: fixed; top: -50%; left: -30%; width: 160%; height: 200%; z-index: 0; pointer-events: none; overflow: hidden; transform: rotate(-28deg); }
                .wm-line { display: flex; gap: 0; padding: 7px 0; white-space: nowrap; }
                .wm-line span { font-size: 10px; font-weight: 800; letter-spacing: 2.5px; color: #000; opacity: 0.042; text-transform: uppercase; font-family: Arial, sans-serif; }
                
                .content-wrapper { position: relative; z-index: 1; }
                
                /* Header Box Matches WinnerList */
                .header-box { display: flex; width: 100%; border: 1px solid #000; margin-bottom: 8px; min-height: 80px; background: #fff; }
                .box-left, .box-right { width: 15%; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 8px; text-align: center; border-right: 1px solid #000; }
                .box-right { border-right: none; border-left: 1px solid #000; }
                .box-mid { width: 70%; display: flex; flex-direction: row; align-items: center; justify-content: center; padding: 8px; text-align: center; gap: 20px; }
                .logo { height: 45px; width: auto; object-fit: contain; display: block; }
                .draw-num { font-size: 18px; font-weight: bold; margin-top: 5px; }
                .sub-text { font-size: 13px; margin: 0; font-weight: bold; }
                .winner-title { font-size: 16px; font-weight: bold; text-decoration: underline; margin-top: 4px; }
                .website { text-align: center; font-size: 12px; margin-bottom: 10px; font-weight: bold; }
                
                /* Table Matches WinnerList */
                table { width: 100%; border-collapse: collapse; border: 1.5px solid #8a6a2a; margin-bottom: 15px; }
                thead tr { background-color: #8a6a2a !important; }
                th { color: #ffffff !important; background-color: #8a6a2a !important; padding: 6px 4px; text-align: center; border: 1px solid #a9854a; font-size: 11px; font-weight: 700; letter-spacing: 0.3px; text-transform: uppercase; }
                td { padding: 4px 4px; border: 1px solid #e8d9b5; font-size: 11px; text-align: center; font-weight: 600; color: #4a3a1a; vertical-align: middle; }
                .sr-cell { font-weight: 800; color: #8a6a2a; background-color: rgba(197,160,89,0.15); }
                .gift-cell { font-weight: 800; color: #a32d2a; font-size: 12px; }
                .text-left { text-align: left; padding-left: 10px; }
                
                /* Footer Blocks */
                .footer-note { border: 1px solid #8a6a2a; padding: 8px; font-size: 11px; font-weight: bold; background: #fdf6e3; color: #4a3a1a; }
                .signatures { display: flex; justify-content: space-between; margin-top: 40px; padding: 0 40px; font-weight: bold; font-size: 12px; color: #4a3a1a; text-transform: uppercase; }
            </style>
        </head>
        <body>
            <div class="watermark-center"><img src="${logo}" /></div>
            <div class="watermark-lines">
                ${Array(60).fill(0).map(() => `<div class="wm-line">${Array(20).fill('<span>SN HIGHWAY FOOD MALL &nbsp;âœ¦&nbsp; REAL TASTE IS BEST &nbsp;âœ¦&nbsp; </span>').join('')}</div>`).join('\n')}
            </div>
            
            <div class="content-wrapper">
                <div class="header-box">
                    <div class="box-left">
                        <div class="sub-text"></div>
                        <div class="draw-num"></div>
                    </div>
                    <div class="box-mid">
                        <img src="${logo}" class="logo" onerror="this.style.display='none'" />
                        <div>
                            <div class="sub-text" style="font-size:15px;">ઓફર : ${activeScheme?.scheme_name || 'N/A'}</div>
                            <div class="winner-title">Sub Agent Delivery Ledger</div>
                        </div>
                    </div>
                    <div class="box-right">
                        <div class="sub-text">તારીખ :-</div>
                        <div class="sub-text" style="margin-top:5px;font-size:15px;">${printDetails.printDate}</div>
                    </div>
                </div>
                
                <div class="website">ઓનલાઇન જોવા માટે www.megaoffer.snhighwayfoodmall.in</div>
                
                <table>
                    <thead>
                        <tr>
                            <th style="width:3%;">Sr.</th>
                            <th style="width:5%;">FM</th>
                            <th style="width:5%;">Agent</th>
                            <th class="text-left" style="width:18%;">Sub Agent Details</th>
                            <th style="width:10%;">Built / Bill No.</th>
                            ${giftHeaders}
                            <th style="width:5%;">Total</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                    <tfoot>
                        <tr style="background-color:#e8d9b5;">
                            <td colspan="5" style="text-align:right; font-weight:900; font-size:12px; color:#4a3a1a; padding-right: 15px;">GRAND TOTAL:</td>
                            ${totalCells}
                            <td class="gift-cell" style="font-size:14px; background-color:#e8d9b5;">${grandTotal}</td>
                        </tr>
                    </tfoot>
                </table>

                <div class="signatures">
                    <div>Receiver's Signature</div>
                    <div>Authorized Signatory</div>
                </div>
            </div>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},500);};</script>
        </body>
        </html>
        `);
        win.document.close();
  };

  return (
    <div className="page-content" style={{ paddingTop: "110px" }}>
      <Container fluid>

        {/* â•â• DATA FILTER SECTION â•â• */}
        <Card className="border-0 shadow-sm mb-3 bg-body rounded-4">
          <CardBody>
            <Row className="g-3 align-items-end">
              <Col md={2}>
                <FormGroup className="mb-0">
                  <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Scheme <span className="text-danger">*</span></Label>
                  <Input type="select" bsSize="sm" className="shadow-none border-secondary-subtle" value={filters.scheme_id} onChange={(e) => { 
                    setFilters(prev => ({ ...prev, scheme_id: e.target.value })); 
                    setSearched(false); 
                    if (e.target.value) fetchInstallments(e.target.value);
                    else { setInstallments([]); setFilters(prev => ({ ...prev, installment_id: "" })); }
                  }}>
                    <option value="">Select Scheme</option>
                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                  </Input>
                </FormGroup>
              </Col>

              <Col md={3}>
                <FormGroup className="mb-0">
                  <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Quick Search Agent...</Label>
                  <Input type="text" bsSize="sm" className="shadow-none border-secondary-subtle" placeholder="Code or Name..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
                </FormGroup>
              </Col>
            </Row>
            <div className="mt-3 text-end">
                <Button color="dark" className="fw-bold px-5 shadow-sm" onClick={handleSearch} disabled={loading || !filters.scheme_id}>
                  {loading ? <Spinner size="sm" /> : <><i className="ri-search-line me-1"></i> Load Report</>}
                </Button>
            </div>
          </CardBody>
        </Card>

        {/* â•â• PRINT SETTINGS & CUSTOM COLUMN SECTION â•â• */}
        {searched && filteredData.length > 0 && (
          <Card className="border border-success-subtle shadow-sm mb-4 rounded-4 bg-body-tertiary">
            <CardBody className="py-3">
              <h6 className="fw-bold text-success mb-3 border-bottom border-success-subtle pb-2"><i className="ri-printer-line me-1"></i> Print Settings & Details</h6>
              <Row className="g-3 align-items-end">
                <Col md={2}>
                  <FormGroup className="mb-0">
                    <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>Report Date</Label>
                    <Input type="date" bsSize="sm" className="shadow-none border-success-subtle" value={printDetails.printDate} onChange={(e) => setPrintDetails({...printDetails, printDate: e.target.value})} />
                  </FormGroup>
                </Col>

                <Col md={4}>
                  <FormGroup className="mb-0 text-start">
                    <Label className="fw-bold mb-1 text-primary" style={{ fontSize: 12 }}>Directly Add Gift Column</Label>
                    <InputGroup size="md" className="shadow-sm">
                        <Input 
                            type="text" 
                            className="border-primary-subtle shadow-none" 
                            placeholder="e.g. LCD TV 12 inch..." 
                            value={newCustomGift} 
                            onChange={e => setNewCustomGift(e.target.value)} 
                            onKeyPress={e => e.key === 'Enter' && handleAddCustomGift()}
                        />
                        <Button color="primary" className="fw-bold" onClick={handleAddCustomGift}>
                            <i className="ri-add-line"></i> Add
                        </Button>
                    </InputGroup>
                  </FormGroup>
                </Col>

                <Col md={6} className="d-flex align-items-end justify-content-end gap-2">
                  <Button color="success" size="md" onClick={handleSaveDispatches} className="fw-bold shadow-sm px-4">
                      <i className="ri-save-3-line me-1"></i> Save Entries
                  </Button>
                  <Button color="success" size="md" outline onClick={exportToExcel} className="fw-bold shadow-sm bg-body" title="Export Excel"><i className="ri-file-excel-2-line"></i> Excel</Button>
                  <Button color="danger" size="md" outline onClick={exportToPDF} className="fw-bold shadow-sm bg-body" title="Export PDF"><i className="ri-file-pdf-line"></i> PDF</Button>
                  <Button color="primary" size="md" onClick={handlePrint} className="fw-bold shadow-lg"><i className="ri-printer-fill me-1"></i> Print Invoice</Button>
                </Col>
              </Row>
            </CardBody>
          </Card>
        )}

        {/* â•â• EDITABLE GRID UI â•â• */}
        {searched && (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="alert alert-info py-2 m-0 fw-medium shadow-sm border-0 bg-opacity-25" style={{ fontSize: '13px' }}>
                    <i className="ri-information-line me-2 fs-5 align-middle"></i>
                    You can directly enter gift quantities in the table below before printing. Use the "Add Column" above to add missing gifts.
                </div>
                <div style={{ width: '250px' }}>
                    <Input type="text" bsSize="sm" className="shadow-sm border-dark-subtle" placeholder="Quick Filter Rows..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
                </div>
            </div>

            <Card className="border border-dark-subtle shadow-sm rounded-0">
              <CardBody className="p-0 table-responsive" style={{ maxHeight: "65vh", overflowY: "auto" }}>
                <Table bordered hover className="align-middle mb-0 text-center m-0" style={{ fontSize: "13px", whiteSpace: "nowrap", borderCollapse: 'collapse' }}>
                  <thead className="position-sticky top-0 shadow-sm bg-body-tertiary" style={{ zIndex: 1, borderBottom: '2px solid var(--bs-border-color)' }}>
                    <tr>
                      <th className="py-2 text-body fw-bold border-secondary" style={{ width: '30px' }}>
                          <Input 
                              type="checkbox" 
                              className="shadow-none border-secondary cursor-pointer"
                              style={{ transform: 'scale(1.2)' }}
                              checked={filteredData.length > 0 && selectedRows.size === filteredData.length}
                              onChange={(e) => {
                                  if (e.target.checked) setSelectedRows(new Set(filteredData.map(r => r.id)));
                                  else setSelectedRows(new Set());
                              }}
                          />
                      </th>
                      <th className="py-2 text-body fw-bold border-secondary" style={{ width: '40px' }}>Sr.</th>
                      <th className="py-2 text-body fw-bold border-secondary">FM Code</th>
                      <th className="py-2 text-body fw-bold border-secondary">Agent</th>
                      <th className="py-2 text-body fw-bold border-secondary text-start ps-3">Sub Agent Details</th>
                      <th className="py-2 text-body fw-bold border-secondary bg-warning bg-opacity-10" style={{ width: '120px' }}>Built / Bill No.</th>
                      {dynamicGiftCols.map(gift => (
                          <th key={gift} className="py-2 text-primary fw-bold border-dark bg-primary bg-opacity-10" style={{ minWidth: '90px', maxWidth: '140px', whiteSpace: 'normal', lineHeight: '1.2' }}>
                              {gift}
                              <div className="d-inline-flex ms-2">
                                  <i className="ri-pencil-line text-muted me-1" title="Edit gift name" onClick={() => handleGiftNameEdit(gift)} style={{ cursor: 'pointer' }}></i>
                                  <i className="ri-delete-bin-line text-danger" title="Delete gift" onClick={() => openDeleteGiftModal(gift)} style={{ cursor: 'pointer' }}></i>
                              </div>
                          </th>
                      ))}
                      <th className="py-2 text-body fw-bold border-secondary bg-info bg-opacity-10" style={{ width: '150px' }}>Print NOTE</th>
                      <th className="py-2 text-body fw-bold border-secondary bg-secondary bg-opacity-10" style={{ width: '80px' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr><td colSpan={6 + dynamicGiftCols.length} className="text-center py-5 text-muted fw-bold">No data found.</td></tr>
                    ) : (
                      filteredData.map((row, idx) => (
                        <tr key={row.id} className={row.is_saved ? "bg-success-subtle" : ""}>
                          <td className="text-center border-dark-subtle align-middle">
                              <Input 
                                  type="checkbox" 
                                  className="shadow-none border-secondary cursor-pointer"
                                  style={{ transform: 'scale(1.2)' }}
                                  checked={selectedRows.has(row.id)}
                                  onChange={(e) => {
                                      const newSet = new Set(selectedRows);
                                      if (e.target.checked) newSet.add(row.id);
                                      else newSet.delete(row.id);
                                      setSelectedRows(newSet);
                                  }}
                              />
                          </td>
                          <td className="text-center fw-medium border-dark-subtle text-muted">{idx + 1}</td>
                          <td className="fw-bold border-dark-subtle">{row.fm_code}</td>
                          <td className="fw-bold border-dark-subtle">{row.agent_code}</td>
                          <td className="text-start ps-3 border-dark-subtle">
                              <span className="fw-bold text-dark">{row.sub_agent_name} - {row.sub_agent_code}</span> <br/>
                              <span className="text-muted small">{row.phone}</span> <br/>
                              <span className="text-muted small">{row.village}</span>
                          </td>
                          <td className="border-dark-subtle p-1 bg-body">
                              <Input 
                                type="text" 
                                bsSize="sm" 
                                className="border-0 text-center fw-bold shadow-none" 
                                placeholder="Bill No..." 
                                value={row.bill_no || ''} 
                                onChange={(e) => handleGiftEdit(row.id, 'bill_no', e.target.value)}
                              />
                          </td>

                          {/* EDITABLE INPUT FIELDS FOR GIFTS */}
                          {dynamicGiftCols.map(gift => (
                              <td key={gift} className="border-dark-subtle p-1 bg-body">
                                  <Input 
                                      type="number" 
                                      min="0"
                                      bsSize="sm" 
                                      className="text-center fw-bold text-danger border-danger-subtle shadow-none mx-auto bg-danger-subtle" style={{ width: '65px' }}
                                      value={row.gifts[gift] !== undefined && row.gifts[gift] !== 0 ? row.gifts[gift] : ''} 
                                      onChange={(e) => handleGiftEdit(row.id, gift, e.target.value)}
                                  />
                              </td>
                          ))}

                          <td className="border-dark-subtle p-1 bg-body">
                              <Input 
                                type="text" 
                                bsSize="sm" 
                                className="border-0 text-center fw-bold shadow-none" 
                                placeholder="Note..." 
                                value={row.note || ''} 
                                onChange={(e) => handleGiftEdit(row.id, 'note', e.target.value)}
                              />
                          </td>
                          <td className="text-center fw-bold bg-secondary bg-opacity-10 border-dark-subtle fs-6">
                              {row.total_gifts}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {filteredData.length > 0 && (
                    <tfoot className="position-sticky bottom-0 shadow-sm bg-body-tertiary" style={{ zIndex: 1, borderTop: '2px solid var(--bs-border-color)' }}>
                      <tr>
                        <td colSpan={6} className="text-end py-2 pe-4 fw-bold text-dark border-dark fs-6">GRAND TOTAL:</td>
                        {dynamicGiftCols.map(gift => {
                            const colTotal = filteredData.reduce((sum, r) => sum + (r.gifts[gift] || 0), 0);
                            return (
                                <td key={`total-${gift}`} className="text-center py-2 fw-bold text-primary border-dark bg-primary bg-opacity-10 fs-6">
                                    {colTotal}
                                </td>
                            );
                        })}
                        <td className="border-dark bg-info bg-opacity-10"></td>
                        <td className="border-dark bg-secondary bg-opacity-10"></td>
                      </tr>
                    </tfoot>
                  )}
                </Table>
              </CardBody>
            </Card>
          </div>
        )}

        <Modal isOpen={editGiftModal} toggle={() => setEditGiftModal(false)} centered>
            <ModalHeader toggle={() => setEditGiftModal(false)}>Edit Gift Name</ModalHeader>
            <ModalBody>
                <FormGroup>
                    <Label>New Name</Label>
                    <Input 
                        type="text" 
                        value={editGiftNewName} 
                        onChange={(e) => setEditGiftNewName(e.target.value)} 
                        onKeyPress={(e) => e.key === 'Enter' && saveGiftNameEdit()}
                    />
                </FormGroup>
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={() => setEditGiftModal(false)}>Cancel</Button>
                <Button color="primary" onClick={saveGiftNameEdit}>Save Changes</Button>
            </ModalFooter>
        </Modal>

        <Modal isOpen={deleteGiftModal} toggle={() => setDeleteGiftModal(false)} centered>
            <ModalHeader toggle={() => setDeleteGiftModal(false)}>Delete Gift Column</ModalHeader>
            <ModalBody>
                Are you sure you want to delete the gift column <strong>"{giftToDelete}"</strong>?
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" outline onClick={() => setDeleteGiftModal(false)}>Cancel</Button>
                <Button color="danger" onClick={confirmGiftDelete}>Delete Column</Button>
            </ModalFooter>
        </Modal>

      </Container>
    </div>
  );
};

export default SubAgentGiftReport;



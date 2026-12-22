import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card, CardBody, Container, Table, Spinner,
    Button, Input, FormGroup, Label, Row, Col, InputGroup
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from '../../assets/logo/OFFER LOGO.png';

const api = new APIClient();

/* ─────────────── Types & Helpers ─────────────── */
export interface Scheme { id: number; scheme_name: string; }
export interface Installment { id: number; installment_name: string; }

export interface DispatchRow {
    prize_id: string;
    gift_name: string;
    customer_name?: string;
    sub_agent_name?: string;
    bill_no?: string;
    amount: number;       // ઈનામ કિંમત (Prize Amount)
    system_total: number; // ટોટલ
    modify_total: number; // મોડીફાય
    sent: number;         // મોકલાવેલ
    remaining: number;    // બાકી
}

const getArrayData = (res: any) => {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    if (res.data && Array.isArray(res.data)) return res.data;
    if (res.data?.data && Array.isArray(res.data.data)) return res.data.data;
    return [];
};

/* ═══════════════════════════════════════ MAIN COMPONENT ═══════════════════════════════════════ */
const GiftDispatchReport: React.FC = () => {
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [installments, setInstallments] = useState<Installment[]>([]);

    // Hierarchy Dropdowns
    const [allManagements, setAllManagements] = useState<any[]>([]);
    const [allFieldMasters, setAllFieldMasters] = useState<any[]>([]);
    const [allAgents, setAllAgents] = useState<any[]>([]);
    const [allSubAgents, setAllSubAgents] = useState<any[]>([]);

    const [loading, setLoading] = useState<boolean>(false);
    const [searched, setSearched] = useState<boolean>(false);

    const [reportData, setReportData] = useState<DispatchRow[]>([]);
    const [newCustomGift, setNewCustomGift] = useState<string>("");

    // Search Filters
    const [filters, setFilters] = useState({
        scheme_id: "",
        installment_id: "", // D-1, D-2, D-3
        search_text: ""
    });

    // Print Details
    const [printDetails, setPrintDetails] = useState({
        billNumber: "",
        printDate: new Date().toISOString().split('T')[0],
        bilty: "", // બિલ્ટી/ટ્રાન્સપોર્ટ
        note: ""   // નોંધ
    });

    /* ── 1. Load Initial Data ── */
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const sRes = await api.get("/api/admin/schemes?per_page=1000");
                const parsedSchemes = getArrayData(sRes);
                setSchemes(parsedSchemes);
                if (parsedSchemes.length > 0) setFilters(p => ({ ...p, scheme_id: String(parsedSchemes[0].id) }));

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

    /* ── 2. Fetch Installments Correctly ── */
    useEffect(() => {
        const fetchInstallments = async () => {
            if (filters.scheme_id) {
                try {
                    const res = await api.get(`/api/installments/scheme/${filters.scheme_id}`);
                    const data = getArrayData(res);

                    setInstallments(data.map((item: any) => ({
                        id: item.id,
                        installment_name: item.installment_name || `Draw ${item.installment_number || item.id}`
                    })));
                } catch (error) {
                    setInstallments([]);
                }
            } else {
                setInstallments([]);
            }
        };
        fetchInstallments();
    }, [filters.scheme_id]);

    // Removed cascading dropdown logic since we use a search bar now


    /* ── 3. Master Fetch Logic ── */
    const handleSearch = useCallback(async () => {
        if (!filters.scheme_id) {
            toast.error("Please select a Scheme");
            return;
        }

        setLoading(true);
        setReportData([]);

        try {
            let winQuery = `?scheme_id=${filters.scheme_id}&per_page=10000`;
            if (filters.installment_id) winQuery += `&installment_id=${filters.installment_id}`;

            const [winRes] = await Promise.all([
                api.get(`/api/admin/winners${winQuery}`).catch(() => null)
            ]);

            const winners = getArrayData(winRes);

            if (winners.length === 0) toast.warning("No winners found for these filters!");

            // Map winners directly to get the prizes actually won
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const winMap: Record<string, { count: number; name: string }> = {};
            const searchTerm = filters.search_text ? filters.search_text.toLowerCase().trim() : "";

            const activeRows: DispatchRow[] = [];

            winners.forEach((w: any) => {
                // Filter by scheme_id and installment_id since API /api/admin/winners might return all schemes
                if (String(w.scheme_id) !== String(filters.scheme_id)) return;
                if (filters.installment_id && String(w.installment_id) !== String(filters.installment_id)) return;

                // Deep search in winner object for the search term (to filter by agent code, etc)
                if (searchTerm) {
                    const wStr = JSON.stringify(w).toLowerCase();
                    if (!wStr.includes(searchTerm)) {
                        return; // skip if doesn't match search
                    }
                }

                let pName = String(w.prize?.name || w.prize?.prize_name || w.prize_name || w.gift_choice || `Prize #${w.prize_id || 'Unknown'}`);

                let cName = w.customer?.name || w.customer_name;
                if (!cName || cName === '-' || cName === '—' || cName === 'Unknown Customer') cName = 'N/A';

                // Skip if no valid registered customer
                if (cName === 'N/A') return;

                let sName = w.sub_agent?.name || w.sub_agent_name;
                if (!sName || sName === '-' || sName === '—') sName = 'N/A';

                let sCode = w.sub_agent?.sub_agent_code || w.sub_agent_code;
                if (sCode && sCode !== '-' && sName !== 'N/A') {
                    sName = `${sName} - ${sCode}`;
                }

                // ── FIX: resolve modify_total & sent ONCE (checking both null AND undefined),
                // then derive remaining from those same resolved values.
                // Previously "remaining" re-checked w.dispatch_modify_total / w.dispatch_sent
                // with only a `!== null` guard, so an `undefined` API value slipped through
                // into Number(undefined) => NaN, which is why "બાકી" showed NaN.
                const modifyTotal = (w.dispatch_modify_total !== null && w.dispatch_modify_total !== undefined)
                    ? Number(w.dispatch_modify_total)
                    : 1;
                const sentVal = (w.dispatch_sent !== null && w.dispatch_sent !== undefined)
                    ? Number(w.dispatch_sent)
                    : 0;
                const prizeAmount = Number(w.prize?.prize_amount || w.prize_amount || 0);
                activeRows.push({
                    prize_id: String(w.id), // Unique winner ID so each gets a row
                    gift_name: pName,
                    customer_name: cName,
                    sub_agent_name: sName,
                    bill_no: w.dispatch_bill_no || "",
                    amount: prizeAmount,
                    system_total: 1,
                    modify_total: modifyTotal,
                    sent: sentVal,
                    remaining: modifyTotal - sentVal
                });
            });

            setReportData(activeRows);
            setSearched(true);

        } catch (err: any) {
            toast.error("Failed to fetch details.");
        } finally {
            setLoading(false);
        }
    }, [filters]);

    /* ── 4. HANDLE ADDING CUSTOM ROW ── */
    const handleAddCustomGift = () => {
        const formattedGift = newCustomGift.trim();
        if (!formattedGift) return;

        const customRow: DispatchRow = {
            prize_id: `custom_${Date.now()}`,
            gift_name: formattedGift,
            amount: 0,
            system_total: 0,
            modify_total: 0,
            sent: 0,
            remaining: 0
        };

        setReportData(prev => [...prev, customRow]);
        setNewCustomGift("");
    };

    /* ── 5. HANDLE MANUAL EDITS ── */
    const handleEdit = (prize_id: string, field: 'modify_total' | 'sent' | 'bill_no', value: string) => {
        setReportData(prev => prev.map(r => {
            if (r.prize_id === prize_id) {
                const updated = { ...r };
                if (field === 'bill_no') {
                    updated.bill_no = value;
                } else {
                    updated[field] = value === '' ? 0 : Number(value);
                    // Guard against NaN if either side is somehow non-numeric
                    const modify = Number.isFinite(updated.modify_total) ? updated.modify_total : 0;
                    const sent = Number.isFinite(updated.sent) ? updated.sent : 0;
                    updated.remaining = modify - sent;
                }
                return updated;
            }
            return r;
        }));
    };

    const handleSaveDispatches = async () => {
        try {
            const payload = reportData.map(r => ({
                prize_id: r.prize_id,
                dispatch_bill_no: r.bill_no,
                dispatch_modify_total: r.modify_total,
                dispatch_sent: r.sent
            }));
            await api.post('/api/admin/winners/save-dispatch', { dispatches: payload });
            toast.success("Dispatch entries saved successfully!");
        } catch (error) {
            console.error("Error saving dispatches:", error);
            toast.error("Failed to save dispatch entries.");
        }
    };

    /* ── 6. Exports ── */
    const exportToExcel = () => {
        const wsData = reportData.map((r, i) => ({
            "Sr": i + 1,
            "Gift Name": r.gift_name,
            "Customer": r.customer_name || "-",
            "Sub Agent": r.sub_agent_name || "-",
            "Amount": r.amount,
            "Total": r.system_total,
            "Modify": r.modify_total,
            "Sent": r.sent,
            "Remaining": r.remaining
        }));
        const ws = XLSX.utils.json_to_sheet(wsData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Gift_Dispatch");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })]), "Gift_Dispatch_Report.xlsx");
    };

    /* ── 7. Advanced PDF Export (Gujarati Support & Formatting) ── */
    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document...");
        const doc = new jsPDF('portrait');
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
        } catch (e) { console.warn("Could not load Gujarati Font", e); }

        // 1. Header & Title
        doc.setFont(fontName, "bold");
        doc.setFontSize(16);
        doc.setTextColor(217, 48, 37); // Dark Red
        const titleText = fontLoaded ? "ગીફ્ટ વિતરણ રીપોર્ટ" : "Gift Dispatch Report";
        const titleW = doc.getTextWidth(titleText);
        doc.text(titleText, 105, 20, { align: 'center' });

        // Header Box
        doc.setDrawColor(217, 48, 37);
        doc.setLineWidth(0.5);
        doc.rect(105 - (titleW / 2) - 5, 13, titleW + 10, 10);

        // 2. Agent Info
        doc.setTextColor(217, 48, 37);
        doc.setFontSize(11);
        if (filters.search_text) {
            const agentStr = fontLoaded ? `કોડ / નામ :   ${filters.search_text}` : `Filter:   ${filters.search_text}`;
            doc.text(agentStr, 14, 33);
            doc.line(14, 34, 14 + doc.getTextWidth(agentStr), 34); // underline
        }

        const DEFAULT_FILL_COLOR: [number, number, number] = [226, 232, 240];
        const DEFAULT_TEXT_COLOR: [number, number, number] = [0, 0, 0];
        const ALERT_TEXT_COLOR: [number, number, number] = [217, 48, 37];

        // 3. Table Headers
        const head = [[
            fontLoaded ? "ક્રમ" : "Sr.",
            fontLoaded ? "વસ્તુનું નામ" : "Gift Name",
            fontLoaded ? "ગ્રાહક" : "Customer",
            fontLoaded ? "સબ એજન્ટ" : "Sub Agent",
            fontLoaded ? "બીલ નંબર" : "Bill No",
            fontLoaded ? "ટોટલ" : "Total",
            fontLoaded ? "મોડીફાય" : "Modify",
            fontLoaded ? "મોકલાવેલ" : "Sent",
            fontLoaded ? "બાકી" : "Remaining"
        ]];

        const body = reportData.map((r, i) => [
            i + 1, r.gift_name, r.customer_name || "-", r.sub_agent_name || "-", r.bill_no || "", r.system_total, r.modify_total, r.sent, r.remaining
        ]);

        // Totals Row
        let totalSystem = reportData.reduce((sum, r) => sum + r.system_total, 0);
        let totalModify = reportData.reduce((sum, r) => sum + r.modify_total, 0);
        let totalSent = reportData.reduce((sum, r) => sum + r.sent, 0);
        let totalRemaining = reportData.reduce((sum, r) => sum + r.remaining, 0);

        body.push([
            "", fontLoaded ? "ટોટલ :" : "Total :", "", "", "", totalSystem as any, totalModify as any, totalSent as any, totalRemaining as any
        ]);

        // 4. Generate Table
        autoTable(doc, {
            head, body, startY: 38, theme: 'grid',
            styles: { font: fontName, fontSize: 11, lineColor: DEFAULT_TEXT_COLOR, lineWidth: 0.1, textColor: DEFAULT_TEXT_COLOR, valign: 'middle' },
            headStyles: { fillColor: DEFAULT_FILL_COLOR, textColor: DEFAULT_TEXT_COLOR, fontStyle: 'bold', halign: 'center' },
            footStyles: { fontStyle: 'bold' },
            columnStyles: {
                0: { halign: 'center', cellWidth: 10 },
                1: { halign: 'left' },
                2: { halign: 'left' },
                3: { halign: 'left' },
                4: { halign: 'center', cellWidth: 18 },
                5: { halign: 'center', cellWidth: 12, fontStyle: 'bold' },
                6: { halign: 'center', cellWidth: 12, fillColor: [249, 249, 249] },
                7: { halign: 'center', cellWidth: 12, fillColor: [249, 249, 249] },
                8: { halign: 'center', cellWidth: 12, textColor: ALERT_TEXT_COLOR, fontStyle: 'bold' }
            }
        });

        // 5. Append Footer Details (Notes, Date, Bill No, Bilty)
        let finalY = (doc as any).lastAutoTable.finalY + 12;
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);

        // NOTE BOX
        doc.text(fontLoaded ? "નોંધ :" : "Note :", 14, finalY + 5);
        doc.rect(26, finalY, 170, 8);
        doc.text(printDetails.note || "", 28, finalY + 5.5);

        finalY += 16;

        // BOTTOM ROW INFO
        doc.text(fontLoaded ? "મોકલાવેલ તારીખ :" : "Date :", 14, finalY + 5);
        doc.setDrawColor(0, 0, 0);
        doc.rect(48, finalY, 28, 8);
        doc.setTextColor(217, 48, 37);
        doc.text(printDetails.printDate || "", 50, finalY + 5.5);

        doc.setTextColor(0, 0, 0);
        doc.text(fontLoaded ? "બીલ નંબર :" : "Bill No :", 80, finalY + 5);
        doc.rect(100, finalY, 25, 8);
        doc.setTextColor(217, 48, 37);
        doc.text(printDetails.billNumber || "-", 102, finalY + 5.5);

        doc.setTextColor(0, 0, 0);
        doc.text(fontLoaded ? "બિલ્ટી / ટ્રાન્સપોર્ટ :" : "Bilty / Trans :", 130, finalY + 5);
        doc.rect(165, finalY, 31, 8);
        doc.setTextColor(217, 48, 37);
        doc.text(printDetails.bilty || "-", 167, finalY + 5.5);

        // Save PDF
        doc.save(`Gift_Dispatch_${printDetails.billNumber}.pdf`);
        toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 2000 });
    };

    /* ── 8. Print Functionality (Gujarati Sketch Design) ── */
    const handlePrint = () => {
        let rowsHtml = reportData.map((r, i) => {
            const frac = r.modify_total > 0 ? Math.min(r.sent / r.modify_total, 1) : 0;
            const jamaAmount = frac * (r.amount || 0);
            const bakiAmount = (r.amount || 0) - jamaAmount;
            return `
            <tr>
                <td class="text-center font-bold">${i + 1}</td>
                <td class="text-left"><strong style="font-size: 14px; color: #000;">${r.gift_name}</strong></td>
                <td class="text-left" style="font-size: 13px;">${r.customer_name || '-'}</td>
                <td class="text-left" style="font-size: 13px;">${r.sub_agent_name || '-'}</td>
                <td></td>
                <td class="text-center font-bold" style="color:#0d9488;">₹${Number(r.amount || 0).toLocaleString('en-IN')}</td>
                <td class="text-center font-bold">${r.system_total}</td>
                <td class="text-center font-bold" style="background-color: #f9f9f9;">${r.modify_total}</td>
                <td class="text-center font-bold" style="background-color: #f9f9f9;">${r.sent}</td>
                <td class="text-center font-bold" style="color:#16a34a;">₹${jamaAmount.toLocaleString('en-IN')}</td>
                <td class="text-center font-bold" style="color: #d93025;">₹${bakiAmount.toLocaleString('en-IN')}</td>
            </tr>
        `;
        }).join('');

        let totalSystem = reportData.reduce((sum, r) => sum + r.system_total, 0);
        let totalModify = reportData.reduce((sum, r) => sum + r.modify_total, 0);
        let totalSent = reportData.reduce((sum, r) => sum + r.sent, 0);
        let totalRemaining = reportData.reduce((sum, r) => sum + r.remaining, 0);
        let totalAmount = reportData.reduce((sum, r) => sum + (r.amount || 0), 0);

        // ✅ Amount-based Jama/Baki (not ticket-count based) — proportion of amount
        // actually dispatched per row, based on sent vs modify_total ratio.
        let totalSentAmount = reportData.reduce((sum, r) => {
            const frac = r.modify_total > 0 ? Math.min(r.sent / r.modify_total, 1) : 0;
            return sum + (frac * (r.amount || 0));
        }, 0);
        let totalRemainingAmount = totalAmount - totalSentAmount;

        const selectedDrawName = filters.installment_id
            ? (installments.find(ins => String(ins.id) === String(filters.installment_id))?.installment_name || "-")
            : "All";

        const win = window.open("", "_blank");
        if (!win) return;

        win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>ગીફ્ટ વિતરણ રીપોર્ટ - ${printDetails.billNumber}</title>
            <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
          <style>
             @page { size: A4 portrait; margin: 0;padding-top: 13mm;
                    padding-right: 11mm;
                    padding-bottom: 13mm;
                    padding-left: 11mm; }
                * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact!important; print-color-adjust: exact!important; }
                body {
                    font-family: 'Noto Sans Gujarati', Arial, sans-serif;
                    font-size: 13px;
                    background: var(--bs-body-bg);
                    margin: 0;
                }
                table { page-break-inside: auto; }
                tr { page-break-inside: avoid; break-inside: avoid; }
                thead { display: table-header-group; }
                .summary-tbl, .footer-boxes { page-break-inside: avoid; break-inside: avoid; }
                .header-title { text-align: center; font-size: 20px; font-weight: 900; border: 2px solid #000; padding: 8px; margin: 0 auto 15px; width: max-content; border-radius: 5px; color: #d93025; }
                .agent-info { font-size: 14px; font-weight: bold; color: #d93025; margin-bottom: 15px; text-decoration: underline; }
                
                table { width: 100%; border-collapse: collapse; border: 2px solid #000; margin-bottom: 20px; }
                th { color: #000 !important; border: 1px solid #000; padding: 10px 5px; text-align: center; font-size: 14px; font-weight: 800; background-color: #e2e8f0; }
                td { border: 1px solid #000; padding: 8px 5px; font-size: 14px; font-weight: 600; color: #333; }
                .text-center { text-align: center; }
                .text-left { text-align: left; padding-left: 10px; }
                .font-bold { font-weight: bold; }
                
                .footer-boxes { display: flex; flex-direction: column; gap: 15px; font-size: 14px; font-weight: bold; margin-top: 20px; }
                .box-row { display: flex; align-items: center; gap: 10px; }
                .note-box { border: 1px solid #000; width: 100%; padding: 8px; min-height: 40px; font-weight: normal; }
                .input-line { border: 1px solid #000; padding: 4px 10px; min-width: 120px; color: #d93025; font-weight: bold; text-align: center; }
                .summary-tbl { margin-top: 5px; }
            </style>
        </head>
        <body>
            <div class="header-title">ગીફ્ટ વિતરણ રીપોર્ટ</div>
            
            ${filters.search_text ? `<div class="agent-info">કોડ / નામ : &nbsp; ${filters.search_text}</div>` : ''}

            <table>
                <thead>
                   <tr>
                        <th style="width:4%;">ક્રમ</th>
                        <th class="text-left" style="width:14%;">વસ્તુનું નામ</th>
                        <th class="text-left" style="width:11%;">ગ્રાહક</th>
                        <th class="text-left" style="width:11%;">સબ એજન્ટ</th>
                        <th style="width:8%;">બીલ નંબર</th>
                        <th style="width:8%;">કિંમત</th>
                        <th style="width:7%;">ટિકિટ</th>
                        <th style="width:7%;">મોડીફાય</th>
                        <th style="width:7%;">મોકલાવેલ</th>
                        <th style="width:9%;">જમા</th>
                        <th style="width:9%;">બાકી</th>
                    </tr>
                </thead>
               <tbody>
                    ${rowsHtml}
                   <tr style="background-color:#e2e8f0;">
                        <td colspan="5" style="text-align:right; font-weight:900; font-size:15px; padding-right: 15px;">ટોટલ :</td>
                        <td class="text-center" style="font-size:15px; font-weight:900; color:#0d9488;">₹${totalAmount.toLocaleString('en-IN')}</td>
                        <td class="text-center" style="font-size:15px; font-weight:900;">${totalSystem}</td>
                        <td class="text-center" style="font-size:15px; font-weight:900;">${totalModify}</td>
                        <td class="text-center" style="font-size:15px; font-weight:900;">${totalSent}</td>
                        <td class="text-center" style="font-size:15px; font-weight:900; color:#16a34a;">₹${totalSentAmount.toLocaleString('en-IN')}</td>
                        <td class="text-center" style="font-size:15px; font-weight:900; color:#d93025;">₹${totalRemainingAmount.toLocaleString('en-IN')}</td>
                    </tr>
                </tbody>
            </table>


            <table class="summary-tbl">
                <thead>
                    <tr>
                        <th style="width:8%;">ક્રમ</th>
                        <th style="width:15%;">Draw</th>
                        <th style="width:15%;">ટિકિટ</th>
                        <th style="width:15%;">ટોટલ</th>
                        <th style="width:15%;">જમા</th>
                        <th style="width:15%;">બાકી</th>
                        <th style="width:17%;">Date</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td class="text-center">1</td>
                        <td class="text-center font-bold">${selectedDrawName}</td>
                        <td class="text-center font-bold">${reportData.length}</td>
                        <td class="text-center font-bold" style="color:#0d9488;">₹${totalAmount.toLocaleString('en-IN')}</td>
                        <td class="text-center font-bold" style="color:#16a34a;">₹${totalSentAmount.toLocaleString('en-IN')}</td>
                        <td class="text-center font-bold" style="color:#d93025;">₹${totalRemainingAmount.toLocaleString('en-IN')}</td>
                        <td class="text-center font-bold">${printDetails.printDate}</td>
                    </tr>
                </tbody>
            </table>

         

            <div class="footer-boxes">
                <div class="box-row">
                    <span style="white-space: nowrap;">નોંધ :</span>
                    <div class="note-box">${printDetails.note}</div>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 10px;">
                    <div class="box-row">
                        <span>મોકલાવેલ તારીખ :</span>
                        <div class="input-line">${printDetails.printDate}</div>
                    </div>
                    <div class="box-row">
                        <span>બીલ નંબર :</span>
                        <div class="input-line">${printDetails.billNumber || '-'}</div>
                    </div>
                    <div class="box-row">
                        <span>બિલ્ટી / ટ્રાન્સપોર્ટ :</span>
                        <div class="input-line">${printDetails.bilty || '-'}</div>
                    </div>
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

                {/* ══ DATA FILTER SECTION (Matches top of sketch) ══ */}
                <Card className="border-0 shadow-sm mb-3 bg-body rounded-4">
                    <CardBody>
                        <h6 className="fw-bold text-danger mb-3 border-bottom pb-2">
                            <i className="ri-filter-3-line me-1"></i> ગીફ્ટ વિતરણ ફિલ્ટર (Gift Dispatch Filters)
                        </h6>
                        <Row className="g-3 align-items-end">
                            <Col md={2}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Scheme <span className="text-danger">*</span></Label>
                                    <Input type="select" bsSize="sm" className="shadow-none border-secondary-subtle" value={filters.scheme_id} onChange={(e) => { setFilters({ ...filters, scheme_id: e.target.value, installment_id: "" }); setSearched(false); }}>
                                        <option value="">Select Scheme</option>
                                        {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                    </Input>
                                </FormGroup>
                            </Col>

                            <Col md={2}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Draw (ડ્રો)</Label>
                                    <Input type="select" bsSize="sm" className="shadow-none border-secondary-subtle" value={filters.installment_id} onChange={(e) => setFilters({ ...filters, installment_id: e.target.value })}>
                                        <option value="">All Draws</option>
                                        {installments.map(ins => <option key={ins.id} value={ins.id}>{ins.installment_name}</option>)}
                                    </Input>
                                </FormGroup>
                            </Col>

                            <Col md={3}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-bold mb-1" style={{ fontSize: 13, color: '#333' }}>Quick Search...</Label>
                                    <Input type="text" bsSize="sm" className="shadow-none border-secondary-subtle" placeholder="Code, Name, Village..." value={filters.search_text} onChange={e => setFilters(p => ({ ...p, search_text: e.target.value }))} />
                                </FormGroup>
                            </Col>
                        </Row>
                        <div className="mt-3 text-end">
                            <Button color="dark" className="fw-bold px-5 shadow-sm" onClick={handleSearch} disabled={loading || !filters.scheme_id}>
                                {loading ? <Spinner size="sm" /> : <><i className="ri-search-line me-1"></i> લોડ કરો (Load Data)</>}
                            </Button>
                        </div>
                    </CardBody>
                </Card>

                {/* ══ PRINT SETTINGS (Matches bottom of sketch) ══ */}
                {searched && reportData.length > 0 && (
                    <Card className="border border-danger-subtle shadow-sm mb-4 rounded-4 bg-body-tertiary">
                        <CardBody className="py-3">
                            <Row className="g-3 align-items-end">
                                <Col md={2}>
                                    <FormGroup className="mb-0">
                                        <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>મોકલાવેલ તારીખ (Date)</Label>
                                        <Input type="date" bsSize="sm" className="shadow-none border-danger-subtle" value={printDetails.printDate} onChange={(e) => setPrintDetails({ ...printDetails, printDate: e.target.value })} />
                                    </FormGroup>
                                </Col>
                                <Col md={2}>
                                    <FormGroup className="mb-0">
                                        <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>બીલ નંબર (Bill No)</Label>
                                        <Input type="text" bsSize="sm" className="shadow-none border-danger-subtle" placeholder="e.g. INV-101" value={printDetails.billNumber} onChange={(e) => setPrintDetails({ ...printDetails, billNumber: e.target.value })} />
                                    </FormGroup>
                                </Col>
                                <Col md={2}>
                                    <FormGroup className="mb-0">
                                        <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>બિલ્ટી / ટ્રાન્સપોર્ટ</Label>
                                        <Input type="text" bsSize="sm" className="shadow-none border-danger-subtle" placeholder="Transport Name" value={printDetails.bilty} onChange={(e) => setPrintDetails({ ...printDetails, bilty: e.target.value })} />
                                    </FormGroup>
                                </Col>
                                <Col md={3}>
                                    <FormGroup className="mb-0">
                                        <Label className="fw-bold mb-1 text-muted" style={{ fontSize: 12 }}>નોંધ (Note) :-</Label>
                                        <Input type="text" bsSize="sm" className="shadow-none border-danger-subtle" placeholder="Enter note..." value={printDetails.note} onChange={(e) => setPrintDetails({ ...printDetails, note: e.target.value })} />
                                    </FormGroup>
                                </Col>

                                <Col md={3} className="text-end">
                                    <Button color="success" outline onClick={exportToExcel} className="me-2 fw-bold shadow-sm bg-body" title="Export Excel"><i className="ri-file-excel-2-line"></i></Button>
                                    <Button color="danger" outline onClick={exportToPDF} className="me-2 fw-bold shadow-sm bg-body" title="Export PDF"><i className="ri-file-pdf-line"></i></Button>
                                    <Button color="primary" onClick={handlePrint} className="fw-bold shadow-lg"><i className="ri-printer-fill me-1"></i> પ્રિન્ટ (Print)</Button>
                                </Col>
                            </Row>
                        </CardBody>
                    </Card>
                )}

                {/* ══ EDITABLE GRID UI ══ */}
                {searched && (
                    <div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            {filters.search_text ? (
                                <div className="fw-bold text-danger" style={{ fontSize: '15px', textDecoration: 'underline' }}>
                                    ફિલ્ટર : {filters.search_text}
                                </div>
                            ) : <div />}

                            {/* Custom Gift Add */}
                            <div style={{ width: '300px' }}>
                                <InputGroup size="sm" className="shadow-sm">
                                    <Input type="text" placeholder="Add extra item..." value={newCustomGift} onChange={e => setNewCustomGift(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleAddCustomGift()} />
                                    <Button color="primary" onClick={handleAddCustomGift}>Add Row</Button>
                                </InputGroup>
                            </div>

                            <Button color="success" size="sm" onClick={handleSaveDispatches} className="fw-bold shadow-sm ms-3 px-4">
                                <i className="ri-save-3-line me-1"></i> Save Entries
                            </Button>
                        </div>

                        <Card className="border border-secondary-subtle shadow-sm rounded-0">
                            <CardBody className="p-0 table-responsive" style={{ maxHeight: "65vh", overflowY: "auto" }}>
                                <Table bordered hover className="align-middle mb-0 text-center m-0" style={{ fontSize: "14px", whiteSpace: "nowrap", borderCollapse: 'collapse' }}>
                                    <thead className="position-sticky top-0 shadow-sm bg-body-tertiary" style={{ zIndex: 1, borderBottom: '2px solid var(--bs-border-color)' }}>
                                        <tr>
                                            <th className="py-3 text-body fw-bold border-secondary" style={{ width: '5%' }}>ક્રમ (Sr.)</th>
                                            <th className="py-3 text-body fw-bold border-secondary text-start ps-4" style={{ width: '20%' }}>વસ્તુનું નામ (Gift Name)</th>
                                            <th className="py-3 text-body fw-bold border-secondary text-start ps-2" style={{ width: '15%' }}>ગ્રાહક (Customer)</th>
                                            <th className="py-3 text-body fw-bold border-secondary text-start ps-2" style={{ width: '15%' }}>સબ એજન્ટ (Sub Agent)</th>
                                            <th className="py-3 text-body fw-bold border-secondary bg-warning bg-opacity-10" style={{ width: '12%' }}>બીલ નંબર (Bill No)</th>
                                            <th className="py-3 text-body fw-bold border-secondary" style={{ width: '10%' }}>કિંમત (Amount)</th>
                                            <th className="py-3 text-body fw-bold border-secondary" style={{ width: '8%' }}>ટોટલ (Total)</th>
                                            <th className="py-3 text-body fw-bold border-secondary" style={{ width: '8%' }}>મોડીફાય (Modify)</th>
                                            <th className="py-3 text-body fw-bold border-secondary" style={{ width: '8%' }}>મોકલાવેલ (Sent)</th>
                                            <th className="py-3 text-body fw-bold border-secondary" style={{ width: '9%' }}>બાકી (Remaining)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reportData.length === 0 ? (
                                            <tr><td colSpan={9} className="text-center py-5 text-muted fw-bold">માહિતી ઉપલબ્ધ નથી (No data found).</td></tr>
                                        ) : (
                                            reportData.map((row, idx) => (
                                                <tr key={row.prize_id}>
                                                    <td className="text-center fw-bold border-secondary-subtle text-muted bg-warning-subtle">{idx + 1}</td>
                                                    <td className="text-start ps-4 fw-bold text-body fs-6 border-secondary-subtle">{row.gift_name}</td>
                                                    <td className="text-start ps-2 text-body border-secondary-subtle" style={{ fontSize: '13px' }}>{row.customer_name || '-'}</td>
                                                    <td className="text-start ps-2 text-body border-secondary-subtle" style={{ fontSize: '13px' }}>{row.sub_agent_name || '-'}</td>

                                                    <td className="border-secondary-subtle p-2 bg-body">
                                                        <Input
                                                            type="text"
                                                            bsSize="sm"
                                                            className="border-0 text-center fw-bold shadow-none mx-auto"
                                                            style={{ width: '90px' }}
                                                            placeholder="Bill No..."
                                                            value={row.bill_no || ''}
                                                            onChange={(e) => handleEdit(row.prize_id, 'bill_no', e.target.value)}
                                                        />
                                                    </td>
                                                    <td className="fw-bold text-success border-secondary-subtle fs-6">
                                                        ₹{Number(row.amount || 0).toLocaleString('en-IN')}
                                                    </td>

                                                    <td className="fw-bold text-secondary border-secondary-subtle fs-6 bg-body-tertiary">
                                                        {row.system_total}
                                                    </td>

                                                    <td className="border-secondary-subtle p-2">
                                                        <Input
                                                            type="number" min="0" bsSize="sm"
                                                            className="text-center fw-bold text-body shadow-sm mx-auto"
                                                            style={{ width: '90px' }}
                                                            value={row.modify_total !== undefined ? row.modify_total : ''}
                                                            onChange={(e) => handleEdit(row.prize_id, 'modify_total', e.target.value)}
                                                        />
                                                    </td>

                                                    <td className="border-secondary-subtle p-2">
                                                        <Input
                                                            type="number" min="0" bsSize="sm"
                                                            className="text-center fw-bold text-primary shadow-sm mx-auto"
                                                            style={{ width: '90px' }}
                                                            value={row.sent !== undefined && row.sent !== 0 ? row.sent : ''}
                                                            onChange={(e) => handleEdit(row.prize_id, 'sent', e.target.value)}
                                                        />
                                                    </td>

                                                    <td className="text-center fw-bold text-danger border-secondary-subtle fs-5 bg-danger-subtle">
                                                        {row.remaining}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                    {reportData.length > 0 && (
                                        <tfoot className="fw-bold position-sticky bottom-0 shadow-sm bg-body-tertiary" style={{ borderTop: '2px solid var(--bs-border-color)' }}>
                                            <tr>
                                                <td colSpan={5} className="text-end pe-4 text-body border-secondary" style={{ fontSize: '15px' }}>ટોટલ :</td>
                                                <td className="text-success fs-5 border-secondary">
                                                    ₹{reportData.reduce((sum, r) => sum + (r.amount || 0), 0).toLocaleString('en-IN')}
                                                </td>
                                                <td className="text-body fs-5 border-secondary">
                                                    {reportData.reduce((sum, r) => sum + r.system_total, 0)}
                                                </td>
                                                <td className="text-body fs-5 border-secondary">
                                                    {reportData.reduce((sum, r) => sum + r.modify_total, 0)}
                                                </td>
                                                <td className="text-body fs-5 border-secondary">
                                                    {reportData.reduce((sum, r) => sum + r.sent, 0)}
                                                </td>
                                                <td className="text-danger fs-4 border-secondary">
                                                    {reportData.reduce((sum, r) => sum + (Number.isFinite(r.remaining) ? r.remaining : 0), 0)}
                                                </td>
                                            </tr>
                                        </tfoot>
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

export default GiftDispatchReport;
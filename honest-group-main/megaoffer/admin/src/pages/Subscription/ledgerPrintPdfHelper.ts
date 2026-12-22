import { APIClient } from "../../helpers/api_helper";
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from "react-toastify";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

export interface TicketRow {
    id: number;
    series: string;
    ticket_number: string;
    name: string;
    phone: string;
    village: string | null;
    draw_payments?: Record<number, "paid" | "pending">;
    draw_marked_by?: Record<number, string | null>;
    gift_choice?: string | null;
    created_at?: string;
}

export interface LedgerData {
    sub_agent: {
        id: number;
        sub_agent_code: string;
        name: string;
        phone: string;
        village: string | null;
        photo: string | null;
        agent: {
            id: number;
            name: string;
            agent_code: string;
            phone?: string;
            village?: string;
            field_master?: { name: string; fm_code: string; phone?: string; village?: string };
        };
    };
    tickets: TicketRow[];
    subscriptions: any[];
    deposits?: any[];
    draw_summaries: any[];
    total_draws: number;
    draw_numbers: number[];
    scheme_name: string;
    scheme_id: number;
    scheme_image?: string | null;
    ticket_price: number;
    commission_rate?: number;
    installment_amounts?: number[];
    totals?: any;
}

const fmt = (v: any): string => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? "0" : n.toLocaleString("en-IN");
};

const num = (v: any): number => {
    const n = parseFloat(v ?? 0);
    return isNaN(n) ? 0 : n;
};

const sortTickets = (list: TicketRow[]): TicketRow[] =>
    [...list].sort((a, b) => {
        const seriesCompare = String(a.series ?? '').localeCompare(String(b.series ?? ''), undefined, {
            numeric: true,
            sensitivity: 'base',
        });
        if (seriesCompare !== 0) return seriesCompare;
        return String(a.ticket_number ?? '').localeCompare(String(b.ticket_number ?? ''), undefined, {
            numeric: true,
            sensitivity: 'base',
        });
    });

const normalizeTicket = (val: string) => {
    if (!val) return "";
    return String(val).replace(/[-\s]/g, "").toUpperCase();
};

export async function generateAndHandleSubAgentLedger({
    subAgentId,
    schemeId,
    drawNumber,
    mode,
}: {
    subAgentId: number | string;
    schemeId: number;
    drawNumber?: number | "all";
    mode: 'print' | 'pdf';
}) {
    // For print, synchronously open window immediately to avoid browser popup blockers
    let printWin: Window | null = null;
    if (mode === 'print') {
        printWin = window.open("", "_blank");
        if (printWin) {
            printWin.document.write(`<!DOCTYPE html><html><head><title>Preparing Print...</title></head><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f8fafc;"><div style="text-align:center;padding:20px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);"><h3 style="margin:0 0 8px 0;color:#1e293b;">Preparing Ledger Print...</h3><p style="margin:0;color:#64748b;font-size:14px;">Please wait while the document is being compiled.</p></div></body></html>`);
        }
    }

    const toastId = mode === 'pdf' ? toast.loading("Generating PDF... Please wait.") : null;

    try {
        // Fetch ledger and required metadata in parallel
        const [res, depositRes, instRes, winRes, msgRes]: any = await Promise.all([
            api.get(`/api/admin/subscriptions/ledger/${subAgentId}?scheme_id=${schemeId}`),
            api.get(`/api/admin/subscriptions/deposit/${subAgentId}?scheme_id=${schemeId}`).catch(() => null),
            api.get(`/api/admin/installments?scheme_id=${schemeId}`).catch(() => null),
            api.get(`/api/admin/winners?scheme_id=${schemeId}&minimal=1`).catch(() => null),
            api.get("/api/messages").catch(() => null),
        ]);

        const d: LedgerData = res?.data?.data ?? res?.data ?? res;
        const depositData = depositRes?.data?.data ?? depositRes?.data ?? depositRes;

        if (!d || !d.sub_agent) {
            throw new Error("Could not load sub agent ledger details.");
        }

        if (!d.subscriptions && (d as any).installments) d.subscriptions = (d as any).installments;
        d.subscriptions = d.subscriptions ?? [];
        d.draw_summaries = d.draw_summaries ?? [];
        d.tickets = d.tickets ?? (d as any).customers ?? (d as any).members ?? [];
        d.deposits = depositData?.deposits ?? [];

        d.tickets = d.tickets.map((t: any) => ({
            ...t,
            draw_payments: t.draw_payments ?? t.payments ?? {},
        }));

        d.tickets = sortTickets(d.tickets);

        const activeTotalDraws = d.total_draws || (d.draw_numbers ? d.draw_numbers.length : 0) || 1;
        d.draw_numbers = Array.from({ length: activeTotalDraws }, (_, i) => i + 1);

        // Map installments
        const instList = Array.isArray(instRes) ? instRes : (instRes?.data?.data || instRes?.data || []);
        const installmentsMap: Record<number, string> = {};
        instList.forEach((i: any) => {
            if (i.installment_number && i.draw_date && Number(i.scheme_id) === Number(schemeId)) {
                installmentsMap[i.installment_number] = i.draw_date;
            }
        });

        // Map winners
        let winData: any[] = [];
        if (winRes?.data?.data && Array.isArray(winRes.data.data)) winData = winRes.data.data;
        else if (winRes?.data && Array.isArray(winRes.data)) winData = winRes.data;
        else if (Array.isArray(winRes)) winData = winRes;
        else if (winRes?.winners && Array.isArray(winRes.winners)) winData = winRes.winners;

        const winnerTickets: Record<string, any> = {};
        winData.forEach((w: any) => {
            if (w.ticket_number && w.scheme_id) {
                const norm = String(w.ticket_number).replace(/[-\s]/g, "").toUpperCase();
                winnerTickets[`${w.scheme_id}_${norm}`] = w;
            }
        });

        // Dynamic messages
        const dynamicMessages: any[] = msgRes?.data?.data || msgRes?.data || [];

        // Multipliers
        let multi: number[] = [];
        let rawInstallments = d.installment_amounts;
        if (!rawInstallments || rawInstallments.length === 0) {
            try {
                const ir: any = await api.get(`/api/admin/schemes/${schemeId}/installment-amounts`);
                rawInstallments = ir?.data?.installment_amounts ?? ir?.installment_amounts ?? [];
            } catch {
                // Ignore fallback error
            }
        }

        if (Array.isArray(rawInstallments) && rawInstallments.length > 0) {
            multi = rawInstallments.map((inst: any) =>
                typeof inst === 'object' && inst !== null
                    ? Number(inst.amount ?? inst.price ?? d.ticket_price ?? 0)
                    : Number(inst)
            );
        } else {
            multi = Array(activeTotalDraws).fill(Number(d.ticket_price) || 0);
        }

        if (multi.length < activeTotalDraws) {
            multi = [...multi, ...Array(activeTotalDraws - multi.length).fill(Number(d.ticket_price) || 0)];
        } else if (multi.length > activeTotalDraws) {
            multi = multi.slice(0, activeTotalDraws);
        }

        // Selected Draw
        let payDraw = 1;
        if (drawNumber && drawNumber !== "all") {
            const parsed = Number(drawNumber);
            if (!isNaN(parsed) && d.draw_numbers.includes(parsed)) {
                payDraw = parsed;
            }
        } else if (d.draw_numbers.length > 0) {
            payDraw = d.draw_numbers[0];
        }

        // Active ticket check
        const isActiveForDraw = (t: any, dn: number) => {
            const tNorm = normalizeTicket(`${t.series}-${t.ticket_number}`);
            const win = winnerTickets[`${schemeId}_${tNorm}`];
            const winDrawNo = win?.installment?.installment_number || win?.draw_number;
            if (winDrawNo && winDrawNo < dn) return false;
            return true;
        };

        const getDrawQty = (i: number): number => {
            const dn = d.draw_numbers[i];
            if (!dn) return d.tickets.length;
            return d.tickets.filter(t => isActiveForDraw(t, dn)).length;
        };

        const sa = d.sub_agent;
        const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
        const drawNumbers = d.draw_numbers;
        const tickets = d.tickets;
        const drawSummaries = d.draw_summaries;

        const numDraws = Math.max(drawNumbers.length, 1);
        const FIXED_COLS_PCT = { idx: 6.5, ticket: 10, name: 19, village: 13.5, mobile: 14 };
        const drawColPct = (100 - Object.values(FIXED_COLS_PCT).reduce((a, b) => a + b, 0)) / numDraws;
        const calcColPct = 100 / numDraws;
        const drawFontSize = numDraws > 18 ? "6.5px" : numDraws > 12 ? "7.5px" : numDraws > 8 ? "8.5px" : "9px";
        const calcFontSize = numDraws > 18 ? "8px" : numDraws > 12 ? "9px" : "10px";

        let calcCells = "";
        drawNumbers.forEach((dn, i) => {
            const mult = multi[i] || 0;
            const val = getDrawQty(i);
            const res = val === 0 ? 0 : val * mult;
            calcCells += `
                <td style="width:${calcColPct}%;border-right:1px solid #000;padding:3px 2px;font-size:${calcFontSize};text-align:center;overflow:hidden;">
                    <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${val}*${mult}=${res}</div>
                    <div style="font-size:8px;color:#555;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${dn}</div>
                </td>`;
        });

        const drawHeaders = drawNumbers
            .map(dn => `<th style="border:1px solid #000;padding:4px 2px;font-size:${drawFontSize};background:#f0f0f0;width:${drawColPct}%;text-align:center;vertical-align:middle;">${dn}</th>`)
            .join("");

        const photoHtml = sa.photo
            ? `<img src="${STORAGE_URL}/${sa.photo}" style="width:90px;height:100px;object-fit:cover;border:1.5px solid #666;display:block;margin:auto;border-radius:50%;"/>`
            : `<div style="width:90px;height:90px;border-radius:50%;background:#ccc;border:1.5px solid #666;display:flex;align-items:center;justify-content:center;margin:auto;font-size:32px;font-weight:bold;color:#444;">${sa.name.charAt(0).toUpperCase()}</div>`;

        const memberRowArr = tickets.map((t, idx) => {
            const tNorm = normalizeTicket(`${t.series}-${t.ticket_number}`);
            const winnerData = winnerTickets[`${schemeId}_${tNorm}`];
            const isWinner = !!winnerData;

            let drawCells = drawNumbers.map((dn, dnIdx) => {
                const winDrawNo = winnerData?.installment?.installment_number || winnerData?.draw_number;

                if (isWinner && winDrawNo) {
                    if (dn === winDrawNo) {
                        const remainingCols = drawNumbers.length - dnIdx;
                        return `<td colspan="${remainingCols}" style="border:1px solid #000;padding:4px;text-align:center;vertical-align:middle;background-color:#d4edda;"></td>`;
                    }
                    if (dn > winDrawNo) {
                        return null;
                    }
                }
                const isPaid = t.draw_payments?.[dn] === "paid";
                return isPaid
                    ? `<td style="border:1px solid #000;padding:3px 2px;text-align:center;vertical-align:middle;background-color:#28a745;color:white;font-weight:bold;font-size:${drawFontSize};overflow:hidden;">paid</td>`
                    : `<td style="border:1px solid #000;padding:3px 2px;text-align:center;background-color:#e2e3e5;"></td>`;
            }).filter(Boolean).join("");

            let dName = t.name || "";
            try {
                const seg = new (Intl as any).Segmenter("gu", { granularity: "grapheme" });
                const segs = Array.from(seg.segment(dName));
                if (segs.length > 16) dName = segs.slice(0, 16).map((s: any) => s.segment).join("") + "...";
            } catch {
                if (dName.length > 18) dName = dName.substring(0, 17) + "...";
            }

            let dVillage = t.village ?? sa.village ?? "";
            try {
                const seg = new (Intl as any).Segmenter("gu", { granularity: "grapheme" });
                const segs = Array.from(seg.segment(dVillage));
                if (segs.length > 12) dVillage = segs.slice(0, 12).map((s: any) => s.segment).join("") + "...";
            } catch {
                if (dVillage.length > 14) dVillage = dVillage.substring(0, 13) + "...";
            }

            return `<tr style="font-size:12.5px;line-height:1.5;${isWinner ? 'background-color:#d4edda;' : ''}">
                <td class="idx-cell" style="border:1px solid #000;padding:5px 2px;text-align:center;font-weight:bold;letter-spacing:normal;text-overflow:clip;white-space:nowrap;">${idx + 1}</td>
                <td style="border:1px solid #000;padding:5px 4px;text-align:center;font-weight:bold;white-space:nowrap;">${t.series}-${t.ticket_number}</td>
                <td style="border:1px solid #000;padding:5px 6px;text-align:left;font-weight:600;white-space:nowrap;overflow:hidden;" title="${t.name}">${dName}</td>
                <td style="border:1px solid #000;padding:5px 6px;text-align:center;white-space:nowrap;overflow:hidden;" title="${t.village ?? sa.village ?? ""}">${dVillage}</td>
                <td class="mobile-cell" style="border:1px solid #000;padding:5px 2px;text-align:center;letter-spacing:normal;">${t.phone || ""}</td>
                ${drawCells}
            </tr>`;
        });

        // Compute payment summary values
        const selectedDrawSummary = drawSummaries.find(d => d.draw_number === payDraw);
        const drawIndex = drawNumbers.indexOf(payDraw);
        const installmentAmount = drawIndex >= 0 ? (multi[drawIndex] || 0) : 0;
        const paidCount = tickets.filter(t => isActiveForDraw(t, payDraw) && t.draw_payments?.[payDraw] === "paid").length;

        const currentDrawBilledCount = selectedDrawSummary ? num(selectedDrawSummary.ticket_count) : 0;
        const currentDrawUnsubmittedYes = Math.max(0, paidCount - currentDrawBilledCount);

        let absorbedByFutureDraws = 0;
        if (currentDrawUnsubmittedYes > 0) {
            let remainingToAbsorb = currentDrawUnsubmittedYes;
            drawNumbers.forEach(dn => {
                if (dn > payDraw && remainingToAbsorb > 0) {
                    const yesInFuture = tickets.filter(t => isActiveForDraw(t, dn) && t.draw_payments?.[dn] === "paid").length;
                    const futureSummary = drawSummaries.find(ds => ds.draw_number === dn);
                    const futureBilled = futureSummary ? num(futureSummary.ticket_count) : 0;
                    if (futureBilled > yesInFuture) {
                        const futureExcess = futureBilled - yesInFuture;
                        const take = Math.min(remainingToAbsorb, futureExcess);
                        absorbedByFutureDraws += take;
                        remainingToAbsorb -= take;
                    }
                }
            });
        }

        const effectivePaidCount = paidCount - absorbedByFutureDraws;
        let extraPastYesCount = 0;
        let extraPastTicketAmount = 0;
        const pastUnbilled: Array<{ dn: number; unbilled: number; amount: number }> = [];

        drawNumbers.forEach(dn => {
            if (dn < payDraw) {
                const yesCountForThisPastDraw = tickets.filter(t => isActiveForDraw(t, dn) && t.draw_payments?.[dn] === "paid").length;
                const historyRecord = drawSummaries.find(ds => ds.draw_number === dn);
                const billedCount = historyRecord ? num(historyRecord.ticket_count) : 0;

                const pastDrawIndex = drawNumbers.indexOf(dn);
                const pastInstallmentAmount = pastDrawIndex >= 0 ? (multi[pastDrawIndex] || 0) : 0;

                if (yesCountForThisPastDraw > billedCount) {
                    pastUnbilled.push({
                        dn,
                        unbilled: yesCountForThisPastDraw - billedCount,
                        amount: pastInstallmentAmount,
                    });
                } else if (billedCount > yesCountForThisPastDraw) {
                    let excess = billedCount - yesCountForThisPastDraw;
                    for (let i = 0; i < pastUnbilled.length && excess > 0; i++) {
                        const take = Math.min(pastUnbilled[i].unbilled, excess);
                        pastUnbilled[i].unbilled -= take;
                        excess -= take;
                    }
                }
            }
        });

        let excessInCurrent = Math.max(0, currentDrawBilledCount - paidCount);
        if (excessInCurrent > 0) {
            for (let i = 0; i < pastUnbilled.length && excessInCurrent > 0; i++) {
                const take = Math.min(pastUnbilled[i].unbilled, excessInCurrent);
                pastUnbilled[i].unbilled -= take;
                excessInCurrent -= take;
            }
        }

        pastUnbilled.forEach(item => {
            if (item.unbilled > 0) {
                extraPastYesCount += item.unbilled;
                extraPastTicketAmount += item.unbilled * item.amount;
            }
        });

        const commissionRate = num(d.commission_rate ?? 0);
        const totalCommissionTickets = Math.max(currentDrawBilledCount, effectivePaidCount + extraPastYesCount);
        const effectiveBilledPastAmt = selectedDrawSummary ? Math.max(0, num(selectedDrawSummary.amount) - (effectivePaidCount * installmentAmount)) : 0;

        const paymentPanelTicketAmount = (effectivePaidCount * installmentAmount) + effectiveBilledPastAmt;
        const paymentPanelCommission = totalCommissionTickets * commissionRate;
        const paymentPanelTotalAmount = (paymentPanelTicketAmount + extraPastTicketAmount) - paymentPanelCommission;

        const sds = drawSummaries.find(dm => dm.draw_number === payDraw);
        let sdsDateRaw = installmentsMap[payDraw];
        if (!sdsDateRaw) {
            const relSub = d.subscriptions.find(s => s.draw_number === payDraw);
            const relDep = d.deposits?.find(dp => dp.draw_number === payDraw);
            sdsDateRaw = relSub?.payment_date || relDep?.payment_date || "";
        }

        let sdsDate = "";
        let sdsDateDisplay = today;
        if (sdsDateRaw) {
            const dObj = new Date(sdsDateRaw);
            if (!isNaN(dObj.getTime())) {
                sdsDate = dObj.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
                sdsDateDisplay = dObj.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
            } else {
                sdsDate = sdsDateRaw;
                sdsDateDisplay = sdsDateRaw;
            }
        }

        const sdsTicket = sds?.ticket_count ?? paidCount;
        const sdsTotal = sds?.amount ?? paymentPanelTotalAmount;
        const sdsDeposit = sds?.deposit ?? 0;
        const sdsRemaining = sds?.remaining ?? sdsTotal;

        let summaryRowsHtml = `
            <tr>
                <td style="border:1px solid #000; padding:4px;">1</td>
                <td style="border:1px solid #000; padding:4px;">${payDraw}</td>
                <td style="border:1px solid #000; padding:4px;">${sdsTicket}</td>
                <td style="border:1px solid #000; padding:4px;">${fmt(sdsTotal)}</td>
                <td style="border:1px solid #000; padding:4px;">${fmt(sdsDeposit)}</td>
                <td style="border:1px solid #000; padding:4px;">${fmt(sdsRemaining)}</td>
                <td style="border:1px solid #000; padding:4px;">${sdsDate}</td>
            </tr>`;

        const outerBoxHtml = `
        <div class="outer-box">
            <div class="hdr-grid">
                <div class="hdr-col">
                    <div class="info-row"><span class="info-lbl">સબ એજન્ટ કોડ :</span><span class="info-val big">${sa.sub_agent_code}</span></div>
                    <div class="info-row"><span class="info-lbl">સબ એજન્ટ નામ :</span><span class="info-val">${sa.name}</span></div>
                    <div class="info-row"><span class="info-lbl">ગામ :</span><span class="info-val">${sa.village || "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">મોબાઇલ નંબર :</span><span class="info-val">${sa.phone || "—"}</span></div>
                    <div class="inner-divider"></div>
                    <div class="info-row"><span class="info-lbl">મેઇન એજન્ટ કોડ :</span><span class="info-val lg">${sa.agent?.agent_code ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">મેઇન એજન્ટ નામ :</span><span class="info-val">${sa.agent?.name ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">ગામ :</span><span class="info-val">${sa.agent?.village ?? "—"}</span></div>
                    <div class="info-row"><span class="info-lbl">મોબાઇલ નંબર :</span><span class="info-val">${sa.agent?.phone ?? "—"}</span></div>
                </div>
                <div class="photo-col">${photoHtml}</div>
                <div class="right-col">
                    <div class="right-top" style="display:flex;align-items:center;justify-content:flex-end;padding:8px 15px;">
                        <span style="font-size:24px;font-weight:900;color:#000;">ઓફર : ${d.scheme_name || "—"}</span>
                    </div>
                    <div class="right-bottom">
                        <div class="info-row"><span class="info-lbl">ફિલ્ડ માસ્ટર કોડ :</span><span class="info-val lg">${sa.agent?.field_master?.fm_code ?? sa.agent?.agent_code ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">ફિલ્ડ માસ્ટર નામ :</span><span class="info-val">${sa.agent?.field_master?.name ?? sa.agent?.name ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">ગામ :</span><span class="info-val">${sa.agent?.field_master?.village ?? sa.agent?.village ?? "—"}</span></div>
                        <div class="info-row"><span class="info-lbl">મોબાઇલ નંબર :</span><span class="info-val">${sa.agent?.field_master?.phone ?? sa.agent?.phone ?? "—"}</span></div>
                    </div>
                </div>
            </div>
            <div class="calc-section">
                <table class="calc-tbl"><tr>${calcCells}</tr></table>
                <div class="gr-line">
                    <div>ગિફ્ટ રાઉન્ડ નંબર ${payDraw}</div>
                </div>
            </div>
        </div>
        
        <table style="width:100%; border-collapse:collapse; border:1px solid #000; font-size:12px; margin-bottom: 5px; text-align:center;">
            <thead>
                <tr style="background:#f0f0f0;">
                    <th style="border:1px solid #000; padding:4px;">ક્રમ</th>
                    <th style="border:1px solid #000; padding:4px;">GR</th>
                    <th style="border:1px solid #000; padding:4px;">ટિકિટ</th>
                    <th style="border:1px solid #000; padding:4px;">ટોટલ</th>
                    <th style="border:1px solid #000; padding:4px;">જમા</th>
                    <th style="border:1px solid #000; padding:4px;">બાકી</th>
                    <th style="border:1px solid #000; padding:4px;">Date</th>
                </tr>
            </thead>
            <tbody>
                ${summaryRowsHtml}
            </tbody>
        </table>`;

        const continuedHeaderHtml = `
        <div class="ml-continued-header">
            <span><strong>સબ એજન્ટ કોડ:</strong> ${sa.sub_agent_code} — ${sa.name}</span>
            <span><strong>ગિફ્ટ રાઉન્ડ નંબર ${payDraw}</strong></span>
        </div>`;

        const tableHeadHtml = `
            <thead>
                <tr>
                    <th class="idx-cell" style="width:${FIXED_COLS_PCT.idx}%;">ક્રમ</th>
                    <th style="width:${FIXED_COLS_PCT.ticket}%;">ટિકિટ</th>
                    <th style="text-align:left;padding-left:6px;width:${FIXED_COLS_PCT.name}%;">સભ્ય નામ</th>
                    <th style="width:${FIXED_COLS_PCT.village}%;">ગામ</th>
                    <th style="width:${FIXED_COLS_PCT.mobile}%;">મોબાઇલ</th>
                    ${drawHeaders}
                </tr>
            </thead>`;

        const lNoticeObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === "ledger notice");
        const dynamicLedgerNotice = lNoticeObj?.message || "Notice: Agents must collect installments on time and submit the accounts to the office by the 12th to 14th of the month during office hours. No pending amounts will be allowed in the accounts, nor will late accounts be accepted. Please deposit according to the dates.";

        const getDynamicNotice = (isPaid: boolean) => {
            const targetGroup = isPaid ? "paid customers only" : "pending customers only";
            let msgObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === targetGroup);
            if (!msgObj) msgObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === "ticket notice");
            if (!msgObj) msgObj = dynamicMessages.find((m: any) => m.target_group?.trim().toLowerCase() === "all customers");
            return msgObj?.message || "મેમ્બર મિત્રો એ લવાજમ ભર્યાં ની પાકી પહોંચ દર મહિને જાતે ઓનલાઈન ડાઉનલોડ કરી લેવી અથવા એજન્ટ પાસે થી મેળવી લેવી .લવાજમ ભરેલ નહીં હોઈ એવા મેમ્બર ને નિયમો અનુસાર ગિફ્ટ રાઉન્ડ નો લાભ મળવા પાત્ર નથી.ઓનલાઈન લવાજમ માહિતી અને રિઝલ્ટ માહિતી જોવા માટે નીચેની લીંક નો ઉપયોગ કરવો https://megaoffer.snhighwayfoodmall.in";
        };

        const FIRST_PAGE_ROWS = 21;
        const OTHER_PAGE_ROWS = 28;
        const memberRowChunks: string[][] = [];
        if (memberRowArr.length === 0) {
            memberRowChunks.push([]);
        } else {
            memberRowChunks.push(memberRowArr.slice(0, FIRST_PAGE_ROWS));
            for (let i = FIRST_PAGE_ROWS; i < memberRowArr.length; i += OTHER_PAGE_ROWS) {
                memberRowChunks.push(memberRowArr.slice(i, i + OTHER_PAGE_ROWS));
            }
        }

        let memberListPagesHtml = "";
        memberRowChunks.forEach((rowsChunk, pageIdx) => {
            const isFirstPage = pageIdx === 0;
            const isLastPage = pageIdx === memberRowChunks.length - 1;
            const pageLabel = memberRowChunks.length > 1 ? ` (Page ${pageIdx + 1}/${memberRowChunks.length})` : "";

            memberListPagesHtml += `
    <div class="ledger-page" style="${isLastPage ? '' : 'page-break-after:always;'}">
        ${isFirstPage ? outerBoxHtml : continuedHeaderHtml}
        <div class="ml-title">મેમ્બર લિસ્ટ - ગિફ્ટ રાઉન્ડ ${payDraw}${pageLabel}</div>
        <table class="ml-tbl">
            ${tableHeadHtml}
            <tbody>${rowsChunk.join("")}</tbody>
        </table>
        ${isLastPage ? `
        <div class="notice-red"><strong>Notice :</strong> <span style="font-weight: normal;">${dynamicLedgerNotice.replace(/^Notice:\s*/i, '')}</span></div>
        <div class="sig-box"><div style="font-weight:bold;font-size:12px;margin-bottom:15px;">Agent Signature</div><div style="text-align:left;font-weight:bold;font-size:11px;">Date :</div></div>
        <div style="clear:both;"></div>` : ""}
    </div>`;
        });

        const paidTickets = tickets.filter(t => t.draw_payments?.[payDraw] === "paid");

        const ticketPages = paidTickets.map((t) => {
            const sequenceNumber = tickets.findIndex(x => x.id === t.id) + 1;

            let issueDate = sdsDateDisplay;
            const drawDateStr = installmentsMap[payDraw];
            if (drawDateStr) {
                const dObj = new Date(drawDateStr);
                if (!isNaN(dObj.getTime())) {
                    issueDate = dObj.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
                } else {
                    issueDate = drawDateStr;
                }
            }

            const dynamicTicketNotice = getDynamicNotice(true);

            return `
            <div class="ticket-card">
                <div class="t-content">
                    <div class="t-header">
                        <div class="diamond-box">
                            <div class="diamond-inner">
                                <div class="d-offer">ઓફર</div>
                                <div class="d-scheme">${d.scheme_name || "ફૂડ ઓફર"}</div>
                            </div>
                        </div>
                        <div class="id-section">
                            <div class="id-label">મેમ્બર આઈ.ડી.નંબર</div>
                            <div class="id-value">${t.series}-${t.ticket_number}</div>
                        </div>
                        <div class="mega-badge">
                            <div class="mb-sp">SPECIAL</div>
                            <div class="mb-mg">MEGA</div>
                            <div class="mb-of">OFFER</div>
                        </div>
                    </div>
                    <div class="t-title">ફૂડ ઓફર ઈન્ટોલમેન્ટ-(રાઉન્ડ ${payDraw})</div>
                    <div class="t-form">
                        <div class="t-row">
                            <span class="t-label">નામ:-</span>
                            <span class="t-val">${t.name}</span>
                        </div>
                        <div class="t-row">
                            <span class="t-label">ગામ:-</span>
                            <span class="t-val">${t.village ?? sa.village ?? "—"}</span>
                        </div>
                        <div class="t-row">
                            <span class="t-label">મોબાઈલ નંબર:-</span>
                            <span class="t-val">${t.phone || "—"}</span>
                        </div>
                        <div class="split-row">
                            <div class="t-row">
                                <span class="t-label">રીસીપ નંબર:-</span>
                                <span class="t-val">${sequenceNumber}</span>
                            </div>
                            <div class="t-row">
                                <span class="t-label">તારીખ:-</span>
                                <span class="t-val">${issueDate}</span>
                            </div>
                        </div>
                        <div class="t-row notice">
                            <span class="t-label" style="align-items: flex-start; padding-top: 6px;">સુચના :-</span>
                            <span class="t-val" style="font-size: 10px; align-items: flex-start; padding-top: 6px; line-height: 1.35; white-space: pre-wrap;">${dynamicTicketNotice}</span>
                        </div>
                        <div class="t-row" style="display: flex; padding: 4px 6px; align-items: stretch;">
                            <div style="flex: 1; border-right: 1px dashed #ccc; padding-right: 6px;">
                                <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">સબ એજન્ટ નામ</div>
                                <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                                    <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.name}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${sa.sub_agent_code}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.village ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${sa.phone || "—"}</td></tr>
                                </table>
                            </div>
                            <div style="flex: 1; padding-left: 6px;">
                                <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">મેઇન એજન્ટ</div>
                                <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                                    <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.name ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.agent_code ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.village ?? "—"}</td></tr>
                                    <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${sa.agent?.phone || "—"}</td></tr>
                                </table>
                            </div>
                        </div>
                        <div class="t-row signature-row">
                            <span class="t-label">સહી..</span>
                            <span class="t-val" style="font-size: 16px; color: #16a34a; text-align:left; padding-left:10px;">✓</span>
                        </div>
                    </div>
                </div>
            </div>`;
        });

        let ticketPagesHtml = "";
        if (paidTickets.length === 0) {
            ticketPagesHtml = '<div class="no-tickets"><p style="font-size:16px;font-weight:bold;">GR ' + payDraw + ' માટે કોઈ paid tickets નથી</p><p style="color:#888;">Mark tickets as paid in the ledger to print individual receipts.</p></div>';
        } else {
            for (let i = 0; i < ticketPages.length; i += 4) {
                const chunk = ticketPages.slice(i, i + 4).join("");
                const isLast = (i + 4) >= ticketPages.length;
                ticketPagesHtml += '<div class="tickets-page" style="' + (isLast ? '' : 'page-break-after:always;') + '"><div class="ticket-grid">' + chunk + '</div></div>';
            }
        }

        const fullHtml = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<title>Ledger — ${sa.sub_agent_code}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
<style>
    @page { size: A4 portrait; margin: 8mm; }
    * { box-sizing:border-box; margin:0; padding:0; }
    html, body { width: 100%; height: 100%; }
    body { margin:0; padding:0; font-family:'Noto Sans Gujarati',Arial,sans-serif; font-size:16px; color:#000; background:#fff; }
    
    .ledger-page, .tickets-page, .ml-tbl, .outer-box, .ticket, .no-tickets{position:relative;z-index:1;}
    .ledger-page, .tickets-page { 
        background-size: 100% 350mm;
        background-position: top center;
        background-repeat: repeat-y;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .ledger-page { 
        page-break-after:always; 
        padding: 10mm 8mm 6mm;
    }
    .outer-box { border:2px solid #000; margin-bottom:8px; background: transparent; }
    .hdr-grid { display:grid; grid-template-columns:1fr 110px 1fr; border-bottom:1.5px solid #000; }
    .hdr-col { padding:6px 8px; }
    .hdr-col + .hdr-col { border-left:1.5px solid #000; }
    .info-row { display:flex; gap:4px; margin-bottom:2px; align-items:baseline; }
    .info-lbl { color:#333; font-size:12px; white-space:nowrap; min-width:110px; }
    .info-val { font-weight:700; font-size:13px; }
    .info-val.big { font-size:22px; font-weight:900; line-height:1; }
    .info-val.lg  { font-size:16px; font-weight:900; }
    .inner-divider { border-top:1px solid #000; margin:5px 0; }
    .photo-col { display:flex; align-items:center; justify-content:center; padding:6px 4px; }
    .right-col { display:flex; flex-direction:column; }
    .right-top { display:flex; justify-content:flex-end; padding:4px 6px; border-bottom:1px solid #000; }
    .right-bottom { padding:6px 8px; flex:1; }
    .calc-section { border-top:1.5px solid #000; }
    .calc-tbl { width:100%; border-collapse:collapse; table-layout:fixed; }
    .calc-tbl td { border-right:1px solid #000; padding:2px 5px; font-size:12px; text-align:center; white-space:nowrap; }
    .calc-tbl td:last-child { border-right:none; }
    .gr-line { display:flex; justify-content:space-between; font-weight:bold; font-size:11px; padding:3px 8px; border-top:1px solid #000; }
    .ml-continued-header { display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #000; padding-bottom:6px; margin-bottom:4px; font-size:12px; }
    .ml-title { text-align:center; font-size:18px; font-weight:900; margin:6px 0 4px; text-decoration:underline; }
    .ml-tbl { width:100%; border-collapse:collapse; border:2px solid #000; font-size:13px; table-layout:fixed; }
    .ml-tbl th, .ml-tbl td { overflow:hidden; letter-spacing:1px; white-space:nowrap; text-overflow:ellipsis; max-width:0; text-rendering: optimizeLegibility; font-variant-ligatures: normal; font-feature-settings: "liga" 1, "clig" 1; }
    .ml-tbl td.mobile-cell, .ml-tbl td.idx-cell, .ml-tbl th.idx-cell { text-overflow:clip; letter-spacing:normal; }
    .ml-tbl th { background: rgba(240, 240, 240, 0.5); border:1px solid #000; padding:5px 6px; font-size:12px; text-align:center; font-weight:700; }
    .ml-tbl td { border:1px solid #000; padding:3px 4px; }
    .ml-tbl tr { break-inside: avoid; page-break-inside: avoid; }
    .notice-red { color:#c00; font-size:14px; font-weight:bold; margin-top:7px; line-height:1.6; text-align:left; white-space:pre-wrap; }
    .sig-box { float:right; border:1.5px solid #000; width:200px; height:50px; padding:5px 10px; margin-top:6px; text-align:center; }
    .no-tickets { text-align:center; padding:40px; font-size:14px; color:#666; }
    @media print { .ledger-page { page-break-after:always; } }

    .tickets-page {
        padding-left: 8mm;
        padding-right: 8mm;
        padding-top: 8mm;
        padding-bottom: 6mm;
        margin: 0;
        width: 100%;
        height: 281mm;
        box-sizing: border-box;
        overflow: hidden;
    }
    .ticket-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr;
        gap: 4mm;
        margin: 0;
        padding: 2mm;
        width: 100%;
        height: 100%;
        box-sizing: border-box;
    }
    .ticket-card {
        background: transparent;
        border: 1px dashed #888;
        padding: 6px 10px;
        position: relative;
        font-family: Arial, sans-serif;
        break-inside: avoid;
        page-break-inside: avoid;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .t-content { position: relative; z-index: 1; display: flex; flex-direction: column; height: 100%; }
    .t-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2px; }
    .diamond-box { width: 55px; height: 55px; background: #e6f2ff; border: 1.5px solid #000; transform: rotate(45deg); display: flex; align-items: center; justify-content: center; margin-top: 6px; margin-left: 6px; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .diamond-box .diamond-inner { transform: rotate(-45deg); text-align: center; line-height: 1.2; }
    .diamond-box .diamond-inner .d-offer { font-weight: 900; font-size: 11px; color: #002244; }
    .diamond-box .diamond-inner .d-scheme { font-weight: 900; font-size: 9px; color: #cc0000; max-width: 52px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .id-section { display: flex; flex-direction: column; align-items: center; }
    .id-label { background: #ffffe0; border: 1px solid #999; padding: 2px 15px; border-radius: 4px; font-weight: bold; font-size: 11px; margin-bottom: 4px; color: #000; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .id-value { background: #ffe6f2; border: 1px solid #999; padding: 2px 25px; border-radius: 12px; font-weight: bold; font-size: 13px; min-width: 120px; text-align: center; color: #000; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .mega-badge { background: #000; border: 2.5px solid #ffb300; border-radius: 50%; width: 60px; height: 60px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; box-shadow: 2px 2px 5px rgba(0,0,0,0.2); -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    .mb-sp { color: #ffb300; font-size: 7px; font-weight: bold; letter-spacing: 1px; }
    .mb-mg { color: #fff; font-size: 16px; font-weight: 900; }
    .mb-of { color: #fff; font-size: 10px; font-weight: bold; }
    .t-title { text-align: center; color: #cc0000; font-weight: 900; font-size: 14px; margin: 4px 0; letter-spacing: 0.5px; }
    .t-form { display: flex; flex-direction: column; flex-grow: 1; gap: 4px; padding-bottom: 4px; }
    .t-row { display: flex; background: #fff; border: 1px solid #aaa; min-height: 26px; align-items: stretch; }
    .t-row.notice { min-height: 40px; }
    .t-row.signature-row { margin-top: auto; min-height: 30px; }
    .t-label { color: #cc0000; font-weight: bold; font-size: 12.5px; padding: 3px 8px; white-space: nowrap; display: flex; align-items: center; }
    .t-val { flex: 1; padding: 3px 8px; font-weight: bold; font-size: 11.5px; color: #000; display: flex; align-items: center; }
    .split-row { display: flex; gap: 10px; }
    .split-row .t-row { flex: 1; }
</style></head><body>

    ${memberListPagesHtml}

    ${ticketPagesHtml}

    ${mode === 'print' ? `
    <script>
        let hasPrinted = false;
        function triggerPrint() {
            if (hasPrinted) return;
            hasPrinted = true;
            window.print();
            setTimeout(function(){ window.close(); }, 800);
        }
        window.onload = triggerPrint;
        setTimeout(triggerPrint, 1500);
    </script>
    ` : ''}
</body></html>`;

        if (mode === 'print') {
            if (!printWin || printWin.closed) {
                printWin = window.open("", "_blank");
            }
            if (!printWin) {
                toast.error("Popup blocked! Please allow popups for this site to print.");
                return;
            }
            printWin.document.open();
            printWin.document.write(fullHtml);
            printWin.document.close();
        } else {
            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '100vw';
            iframe.style.top = '100vh';
            iframe.style.width = '1200px';
            iframe.style.height = '100vh';
            document.body.appendChild(iframe);

            const win = iframe.contentWindow;
            if (!win) throw new Error("Iframe generation failed");

            let pdfHtml = fullHtml;
            pdfHtml = pdfHtml.replace('</style>', `
                /* Force A4 dimensions and visibility for html2canvas */
                body { width: 210mm !important; margin: 0 auto !important; background: white; }
                .ledger-page, .tickets-page {
                    width: 210mm !important;
                    box-sizing: border-box !important;
                    margin: 0 auto !important;
                    background: white !important;
                }
                .ledger-page {
                    padding: 18mm 16mm 14mm !important;
                    min-height: 297mm !important;
                }
                .tickets-page {
                    padding: 16mm 16mm 14mm !important;
                    height: 297mm !important;
                }
            </style>`);
            win.document.open();
            win.document.write(pdfHtml);
            win.document.close();

            // Wait for fonts/styles to render in iframe
            await new Promise(r => setTimeout(r, 1800));

            const pages = win.document.querySelectorAll('.ledger-page, .tickets-page');
            const doc = new jsPDF('p', 'mm', 'a4');

            for (let i = 0; i < pages.length; i++) {
                if (toastId) {
                    toast.update(toastId, { render: `Generating PDF... (Page ${i + 1} of ${pages.length})` });
                }
                await new Promise(r => setTimeout(r, 20));

                if (i > 0) doc.addPage();
                const canvas = await html2canvas(pages[i] as HTMLElement, {
                    scale: 1.5,
                    useCORS: true,
                    logging: false
                });
                const imgData = canvas.toDataURL('image/jpeg', 0.85);
                const pdfWidth = doc.internal.pageSize.getWidth();
                const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
            }

            if (toastId) toast.update(toastId, { render: "Saving PDF file..." });
            await new Promise(r => setTimeout(r, 50));

            doc.save(`Ledger-${sa.sub_agent_code}.pdf`);
            document.body.removeChild(iframe);
            if (toastId) {
                toast.update(toastId, { render: "PDF downloaded successfully!", type: "success", isLoading: false, autoClose: 3000 });
            }
        }
    } catch (err: any) {
        console.error("Print/PDF Generation Error:", err);
        if (printWin && !printWin.closed) {
            printWin.close();
        }
        if (toastId) {
            toast.update(toastId, { render: err?.message || "Failed to generate ledger PDF", type: "error", isLoading: false, autoClose: 4000 });
        } else {
            toast.error(err?.message || "Failed to generate ledger print");
        }
        throw err;
    }
}

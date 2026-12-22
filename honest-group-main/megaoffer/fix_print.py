import re
import sys

def process_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # We need to replace `buildPrintPdfHtml` entirely
    
    start_func1 = content.find('const buildPrintPdfHtml = () => {')
    if start_func1 == -1: return False
    
    end_func1 = content.find('const exportToPDF = async () => {')
    if end_func1 == -1: return False
    
    end_func2 = content.find('    return (', end_func1)
    if end_func2 == -1: end_func2 = content.find('    return <', end_func1)

    new_funcs = """    const buildPrintPdfHtml = () => {
        let tableHtml = "";
        let globalSr = 0;
        let totalTickets = 0;
        let totalDeposit = 0;
        let totalRemaining = 0;

        groupedByAgent.forEach((group) => {
            let hasVisibleSub = false;
            let groupHtml = "";
            group.subAgents.forEach(sa => {
                const vis = isAllDraws ? sa.entries : sa.entries.filter(e => String(e.draw_number) === String(filters.draw_number));
                if (vis.length === 0 && !isAllDraws) return;
                hasVisibleSub = true;
                
                globalSr++;
                const dep = isAllDraws ? sa.grand_deposit : vis.reduce((s, e) => s + e.deposit, 0);
                const rem = isAllDraws ? sa.grand_remaining : (vis.length > 0 ? vis[vis.length - 1].remaining : 0);
                
                totalTickets += sa.total_tickets;
                totalDeposit += dep;
                totalRemaining += Math.max(0, rem);

                groupHtml += `<tr>
                    <td>${globalSr}</td>
                    <td style="text-align:left;">${sa.fm_code}</td>
                    <td style="text-align:left;">${sa.sub_agent_code}${sa.sub_agent_name !== "-" ? " - " + sa.sub_agent_name : ""}</td>
                    <td style="font-weight:bold;">${sa.total_tickets}</td>
                    <td style="color:#15803d; font-weight:bold;">₹${fmt(dep)}</td>
                    <td style="color:#b91c1c; font-weight:bold;">₹${fmt(Math.max(0, rem))}</td>
                </tr>`;
            });

            tableHtml += `<tr style="background-color:#e0f2fe; color:#0369a1; font-weight:bold;">
                <td colspan="6" style="text-align:left; padding: 6px;">
                    Main Agent: ${group.agent_code} — ${group.agent_name}
                </td>
            </tr>`;
            tableHtml += groupHtml;
        });

        tableHtml += `<tr style="font-weight:bold; background-color:#f3f4f6;">
            <td colspan="3" style="text-align:right; padding-right:10px;">કુલ ટિકિટ (Total Tickets)</td>
            <td style="font-weight:bold;">${totalTickets}</td>
            <td style="color:#15803d; font-weight:bold;">₹${fmt(totalDeposit)}</td>
            <td style="color:#b91c1c; font-weight:bold;">₹${fmt(totalRemaining)}</td>
        </tr>`;

        return `<html><head><title>Report</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 8px; padding: 10px; }
                h2 { text-align: center; margin: 3px 0; font-size: 12px; }
                h3 { text-align: center; margin: 3px 0; font-size: 11px; }
                h4 { text-align: center; margin: 3px 0; font-size: 10px; }
                table { width: 100%; border-collapse: collapse; text-align: center; margin-top: 10px; }
                th, td { border: 1px solid #999; padding: 3px 4px; font-size: 8px; }
                th { background-color: #f3f4f6; font-weight: bold; }
                tr:nth-child(even) { background-color: #fafafa; }
                @media print { 
                    body { padding: 0; }
                    @page { margin: 10mm; }
                }
            </style></head><body>
            <h2>ઓફર - ${activeScheme?.scheme_name || filters.scheme_id} <span style="color:#888;">(${drawLabel})</span></h2>
            ${fmInfo ? `<h3>ફિલ્ડ માસ્ટર રિપોર્ટ: ${fmInfo}</h3>` : ""}
            <h4>મેઈન એજન્ટ / સબ એજન્ટ — Report</h4>
            <table>
                <thead><tr>
                    <th>Sr</th>
                    <th style="text-align:left;">FM Code</th>
                    <th style="text-align:left;">સબ એજન્ટ (Sub Agent)</th>
                    <th>ટિકિટ (Tickets)</th><th>રકમ (Amount)</th><th>બાકી રકમ (Remaining)</th>
                </tr></thead>
                <tbody>${tableHtml}</tbody>
            </table>
            <script>window.onload=function(){window.print();setTimeout(function(){window.close();},300);};</script>
            </body></html>`;
    };

    const exportToPDF = async () => {
        const toastId = toast.loading("Generating PDF... Please wait.");
        const iframe = document.createElement("iframe");
        iframe.style.cssText = "position:fixed;left:-9999px;width:800px;height:auto;";
        document.body.appendChild(iframe);
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!iframeDoc) { document.body.removeChild(iframe); return toast.error("PDF error"); }

        try {
            const pdf = new jsPDF("p", "mm", "a4");
            const pageW = pdf.internal.pageSize.getWidth();
            const margin = 10;
            const pdfW = pageW - margin * 2;
            const ROWS_PER_PAGE = 30;

            const printRows: any[] = [];
            groupedByAgent.forEach(group => {
                printRows.push({ type: 'header', group });
                group.subAgents.forEach(sa => {
                    const vis = isAllDraws ? sa.entries : sa.entries.filter(e => String(e.draw_number) === String(filters.draw_number));
                    if (vis.length > 0 || isAllDraws) printRows.push({ type: 'data', sa, vis });
                });
            });

            const totalChunks = Math.ceil(printRows.length / ROWS_PER_PAGE) || 1;
            let globalSr = 0;
            let totalTickets = 0;
            let totalDeposit = 0;
            let totalRemaining = 0;

            for (let i = 0; i < totalChunks; i++) {
                const chunk = printRows.slice(i * ROWS_PER_PAGE, (i + 1) * ROWS_PER_PAGE);
                let tableHtml = "";

                chunk.forEach((row) => {
                    if (row.type === 'header') {
                        tableHtml += `<tr style="background-color:#e0f2fe; color:#0369a1; font-weight:bold;">
                            <td colspan="6" style="text-align:left; padding: 6px;">
                                Main Agent: ${row.group.agent_code} — ${row.group.agent_name}
                            </td>
                        </tr>`;
                    } else {
                        const { sa, vis } = row;
                        globalSr++;
                        const dep = isAllDraws ? sa.grand_deposit : vis.reduce((s: number, e: any) => s + e.deposit, 0);
                        const rem = isAllDraws ? sa.grand_remaining : (vis.length > 0 ? vis[vis.length - 1].remaining : 0);
                        
                        totalTickets += sa.total_tickets;
                        totalDeposit += dep;
                        totalRemaining += Math.max(0, rem);

                        tableHtml += `<tr>
                            <td>${globalSr}</td>
                            <td style="text-align:left;">${sa.fm_code}</td>
                            <td style="text-align:left;">${sa.sub_agent_code}${sa.sub_agent_name !== "-" ? " - " + sa.sub_agent_name : ""}</td>
                            <td style="font-weight:bold;">${sa.total_tickets}</td>
                            <td style="color:#15803d; font-weight:bold;">₹${fmt(dep)}</td>
                            <td style="color:#b91c1c; font-weight:bold;">₹${fmt(Math.max(0, rem))}</td>
                        </tr>`;
                    }
                });

                if (i === totalChunks - 1) {
                    tableHtml += `<tr style="font-weight:bold; background-color:#f3f4f6;">
                        <td colspan="3" style="text-align:right; padding-right:10px;">કુલ ટિકિટ (Total Tickets)</td>
                        <td style="font-weight:bold;">${totalTickets}</td>
                        <td style="color:#15803d; font-weight:bold;">₹${fmt(totalDeposit)}</td>
                        <td style="color:#b91c1c; font-weight:bold;">₹${fmt(totalRemaining)}</td>
                    </tr>`;
                }

                const htmlContent = `<html><head>
                    <style>
                        body { font-family: Arial, sans-serif; font-size: 11px; padding: 20px; }
                        h2, h3, h4 { text-align: center; margin: 5px 0; }
                        table { width: 100%; border-collapse: collapse; text-align: center; margin-top: 10px; }
                        th, td { border: 1px solid #999; padding: 6px 8px; }
                        th { background-color: #f3f4f6; font-weight: bold; }
                        tr:nth-child(even) { background-color: #fafafa; }
                    </style></head><body>
                    <h2>ઓફર - ${activeScheme?.scheme_name || filters.scheme_id} <span style="color:#888;">(${drawLabel})</span></h2>
                    ${fmInfo ? `<h3>ફિલ્ડ માસ્ટર રિપોર્ટ: ${fmInfo}</h3>` : ""}
                    <h4>મેઈન એજન્ટ / સબ એજન્ટ — Report (Page ${i + 1}/${totalChunks})</h4>
                    <table>
                        <thead><tr>
                            <th>Sr</th>
                            <th style="text-align:left;">FM Code</th>
                            <th style="text-align:left;">સબ એજન્ટ (Sub Agent)</th>
                            <th>ટિકિટ (Tickets)</th><th>રકમ (Amount)</th><th>બાકી રકમ (Remaining)</th>
                        </tr></thead>
                        <tbody>${tableHtml}</tbody>
                    </table></body></html>`;

                iframeDoc.open(); iframeDoc.write(htmlContent); iframeDoc.close();
                await new Promise(r => setTimeout(r, 600));
                const canvas = await html2canvas(iframeDoc.body, { scale: 2, useCORS: true, width: 780 });
                const imgData = canvas.toDataURL("image/png");
                const ratio = pdfW / canvas.width;
                const pdfH = canvas.height * ratio;

                if (i > 0) pdf.addPage();
                pdf.addImage(imgData, "PNG", margin, 10, pdfW, pdfH);
            }

            pdf.save(`Report_${drawLabel}.pdf`);
            toast.update(toastId, { render: "PDF exported successfully", type: "success", isLoading: false, autoClose: 3000 });
        } catch (e) {
            console.error(e);
            toast.update(toastId, { render: "PDF generation failed", type: "error", isLoading: false, autoClose: 3000 });
        }
        document.body.removeChild(iframe);
    };
"""
    
    new_content = content[:start_func1] + new_funcs + content[end_func2:]
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(new_content)
        
process_file('admin/src/pages/Subscription/DrawLedgerReport.tsx')
process_file('admin/src/pages/Subscription/DrawDepositReport.tsx')

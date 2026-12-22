import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Update printStickerEngine signature and bg calculation
    target_engine = """                    const item = batch[idx];
                    if (item !== undefined && idx < 100) {
                        const bg = forceWhite ? "#ffffff" : getSeriesColor(item.series);
                        content += `<td style="background:${bg};">${item.series} ${item.num}</td>`;
                    } else {"""
                    
    insert_engine = """                    const item = batch[idx];
                    if (item !== undefined && idx < 100) {
                        let bg = forceWhite ? "#ffffff" : getSeriesColor(item.series);
                        if ((item as any).isActiveSold) {
                            bg = "#fecaca"; // Light red for active sold
                        }
                        content += `<td style="background:${bg};">${item.series} ${item.num}</td>`;
                    } else {"""
                    
    content = content.replace(target_engine, insert_engine)

    # 2. Add printBothUnsoldAndActiveSold function after printUnsold
    target_print_unsold_end = """        printStickerEngine(
            filteredUnsold,
            offerData.scheme_name,
            `Unsold Tickets (${fmtNum(filteredCount)} tickets)`,
            false // Series-wise colorful backgrounds for unsold stickers
        );
    };"""
    
    new_func = """
    /* ─── Print: COMBINED UNSOLD + ACTIVE SOLD ─── */
    const printBothUnsoldAndActiveSold = () => {
        if (!offerData) return;

        // 1. Get Active Sold
        const originalWinnerKeys = new Set<string>();
        if (offerData.original_winners) {
            offerData.original_winners.forEach(w => {
                const rawSeries = String(w.series || "").toUpperCase().trim();
                const rawTicket = String(w.ticket_number || "").toUpperCase().trim();
                const numPart = parseInt(rawTicket.replace(/[^0-9]/g, "") || "0", 10);
                const alphaPart = rawSeries !== "" ? rawSeries : (rawTicket.replace(/[^A-Z]/g, "") || "A");
                originalWinnerKeys.add(`${alphaPart}-${numPart}`);
            });
        }

        const activeSoldList = offerData.all_sold_customers
            .filter(c => !originalWinnerKeys.has(`${String(c.series || "A").toUpperCase()}-${Number(c.ticket_number)}`))
            .map(c => ({
                series: String(c.series || "A").toUpperCase(),
                num: Number(c.ticket_number),
                isActiveSold: true
            }));

        // 2. Get Unsold
        const allPrizeKeys = new Set<string>();
        offerData.draws.forEach(row => {
            row.winners_list_this_draw.forEach(w => {
                allPrizeKeys.add(`${w.series}-${w.num}`);
            });
        });

        const unsoldList: {series: string, num: number, isActiveSold: boolean}[] = [];
        Object.keys(offerData.unsold_per_series).forEach(series => {
            offerData.unsold_per_series[series].forEach(num => {
                if (!allPrizeKeys.has(`${series.toUpperCase()}-${num}`)) {
                    unsoldList.push({ series, num, isActiveSold: false });
                }
            });
        });

        // Combine and sort A1, A2, A3...
        const combinedList = [...unsoldList, ...activeSoldList].sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            combinedList,
            offerData.scheme_name,
            `All Remaining Tickets (Unsold + Active Sold) — (${fmtNum(combinedList.length)} tickets)`,
            false
        );
    };
"""
    content = content.replace(target_print_unsold_end, target_print_unsold_end + new_func)

    # 3. Add the button in the modal footer
    target_buttons = """                            <Button color="danger" className="fw-bold" onClick={printActiveSold}
                                disabled={offerData.sold_count === 0}>
                                <i className="ri-printer-line me-2"></i>
                                🔴 Print Active Sold ({fmtNum(offerData.sold_count - (offerData.original_winners?.length || 0))})
                            </Button>
                        </div>"""
                        
    insert_buttons = """                            <Button color="danger" className="fw-bold" onClick={printActiveSold}
                                disabled={offerData.sold_count === 0}>
                                <i className="ri-printer-line me-2"></i>
                                🔴 Print Active Sold ({fmtNum(offerData.sold_count - (offerData.original_winners?.length || 0))})
                            </Button>
                            <Button color="dark" className="fw-bold" onClick={printBothUnsoldAndActiveSold}
                                disabled={offerData.total_tickets === 0}>
                                <i className="ri-printer-line me-2"></i>
                                🟣 Print Combined (Unsold + Active Sold)
                            </Button>
                        </div>"""
    content = content.replace(target_buttons, insert_buttons)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")

modify_file('admin/src/pages/Schemes/SchemeList.tsx')

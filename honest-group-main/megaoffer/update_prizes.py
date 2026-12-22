import re

def update_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Update the printAllWinners function to exclude actual winners
    old_func = """    const printAllWinners = () => {
        if (!offerData || offerData.draws.length === 0) return;
        // Collect all winners from all draws
        const allWinnersSet = new Set<string>();
        const list: { series: string; num: number }[] = [];
        
        offerData.draws.forEach(row => {
            row.winners_list_this_draw.forEach(w => {
                const key = `${w.series}-${w.num}`;
                if (!allWinnersSet.has(key)) {
                    allWinnersSet.add(key);
                    list.push(w);
                }
            });
        });

        list.sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            list,
            offerData.scheme_name,
            `All Cumulative Winners (${fmtNum(list.length)} tickets)`,
            false // Use colors for winner stickers
        );
    };"""

    new_func = """    const printAllWinners = () => {
        if (!offerData || offerData.draws.length === 0) return;
        
        // Collect the actual winners to EXCLUDE them
        const originalKeys = new Set<string>();
        if (offerData.original_winners) {
            offerData.original_winners.forEach(w => {
                const rawSeries = String(w.series || "").toUpperCase().trim();
                const rawTicket = String(w.ticket_number || "").toUpperCase().trim();
                const numPart = parseInt(rawTicket.replace(/[^0-9]/g, "") || "0", 10);
                const alphaPart = rawSeries !== "" ? rawSeries : (rawTicket.replace(/[^A-Z]/g, "") || "A");
                originalKeys.add(`${alphaPart}-${numPart}`);
            });
        }

        // Collect all winners from all draws
        const allWinnersSet = new Set<string>();
        const list: { series: string; num: number }[] = [];
        
        offerData.draws.forEach(row => {
            row.winners_list_this_draw.forEach(w => {
                const key = `${w.series}-${w.num}`;
                if (!allWinnersSet.has(key) && !originalKeys.has(key)) {
                    allWinnersSet.add(key);
                    list.push(w);
                }
            });
        });

        list.sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });

        printStickerEngine(
            list,
            offerData.scheme_name,
            `Unclaimed Prizes (${fmtNum(list.length)} tickets)`,
            false // Use colors for winner stickers
        );
    };"""

    if old_func in content:
        content = content.replace(old_func, new_func)
    else:
        print("Could not find printAllWinners function to replace.")
        return

    # 2. Update the button label
    old_btn = '🏆 Print All Prizes ({offerData.draws.length > 0 ? fmtNum(offerData.draws[offerData.draws.length - 1].cumulative_winners) : "0"})'
    new_btn = '🏆 Print All Prizes ({offerData.draws.length > 0 ? fmtNum(offerData.draws[offerData.draws.length - 1].cumulative_winners - (offerData.original_winners?.length || 0)) : "0"})'
    
    if old_btn in content:
        content = content.replace(old_btn, new_btn)
    else:
        print("Could not find button label to replace.")
        return

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
        print("Success")

update_file('admin/src/pages/Schemes/SchemeList.tsx')

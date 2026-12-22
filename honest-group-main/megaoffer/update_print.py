import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Update printStickerEngine
    target1 = """                    if (item !== undefined && idx < 100) {
                        let bg = forceWhite ? "#ffffff" : getSeriesColor(item.series);
                        if ((item as any).isActiveSold) {
                            bg = "#fecaca"; // Light red for active sold
                        }
                        content += `<td style="background:${bg};">${item.series} ${item.num}</td>`;
                    } else {
                        const bg = forceWhite ? "#ffffff" : (batch[0] ? getSeriesColor(batch[0].series) : "#ffffff");
                        content += `<td style="background:${bg};color:#000;">0</td>`;
                    }"""
    
    insert1 = """                    if (item !== undefined && idx < 100) {
                        if ((item as any).isBlank) {
                            content += `<td style="background:#ffffff;color:#ffffff;">&nbsp;</td>`;
                        } else {
                            let bg = forceWhite ? "#ffffff" : getSeriesColor(item.series);
                            if ((item as any).isActiveSold) {
                                bg = "#fecaca"; // Light red for active sold
                            }
                            content += `<td style="background:${bg};">${item.series} ${item.num}</td>`;
                        }
                    } else {
                        content += `<td style="background:#ffffff;color:#ffffff;">&nbsp;</td>`;
                    }"""

    if target1 in content:
        content = content.replace(target1, insert1)
        print("Replaced target 1")
    else:
        print("Target 1 not found")

    # 2. Update printBothUnsoldAndActiveSold
    target2 = """        // Combine and sort A1, A2, A3...
        const combinedList = [...unsoldList, ...activeSoldList].sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });"""
        
    insert2 = """        // Generate blank entries for winners to maintain sequence
        const winnerList: {series: string, num: number, isActiveSold: boolean, isBlank: boolean}[] = [];
        originalWinnerKeys.forEach(k => {
            const parts = k.split('-');
            winnerList.push({ series: parts[0], num: Number(parts[1]), isActiveSold: false, isBlank: true });
        });
        allPrizeKeys.forEach(k => {
            if (!originalWinnerKeys.has(k)) {
                const parts = k.split('-');
                winnerList.push({ series: parts[0], num: Number(parts[1]), isActiveSold: false, isBlank: true });
            }
        });

        // Combine and sort A1, A2, A3...
        const combinedList = [...unsoldList, ...activeSoldList, ...winnerList].sort((a, b) => {
            if (a.series !== b.series) return a.series.localeCompare(b.series);
            return a.num - b.num;
        });"""

    if target2 in content:
        content = content.replace(target2, insert2)
        print("Replaced target 2")
    else:
        print("Target 2 not found")

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Done")

modify_file('admin/src/pages/Schemes/SchemeList.tsx')

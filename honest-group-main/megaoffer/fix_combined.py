import re

def modify_file(filename):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Remove winnerList from combinedList
    target1 = """        // Generate blank entries for winners to maintain sequence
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
        const combinedList = [...unsoldList, ...activeSoldList, ...winnerList].sort((a, b) => {"""
        
    insert1 = """        // Combine and sort A1, A2, A3... (SKIP WINNERS COMPLETELY)
        const combinedList = [...unsoldList, ...activeSoldList].sort((a, b) => {"""

    if target1 in content:
        content = content.replace(target1, insert1)
        print("Replaced target 1 (winnerList removal)")
    else:
        print("Target 1 not found")

    # 2. Update button label
    target2 = """                                <i className="ri-printer-line me-2"></i>
                                🟣 Print Combined (Unsold + Active Sold)
                            </Button>"""
                            
    insert2 = """                                <i className="ri-printer-line me-2"></i>
                                🟣 Print Combined (Unsold + Active Sold) ({offerData.total_tickets > 0 ? fmtNum(offerData.total_tickets - (offerData.draws.length > 0 ? offerData.draws[offerData.draws.length - 1].cumulative_winners : 0)) : "—"})
                            </Button>"""

    if target2 in content:
        content = content.replace(target2, insert2)
        print("Replaced target 2 (button label)")
    else:
        print("Target 2 not found")

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)

modify_file('admin/src/pages/Schemes/SchemeList.tsx')

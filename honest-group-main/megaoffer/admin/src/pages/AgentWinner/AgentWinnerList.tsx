import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
    Card, CardBody, CardHeader, Table, Button, Spinner,
    Container, Row, Col, Input, Badge, Modal, ModalHeader, ModalBody, ModalFooter
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from '../../assets/logo/OFFER LOGO.png'; 

const api = new APIClient();

const extractData = (res: any): any[] => {
    if (Array.isArray(res)) return res;
    if (res?.data && Array.isArray(res.data)) return res.data;
    if (res?.data?.data && Array.isArray(res.data.data)) return res.data.data;
    return [];
};

interface SubAgentGroup {
    sub_agent_code: string;
    sub_agent_name: string;
    main_agent_name: string;
    main_agent_code: string;
    won_prizes: any[]; // These are agent_winners records
}

const AgentWinnerList: React.FC = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [agentWinners, setAgentWinners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    const [drawFilter, setDrawFilter] = useState<string>("all");
    const [schemeFilter, setSchemeFilter] = useState<string>("");

    const [viewModal, setViewModal] = useState(false);
    const [selectedSubAgent, setSelectedSubAgent] = useState<SubAgentGroup | null>(null);

    const fetchAgentWinners = useCallback(async () => {
        try {
            setLoading(true);
            // ✅ Fetching from agent-winners explicitly 
            const res: any = await api.get("/api/admin/agent-winners");
            const data = extractData(res);
            setAgentWinners(data);
        } catch (err) {
            toast.error(t("fetch_failed", { defaultValue: "Failed to fetch data" }));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => { fetchAgentWinners(); }, [fetchAgentWinners]);

    const filterTabs = useMemo(() => {
        const uniqueSchemes = Array.from(
            new Set(agentWinners.map(w => w.scheme?.scheme_name).filter(Boolean))
        ).sort((a: any, b: any) => a.localeCompare(b));
        
        return uniqueSchemes.map(schemeName => ({
            id: schemeName as string,
            label: schemeName as string,
            count: agentWinners.filter(w => w.scheme?.scheme_name === schemeName).length,
            icon: "ri-layout-grid-line"
        }));
    }, [agentWinners]);

    useEffect(() => {
        if (filterTabs.length > 0 && !schemeFilter) setSchemeFilter(filterTabs[0].id);
    }, [filterTabs, schemeFilter]);

    const availableDraws = useMemo(() => {
        let filteredForDraws = agentWinners;
        if (schemeFilter) filteredForDraws = filteredForDraws.filter(w => w.scheme?.scheme_name === schemeFilter);
        const draws = new Set(filteredForDraws.map(w => w.installment?.installment_number).filter(Boolean));
        return Array.from(draws).sort((a: any, b: any) => Number(a) - Number(b));
    }, [agentWinners, schemeFilter]);

    // Group by Sub Agent based ONLY on actual Agent Prize Wins
    const groupedSubAgents = useMemo(() => {
        let filtered = agentWinners;
        
        if (schemeFilter) {
            filtered = filtered.filter(w => w.scheme?.scheme_name === schemeFilter);
        }
        if (drawFilter !== "all") {
            filtered = filtered.filter(w => String(w.installment?.installment_number) === drawFilter);
        }

        const map = new Map<string, SubAgentGroup>();
        
        filtered.forEach(w => {
            // If there's no sub-agent, they don't get an agent prize, so skip them
            if (!w.sub_agent_code || w.sub_agent_code === '—') return;

            const code = w.sub_agent_code;

            if (!map.has(code)) {
                map.set(code, {
                    sub_agent_code: w.sub_agent_code,
                    sub_agent_name: w.sub_agent_name,
                    main_agent_name: w.main_agent_name || '—',
                    main_agent_code: w.main_agent_code || '—',
                    won_prizes: []
                });
            }
            map.get(code)?.won_prizes.push(w);
        });

        let groupedArray = Array.from(map.values());

        if (search) {
            const lower = search.toLowerCase().trim();
            groupedArray = groupedArray.filter(agent => 
                agent.sub_agent_name.toLowerCase().includes(lower) ||
                agent.sub_agent_code.toLowerCase().includes(lower) ||
                agent.main_agent_name.toLowerCase().includes(lower)
            );
        }

        return groupedArray.sort((a, b) => b.won_prizes.length - a.won_prizes.length);

    }, [agentWinners, search, schemeFilter, drawFilter]);

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = groupedSubAgents.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(groupedSubAgents.length / itemsPerPage);

    const handleViewDetails = (agent: SubAgentGroup) => {
        setSelectedSubAgent(agent);
        setViewModal(true);
    };

    const getHeaderInfo = () => {
        const first = agentWinners.find(w => w.scheme?.scheme_name === schemeFilter) || agentWinners[0];
        const schemeName = schemeFilter || first?.scheme?.scheme_name || "—";
        const drawDate = new Date().toISOString().split("T")[0]; 
        let thumbnailUrl = first?.scheme?.image_url || "";
        
        if (thumbnailUrl && !thumbnailUrl.startsWith("http")) {
            thumbnailUrl = `${process.env.REACT_APP_API_URL || ""}/storage/${thumbnailUrl}`;
        }
        const roundDisplay = drawFilter !== "all" ? drawFilter : "All";
        
        return { schemeName, drawDate, thumbnailUrl, roundDisplay };
    };

    const exportToExcel = () => {
        const exportData = groupedSubAgents.map((agent, index) => ({
            "No.": index + 1,
            "Sub Agent Name": agent.sub_agent_name,
            "Sub Agent Code": agent.sub_agent_code,
            "Winning Tickets": Array.from(new Set(agent.won_prizes.map(p => p.ticket_number))).join(", "),
            "Main Agent Name": agent.main_agent_name,
            "Main Agent Code": agent.main_agent_code,
            "Total Agent Prizes Won": agent.won_prizes.length
        }));
        
        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Agent Winners");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), "Agent_Winner_List.xlsx");
        toast.success("Excel exported successfully!");
    };

    const handlePrint = () => {
        const { drawDate, thumbnailUrl, roundDisplay, schemeName } = getHeaderInfo();
        const targetLogo = thumbnailUrl || logo;

        const tableRowsHtml = groupedSubAgents.map((agent, rowIdx) => {
            const isOdd = rowIdx % 2 === 0;
            const rowBg = isOdd ? '#fdf6e3' : '#ffffff';
            const cellStyle = `style="padding:8px 6px;border:1px solid #e8d9b5;font-size:12px;text-align:center;font-weight:600;color:#4a3a1a;background-color:${rowBg};"`;
            const highlightStyle = `style="padding:8px 6px;border:1px solid #e8d9b5;font-size:12px;text-align:center;font-weight:800;color:#a32d2a;background-color:${rowBg};"`;
            const leftStyle = `style="padding:8px 6px;border:1px solid #e8d9b5;font-size:12px;text-align:left;font-weight:600;color:#4a3a1a;background-color:${rowBg};"`;

            return `
            <tr style="background-color:${rowBg};">
                <td ${cellStyle}>${rowIdx + 1}</td>
                <td ${leftStyle}>${agent.sub_agent_name}</td>
                <td ${highlightStyle}>${agent.sub_agent_code}</td>
                <td ${leftStyle}>${agent.main_agent_name} <br/><span style="font-size:10px;color:#777;">${agent.main_agent_code}</span></td>
                <td ${highlightStyle}>${agent.won_prizes.length}</td>
            </tr>`;
        }).join("");

        const printContent = `<!DOCTYPE html><html><head><title>Agent Winner List</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
        <style>
        @page{margin:0;size:portrait}*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
        body{font-family:'Noto Sans Gujarati',Arial,sans-serif;font-size:13px;padding:20px;background:#fff;position:relative;overflow:hidden}
        .watermark-center{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:0;pointer-events:none;text-align:center}
        .watermark-center img{width:450px;opacity:0.07;mix-blend-mode:multiply;display:block}
        .watermark-lines{position:fixed;top:-30%;left:-20%;width:140%;height:160%;z-index:0;pointer-events:none;overflow:hidden;transform:rotate(-28deg)}
        .wm-line{display:flex;gap:0;padding:7px 0;white-space:nowrap}
        .wm-line span{font-size:9.5px;font-weight:800;letter-spacing:2.5px;color:#000;opacity:0.042;text-transform:uppercase;font-family:Arial,sans-serif}
        .content-wrapper{position:relative;z-index:1}
        .header-box{display:flex;width:100%;border:1px solid #000;margin-bottom:8px;min-height:90px}
        .box-left{width:18%;border-right:1px solid #000;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:8px;text-align:center}
        .box-mid{width:64%;border-right:1px solid #000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;text-align:center}
        .box-right{width:18%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:8px;text-align:center}
        .logo{height:50px;width:auto;object-fit:contain;display:block;margin-bottom:6px}
        .draw-num{font-size:24px;font-weight:bold;margin-top:5px}
        .sub-text{font-size:13px;margin:0}
        .winner-title{font-size:16px;font-weight:bold;text-decoration:underline;margin-top:4px}
        table{width:100%;border-collapse:collapse;border:1.5px solid #8a6a2a}
        thead tr{background-color:#8a6a2a!important}
        th{color:#ffffff!important;background-color:#8a6a2a!important;padding:8px;text-align:center;border:1px solid #a9854a;font-size:12px;font-weight:700;text-transform:uppercase}
        th.text-left{text-align:left}
        </style></head><body>
        <div class="watermark-center"><img src="${targetLogo}" alt="wm" onerror="this.style.display='none'"/></div>
        <div class="watermark-lines">${Array(55).fill(0).map(() => `<div class="wm-line">${Array(10).fill('<span>SN HIGHWAY FOOD MALL &nbsp;✦&nbsp; REAL TASTE IS BEST &nbsp;✦&nbsp; </span>').join('')}</div>`).join('\n')}</div>
        <div class="content-wrapper">
        <div class="header-box">
        <div class="box-left"><div class="sub-text">ગીફ્ટ રાઉન્ડ :-</div><div class="draw-num">${roundDisplay}</div></div>
        <div class="box-mid"><img src="${targetLogo}" class="logo" onerror="this.style.display='none'" /><div class="sub-text" style="font-weight:bold;font-size:15px;">ઓફર : ${schemeName}</div><div class="winner-title">Winning Agents Result</div></div>
        <div class="box-right"><div class="sub-text">તારીખ :-</div><div class="sub-text" style="margin-top:5px;font-size:16px;font-weight:bold;">${drawDate}</div></div>
        </div>
        <div style="text-align:center;font-size:12px;margin-bottom:12px;">ઓનલાઈન જોવા માટે www.megaoffer.snhighwayfoodmall.in</div>
        <table><thead><tr>
            <th>Sr.</th><th class="text-left">Sub Agent Name</th><th>Sub Code</th><th>Winning Tickets</th><th class="text-left">Main Agent</th><th>Total Wins</th>
        </tr></thead>
        <tbody>${tableRowsHtml}</tbody></table></div></body></html>`;

        const win = window.open("", "_blank");
        if (win) { win.document.write(printContent); win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 800); }
    };

    const exportToPDF = async () => {
        const toastId = toast.loading("Preparing PDF Document... Please wait.");
        const doc = new jsPDF();
        let fontName = "helvetica";
        let fontLoaded = false;

        try {
            const fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/hindvadodara/HindVadodara-Regular.ttf';
            const fontRes = await fetch(fontUrl);
            if (fontRes.ok) {
                const buffer = await fontRes.arrayBuffer();
                const bytes = new Uint8Array(buffer);
                let binary = '';
                for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
                const base64Font = window.btoa(binary);
                doc.addFileToVFS("GujaratiFont.ttf", base64Font);
                doc.addFont("GujaratiFont.ttf", "GujaratiFont", "normal");
                fontName = "GujaratiFont";
                fontLoaded = true;
            }
        } catch (e) { console.warn("Could not load Gujarati Font.", e); }

        try {
            const { schemeName, drawDate, thumbnailUrl, roundDisplay } = getHeaderInfo();
            const logoToFetch = thumbnailUrl || logo;

            let normalLogoBase64 = null;
            try {
                normalLogoBase64 = await fetch(logoToFetch).then(res => res.blob()).then(blob => new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                }));
            } catch (err) { }

            let fullWatermarkBase64 = null;
            try {
                fullWatermarkBase64 = await new Promise<string | null>((resolve) => {
                    const canvas = document.createElement("canvas");
                    canvas.width = 1190; canvas.height = 1684;
                    const ctx = canvas.getContext("2d");
                    if (ctx) {
                        ctx.globalAlpha = 0.042; ctx.font = "bold 19px Arial"; ctx.fillStyle = "#000000"; ctx.textBaseline = "middle";
                        const textChunk = "SN HIGHWAY FOOD MALL  ✦  REAL TASTE IS BEST  ✦  ";
                        const longText = Array(20).fill(textChunk).join("");
                        ctx.save(); ctx.translate(1190 / 2, 1684 / 2); ctx.rotate(-28 * Math.PI / 180);
                        for (let y = -1684; y < 1684; y += 45) ctx.fillText(longText, -1190 * 1.5, y);
                        ctx.restore();
                        const img = new Image(); img.crossOrigin = "Anonymous";
                        img.onload = () => { ctx.globalAlpha = 0.07; const aspect = img.width / img.height; const finalW = aspect > 1 ? 450 : 450 * aspect; const finalH = aspect > 1 ? 450 / aspect : 450; ctx.drawImage(img, (1190 - finalW) / 2, (1684 - finalH) / 2, finalW, finalH); resolve(canvas.toDataURL("image/png")); };
                        img.onerror = () => resolve(canvas.toDataURL("image/png"));
                        img.src = logoToFetch;
                    } else resolve(null);
                });
            } catch (err) { }

            if (fullWatermarkBase64) doc.addImage(fullWatermarkBase64, "PNG", 0, 0, 210, 297);

            const startX = 10, startY = 10, boxH = 55, leftW = 35, midW = 120, rightW = 35;
            doc.setDrawColor(0); doc.setLineWidth(0.3);
            doc.rect(startX, startY, leftW, boxH);
            doc.rect(startX + leftW, startY, midW, boxH);
            doc.rect(startX + leftW + midW, startY, rightW, boxH);

            doc.setFont(fontName, "normal"); doc.setFontSize(11);
            doc.text(fontLoaded ? "ગીફ્ટ રાઉન્ડ :-" : "Gift Round :-", startX + leftW / 2, startY + 24, { align: "center" });
            doc.setFont("helvetica", "bold"); doc.setFontSize(18);
            doc.text(String(roundDisplay || "-"), startX + leftW / 2, startY + 34, { align: "center" });

            if (normalLogoBase64) { doc.addImage(normalLogoBase64, "PNG", startX + leftW + (midW / 2) - 14, startY + 4, 28, 24); }

            const textCenterX = startX + leftW + (midW / 2);
            const textStartY = normalLogoBase64 ? startY + 38 : startY + 25;
            doc.setFont(fontName, "normal"); doc.setFontSize(12);
            doc.text(`${fontLoaded ? "ઓફર :" : "Offer :"} ${String(schemeName || "")}`, textCenterX, textStartY, { align: "center" });
            doc.setFont("helvetica", "bold"); doc.setFontSize(14);
            const winnerTitle = "Winning Agents Result";
            doc.text(winnerTitle, textCenterX, textStartY + 8, { align: "center" });
            const titleWidth = doc.getTextWidth(winnerTitle);
            doc.line(textCenterX - titleWidth / 2, textStartY + 9, textCenterX + titleWidth / 2, textStartY + 9);
            doc.setFont(fontName, "normal"); doc.setFontSize(11);
            doc.text(fontLoaded ? "તારીખ :-" : "Date :-", startX + leftW + midW + rightW / 2, startY + 24, { align: "center" });
            doc.setFont("helvetica", "bold"); doc.setFontSize(12);
            doc.text(String(drawDate || "-"), startX + leftW + midW + rightW / 2, startY + 34, { align: "center" });

            let yPos = startY + boxH + 6;
            doc.setFont(fontName, "normal"); doc.setFontSize(10);
            doc.text(fontLoaded ? "ઓનલાઈન જોવા માટે www.megaoffer.snhighwayfoodmall.in" : "Check online at www.megaoffer.snhighwayfoodmall.in", 105, yPos, { align: "center" });
            yPos += 4;

            const tableRows = groupedSubAgents.map((a, i) => [
                String(i + 1),
                a.sub_agent_name,
                a.sub_agent_code,
                `${a.main_agent_name} (${a.main_agent_code})`,
                String(a.won_prizes.length)
            ]);

            autoTable(doc, {
                head: [["Sr.", "Sub Agent Name", "Sub Code", "Winning Tickets", "Main Agent Details", "Total Wins"]],
                body: tableRows, startY: yPos, theme: 'grid',
                headStyles: { fillColor: [138, 106, 42], textColor: [255, 255, 255], fontStyle: 'bold', font: 'helvetica', fontSize: 10, halign: 'center' },
                alternateRowStyles: { fillColor: [253, 246, 227] },
                styles: { font: fontName, fontSize: 10, cellPadding: 2, textColor: [0, 0, 0], lineColor: [200, 200, 200], lineWidth: 0.1, valign: 'middle' },
                columnStyles: {
                    0: { cellWidth: 15, halign: 'center', font: 'helvetica', fontStyle: 'bold', textColor: [138, 106, 42] },
                    1: { cellWidth: 'auto' },
                    2: { cellWidth: 25, halign: "center", font: "helvetica", fontStyle: "bold", textColor: [163, 45, 42] },
                    3: { cellWidth: 35, halign: "center", font: "helvetica", fontStyle: "bold", textColor: [163, 45, 42] },
                    4: { cellWidth: "auto" },
                    5: { cellWidth: 25, halign: "center", font: "helvetica", fontStyle: "bold", textColor: [163, 45, 42] }
                },
                margin: { left: 10, right: 10 },
            });

            doc.save("Agent_Winner_List.pdf");
            toast.update(toastId, { render: "PDF Exported Successfully!", type: "success", isLoading: false, autoClose: 3000 });
        } catch (error) {
            console.error("PDF Generation failed", error);
            toast.update(toastId, { render: "Failed to generate PDF.", type: "error", isLoading: false, autoClose: 5000 });
        }
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px", minHeight: "100vh" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardHeader className="border-bottom-0 pt-4">
                                <div className="d-flex justify-content-between flex-wrap gap-3 align-items-center">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 fw-semibold">Winning Sub Agents</h4>
                                        <Badge color="primary" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                            {t("total")}: {groupedSubAgents.length}
                                        </Badge>
                                    </div>
                                    <div className="d-flex gap-2 flex-wrap align-items-center">
                                        <Input type="select" value={drawFilter}
                                            onChange={e => { setDrawFilter(e.target.value); setCurrentPage(1); }}
                                            style={{ height: "42px", cursor: "pointer", width: "150px" }}
                                            className="form-select-sm shadow-none border-secondary-subtle">
                                            <option value="all">All Draws</option>
                                            {availableDraws.map(draw => <option key={draw} value={String(draw)}>Draw {draw}</option>)}
                                        </Input>

                                        {/* Declare Agent Draw Button Included */}
                                        <Link to="/agent-winners/declare">
                                            <Button color="primary" size="sm" className="px-3 py-2" style={{ fontSize: "15px" }}>
                                                <i className="ri-trophy-line me-1"></i> Declare Agent Draw
                                            </Button>
                                        </Link>

                                        <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-excel-2-line me-1"></i> Excel
                                        </Button>
                                        <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
                                            <i className="ri-file-pdf-line me-1"></i> PDF
                                        </Button>
                                        <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ fontSize: "15px" }}>
                                            <i className="ri-printer-line me-1"></i> Print Result
                                        </Button>
                                        <Input type="text" placeholder="Search Agent..." value={search}
                                            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                                            style={{ width: "230px", height: "42px" }} />
                                    </div>
                                </div>
                            </CardHeader>

                            <div className="px-4 pb-3 border-bottom d-flex flex-wrap gap-2" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>
                                {filterTabs.map(tab => {
                                    const isActive = schemeFilter === tab.id;
                                    return (
                                        <button key={tab.id} type="button"
                                            onClick={() => { setSchemeFilter(tab.id as any); setDrawFilter("all"); setCurrentPage(1); }}
                                            className={`btn rounded-pill d-flex align-items-center gap-2 px-3 py-2 shadow-none border ${isActive ? 'btn-primary' : 'btn-soft-secondary'}`}
                                            style={{ flex: "0 0 auto", whiteSpace: "nowrap" }}
                                        >
                                            <i className="ri-layout-grid-line"></i>
                                            <span className="fw-medium">{tab.label}</span>
                                            <span className={`badge rounded-pill ${isActive ? 'bg-white text-primary' : 'bg-secondary text-white'}`} style={{ fontSize: "11px" }}>{tab.count}</span>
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
                                            <Table hover className="align-middle mb-0 text-center">
                                                <thead className="table-light" style={{ fontSize: "14px" }}>
                                                    <tr>
                                                        <th>#</th>
                                                        <th className="text-start">Sub Agent Name</th>
                                                        <th>Sub Agent Code</th>
                                                        <th>Winning Ticket</th>
                                                        <th className="text-start">Main Agent</th>
                                                        <th>Total Agent Prizes Won</th>
                                                        <th className="text-end pe-4">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.length > 0 ? (
                                                        currentItems.map((agent, index) => (
                                                            <tr key={agent.sub_agent_code}>
                                                                <td>{index + indexOfFirst + 1}</td>
                                                                <td className="text-start fw-bold text-primary">{agent.sub_agent_name}</td>
                                                                <td><Badge color="light" className="text-body border fw-bold fs-6">{agent.sub_agent_code}</Badge></td>
                                                                <td>
                                                                    {Array.from(new Set(agent.won_prizes.map(p => p.ticket_number))).map((t, idx) => (
                                                                        <Badge key={idx} color="soft-danger" className="text-danger border me-1 fw-bold fs-6 mb-1">{t as React.ReactNode}</Badge>
                                                                    ))}
                                                                </td>
                                                                <td className="text-start">
                                                                    <div className="fw-semibold">{agent.main_agent_name}</div>
                                                                    <div className="text-muted small">{agent.main_agent_code}</div>
                                                                </td>
                                                                <td>
                                                                    <Badge color="success" className="fs-6 px-3 py-1">
                                                                        {agent.won_prizes.length} Prizes
                                                                    </Badge>
                                                                </td>
                                                                <td className="text-end pe-4">
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        <Button color="primary" outline size="sm" onClick={() => handleViewDetails(agent)}>
                                                                            <i className="ri-eye-line me-1"></i> View Customers
                                                                        </Button>
                                                                        <Link 
                                                                            to={`/agent-winners/declaration-form?code=${encodeURIComponent(agent.sub_agent_code)}`} 
                                                                            className="btn btn-success btn-sm shadow-sm"
                                                                        >
                                                                            <i className="ri-printer-line me-1"></i> Print Form
                                                                        </Link>
                                                                        <Button color="warning" outline size="sm" className="shadow-sm" title="Edit Agent Draw" onClick={() => {
                                                                            const p = agent.won_prizes[0];
                                                                            if (p) {
                                                                                const sId = p.scheme?.id || p.scheme_id;
                                                                                const iId = p.installment?.id || p.installment_id;
                                                                                if (sId && iId) navigate(`/agent-winners/declare?scheme_id=${sId}&installment_id=${iId}`);
                                                                            }
                                                                        }}>
                                                                            <i className="ri-pencil-line"></i>
                                                                        </Button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        <tr><td colSpan={6} className="text-center py-4 text-muted">No winning agents found for this selection.</td></tr>
                                                    )}
                                                </tbody>
                                            </Table>
                                        </div>

                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3">
                                                <div className="text-muted small">
                                                    Showing <b>{indexOfFirst + 1}</b> to <b>{Math.min(indexOfLast, groupedSubAgents.length)}</b> of <b>{groupedSubAgents.length}</b> entries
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
                                                            return (
                                                                <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                                                                    <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
                                                                </li>
                                                            );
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

            {/* MODAL: VIEW PRIZES */}
            <Modal isOpen={viewModal} toggle={() => setViewModal(false)} size="lg" centered className="border-0 shadow-lg">
                <ModalHeader toggle={() => setViewModal(false)} className="border-bottom pb-3 pt-4 px-4 bg-light">
                    <h5 className="modal-title fw-bold text-primary mb-1">
                        <i className="ri-user-star-fill me-2"></i>
                        {selectedSubAgent?.sub_agent_name}
                    </h5>
                    <p className="text-muted mb-0" style={{ fontSize: "13px" }}>
                        Sub Agent Code: <strong>{selectedSubAgent?.sub_agent_code}</strong> | Total Agent Prizes: <strong>{selectedSubAgent?.won_prizes.length}</strong>
                    </p>
                </ModalHeader>
                <ModalBody className="p-0">
                    <div className="table-responsive" style={{ maxHeight: "60vh", overflowY: "auto" }}>
                        <Table hover className="align-middle mb-0 text-center">
                            <thead className="table-light sticky-top" style={{ fontSize: "13px" }}>
                                <tr>
                                    <th>#</th>
                                    <th>Winning Ticket</th>
                                    <th className="text-start">Agent Prize Won</th>
                                    <th>Amount</th>
                                    <th>Draw No.</th>
                                </tr>
                            </thead>
                            <tbody style={{ fontSize: "14px" }}>
                                {selectedSubAgent?.won_prizes.map((p, i) => (
                                    <tr key={p.id}>
                                        <td className="text-muted">{i + 1}</td>
                                        <td className="text-danger fw-bold">{p.ticket_number}</td>
                                        <td className="text-start fw-semibold">{p.prize?.prize_name || "-"}</td>
                                        <td>₹{p.prize?.prize_amount || "-"}</td>
                                        <td><Badge color="dark">Draw #{p.installment?.installment_number}</Badge></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                </ModalBody>
                <ModalFooter className="border-top-0 px-4 pb-4 pt-3">
                    <Button color="light" onClick={() => setViewModal(false)} className="px-4">Close</Button>
                </ModalFooter>
            </Modal>

        </div>
    );
};

export default AgentWinnerList;
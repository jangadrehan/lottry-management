import React, { useState, useCallback, useEffect } from "react";
import {
    Card, CardBody, Col, Container, Row, Table,
    Spinner, Button, Input, Badge,
} from "reactstrap";
import { APIClient, getRoleIds } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { generateAndHandleSubAgentLedger } from "./ledgerPrintPdfHelper";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
    ? `${process.env.REACT_APP_API_URL}/storage`
    : "/storage";

interface SchemeOption {
    id: number;
    scheme_name: string;
    total_draws?: number;
    is_active?: boolean;
}
interface SubAgentResult {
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
        field_master?: { name: string; fm_code: string };
    };
    total_tickets: number;
}

interface FmSubAgent {
    id: number;
    sub_agent_code: string;
    name: string;
    phone: string;
    village: string | null;
    photo: string | null;
    total_tickets: number;
}

interface FmMainAgent {
    id: number;
    agent_code: string;
    name: string;
    phone: string;
    village: string | null;
    photo: string | null;
    total_tickets: number;
    total_sub_agents: number;
    sub_agents: FmSubAgent[];
}

const Avatar: React.FC<{ name: string; photo?: string | null; size?: number }> = ({ name, photo, size = 40 }) => {
    const avatarUrl = photo ? `${STORAGE_URL}/${photo}` : null;
    const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
    const colors = ["#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed"];
    const color = colors[name.charCodeAt(0) % colors.length];
    if (avatarUrl) {
        return <img src={avatarUrl} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: "2px solid #e5e7eb" }} />;
    }
    return (
        <div style={{ width: size, height: size, borderRadius: "50%", background: color, color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: size * 0.36, flexShrink: 0 }}>
            {initials}
        </div>
    );
};

const SubscriptionList: React.FC = () => {
    const navigate = useNavigate();
    const [mobile, setMobile] = useState("");
    const [code, setCode] = useState("");  // numeric only e.g. "001"
    const [results, setResults] = useState<SubAgentResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [schemes, setSchemes] = useState<SchemeOption[]>([]);
    const [selectedSchemeId, setSelectedSchemeId] = useState<number | null>(null);
    const [schemesLoading, setSchemesLoading] = useState(true);
    const roleIds = getRoleIds();
    // ✅ Check specifically for Field Master (role 4), excluding Super Admin (1) & Admin (2)
    const isFieldMaster = roleIds.includes(4) && !roleIds.includes(1) && !roleIds.includes(2);
    const isReadOnlyRole = roleIds.some(r => [4, 5, 6].includes(r));
    const isAgentOrSubAgent = roleIds.some(r => [5, 6].includes(r));
    const [selectedDraw, setSelectedDraw] = useState<number | "all">("all");
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const handleSubAgentLedger = async (subAgentId: number, mode: 'print' | 'pdf') => {
        if (!selectedSchemeId) {
            toast.warning("Please select a scheme first.");
            return;
        }
        const key = `${subAgentId}_${mode}`;
        setActionLoading(key);
        try {
            await generateAndHandleSubAgentLedger({
                subAgentId,
                schemeId: selectedSchemeId,
                drawNumber: selectedDraw,
                mode,
            });
        } catch {
            // Error toast handled in helper
        } finally {
            setActionLoading(null);
        }
    };

    // ✅ State for Field Master Hierarchy
    const [fmHierarchy, setFmHierarchy] = useState<FmMainAgent[]>([]);
    const [expandedAgents, setExpandedAgents] = useState<Record<number, boolean>>({});

    const toggleAgent = (agentId: number) => {
        setExpandedAgents(prev => ({ ...prev, [agentId]: !prev[agentId] }));
    };

    const allExpanded = fmHierarchy.length > 0 && fmHierarchy.every(a => !!expandedAgents[a.id]);

    const toggleAllAgents = () => {
        const nextState: Record<number, boolean> = {};
        fmHierarchy.forEach(a => { nextState[a.id] = !allExpanded; });
        setExpandedAgents(nextState);
    };

    const fmTotalSubAgents = fmHierarchy.reduce((sum, a) => sum + (a.sub_agents ? a.sub_agents.length : 0), 0);
    const fmGrandTotalTickets = fmHierarchy.reduce((sum, a) => sum + (Number(a.total_tickets) || 0), 0);

    const currentScheme = schemes.find(s => s.id === selectedSchemeId);

    useEffect(() => {
        const fetchSchemes = async () => {
            try {
                const res = await api.get("/api/admin/schemes");
                let list: SchemeOption[] = res?.data?.data ?? res?.data ?? [];
                
                // If the user is a Field Master, only show active schemes
                if (isFieldMaster) {
                    list = list.filter((s: any) => s.is_active === true || s.is_active === 1 || String(s.is_active) === "1");
                }
                
                setSchemes(list);
                const active = list.find((s: any) => s.is_active === true || s.is_active === 1 || String(s.is_active) === "1");
                const defaultScheme = active ?? list[0] ?? null;
                if (defaultScheme) setSelectedSchemeId(defaultScheme.id);
            } catch {
                toast.error("Failed to load schemes.");
            } finally {
                setSchemesLoading(false);
            }
        };
        fetchSchemes();
    }, [isFieldMaster]);

    // ✅ Load all data on mount or filter change for Non-FM roles
    const loadAllData = async (schemeId?: number | null, drawVal?: number | "all") => {
        const sid = schemeId ?? selectedSchemeId;
        if (!sid) return;
        const currentDraw = drawVal !== undefined ? drawVal : selectedDraw;
        try {
            setLoading(true);
            const params: any = { scheme_id: sid };
            if (currentDraw !== "all") {
                params.draw = currentDraw;
            }
            const res: any = await api.get("/api/admin/subscriptions/search", params);
            let d: SubAgentResult[] = [];
            if (Array.isArray(res)) d = res;
            else if (Array.isArray(res?.data)) d = res.data;
            else if (Array.isArray(res?.data?.data)) d = res.data.data;

            setResults(d);
        } catch {
            toast.error("Failed to load sub agents.");
        } finally {
            setLoading(false);
        }
    };

    // ✅ Load hierarchy data for Field Master
    const loadFmHierarchyData = async (schemeId?: number | null, drawVal?: number | "all", mobileFilter?: string, codeFilter?: string) => {
        const sid = schemeId ?? selectedSchemeId;
        if (!sid) return;
        const currentDraw = drawVal !== undefined ? drawVal : selectedDraw;
        try {
            setLoading(true);
            const params: any = { scheme_id: sid };
            if (currentDraw !== "all") {
                params.draw = currentDraw;
            }
            const m = mobileFilter !== undefined ? mobileFilter.trim() : mobile.trim();
            const c = codeFilter !== undefined ? codeFilter.trim() : code.trim();
            if (m) params.mobile = m;
            if (c) params.code = c;

            const res: any = await api.get("/api/admin/subscriptions/fm-hierarchy", params);
            let list: FmMainAgent[] = [];
            if (Array.isArray(res?.data)) list = res.data;
            else if (Array.isArray(res?.data?.data)) list = res.data.data;
            else if (Array.isArray(res)) list = res;

            setFmHierarchy(list);

            if (list.length === 0 && (m || c)) {
                if (c) toast.error("No agent or sub agent found with that code in this scheme.");
                else if (m) toast.error("No agent or sub agent found with that mobile number in this scheme.");
            }

            setExpandedAgents(prev => {
                const next: Record<number, boolean> = { ...prev };
                list.forEach(a => {
                    if (next[a.id] === undefined) {
                        next[a.id] = true; // expanded by default so sub-agents are immediately accessible
                    }
                });
                return next;
            });
        } catch {
            toast.error("Failed to load FM hierarchy.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedSchemeId) {
            if (isFieldMaster) {
                loadFmHierarchyData(selectedSchemeId, selectedDraw);
            } else {
                loadAllData(selectedSchemeId, selectedDraw);
            }
        }
    }, [selectedSchemeId, selectedDraw, isFieldMaster]);

    const handleSearch = useCallback(async () => {
        const trimmedMobile = mobile.trim();
        const trimmedCode = code.trim(); // numeric part only e.g. "001"

        if (isFieldMaster) {
            if (!trimmedMobile && !trimmedCode) {
                loadFmHierarchyData(selectedSchemeId, selectedDraw, "", "");
                return;
            }
            if (trimmedMobile && !/^\d{10}$/.test(trimmedMobile)) {
                toast.error("Mobile number must be exactly 10 digits.");
                return;
            }
            loadFmHierarchyData(selectedSchemeId, selectedDraw, trimmedMobile, trimmedCode);
            return;
        }

        const params: any = {};
        if (selectedSchemeId) params.scheme_id = selectedSchemeId;
        if (selectedDraw !== "all") params.draw = selectedDraw;

        // If both inputs are empty and user clicks search, reload the full list
        if (!trimmedMobile && !trimmedCode) {
            loadAllData(selectedSchemeId, selectedDraw);
            return;
        }

        // ✅ Mobile must be exactly 10 digits
        if (trimmedMobile && !/^\d{10}$/.test(trimmedMobile)) {
            toast.error("Mobile number must be exactly 10 digits.");
            return;
        }

        // ✅ Code must be numeric only
        if (trimmedCode && !/^\d+$/.test(trimmedCode)) {
            toast.error("Sub Agent Number must be numeric only (e.g. 001, 75).");
            return;
        }

        try {
            setLoading(true);
            setCurrentPage(1);

            if (trimmedMobile) params.mobile = trimmedMobile;
            if (trimmedCode) params.code = trimmedCode; // send numeric part to backend

            const res: any = await api.get("/api/admin/subscriptions/search", params);

            let d: SubAgentResult[] = [];
            if (Array.isArray(res)) d = res;
            else if (Array.isArray(res?.data)) d = res.data;
            else if (Array.isArray(res?.data?.data)) d = res.data.data;

            // ✅ Frontend suffix match
            if (trimmedCode) {
                d = d.filter((item) => {
                    const codeStr = item.sub_agent_code.trim();
                    const numericSuffix = codeStr.replace(/\D/g, "");
                    return (
                        numericSuffix === trimmedCode ||
                        numericSuffix === trimmedCode.padStart(numericSuffix.length, "0") ||
                        parseInt(numericSuffix, 10) === parseInt(trimmedCode, 10)
                    );
                });
            }

            // ✅ Mobile — exact match
            if (trimmedMobile) {
                d = d.filter((item) => item.phone.trim() === trimmedMobile);
            }

            setResults(d);

            if (d.length === 0) {
                if (trimmedCode) toast.error("No sub agent found with that number.");
                if (trimmedMobile) toast.error("No sub agent found with that mobile.");
            }
        } catch {
            toast.error("Search failed. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [mobile, code, selectedSchemeId, selectedDraw, isFieldMaster]);

    const handleClear = () => {
        setMobile("");
        setCode("");
        if (isFieldMaster) {
            loadFmHierarchyData(selectedSchemeId, selectedDraw, "", "");
        } else {
            setCurrentPage(1);
            loadAllData(selectedSchemeId, selectedDraw);
        }
    };

    const totalPages = Math.ceil(results.length / itemsPerPage);
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentItems = results.slice(indexOfFirst, indexOfLast);

    useEffect(() => {
        if (results.length > 0 && currentPage > totalPages) setCurrentPage(1);
    }, [results, currentPage, totalPages]);

    // ✅ Helpers to get active Scheme and Draw names for exports
    const getActiveSchemeName = () => {
        const activeScheme = schemes.find(s => s.id === selectedSchemeId);
        return activeScheme ? activeScheme.scheme_name : "All Schemes";
    };

    const getActiveDrawName = () => {
        return selectedDraw !== "all" ? `GR ${selectedDraw}` : "All Draws";
    };

    const exportToExcel = () => {
        const schemeName = getActiveSchemeName();
        const drawName = getActiveDrawName();
        const fileSuffix = selectedDraw !== "all" ? `_${drawName.replace(/\s+/g, '_')}` : "";

        if (isFieldMaster) {
            if (!fmHierarchy.length) { toast.error("No data to export."); return; }
            const rows: any[] = [];
            let srNo = 1;
            fmHierarchy.forEach((agent) => {
                if (agent.sub_agents.length === 0) {
                    rows.push({
                        "No.": srNo++,
                        "Scheme Name": schemeName,
                        "GR": drawName,
                        "Main Agent Code": agent.agent_code,
                        "Main Agent Name": agent.name,
                        "Sub Agent Code": "-",
                        "Sub Agent Name": "-",
                        "Phone": agent.phone || "-",
                        "Village": agent.village ?? "-",
                        "Tickets": 0,
                    });
                } else {
                    agent.sub_agents.forEach((sa) => {
                        rows.push({
                            "No.": srNo++,
                            "Scheme Name": schemeName,
                            "GR": drawName,
                            "Main Agent Code": agent.agent_code,
                            "Main Agent Name": agent.name,
                            "Sub Agent Code": sa.sub_agent_code,
                            "Sub Agent Name": sa.name,
                            "Phone": sa.phone,
                            "Village": sa.village ?? "-",
                            "Tickets": sa.total_tickets,
                        });
                    });
                }
            });
            const ws = XLSX.utils.json_to_sheet(rows);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Subscriptions");
            saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), `FM_Subscription_List_${schemeName.replace(/\s+/g, '_')}${fileSuffix}.xlsx`);
            toast.success("Excel exported");
            return;
        }

        if (!results.length) { toast.error("No data to export."); return; }
        const rows = results.map((item, i) => ({
            "No.": i + 1, 
            "Scheme Name": schemeName,
            "GR": drawName,
            "Sub Agent Code": item.sub_agent_code,
            "Main Agent Code": item.agent?.agent_code ?? "-",
            "Name": item.name, 
            "Phone": item.phone,
            "Village": item.village ?? "-", 
            "Total Tickets": item.total_tickets,
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Subscriptions");
        saveAs(new Blob([XLSX.write(wb, { bookType: "xlsx", type: "array" })], { type: "application/octet-stream" }), `Subscription_List_${schemeName.replace(/\s+/g, '_')}${fileSuffix}.xlsx`);
        toast.success("Excel exported");
    };

    const exportToPDF = () => {
        const schemeName = getActiveSchemeName();
        const drawName = getActiveDrawName();
        const fileSuffix = selectedDraw !== "all" ? `_${drawName.replace(/\s+/g, '_')}` : "";

        if (isFieldMaster) {
            if (!fmHierarchy.length) { toast.error("No data to export."); return; }
            const doc = new jsPDF();
            doc.text(`FM Subscription List - ${schemeName} (${drawName})`, 14, 15);
            const rows: any[] = [];
            let srNo = 1;
            fmHierarchy.forEach((agent) => {
                agent.sub_agents.forEach((sa) => {
                    rows.push([
                        srNo++,
                        schemeName,
                        drawName,
                        `${agent.agent_code} - ${agent.name}`,
                        sa.sub_agent_code,
                        sa.name,
                        sa.phone,
                        sa.village ?? "-",
                        sa.total_tickets,
                    ]);
                });
            });
            autoTable(doc, {
                startY: 20,
                head: [["No.", "Scheme", "GR", "Main Agent", "Sub Agent Code", "Name", "Phone", "Village", "Tickets"]],
                body: rows,
            });
            doc.save(`FM_Subscription_List_${schemeName.replace(/\s+/g, '_')}${fileSuffix}.pdf`);
            toast.success("PDF exported");
            return;
        }

        if (!results.length) { toast.error("No data to export."); return; }
        const doc = new jsPDF();
        doc.text(`Subscription List - ${schemeName} (${drawName})`, 14, 15);
        autoTable(doc, {
            startY: 20,
            head: [["No.", "Scheme", "GR", "Sub Agent", "Main Agent", "Name", "Phone", "Village", "Tickets"]],
            body: results.map((item, i) => [i + 1, schemeName, drawName, item.sub_agent_code, item.agent?.agent_code ?? "-", item.name, item.phone, item.village ?? "-", item.total_tickets]),
        });
        doc.save(`Subscription_List_${schemeName.replace(/\s+/g, '_')}${fileSuffix}.pdf`);
        toast.success("PDF exported");
    };

    const handlePrint = () => {
        const schemeName = getActiveSchemeName();
        const drawName = getActiveDrawName();

        if (isFieldMaster) {
            if (!fmHierarchy.length) { toast.error("No data to print."); return; }
            const win = window.open("", "_blank");
            if (win) {
                let rowsHtml = "";
                let srNo = 1;
                fmHierarchy.forEach((agent) => {
                    agent.sub_agents.forEach((sa) => {
                        rowsHtml += `<tr>
                            <td>${srNo++}</td>
                            <td>${drawName}</td>
                            <td>${agent.agent_code} - ${agent.name}</td>
                            <td>${sa.sub_agent_code}</td>
                            <td>${sa.name}</td>
                            <td>${sa.phone}</td>
                            <td>${sa.village ?? "-"}</td>
                            <td class="r">${sa.total_tickets}</td>
                        </tr>`;
                    });
                });
                win.document.write(`<html><head><title>FM Subscription List</title>
                <style>body{font-family:Arial,sans-serif;font-size:12px;padding:20px}h2{margin-bottom:4px}p{margin:0 0 12px;color:#666;font-size:11px}table{width:100%;border-collapse:collapse}th{background:#f3f4f6;padding:7px 8px;text-align:left;border:1px solid #ddd;font-size:11px}td{padding:6px 8px;border:1px solid #ddd;font-size:11px}tr:nth-child(even){background:#f9fafb}.r{text-align:right}</style>
                </head><body><h2>FM Subscription Hierarchy List</h2>
                <p><strong>Scheme:</strong> ${schemeName} | <strong>GR:</strong> ${drawName} <br> Printed on: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} | Total Main Agents: ${fmHierarchy.length} | Total Sub Agents: ${fmTotalSubAgents} | Total Tickets: ${fmGrandTotalTickets}</p>
                <table><thead><tr><th>No.</th><th>GR</th><th>Main Agent</th><th>Sub Agent Code</th><th>Name</th><th>Phone</th><th>Village</th><th>Tickets</th></tr></thead>
                <tbody>${rowsHtml}</tbody>
                </table></body></html>`);
                win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 300);
            }
            return;
        }

        if (!results.length) { toast.error("No data to print."); return; }
        const win = window.open("", "_blank");
        if (win) {
            win.document.write(`<html><head><title>Subscription List</title>
            <style>body{font-family:Arial,sans-serif;font-size:12px;padding:20px}h2{margin-bottom:4px}p{margin:0 0 12px;color:#666;font-size:11px}table{width:100%;border-collapse:collapse}th{background:#f3f4f6;padding:7px 8px;text-align:left;border:1px solid #ddd;font-size:11px}td{padding:6px 8px;border:1px solid #ddd;font-size:11px}tr:nth-child(even){background:#f9fafb}.r{text-align:right}</style>
            </head><body><h2>Subscription List</h2>
            <p><strong>Scheme:</strong> ${schemeName} | <strong>GR:</strong> ${drawName} <br> Printed on: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })} | Total Sub Agents: ${results.length}</p>
            <table><thead><tr><th>No.</th><th>GR</th><th>Sub Agent Code</th><th>Main Agent</th><th>Name</th><th>Phone</th><th>Village</th><th>Tickets</th></tr></thead>
            <tbody>${results.map((item, i) => `<tr><td>${i + 1}</td><td>${drawName}</td><td>${item.sub_agent_code}</td><td>${item.agent?.agent_code ?? "-"}</td><td>${item.name}</td><td>${item.phone}</td><td>${item.village ?? "-"}</td><td class="r">${item.total_tickets}</td></tr>`).join("")}</tbody>
            </table></body></html>`);
            win.document.close(); win.focus(); setTimeout(() => { win.print(); win.close(); }, 300);
        }
    };

    return (
        <div className="page-content" style={{ paddingTop: "110px" }}>
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card className="border-0 shadow-sm">
                            <CardBody>

                                {/* HEADER */}
                                <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0">Manage Subscription</h4>
                                        {isFieldMaster ? (
                                            <div className="d-flex gap-2 align-items-center flex-wrap">
                                                <Badge color="primary" pill style={{ fontSize: "14px", padding: "4px 10px", fontWeight: 600 }}>
                                                    Main Agents: {fmHierarchy.length}
                                                </Badge>
                                                <Badge color="secondary" pill style={{ fontSize: "14px", padding: "4px 10px", fontWeight: 600 }}>
                                                    Sub Agents: {fmTotalSubAgents}
                                                </Badge>
                                                <Badge color="info" pill style={{ fontSize: "14px", padding: "4px 10px", fontWeight: 600 }}>
                                                    Tickets: {fmGrandTotalTickets}
                                                </Badge>
                                            </div>
                                        ) : (
                                            <Badge color="info" pill style={{ fontSize: "15px", padding: "4px 10px", fontWeight: 600 }}>
                                                Total: {results.length}
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="d-flex align-items-center gap-3 flex-wrap flex-grow-1 justify-content-end">
                                        <div style={{ minWidth: "220px", maxWidth: isAgentOrSubAgent ? "260px" : "320px" }}>
                                            <label className="fw-semibold mb-1" style={{ fontSize: "14px" }}>
                                                <i className="ri-file-list-3-line me-1 text-primary"></i>Scheme
                                            </label>
                                            <Input
                                                type="select"
                                                value={selectedSchemeId ?? ""}
                                                onChange={(e) => {
                                                    setSelectedSchemeId(Number(e.target.value));
                                                    setSelectedDraw("all");
                                                    setCurrentPage(1);
                                                    setMobile("");
                                                    setCode("");
                                                }}
                                                disabled={schemesLoading}
                                            >
                                                {schemesLoading
                                                    ? <option>Loading...</option>
                                                    : schemes.map(s => (
                                                        <option key={s.id} value={s.id}>{s.scheme_name}</option>
                                                    ))
                                                }
                                            </Input>
                                        </div>

                                        {/* DRAW DROPDOWN — ONLY FOR SUB AGENT, MAIN AGENT, AND FIELD MASTER */}
                                        {(isAgentOrSubAgent || isFieldMaster) && (
                                            <div style={{ minWidth: "160px", maxWidth: "200px" }}>
                                                <label className="fw-semibold mb-1" style={{ fontSize: "14px" }}>
                                                    <i className="ri-calendar-event-line me-1 text-primary"></i>GR
                                                </label>
                                                <Input
                                                    type="select"
                                                    value={selectedDraw}
                                                    onChange={(e) => {
                                                        const val = e.target.value === "all" ? "all" : Number(e.target.value);
                                                        setSelectedDraw(val);
                                                        setCurrentPage(1);
                                                    }}
                                                    disabled={schemesLoading}
                                                >
                                                    <option value="all">All GR (બધા રાઉન્ડ)</option>
                                                    {Array.from({ length: currentScheme?.total_draws || 0 }, (_, i) => i + 1).map(dn => (
                                                        <option key={dn} value={dn}>GR {dn}</option>
                                                    ))}
                                                </Input>
                                            </div>
                                        )}

                                        {(isFieldMaster ? fmHierarchy.length > 0 : results.length > 0) && (
                                            <div className="d-flex gap-2 align-self-end">
                                                <Button color="success" outline size="sm" className="px-3 py-2" onClick={exportToExcel} style={{ fontSize: "15px" }}>
                                                    <i className="ri-file-excel-2-line align-bottom me-1"></i> Excel
                                                </Button>
                                                <Button color="danger" outline size="sm" className="px-3 py-2" onClick={exportToPDF} style={{ fontSize: "15px" }}>
                                                    <i className="ri-file-pdf-line align-bottom me-1"></i> PDF
                                                </Button>
                                                <Button color="secondary" outline size="sm" className="px-3 py-2" onClick={handlePrint} style={{ fontSize: "15px" }}>
                                                    <i className="ri-printer-line align-bottom me-1"></i> Print
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* SEARCH BAR — Hidden for Sub Agent (6) and Main Agent (5) */}
                                {!isAgentOrSubAgent && (
                                    <Card className="border mb-4">
                                        <CardBody className="p-3">
                                            <Row className="align-items-center g-3">
                                                <Col md={5}>
                                                    <label className="fw-semibold mb-1" style={{ fontSize: "14px" }}>
                                                        <i className="ri-phone-line me-1 text-primary"></i>Mobile Number
                                                    </label>
                                                    <Input
                                                        placeholder="Enter 10-digit mobile number..."
                                                        value={mobile}
                                                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                                                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                                                        maxLength={10}
                                                        type="tel"
                                                    />
                                                </Col>
                                                <Col md={5}>
                                                    <label className="fw-semibold mb-1" style={{ fontSize: "14px" }}>
                                                        <i className="ri-barcode-line me-1 text-primary"></i>{isFieldMaster ? "Agent / Sub Agent Code" : "Sub Agent Number"}
                                                    </label>
                                                    <Input
                                                        placeholder={isFieldMaster ? "Enter number e.g. 5, 85..." : "Enter number only e.g. 001, 75..."}
                                                        value={code}
                                                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                                                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                                                        maxLength={6}
                                                        type="tel"
                                                    />
                                                </Col>
                                                <Col md={2}>
                                                    <label className="fw-semibold mb-1" style={{ fontSize: "14px", visibility: "hidden" }}>
                                                        &nbsp;
                                                    </label>
                                                    <div className="d-flex gap-2">
                                                        <Button color="primary" onClick={handleSearch} disabled={loading} className="w-100">
                                                            {loading ? <Spinner size="sm" /> : <><i className="ri-search-line me-1"></i>Search</>}
                                                        </Button>
                                                        {(mobile || code) && (
                                                            <Button color="light" onClick={handleClear}>
                                                                <i className="ri-refresh-line"></i>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </Col>
                                            </Row>
                                        </CardBody>
                                    </Card>
                                )}

                                {/* RESULTS */}
                                {loading ? (
                                    <div className="text-center py-5"><Spinner color="primary" /></div>
                                ) : isFieldMaster ? (
                                    fmHierarchy.length > 0 ? (
                                        <div className="d-flex flex-column gap-3">
                                            <div className="d-flex justify-content-between align-items-center mb-1">
                                                <div className="text-muted small">
                                                    Showing <b>{fmHierarchy.length}</b> Main Agents &amp; <b>{fmTotalSubAgents}</b> Sub Agents
                                                </div>
                                                <div className="d-flex gap-2">
                                                    <Button 
                                                        color="light" 
                                                        size="sm" 
                                                        onClick={toggleAllAgents}
                                                    >
                                                        <i className="ri-expand-up-down-line me-1"></i> {allExpanded ? "Collapse All" : "Expand All"}
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="table-responsive">
                                                <Table hover className="table-nowrap align-middle mb-0 border">
                                                    <thead className="table-light" style={{ fontSize: "13px" }}>
                                                        <tr>
                                                            <th style={{ width: "40px" }}>#</th>
                                                            <th>Main Agent Code</th>
                                                            <th>Photo</th>
                                                            <th>Main Agent Name</th>
                                                            <th>Phone Number</th>
                                                            <th>Village</th>
                                                            <th className="text-center">Sub Agents</th>
                                                            <th className="text-end">Tickets{selectedDraw !== "all" ? ` (GR ${selectedDraw})` : ""}</th>
                                                            <th className="text-center" style={{ width: "170px" }}>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {fmHierarchy.map((agent, agentIdx) => {
                                                            const isExpanded = !!expandedAgents[agent.id];
                                                            return (
                                                                <React.Fragment key={agent.id}>
                                                                    {/* MAIN AGENT ROW */}
                                                                    <tr 
                                                                        style={{ cursor: "pointer", backgroundColor: isExpanded ? "#f8faff" : undefined }}
                                                                        onClick={() => toggleAgent(agent.id)}
                                                                    >
                                                                        <td>
                                                                            <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#e0e7ff", color: "#4f46e5", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "12px" }}>
                                                                                {agentIdx + 1}
                                                                            </div>
                                                                        </td>
                                                                        <td>
                                                                            <span className="font-monospace fw-bold text-primary fs-13">
                                                                                {agent.agent_code}
                                                                            </span>
                                                                        </td>
                                                                        <td>
                                                                            <Avatar name={agent.name} photo={agent.photo} size={36} />
                                                                        </td>
                                                                        <td>
                                                                            <strong className="text-dark fs-14">{agent.name}</strong>
                                                                        </td>
                                                                        <td>
                                                                            {agent.phone ? (
                                                                                <a href={`tel:${agent.phone}`} className="text-decoration-none text-muted" onClick={(e) => e.stopPropagation()}>
                                                                                    <i className="ri-phone-line me-1 text-primary"></i>{agent.phone}
                                                                                </a>
                                                                            ) : "—"}
                                                                        </td>
                                                                        <td>
                                                                            <span className="text-muted">{agent.village || "—"}</span>
                                                                        </td>
                                                                        <td className="text-center">
                                                                            <Badge color="secondary" pill style={{ fontSize: "12px" }}>
                                                                                {agent.sub_agents.length} Sub Agents
                                                                            </Badge>
                                                                        </td>
                                                                        <td className="text-end">
                                                                            <Badge color="info" pill style={{ fontSize: "12px", padding: "4px 8px" }}>
                                                                                {agent.total_tickets}
                                                                            </Badge>
                                                                        </td>
                                                                        <td className="text-center">
                                                                            <Button 
                                                                                color={isExpanded ? "primary" : "outline-primary"} 
                                                                                size="sm" 
                                                                                className="px-2 py-1"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    toggleAgent(agent.id);
                                                                                }}
                                                                            >
                                                                                <i className={`ri-arrow-${isExpanded ? "up" : "down"}-s-line me-1`}></i>
                                                                                {isExpanded ? "Hide Sub Agents" : "View Sub Agents"} ({agent.sub_agents.length})
                                                                            </Button>
                                                                        </td>
                                                                    </tr>

                                                                    {/* SUB AGENTS NESTED TABLE ROW */}
                                                                    {isExpanded && (
                                                                        <tr className="bg-light-subtle">
                                                                            <td colSpan={9} className="p-3 bg-light">
                                                                                <div className="card shadow-sm border mb-0">
                                                                                    <div className="card-header bg-white d-flex justify-content-between align-items-center py-2 px-3 border-bottom">
                                                                                        <div className="d-flex align-items-center gap-2">
                                                                                            <i className="ri-node-tree text-primary fs-16"></i>
                                                                                            <span className="fw-bold text-primary">
                                                                                                Sub Agents of Main Agent: {agent.name} ({agent.agent_code})
                                                                                            </span>
                                                                                        </div>
                                                                                        <div className="d-flex align-items-center gap-2">
                                                                                            <Badge color="secondary" pill>
                                                                                                {agent.sub_agents.length} Sub Agents
                                                                                            </Badge>
                                                                                            <Badge color="info" pill>
                                                                                                {agent.total_tickets} Tickets
                                                                                            </Badge>
                                                                                        </div>
                                                                                    </div>

                                                                                    <div className="card-body p-0">
                                                                                        {agent.sub_agents.length > 0 ? (
                                                                                            <div className="table-responsive">
                                                                                                <Table hover size="sm" className="table-nowrap align-middle mb-0">
                                                                                                    <thead className="table-light" style={{ fontSize: "12px" }}>
                                                                                                        <tr>
                                                                                                            <th style={{ width: "40px" }}>#</th>
                                                                                                            <th>Sub Agent Code</th>
                                                                                                            <th>Photo</th>
                                                                                                            <th>Sub Agent Name</th>
                                                                                                            <th>Phone Number</th>
                                                                                                            <th>Village</th>
                                                                                                            <th className="text-end">Tickets{selectedDraw !== "all" ? ` (GR ${selectedDraw})` : ""}</th>
                                                                                                            <th className="text-center" style={{ width: "160px" }}>Action</th>
                                                                                                        </tr>
                                                                                                    </thead>
                                                                                                    <tbody>
                                                                                                        {agent.sub_agents.map((sa, saIdx) => (
                                                                                                            <tr key={sa.id}>
                                                                                                                <td>
                                                                                                                    <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#e0e7ff", color: "#4f46e5", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "11px" }}>
                                                                                                                        {saIdx + 1}
                                                                                                                    </div>
                                                                                                                </td>
                                                                                                                <td>
                                                                                                                    <span className="font-monospace fw-bold text-primary">{sa.sub_agent_code}</span>
                                                                                                                </td>
                                                                                                                <td>
                                                                                                                    <Avatar name={sa.name} photo={sa.photo} size={32} />
                                                                                                                </td>
                                                                                                                <td>
                                                                                                                    <strong>{sa.name}</strong>
                                                                                                                </td>
                                                                                                                <td>
                                                                                                                    <a href={`tel:${sa.phone}`} className="text-decoration-none text-muted">
                                                                                                                        <i className="ri-phone-line me-1 text-primary"></i>{sa.phone}
                                                                                                                    </a>
                                                                                                                </td>
                                                                                                                <td>
                                                                                                                    <small className="text-muted">{sa.village ?? "—"}</small>
                                                                                                                </td>
                                                                                                                <td className="text-end">
                                                                                                                    <Badge color="info" pill>{sa.total_tickets}</Badge>
                                                                                                                </td>
                                                                                                                <td className="text-center">
                                                                                                                    <div className="d-flex justify-content-center gap-1">
                                                                                                                        <Button 
                                                                                                                            color="secondary" 
                                                                                                                            size="sm" 
                                                                                                                            className="px-2 text-white"
                                                                                                                            disabled={actionLoading !== null}
                                                                                                                            onClick={(e) => {
                                                                                                                                e.stopPropagation();
                                                                                                                                handleSubAgentLedger(sa.id, 'print');
                                                                                                                            }}
                                                                                                                            title="Print Ledger"
                                                                                                                        >
                                                                                                                            {actionLoading === `${sa.id}_print` ? (
                                                                                                                                <Spinner size="sm" style={{ width: "12px", height: "12px" }} className="me-1" />
                                                                                                                            ) : (
                                                                                                                                <i className="ri-printer-line me-1"></i>
                                                                                                                            )}
                                                                                                                            Print
                                                                                                                        </Button>
                                                                                                                        <Button 
                                                                                                                            color="danger" 
                                                                                                                            size="sm" 
                                                                                                                            className="px-2"
                                                                                                                            disabled={actionLoading !== null}
                                                                                                                            onClick={(e) => {
                                                                                                                                e.stopPropagation();
                                                                                                                                handleSubAgentLedger(sa.id, 'pdf');
                                                                                                                            }}
                                                                                                                            title="Download PDF"
                                                                                                                        >
                                                                                                                            {actionLoading === `${sa.id}_pdf` ? (
                                                                                                                                <Spinner size="sm" style={{ width: "12px", height: "12px" }} className="me-1" />
                                                                                                                            ) : (
                                                                                                                                <i className="ri-file-pdf-line me-1"></i>
                                                                                                                            )}
                                                                                                                            PDF
                                                                                                                        </Button>
                                                                                                                    </div>
                                                                                                                </td>
                                                                                                            </tr>
                                                                                                        ))}
                                                                                                    </tbody>
                                                                                                    <tfoot className="table-light fw-bold" style={{ fontSize: "12px" }}>
                                                                                                        <tr>
                                                                                                            <td colSpan={6} className="text-end">Main Agent Subtotal:</td>
                                                                                                            <td className="text-end">
                                                                                                                <Badge color="info" pill>{agent.total_tickets}</Badge>
                                                                                                            </td>
                                                                                                            <td></td>
                                                                                                        </tr>
                                                                                                    </tfoot>
                                                                                                </Table>
                                                                                            </div>
                                                                                        ) : (
                                                                                            <div className="text-center py-3 text-muted">
                                                                                                <i className="ri-information-line me-1"></i>No sub agents found under this main agent for this scheme.
                                                                                            </div>
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                            </td>
                                                                        </tr>
                                                                    )}
                                                                </React.Fragment>
                                                            );
                                                        })}
                                                    </tbody>
                                                    <tfoot className="table-light fw-bold" style={{ fontSize: "13px" }}>
                                                        <tr>
                                                            <td colSpan={6} className="text-end">Grand Total:</td>
                                                            <td className="text-center">
                                                                <Badge color="secondary" pill style={{ fontSize: "12px" }}>
                                                                    {fmTotalSubAgents} Sub Agents
                                                                </Badge>
                                                            </td>
                                                            <td className="text-end">
                                                                <Badge color="primary" pill style={{ fontSize: "13px", padding: "4px 10px" }}>
                                                                    {fmGrandTotalTickets}
                                                                </Badge>
                                                            </td>
                                                            <td></td>
                                                        </tr>
                                                    </tfoot>
                                                </Table>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-5">
                                            <i className="ri-search-line" style={{ fontSize: "50px", opacity: 0.15 }}></i>
                                            <p className="text-muted mt-3 fw-semibold">No hierarchy records found.</p>
                                        </div>
                                    )
                                ) : results.length > 0 ? (
                                    <>
                                        <div className="table-responsive">
                                            <Table hover className="table-nowrap align-middle mb-0">
                                                <thead className="table-light" style={{ fontSize: "13px" }}>
                                                    <tr>
                                                        <th>Rank</th>
                                                        <th>Main Agent Code</th>
                                                        <th>Sub Agent Code</th>
                                                        <th>Photo</th>
                                                        <th>Name</th>
                                                        <th>Phone Number</th>
                                                        <th>Village</th>
                                                        <th className="text-end">Tickets{selectedDraw !== "all" ? ` (GR ${selectedDraw})` : ""}</th>
                                                        <th className="text-center" style={{ minWidth: isReadOnlyRole ? "160px" : "320px" }}>Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentItems.map((item, index) => (
                                                        <tr key={item.id}>
                                                            <td>
                                                                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#e0e7ff", color: "#4f46e5", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "12px" }}>
                                                                    {index + indexOfFirst + 1}
                                                                </div>
                                                            </td>
                                                            <td>
                                                                <span className="font-monospace fw-semibold">{item.agent?.agent_code ?? "—"}</span>
                                                                <br />
                                                                <small className="text-muted">{item.agent?.name}</small>
                                                            </td>
                                                            <td><span className="font-monospace fw-bold text-primary">{item.sub_agent_code}</span></td>
                                                            <td><Avatar name={item.name} photo={item.photo} size={40} /></td>
                                                            <td><strong>{item.name}</strong></td>
                                                            <td>
                                                                <a href={`tel:${item.phone}`} className="text-decoration-none text-muted">
                                                                    <i className="ri-phone-line me-1"></i>{item.phone}
                                                                </a>
                                                            </td>
                                                            <td><small className="text-muted">{item.village ?? "—"}</small></td>
                                                            <td className="text-end">
                                                                <Badge color="info" pill>{item.total_tickets}</Badge>
                                                            </td>
                                                            <td className="text-center">
                                                                <div className="d-flex justify-content-center gap-1">
                                                                    {!isReadOnlyRole && (
                                                                        <>
                                                                            <Button color="primary" size="sm" className="px-2"
                                                                                onClick={() => navigate(`/subscriptions/deposit/${item.id}?scheme_id=${selectedSchemeId}`)}>
                                                                                <i className="ri-money-rupee-circle-line me-1"></i>Manage Deposit
                                                                            </Button>
                                                                            <Button color="info" size="sm" className="px-2 text-white"
                                                                                onClick={() => navigate(`/subscriptions/ledger/${item.id}?scheme_id=${selectedSchemeId}${selectedDraw !== "all" ? `&draw=${selectedDraw}` : ""}`)}>
                                                                                <i className="ri-file-list-3-line me-1"></i>Manage Ledger
                                                                            </Button>
                                                                        </>
                                                                    )}
                                                                    {isReadOnlyRole && (
                                                                        <>
                                                                            <Button 
                                                                                color="secondary" 
                                                                                size="sm" 
                                                                                className="px-2 text-white"
                                                                                disabled={actionLoading !== null}
                                                                                onClick={() => handleSubAgentLedger(item.id, 'print')}
                                                                                title="Print Ledger"
                                                                            >
                                                                                {actionLoading === `${item.id}_print` ? (
                                                                                    <Spinner size="sm" style={{ width: "12px", height: "12px" }} className="me-1" />
                                                                                ) : (
                                                                                    <i className="ri-printer-line me-1"></i>
                                                                                )}
                                                                                Print
                                                                            </Button>
                                                                            <Button 
                                                                                color="danger" 
                                                                                size="sm" 
                                                                                className="px-2"
                                                                                disabled={actionLoading !== null}
                                                                                onClick={() => handleSubAgentLedger(item.id, 'pdf')}
                                                                                title="Download PDF"
                                                                            >
                                                                                {actionLoading === `${item.id}_pdf` ? (
                                                                                    <Spinner size="sm" style={{ width: "12px", height: "12px" }} className="me-1" />
                                                                                ) : (
                                                                                    <i className="ri-file-pdf-line me-1"></i>
                                                                                )}
                                                                                PDF
                                                                            </Button>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                                <tfoot className="table-light fw-bold">
                                                    <tr>
                                                        <td colSpan={7} className="text-end">Total</td>
                                                        <td className="text-end">
                                                            <Badge color="info" pill>
                                                                {results.reduce((s, i) => s + (Number(i.total_tickets) || 0), 0)}
                                                            </Badge>
                                                        </td>
                                                        <td></td>
                                                    </tr>
                                                </tfoot>
                                            </Table>
                                        </div>
                                        {totalPages > 1 && (
                                            <div className="d-flex justify-content-between align-items-center p-3 flex-wrap gap-3 border-top">
                                                <div className="text-muted small">
                                                    Showing <b>{indexOfFirst + 1}</b> to <b>{Math.min(indexOfLast, results.length)}</b> of <b>{results.length}</b> entries
                                                </div>
                                                <ul className="pagination pagination-md mb-0 gap-2">
                                                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>Previous</button>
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
                                                        <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>Next</button>
                                                    </li>
                                                </ul>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="text-center py-5">
                                        <i className="ri-search-line" style={{ fontSize: "50px", opacity: 0.15 }}></i>
                                        <p className="text-muted mt-3 fw-semibold">No results found.</p>
                                    </div>
                                )}

                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default SubscriptionList;
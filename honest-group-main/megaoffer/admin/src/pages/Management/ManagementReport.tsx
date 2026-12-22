import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  Card, CardBody, Container, Table, Spinner,
  Button, Input, FormGroup, Label, Row, Col
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const api = new APIClient();

/* ─────────────── Types ─────────────── */
export interface Scheme {
  id: number;
  scheme_name: string;
  total_draws: number;
}

export interface PaymentRow {
  id: number;
  sub_agent_code: string;
  sub_agent_name: string;
  user?: string; 
  main_agent_name?: string; 
  agent_name?: string; 
  agent_code: string;
  field_master_name: string;
  fm_code: string;
  management_name?: string;
  management_code?: string;
  ticket_count: number;
  total_amount: number;
  commission: number;
  previous_pending?: number;
  advance_balance?: number;
  rent: number;
  net_total: number;
  draw_remaining: number;
  grand_total: number;
  deposit: number;
  remaining: number;
  payment_date: string | null;
  display_draw?: number | string;
}

/* ═══════════════════════════════════════ MAIN COMPONENT ═══════════════════════════════════════ */
const ManagementReport: React.FC = () => {
  const navigate = useNavigate();

  // Ref for PDF Export (Captures exactly what is on the screen, including Gujarati fonts)
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [schemesLoading, setSchemesLoading] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);

  const [reportData, setReportData] = useState<PaymentRow[]>([]);
  const [availableDraws, setAvailableDraws] = useState<number[]>([]);

  // Autocomplete Filters State
  const [filters, setFilters] = useState({
    scheme_id: "",
    draw_number: "all", 
    search_management: "",
  });
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  /* ── Load Schemes ── */
  useEffect(() => {
    api.get("/api/admin/schemes?per_page=1000")
      .then((res: any) => {
        const data = res?.data?.data ?? res?.data ?? [];
        setSchemes(data);
      })
      .catch(() => toast.error("Failed to load schemes ❌"))
      .finally(() => setSchemesLoading(false));
  }, []);

  /* ── Fetch Data for a Single Draw ── */
  const fetchDrawData = async (draw: number, scheme_id: string) => {
    const params = new URLSearchParams({ scheme_id, draw_number: String(draw) });
    const res = await api.get(`/api/admin/subscriptions/payment-list?${params}`);
    return res?.data?.data ?? res?.data ?? [];
  };

  /* ── Master Fetch Function ── */
  const handleSearch = useCallback(async () => {
    if (!filters.scheme_id) {
      toast.error("Please select a Scheme ❌");
      return;
    }

    setLoading(true);
    setReportData([]);
    
    try {
      let drawNumbersToFetch: number[] = [];
      
      if (filters.draw_number === "all") {
        if (availableDraws.length === 0) {
          toast.error("No draws available. ❌");
          setLoading(false);
          return;
        }
        drawNumbersToFetch = availableDraws;
      } else {
        drawNumbersToFetch = [parseInt(filters.draw_number)];
      }

      const results = await Promise.allSettled(
        drawNumbersToFetch.map(draw => fetchDrawData(draw, filters.scheme_id))
      );

      let allRows: PaymentRow[] = [];

      results.forEach((res, index) => {
        if (res.status === "fulfilled") {
          const currentDraw = drawNumbersToFetch[index];
          const data = res.value;

          data.forEach((r: any) => {
            allRows.push({
              ...r,
              display_draw: currentDraw
            });
          });
        }
      });

      allRows.sort((a, b) => {
        const mgtA = a.management_code || "";
        const mgtB = b.management_code || "";
        if (mgtA !== mgtB) return mgtA.localeCompare(mgtB);

        const fmA = a.fm_code || "";
        const fmB = b.fm_code || "";
        if (fmA !== fmB) return fmA.localeCompare(fmB);

        const maA = a.agent_code || "";
        const maB = b.agent_code || "";
        if (maA !== maB) return maA.localeCompare(maB);

        const saA = a.sub_agent_code || "";
        const saB = b.sub_agent_code || "";
        if (saA !== saB) return saA.localeCompare(saB);

        return (a.display_draw as number) - (b.display_draw as number);
      });

      setReportData(allRows);
      setSearched(true);

    } catch (err: any) {
      toast.error("Search failed ❌");
    } finally {
      setLoading(false);
    }
  }, [filters.scheme_id, filters.draw_number, availableDraws]);

  /* ── Handle Scheme Change ── */
  const handleSchemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedId = e.target.value;
    const scheme = schemes.find(s => String(s.id) === selectedId);
    
    setFilters({ scheme_id: selectedId, draw_number: "all", search_management: "" });
    setSearched(false);
    setReportData([]);
    
    if (scheme && scheme.total_draws) {
      setAvailableDraws(Array.from({ length: scheme.total_draws }, (_, i) => i + 1));
    } else {
      setAvailableDraws([]);
    }
  };

  /* 🔥 DYNAMIC FRONTEND FILTERING BY MANAGEMENT 🔥 */
  const filteredData = useMemo(() => {
    if (!filters.search_management) return reportData;
    const term = filters.search_management.toLowerCase().trim();
    return reportData.filter(r => 
      r.management_code?.toLowerCase().includes(term) || 
      r.management_name?.toLowerCase().includes(term)
    );
  }, [reportData, filters.search_management]);

  /* 🔥 EXTRACT UNIQUE MANAGEMENTS FOR DROPDOWN 🔥 */
  const uniqueManagements = useMemo(() => {
    const mgtMap = new Map();
    reportData.forEach(r => {
      const code = r.management_code || "-";
      if (code && !mgtMap.has(code)) {
        mgtMap.set(code, r.management_name || "Unknown Management");
      }
    });
    
    return Array.from(mgtMap.entries())
      .map(([code, name]) => ({ code, name }))
      .filter(mgt => 
        mgt.code.toLowerCase().includes(filters.search_management.toLowerCase()) || 
        mgt.name.toLowerCase().includes(filters.search_management.toLowerCase())
      );
  }, [reportData, filters.search_management]);

  /* ── Grand Totals Calculation ── */
  let totalTickets = 0;
  let totalPrevPending = 0;
  const uniqueSA = new Set<string>();

  filteredData.forEach(row => {
    if (!uniqueSA.has(row.sub_agent_code)) {
      uniqueSA.add(row.sub_agent_code);
      totalTickets += (row.ticket_count || 0);
      totalPrevPending += (row.previous_pending || row.advance_balance || 0);
    }
  });

  const totalGross = filteredData.reduce((acc, row) => acc + (row.total_amount || 0), 0);
  const totalCommission = filteredData.reduce((acc, row) => acc + (row.commission || 0), 0);
  const totalNet = filteredData.reduce((acc, row) => acc + (row.net_total || 0), 0);
  const totalJama = filteredData.reduce((acc, row) => acc + (row.deposit || 0), 0);
  const totalRemaining = filteredData.reduce((acc, row) => acc + (row.remaining || 0), 0);

  /* ── Print Functionality ── */
  const handlePrint = () => {
    window.print();
  };

  /* ── PDF Generate Functionality (Handles Gujarati properly via html2canvas) ── */
  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setIsExportingPDF(true);

    try {
      const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add extra pages if the table is long
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Management_Report_Draw_${filters.draw_number}.pdf`);
      toast.success("PDF Downloaded Successfully! 📄");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF. ❌");
    } finally {
      setIsExportingPDF(false);
    }
  };

  return (
    <div className="page-content" style={{ paddingTop: "110px" }}>
      <Container fluid>

        {/* ══ FILTER SECTION ══ */}
        <Card className="border-0 shadow-sm mb-4 bg-body">
          <CardBody>
            <Row className="justify-content-center g-3 align-items-end">
              <Col md={3} sm={6}>
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                    Scheme <span className="text-danger">*</span>
                  </Label>
                  <Input
                    type="select"
                    className="bg-body text-body"
                    value={filters.scheme_id}
                    onChange={handleSchemeChange}
                    disabled={schemesLoading}
                    style={{ height: '38px' }}
                  >
                    <option value="">{schemesLoading ? "Loading..." : "Select Scheme"}</option>
                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                  </Input>
                </FormGroup>
              </Col>

              <Col md={2} sm={6}>
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                    Draw 
                  </Label>
                  <Input
                    type="select"
                    className="bg-body text-body"
                    value={filters.draw_number}
                    onChange={e => {
                      setFilters(p => ({ ...p, draw_number: e.target.value }));
                      setSearched(false);
                    }}
                    disabled={!filters.scheme_id}
                    style={{ height: '38px' }}
                  >
                    <option value="all">All Draws</option>
                    {availableDraws.map(d => <option key={d} value={d}>Draw {d}</option>)}
                  </Input>
                </FormGroup>
              </Col>

              <Col md={2} sm={6}>
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 invisible" style={{ fontSize: 13 }}>Action</Label>
                  <Button 
                    color="secondary" 
                    className="w-100 fw-medium" 
                    onClick={handleSearch} 
                    disabled={loading || !filters.scheme_id}
                    style={{ height: '38px', backgroundColor: '#6d957d', borderColor: '#6d957d' }}
                  >
                    {loading ? <Spinner size="sm" /> : "Fetch Data"}
                  </Button>
                </FormGroup>
              </Col>

              {/* 🔥 DYNAMIC AUTOCOMPLETE SEARCH BAR (Targeting Management) 🔥 */}
              <Col md={3} sm={6} className="position-relative">
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                    Search Management Code
                  </Label>
                  <Input
                    type="text"
                    className="bg-body text-body border-primary"
                    placeholder="Type Management Code or Name..."
                    value={filters.search_management}
                    disabled={!searched}
                    onFocus={() => setShowDropdown(true)}
                    onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                    onChange={e => {
                      setFilters(p => ({ ...p, search_management: e.target.value }));
                      setShowDropdown(true);
                    }}
                    style={{ height: '38px' }}
                  />
                  
                  {/* DROPDOWN MENU */}
                  {showDropdown && uniqueManagements.length > 0 && (
                    <div 
                      className="position-absolute w-100 bg-body border rounded shadow-sm" 
                      style={{ top: '100%', left: 0, zIndex: 1000, maxHeight: '200px', overflowY: 'auto' }}
                    >
                      {uniqueManagements.map(mgt => (
                        <div 
                          key={mgt.code} 
                          className="px-3 py-2 text-dark border-bottom" 
                          style={{ cursor: 'pointer', fontSize: '13px' }}
                          onMouseDown={() => {
                            setFilters(p => ({ ...p, search_management: mgt.code }));
                            setShowDropdown(false);
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8f9fa')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                        >
                          <span className="fw-bold text-success">{mgt.code}</span> - {mgt.name}
                        </div>
                      ))}
                    </div>
                  )}
                </FormGroup>
              </Col>

              {/* Print & PDF Buttons */}
              <Col md={2} sm={6}>
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 invisible" style={{ fontSize: 13 }}>Action</Label>
                  <div className="d-flex gap-2 w-100">
                    <Button 
                      color="secondary" 
                      outline 
                      className="flex-grow-1 fw-medium border-secondary-subtle" 
                      onClick={handlePrint} 
                      disabled={filteredData.length === 0}
                      style={{ height: '38px', color: '#4b7bec' }}
                      title="Print Report"
                    >
                      <i className="ri-printer-line"></i> Print
                    </Button>
                    <Button 
                      color="danger" 
                      outline 
                      className="flex-grow-1 fw-medium border-danger-subtle" 
                      onClick={handleDownloadPDF} 
                      disabled={filteredData.length === 0 || isExportingPDF}
                      style={{ height: '38px' }}
                      title="Download PDF"
                    >
                      {isExportingPDF ? <Spinner size="sm" /> : <><i className="ri-file-pdf-line"></i> PDF</>}
                    </Button>
                  </div>
                </FormGroup>
              </Col>
            </Row>
          </CardBody>
        </Card>

        {/* ══ ROW-WISE RESULTS TABLE ══ */}
        {searched && (
          <div ref={reportRef} style={{ backgroundColor: "#fff", padding: "20px", borderRadius: "8px" }}>
            <div className="text-center mb-4">
              <h4 className="fw-normal text-secondary mb-1" style={{ fontSize: "24px", color: '#4b7bec' }}>
                Management Report (ડ્રો નંબર: {filters.draw_number === "all" ? "All Draws" : filters.draw_number})
              </h4>
            </div>

            <Card className="border shadow-sm">
              <CardBody className="p-0 table-responsive">
                <Table bordered hover className="align-middle mb-0" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                  <thead className="bg-light text-center text-dark fw-bold">
                    <tr>
                      <th>ક્રમ</th>
                      <th>Mgt Code</th>
                      <th>Mgt Name</th>
                      <th>FM Code</th>
                      <th>FM Name</th>
                      <th>Main Code</th>
                      <th>Main Name</th>
                      <th>સબ એજન્ટ કોડ</th>
                      <th>સબ એજન્ટ નામ</th>
                      <th>Draw</th>
                      <th>User</th>
                      <th>ટિકિટ</th>
                      <th>ટોટલ</th>
                      <th>કમીશન</th>
                      <th>અગાવ ની બાકી રકમ</th>
                      <th>ટોટલ</th>
                      <th>જમા</th>
                      <th>Online</th>
                      <th>બાકી</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={20} className="text-center py-4 text-muted">No data found matching your search.</td>
                      </tr>
                    ) : (
                      filteredData.map((row, idx) => (
                        <tr key={`${row.sub_agent_code}-${row.display_draw}`}>
                          <td className="text-center">{idx + 1}</td>
                          <td className="fw-bold text-danger">{row.management_code || "-"}</td>
                          <td>{row.management_name || "-"}</td>
                          <td className="fw-bold text-success">{row.fm_code || "-"}</td>
                          <td>{row.field_master_name || "-"}</td>
                          <td>{row.agent_code || "-"}</td>
                          <td>{row.main_agent_name || row.user || row.agent_name || "-"}</td>
                          <td>{row.sub_agent_code}</td>
                          <td>{row.sub_agent_name}</td>
                          
                          {/* 🔥 DISPLAYS INDIVIDUAL DRAW NUMBER ROW-WISE 🔥 */}
                          <td className="text-center fw-bold text-success">{row.display_draw}</td>
                          <td className="text-center">Admin</td>
                          <td className="text-center">{row.ticket_count}</td>
                          <td className="text-center">{row.total_amount}</td>
                          <td>- {row.commission}</td>
                          <td>+ {row.previous_pending || row.advance_balance || 0}</td>
                          <td className="text-center fw-bold text-success">{row.net_total}</td>
                          <td>- {row.deposit}</td>
                          <td>- 0</td>
                          <td className="fw-bold text-danger">= {row.remaining}</td>
                          <td className="text-center">{row.payment_date ? row.payment_date.split('T')[0] : "-"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  
                  {/* ══ GRAND FOOTER TOTALS ══ */}
                  {filteredData.length > 0 && (
                    <tfoot className="bg-light text-dark" style={{ fontSize: "12px" }}>
                      <tr>
                        <td colSpan={10} className="border-end-0"></td>
                        <td className="text-center align-middle fw-bold">ટોટલ</td>
                        <td className="text-center fw-bold">ટિકિટ<br/>{totalTickets}</td>
                        <td className="text-center fw-bold">ટોટલ<br/>{totalGross}</td>
                        <td className="fw-bold">કમીશન<br/>{totalCommission}</td>
                        <td className="fw-bold">અગાવ ની બાકી રકમ<br/>{totalPrevPending}</td>
                        <td className="text-center fw-bold text-success">ટોટલ<br/>{totalNet}</td>
                        <td className="fw-bold">જમા<br/>{totalJama}</td>
                        <td className="fw-bold">Online<br/>0</td>
                        <td className="fw-bold text-danger">બાકી<br/>{totalRemaining}</td>
                        <td></td>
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

export default ManagementReport;
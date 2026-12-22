import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Card, CardBody, Container, Table, Spinner,
  Button, Input, FormGroup, Label, Row, Col
} from "reactstrap";
import { APIClient } from "../../helpers/api_helper";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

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
  display_draw?: number | string; // Specifically tracks the individual draw number
}

/* ═══════════════════════════════════════ MAIN COMPONENT ═══════════════════════════════════════ */
const FieldMasterReport: React.FC = () => {
  const navigate = useNavigate();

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
    search_fm: "", // Search by Field Master Code or Name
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
      
      // If "All Draws" is selected, fetch individually so they render ROW-WISE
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
              display_draw: currentDraw // Tag row with exact draw number
            });
          });
        }
      });

      // Sort elegantly: FM Code -> Agent Code -> Sub Agent Code -> Draw Number
      allRows.sort((a, b) => {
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
    
    setFilters({ scheme_id: selectedId, draw_number: "all", search_fm: "" });
    setSearched(false);
    setReportData([]);
    
    if (scheme && scheme.total_draws) {
      setAvailableDraws(Array.from({ length: scheme.total_draws }, (_, i) => i + 1));
    } else {
      setAvailableDraws([]);
    }
  };

  /* 🔥 DYNAMIC FRONTEND FILTERING BY FIELD MASTER 🔥 */
  const filteredData = useMemo(() => {
    if (!filters.search_fm) return reportData;
    const term = filters.search_fm.toLowerCase().trim();
    return reportData.filter(r => 
      r.fm_code?.toLowerCase().includes(term) || 
      r.field_master_name?.toLowerCase().includes(term)
    );
  }, [reportData, filters.search_fm]);

  /* 🔥 EXTRACT UNIQUE FIELD MASTERS FOR DROPDOWN 🔥 */
  const uniqueFieldMasters = useMemo(() => {
    const fmMap = new Map();
    reportData.forEach(r => {
      const code = r.fm_code || "-";
      if (code && !fmMap.has(code)) {
        fmMap.set(code, r.field_master_name || "Unknown FM");
      }
    });
    
    return Array.from(fmMap.entries())
      .map(([code, name]) => ({ code, name }))
      .filter(fm => 
        fm.code.toLowerCase().includes(filters.search_fm.toLowerCase()) || 
        fm.name.toLowerCase().includes(filters.search_fm.toLowerCase())
      );
  }, [reportData, filters.search_fm]);

  /* ── Grand Totals Calculation ── */
  let totalTickets = 0;
  let totalPrevPending = 0;
  const uniqueSA = new Set<string>();

  // Ensure we only count tickets and previous pending balances ONCE per sub agent!
  filteredData.forEach(row => {
    if (!uniqueSA.has(row.sub_agent_code)) {
      uniqueSA.add(row.sub_agent_code);
      totalTickets += (row.ticket_count || 0);
      totalPrevPending += (row.previous_pending ?? row.advance_balance ?? 0);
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
                  {/* Invisible Label to perfectly align the button with Inputs */}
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

              {/* 🔥 DYNAMIC AUTOCOMPLETE SEARCH BAR (Targeting Field Master) 🔥 */}
              <Col md={3} sm={6} className="position-relative">
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                    Search Field Master Code
                  </Label>
                  <Input
                    type="text"
                    className="bg-body text-body border-primary"
                    placeholder="Type FM Code or Name..."
                    value={filters.search_fm}
                    disabled={!searched}
                    onFocus={() => setShowDropdown(true)}
                    onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                    onChange={e => {
                      setFilters(p => ({ ...p, search_fm: e.target.value }));
                      setShowDropdown(true);
                    }}
                    style={{ height: '38px' }}
                  />
                  
                  {/* DROPDOWN MENU */}
                  {showDropdown && uniqueFieldMasters.length > 0 && (
                    <div 
                      className="position-absolute w-100 bg-white border rounded shadow-sm" 
                      style={{ top: '100%', left: 0, zIndex: 1000, maxHeight: '200px', overflowY: 'auto' }}
                    >
                      {uniqueFieldMasters.map(fm => (
                        <div 
                          key={fm.code} 
                          className="px-3 py-2 text-dark border-bottom" 
                          style={{ cursor: 'pointer', fontSize: '13px' }}
                          onMouseDown={() => {
                            setFilters(p => ({ ...p, search_fm: fm.code }));
                            setShowDropdown(false);
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8f9fa')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                        >
                          <span className="fw-bold text-success">{fm.code}</span> - {fm.name}
                        </div>
                      ))}
                    </div>
                  )}
                </FormGroup>
              </Col>

              <Col md={2} sm={6}>
                <FormGroup className="mb-0">
                  {/* Invisible Label to perfectly align the button with Inputs */}
                  <Label className="fw-semibold mb-1 invisible" style={{ fontSize: 13 }}>Action</Label>
                  <Button 
                    color="secondary" 
                    outline 
                    className="w-100 fw-medium border-secondary-subtle" 
                    onClick={handlePrint} 
                    disabled={filteredData.length === 0}
                    style={{ height: '38px', color: '#4b7bec' }}
                  >
                    <i className="ri-printer-line me-2"></i> Print
                  </Button>
                </FormGroup>
              </Col>
            </Row>
          </CardBody>
        </Card>

        {/* ══ ROW-WISE RESULTS TABLE ══ */}
        {searched && (
          <div>
            <div className="text-center mb-4">
              <h4 className="fw-normal text-secondary mb-1" style={{ fontSize: "24px", color: '#4b7bec' }}>
                Field Master Report (ડ્રો નંબર: {filters.draw_number === "all" ? "All Draws" : filters.draw_number})
              </h4>
            </div>

            <Card className="border shadow-sm">
              <CardBody className="p-0 table-responsive">
                <Table bordered hover className="align-middle mb-0" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                  <thead className="bg-light text-center text-dark fw-bold">
                    <tr>
                      <th>ક્રમ</th>
                      <th>FM Code</th>
                      <th>Main Code</th>
                      {/* Added Separate Main Agent Name Column */}
                      <th>Main Agent Name</th>
                      <th>સબ એજન્ટ કોડ</th>
                      <th>સબ એજન્ટ નામ</th>
                      <th>Draw</th>
                      <th>Handled By</th>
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
                        <td colSpan={18} className="text-center py-4 text-muted">No data found matching your search.</td>
                      </tr>
                    ) : (
                      filteredData.map((row, idx) => (
                        <tr key={`${row.sub_agent_code}-${row.display_draw}`}>
                          <td className="text-center">{idx + 1}</td>
                          <td className="fw-bold text-success">{row.fm_code || "-"}</td>
                          <td>{row.agent_code || "-"}</td>
                          {/* 👇 Display Main Agent Name directly */}
                          <td>{row.main_agent_name || row.user || row.agent_name || "-"}</td>
                          <td>{row.sub_agent_code}</td>
                          <td>{row.sub_agent_name}</td>
                          
                          {/* 🔥 DISPLAYS INDIVIDUAL DRAW NUMBER ROW-WISE 🔥 */}
                          <td className="text-center fw-bold text-success">{row.display_draw}</td>
                          <td className="text-center">{row.user || "Admin"}</td>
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
                        <td colSpan={8} className="border-end-0"></td>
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

export default FieldMasterReport;
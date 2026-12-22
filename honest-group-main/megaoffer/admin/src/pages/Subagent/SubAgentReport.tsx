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
  display_draw?: number | string;
}

/* ═══════════════════════════════════════ MAIN COMPONENT ═══════════════════════════════════════ */
const SubAgentReport: React.FC = () => {
  const navigate = useNavigate();

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [schemesLoading, setSchemesLoading] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);

  const [reportData, setReportData] = useState<PaymentRow[]>([]);
  const [availableDraws, setAvailableDraws] = useState<number[]>([]);

  // Filters
  const [filters, setFilters] = useState({
    scheme_id: "",
    draw_number: "all",
    search_agent: "", // Search by Sub Agent Code or Name
  });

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

      // ✅ Sort by Sub Agent Code -> Draw Number
      allRows.sort((a, b) => {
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
    
    setFilters({ scheme_id: selectedId, draw_number: "all", search_agent: "" });
    setSearched(false);
    setReportData([]);
    
    if (scheme && scheme.total_draws) {
      setAvailableDraws(Array.from({ length: scheme.total_draws }, (_, i) => i + 1));
    } else {
      setAvailableDraws([]);
    }
  };

  /* ── Filter by Search ── */
  const filteredData = useMemo(() => {
    if (!filters.search_agent) return reportData;
    const term = filters.search_agent.toLowerCase().trim();
    return reportData.filter(r => 
      r.sub_agent_code?.toLowerCase().includes(term) || 
      r.sub_agent_name?.toLowerCase().includes(term)
    );
  }, [reportData, filters.search_agent]);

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
              <Col md={2} sm={6}>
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

              <Col md={3} sm={6}>
                <FormGroup className="mb-0">
                  <Label className="fw-semibold mb-1 text-body" style={{ fontSize: 13 }}>
                    Search Sub Agent
                  </Label>
                  <Input
                    type="text"
                    className="bg-body text-body border-primary"
                    placeholder="Type Sub Agent Code or Name..."
                    value={filters.search_agent}
                    disabled={!searched}
                    onChange={e => setFilters(p => ({ ...p, search_agent: e.target.value }))}
                    style={{ height: '38px' }}
                  />
                </FormGroup>
              </Col>

              <Col md={3} sm={6}>
                <FormGroup className="mb-0">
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

        {/* ══ SUB AGENT REPORT TABLE ══ */}
        {searched && (
          <div>
            <div className="text-center mb-4">
              <h4 className="fw-normal text-secondary mb-1" style={{ fontSize: "24px", color: '#4b7bec' }}>
                Sub Agent Report (ડ્રો નંબર: {filters.draw_number === "all" ? "All Draws" : filters.draw_number})
              </h4>
            </div>

            <Card className="border shadow-sm">
              <CardBody className="p-0 table-responsive">
                <Table bordered hover className="align-middle mb-0" style={{ fontSize: "13px", whiteSpace: "nowrap" }}>
                  <thead className="bg-light text-center text-dark fw-bold">
                    <tr>
                      <th style={{ width: '40px' }}>#</th>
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
                        <td colSpan={14} className="text-center py-4 text-muted">No data found matching your search.</td>
                      </tr>
                    ) : (
                      filteredData.map((row, idx) => (
                        <tr key={`${row.sub_agent_code}-${row.display_draw}`}>
                          <td className="text-center">{idx + 1}</td>
                          <td className="fw-medium text-primary">{row.sub_agent_code}</td>
                          <td className="align-middle">{row.sub_agent_name}</td>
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
                </Table>
              </CardBody>
            </Card>
          </div>
        )}

      </Container>
    </div>
  );
};

export default SubAgentReport;
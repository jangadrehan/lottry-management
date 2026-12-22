import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Spinner, Row, Col, Button, Badge, Input, Label,
  Card, CardBody, Table,
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { APIClient } from "../../helpers/api_helper";

const api = new APIClient();

const STORAGE_URL = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/storage`
  : "/storage";

/* ─────────── Interfaces ─────────── */
interface SubAgentInfo {
  id: number;
  sub_agent_code: string;
  name: string;
  phone: string;
  village: string | null;
  photo: string | null;
  commission?: number; // ✅ Added to capture sub-agent commission
  agent: {
    id: number;
    name: string;
    agent_code: string;
    phone?: string;
    village?: string;
    field_master?: {
      name: string;
      fm_code: string;
      phone?: string;
      village?: string;
    };
  };
}

interface DrawCalcRow {
  draw_number: number;
  installment_rate: number;
  ticket_count: number;
  total_amount: number;
  commission: number;
  rent: number;
  advance_balance: number;
  net_total: number;
  deposit: number;
  pending: number;
  payment_date: string | null;
  notes: string | null;
  nondh: string | null;
  user: string | null;
  subscription_id: number | null;
}

interface CalcPageData {
  sub_agent: SubAgentInfo;
  scheme_id: number;
  scheme_name: string;
  scheme_image: string | null;
  ticket_price: number;
  commission_rate: number;
  total_draws: number;
  draw_numbers: number[];
  installment_amounts: number[];
  draw_rows: DrawCalcRow[];
  totals: {
    tickets: number;
    total_amount: number;
    commission: number;
    rent: number;
    advance_balance: number;
    net_total: number;
    deposit: number;
    pending: number;
  };
}

interface SchemeOption {
  id: number;
  scheme_name: string;
  total_draws: number;
  is_active?: boolean;
}

interface SubAgentOption {
  id: number;
  sub_agent_code: string;
  name: string;
}

const fmt = (v: any): string => {
  const n = parseFloat(v ?? 0);
  return isNaN(n) ? "0" : n.toLocaleString("en-IN");
};
const num = (v: any): number => {
  const n = parseFloat(v ?? 0);
  return isNaN(n) ? 0 : n;
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */
const SubAgentCommissionCalculation: React.FC = () => {
  const navigate = useNavigate();
  const { subAgentId } = useParams<{ subAgentId?: string }>();

  const [data, setData]       = useState<CalcPageData | null>(null);
  const [loading, setLoading] = useState(false);
  const fetchingRef           = useRef(false);

  const [schemes, setSchemes]                   = useState<SchemeOption[]>([]);
  const [selectedSchemeId, setSelectedSchemeId] = useState<number | null>(null);
  const [schemesLoading, setSchemesLoading]     = useState(true);

  const [subAgents, setSubAgents] = useState<SubAgentOption[]>([]);
  const [subAgentsLoading, setSubAgentsLoading] = useState(true);

  /* ✅ Editable Row States */
  const [rentValues, setRentValues]       = useState<Record<number, string>>({});
  const [depositValues, setDepositValues] = useState<Record<number, string>>({});
  const [noteValues, setNoteValues]       = useState<Record<number, string>>({});
  const [nondhValues, setNondhValues]     = useState<Record<number, string>>({});
  const [savingRow, setSavingRow]         = useState<number | null>(null);

  /* ✅ Commission Input State */
  const [commissionInput, setCommissionInput] = useState<string>("");

  /* ══════════════════════════════════════════
     Fetch Schemes & Sub Agents
  ══════════════════════════════════════════ */
  useEffect(() => {
    (async () => {
      try {
        const [schemesRes, agentsRes] = await Promise.all([
          api.get("/api/admin/schemes"),
          api.get("/api/admin/sub-agents"),
        ]);

        const schemeList = schemesRes?.data?.data ?? schemesRes?.data ?? [];
        setSchemes(schemeList);
        if (schemeList.length > 0) {
          const active = schemeList.find((s: any) => s.is_active === true);
          setSelectedSchemeId(active ? active.id : schemeList[0].id);
        }

        const agentList = agentsRes?.data?.data ?? agentsRes?.data ?? [];
        setSubAgents(agentList);
      } catch (err) {
        toast.error("Could not load initial data.");
      } finally {
        setSubAgentsLoading(false);
        setSchemesLoading(false);
      }
    })();
  }, []);

  /* ══════════════════════════════════════════
     Fetch Calculation Data
  ══════════════════════════════════════════ */
  const fetchData = useCallback(async () => {
    if (!subAgentId) return;
    if (fetchingRef.current || !selectedSchemeId) return;
    fetchingRef.current = true;
    setLoading(true);
    try {
      const res: any = await api.get(
        `/api/admin/subscriptions/payment-calculation/${subAgentId}?scheme_id=${selectedSchemeId}`
      );
      const d: CalcPageData = res?.data?.data ?? res?.data ?? res;
      d.draw_rows = d.draw_rows ?? [];
      setData(d);

      /* ✅ Seed editable fields */
      const rents: Record<number, string>  = {};
      const deps: Record<number, string>   = {};
      const notes: Record<number, string>  = {};
      const nondhs: Record<number, string> = {};
      d.draw_rows.forEach(row => {
        rents[row.draw_number]   = row.rent > 0 ? String(row.rent) : "";
        deps[row.draw_number]    = row.deposit > 0 ? String(row.deposit) : "";
        notes[row.draw_number]   = row.notes ?? "";
        nondhs[row.draw_number]  = row.nondh ?? "";
      });
      setRentValues(rents);
      setDepositValues(deps);
      setNoteValues(notes);
      setNondhValues(nondhs);

      /* ✅ Populate Commission Input */
      setCommissionInput(String(d.sub_agent.commission ?? d.commission_rate ?? 0));

    } catch (err) {
      console.error(err);
      toast.error("Failed to load commission data.");
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [subAgentId, selectedSchemeId]);

  useEffect(() => {
    if (selectedSchemeId) fetchData();
  }, [selectedSchemeId, fetchData]);

  /* ══════════════════════════════════════════
     Live calculation helpers
  ══════════════════════════════════════════ */
  const commRate = parseFloat(commissionInput || "0") || num(data?.commission_rate);

  const getLiveCommission = (row: DrawCalcRow) => row.ticket_count * commRate;
  const getLiveRent       = (row: DrawCalcRow) => num(rentValues[row.draw_number]);
  const getLiveDeposit    = (row: DrawCalcRow) => num(depositValues[row.draw_number]);

  const getLiveNetTotal = (row: DrawCalcRow): number => {
    const rent = getLiveRent(row);
    const comm = getLiveCommission(row);
    return Math.max(0, row.total_amount - comm - rent + row.advance_balance);
  };

  const getLivePending = (row: DrawCalcRow): number => {
    const deposit = getLiveDeposit(row);
    return Math.max(0, getLiveNetTotal(row) - deposit);
  };

  /* Live grand totals */
  const liveTotals = (() => {
    if (!data) return null;
    return data.draw_rows.reduce(
      (acc, row) => ({
        tickets:         acc.tickets         + row.ticket_count,
        total_amount:    acc.total_amount    + row.total_amount,
        commission:      acc.commission      + getLiveCommission(row),
        rent:            acc.rent            + getLiveRent(row),
        advance_balance: acc.advance_balance + row.advance_balance,
        net_total:       acc.net_total       + getLiveNetTotal(row),
        deposit:         acc.deposit         + getLiveDeposit(row),
        pending:         acc.pending         + getLivePending(row),
      }),
      { tickets: 0, total_amount: 0, commission: 0, rent: 0, advance_balance: 0, net_total: 0, deposit: 0, pending: 0 }
    );
  })();

  /* ══════════════════════════════════════════
     SAVE ROW HANDLER
  ══════════════════════════════════════════ */
  const handleSaveRow = async (drawNumber: number) => {
    if (!data || !selectedSchemeId || !subAgentId) return;
    const row = data.draw_rows.find(r => r.draw_number === drawNumber);
    if (!row) return;

    const rent = getLiveRent(row);
    const deposit = getLiveDeposit(row);

    setSavingRow(drawNumber);
    try {
      await api.create("/api/admin/subscriptions/record-payment-calc", {
        sub_agent_id: Number(subAgentId),
        scheme_id: selectedSchemeId,
        draw_number: drawNumber,
        amount: deposit,
        rent: rent,
        notes: noteValues[drawNumber] ?? "",
        nondh: nondhValues[drawNumber] ?? "",
      });
      toast.success(`Draw ${drawNumber} saved ✅`);
      await fetchData();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Save failed.");
    } finally {
      setSavingRow(null);
    }
  };

  /* ── LOADING ── */
  if (loading || schemesLoading || subAgentsLoading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
        <Spinner color="success" style={{ width: "3rem", height: "3rem" }} />
        <p className="mt-3 text-body-secondary fw-bold fs-5">Loading...</p>
      </div>
    );
  }

  /* ── Missing subAgentId? Show selector ── */
  if (!subAgentId) {
    return (
      <div className="bg-body-secondary" style={{ minHeight: "100vh", padding: "85px 20px 40px 20px" }}>
        <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-body">
          <CardBody className="p-4 p-lg-5">
            <h4 className="fw-bold text-body mb-4">Commission Wise Calculation</h4>
            <p className="text-muted mb-4">Please select a sub-agent to view commission details.</p>
            <Row>
              <Col md={6}>
                <Label className="fw-bold text-body-secondary small text-uppercase mb-2">Select Sub Agent</Label>
                <Input
                  type="select"
                  className="form-control-lg border-secondary-subtle"
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    if (id) {
                      navigate(`/subscriptions/commission-calculation/${id}`);
                    }
                  }}
                >
                  <option value="">-- Choose Sub Agent --</option>
                  {subAgents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.sub_agent_code} - {agent.name}
                    </option>
                  ))}
                </Input>
              </Col>
            </Row>
          </CardBody>
        </Card>
      </div>
    );
  }

  /* ── No data? Show fallback ── */
  if (!data) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
        <p className="text-muted fw-bold fs-5">No commission data found for this sub-agent.</p>
        <Button color="secondary" onClick={() => navigate("/subscriptions")}>Go Back</Button>
      </div>
    );
  }

  const sa = data.sub_agent;

  return (
    <div className="bg-body-secondary" style={{ minHeight: "100vh", padding: "85px 20px 40px 20px" }}>
      <div style={{ maxWidth: "1600px", margin: "0 auto" }}>
        <Card className="border-0 shadow-sm rounded-4 overflow-hidden bg-body">
          <CardBody className="p-4 p-lg-5">

            {/* ══════ HEADER ══════ */}
            <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center mb-4 pb-3 border-bottom gap-3">
              <div className="d-flex align-items-center gap-3 flex-wrap">
                <h4 className="mb-0 fw-bold text-body" style={{ fontSize: "22px" }}>
                  Commission Wise Calculation
                </h4>
                <Badge color="primary" pill className="px-3 py-1 fs-6 shadow-sm">
                  {sa.sub_agent_code}
                </Badge>
                <Badge color="success" pill className="px-3 py-1 fs-6 shadow-sm">
                  {data.scheme_name}
                </Badge>
              </div>
              <div className="d-flex align-items-center gap-3 flex-wrap">
                <div className="d-flex align-items-center gap-2">
                  <Label className="fw-bold text-body-secondary small text-uppercase mb-0" style={{ fontSize: "12px" }}>
                    Scheme:
                  </Label>
                  <Input
                    type="select"
                    value={selectedSchemeId || ""}
                    onChange={e => setSelectedSchemeId(Number(e.target.value))}
                    className="fw-bold border-secondary-subtle bg-body"
                    style={{ minWidth: "160px", fontSize: "14px" }}
                  >
                    {schemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                  </Input>
                </div>
                {/* ✅ Added Editable Commission Header Input */}
                <div className="d-flex align-items-center gap-2">
                  <Label className="fw-bold text-body-secondary small text-uppercase mb-0" style={{ fontSize: "12px" }}>Commission/Ticket:</Label>
                  <Input type="number" value={commissionInput} onChange={e => setCommissionInput(e.target.value)}
                    className="border-warning fw-bold text-center bg-warning-subtle"
                    style={{ width: "90px", fontSize: "15px" }} />
                </div>
                <Button outline color="secondary" onClick={() => navigate(-1)} className="fw-medium border-secondary-subtle">
                  Back
                </Button>
              </div>
            </div>

            {/* ══════ SUB-AGENT BANNER ══════ */}
            <div className="p-4 mb-5 border rounded-4 bg-body-tertiary shadow-sm">
              <Row className="g-4 align-items-stretch">

                {/* LEFT — SA Info */}
                <Col lg={4} className="border-end pe-lg-4 d-flex flex-column justify-content-center">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center bg-secondary text-white rounded-circle border border-3 border-body shadow overflow-hidden flex-shrink-0"
                      style={{ width: "72px", height: "72px", fontSize: "28px", fontWeight: "bold" }}
                    >
                      {sa.photo
                        ? <img src={`${STORAGE_URL}/${sa.photo}`} alt="avatar" className="w-100 h-100 object-fit-cover" />
                        : sa.name.charAt(0).toUpperCase()
                      }
                    </div>
                    <div>
                      <small className="text-body-secondary text-uppercase fw-bold" style={{ fontSize: "11px" }}>સબ એજન્ટ</small>
                      <h3 className="fw-bold mb-0 mt-1 text-primary">{sa.sub_agent_code}</h3>
                      <div className="fw-bold fs-5 text-body">{sa.name}</div>
                    </div>
                  </div>
                  <div className="d-flex flex-column gap-1 mt-1">
                    {sa.village && (
                      <div className="d-flex align-items-center gap-2">
                        <i className="ri-map-pin-line text-body-secondary" />
                        <span className="text-body-secondary fw-medium">{sa.village}</span>
                      </div>
                    )}
                    <div className="d-flex align-items-center gap-2">
                      <i className="ri-phone-line text-body-secondary" />
                      <span className="text-body-secondary fw-medium">{sa.phone}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2 mt-1">
                      <i className="ri-user-line text-body-secondary" />
                      <span className="text-body-secondary fw-medium">
                        {sa.agent?.name} ({sa.agent?.agent_code})
                      </span>
                    </div>
                    {sa.agent?.field_master && (
                      <div className="d-flex align-items-center gap-2">
                        <i className="ri-shield-user-line text-body-secondary" />
                        <span className="text-body-secondary fw-medium">
                          {sa.agent.field_master.name} ({sa.agent.field_master.fm_code})
                        </span>
                      </div>
                    )}
                  </div>
                </Col>

                {/* CENTER — Summary Cards */}
                <Col lg={4} className="border-end px-lg-4 d-flex flex-column justify-content-center">
                  <h6 className="fw-bold text-success mb-3 text-center text-uppercase" style={{ letterSpacing: "1px", fontSize: "12px" }}>
                    Commission Summary
                  </h6>
                  {liveTotals && (
                    <div className="row g-2">
                      {[
                        { label: "ટિકિટ",      value: String(liveTotals.tickets),            color: "primary" },
                        { label: "કુલ રકમ",    value: `₹${fmt(liveTotals.total_amount)}`,    color: "body"    },
                        { label: "કમિશન",      value: `-₹${fmt(liveTotals.commission)}`,      color: "danger"  },
                        { label: "ભાડું",       value: `₹${fmt(liveTotals.rent)}`,            color: "body"    },
                        { label: "અગ્રિમ",     value: `₹${fmt(liveTotals.advance_balance)}`, color: "body"    },
                        { label: "ચૂકવવાનું",  value: `₹${fmt(liveTotals.net_total)}`,       color: "success" },
                        { label: "જમા",         value: `₹${fmt(liveTotals.deposit)}`,          color: "success" },
                        { label: "બાકી",        value: `₹${fmt(liveTotals.pending)}`,          color: "danger"  },
                      ].map(card => (
                        <div key={card.label} className="col-6">
                          <div className="bg-body rounded-3 border p-2 text-center shadow-sm">
                            <div className="text-body-secondary fw-medium" style={{ fontSize: "10px", textTransform: "uppercase" }}>{card.label}</div>
                            <div className={`fw-bold fs-6 text-${card.color}`}>{card.value}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Col>

                {/* RIGHT — Scheme Info */}
                <Col lg={4} className="ps-lg-4 d-flex flex-column justify-content-center">
                  <div className="text-center mb-3">
                    {data.scheme_image ? (
                      <img
                        src={data.scheme_image.startsWith("http") ? data.scheme_image : `${STORAGE_URL}/${data.scheme_image}`}
                        alt="Scheme"
                        className="img-fluid shadow-sm"
                        style={{ maxWidth: "140px", maxHeight: "100px", objectFit: "contain", borderRadius: "8px" }}
                      />
                    ) : (
                      <div
                        className="bg-success-subtle text-success border border-success rounded-3 p-3 text-center shadow-sm d-inline-block"
                        style={{ minWidth: "150px" }}
                      >
                        <div className="small fw-bold text-uppercase" style={{ letterSpacing: "1px" }}>Special</div>
                        <div className="fs-4 fw-bold py-1">{data.scheme_name}</div>
                        <div className="small fw-bold text-uppercase" style={{ letterSpacing: "1px" }}>Offer</div>
                      </div>
                    )}
                  </div>
                  <div className="d-flex flex-column gap-2 mt-2">
                    <div className="d-flex justify-content-between align-items-center px-2 py-1 border rounded bg-body">
                      <span className="text-body-secondary fw-medium small">Commission Rate</span>
                      <span className="fw-bold text-danger">₹{fmt(commRate)} / ticket</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center px-2 py-1 border rounded bg-body">
                      <span className="text-body-secondary fw-medium small">Total Draws</span>
                      <span className="fw-bold text-primary">{data.total_draws}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center px-2 py-1 border rounded bg-body">
                      <span className="text-body-secondary fw-medium small">Ticket Price</span>
                      <span className="fw-bold text-body">₹{fmt(data.ticket_price)}</span>
                    </div>
                  </div>
                </Col>

              </Row>
            </div>

            {/* ══════ PAYMENT CALCULATION TABLE ══════ */}
            <div className="d-flex align-items-center gap-3 mb-3">
              <h5 className="fw-bold text-body fs-4 mb-0">Draw-wise Commission Details</h5>
              <Badge color="light" className="text-body-secondary border px-3 py-1">
                {data.draw_rows.length} Draws
              </Badge>
            </div>

            <div className="table-responsive mb-4 shadow-sm rounded-3 border">
              <Table bordered className="align-middle text-center mb-0 text-body" style={{ whiteSpace: "nowrap", fontSize: "13px" }}>
                <thead className="table-light text-body-secondary text-uppercase small" style={{ letterSpacing: "0.5px" }}>
                  <tr>
                    <th className="py-3" style={{ minWidth: "40px"  }}>D</th>
                    <th className="py-3" style={{ minWidth: "60px"  }}>ટિકિટ</th>
                    <th className="py-3" style={{ minWidth: "80px"  }}>રેટ</th>
                    <th className="py-3" style={{ minWidth: "100px" }}>કુલ રકમ</th>
                    <th className="py-3 text-danger" style={{ minWidth: "90px" }}>કમિશન<br /><span className="text-warning">({commRate}/tic)</span></th>
                    <th className="py-3" style={{ minWidth: "100px" }}>ભાડું<br /><span style={{ fontSize: "10px" }}>(editable)</span></th>
                    <th className="py-3" style={{ minWidth: "90px"  }}>અગ્રિમ</th>
                    <th className="py-3" style={{ minWidth: "110px" }}>ચૂકવવાનું</th>
                    <th className="py-3 text-success" style={{ minWidth: "110px" }}>જમા<br /><span style={{ fontSize: "10px" }}>(editable)</span></th>
                    <th className="py-3 text-danger" style={{ minWidth: "90px"  }}>બાકી</th>
                    <th className="py-3" style={{ minWidth: "130px" }}>નોંધ</th>
                    <th className="py-3" style={{ minWidth: "130px" }}>Nondh</th>
                    <th className="py-3" style={{ minWidth: "80px"  }}>User</th>
                    <th className="py-3" style={{ minWidth: "80px"  }}>Save</th>
                  </tr>
                </thead>
                <tbody>
                  {data.draw_rows.length === 0 ? (
                    <tr>
                      <td colSpan={14} className="p-5 text-body-secondary text-center fs-5">
                        No commission data found for this sub-agent.
                      </td>
                    </tr>
                  ) : data.draw_rows.map(row => {
                    const liveNet     = getLiveNetTotal(row);
                    const livePending = getLivePending(row);
                    const liveComm    = getLiveCommission(row);
                    const hasPending  = livePending > 0;
                    const isSaving    = savingRow === row.draw_number;

                    return (
                      <tr key={row.draw_number}>
                        <td className="fw-bold text-primary">{row.draw_number}</td>
                        <td className="fw-bold text-body">{row.ticket_count}</td>
                        <td className="text-body-secondary">₹{fmt(row.installment_rate)}</td>
                        <td className="text-body">₹{fmt(row.total_amount)}</td>
                        <td className="text-danger fw-bold">-₹{fmt(liveComm)}</td>

                        {/* ✅ Editable Rent */}
                        <td style={{ minWidth: "90px" }}>
                            <Input type="number" bsSize="sm" className="shadow-none border-secondary-subtle text-center fw-bold"
                                value={rentValues[row.draw_number] ?? ""}
                                onChange={e => setRentValues({ ...rentValues, [row.draw_number]: e.target.value })}
                                placeholder="0" />
                        </td>

                        <td className="text-body-secondary">
                          {row.advance_balance > 0 ? `₹${fmt(row.advance_balance)}` : "—"}
                        </td>
                        <td className="fw-bold text-body bg-body-tertiary">₹{fmt(liveNet)}</td>
                        
                        {/* ✅ Editable Deposit */}
                        <td style={{ minWidth: "110px" }}>
                            <Input type="number" bsSize="sm"
                                className="shadow-none border-success text-center fw-bold text-success bg-success-subtle"
                                value={depositValues[row.draw_number] ?? ""}
                                onChange={e => setDepositValues({ ...depositValues, [row.draw_number]: e.target.value })}
                                placeholder="0" />
                        </td>

                        <td className={`fw-bold ${hasPending ? "text-danger bg-danger-subtle" : "text-success bg-success-subtle"}`}>
                          ₹{fmt(livePending)}
                        </td>

                        {/* ✅ Editable Notes & Nondh */}
                        <td style={{ minWidth: "130px" }}>
                            <Input bsSize="sm" className="shadow-none border-secondary-subtle text-center"
                                value={noteValues[row.draw_number] ?? ""}
                                onChange={e => setNoteValues({ ...noteValues, [row.draw_number]: e.target.value })}
                                placeholder="Note" />
                        </td>
                        <td style={{ minWidth: "130px" }}>
                            <Input bsSize="sm" className="shadow-none border-secondary-subtle text-center"
                                value={nondhValues[row.draw_number] ?? ""}
                                onChange={e => setNondhValues({ ...nondhValues, [row.draw_number]: e.target.value })}
                                placeholder="Nondh" />
                        </td>

                        <td className="text-body-secondary small">{row.user ?? "—"}</td>

                        {/* ✅ Save Button Enabled */}
                        <td>
                          <Button
                            color="success"
                            size="sm"
                            className="fw-bold px-3 shadow-sm"
                            onClick={() => handleSaveRow(row.draw_number)}
                            disabled={isSaving}
                          >
                            {isSaving ? <Spinner size="sm" /> : "Save"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {liveTotals && data.draw_rows.length > 0 && (
                  <tfoot className="table-light fw-bold border-top border-2">
                    <tr>
                      <td className="py-3 text-body-secondary text-uppercase small" colSpan={2}>કુલ</td>
                      <td className="py-3 text-body-secondary">—</td>
                      <td className="py-3 text-body">₹{fmt(liveTotals.total_amount)}</td>
                      <td className="py-3 text-danger">-₹{fmt(liveTotals.commission)}</td>
                      <td className="py-3 text-body">₹{fmt(liveTotals.rent)}</td>
                      <td className="py-3 text-body-secondary">
                        {liveTotals.advance_balance > 0 ? `₹${fmt(liveTotals.advance_balance)}` : "—"}
                      </td>
                      <td className="py-3 text-body fs-6 bg-body-tertiary">₹{fmt(liveTotals.net_total)}</td>
                      <td className="py-3 text-success fs-6 bg-success-subtle">₹{fmt(liveTotals.deposit)}</td>
                      <td className={`py-3 fs-6 ${liveTotals.pending > 0 ? "text-danger bg-danger-subtle" : "text-success bg-success-subtle"}`}>
                        ₹{fmt(liveTotals.pending)}
                      </td>
                      <td colSpan={4}></td>
                    </tr>
                  </tfoot>
                )}
              </Table>
            </div>

            {/* ══════ SUMMARY BAR ══════ */}
            {liveTotals && (
              <div className="alert alert-light d-flex align-items-center justify-content-center gap-4 mb-5 shadow-sm border rounded-3 p-4 flex-wrap">
                <div className="text-center">
                  <div className="text-body-secondary small text-uppercase fw-bold" style={{ fontSize: "11px" }}>કુલ ટિકિટ</div>
                  <div className="fw-bold fs-4 text-primary">{liveTotals.tickets}</div>
                </div>
                <span className="text-body-secondary opacity-25 fs-3 d-none d-md-block">|</span>
                <div className="text-center">
                  <div className="text-body-secondary small text-uppercase fw-bold" style={{ fontSize: "11px" }}>ચૂકવવાનું</div>
                  <div className="fw-bold fs-4 text-body">₹{fmt(liveTotals.net_total)}</div>
                </div>
                <span className="text-body-secondary opacity-25 fs-3 d-none d-md-block">|</span>
                <div className="text-center">
                  <div className="text-body-secondary small text-uppercase fw-bold" style={{ fontSize: "11px" }}>જમા</div>
                  <div className="fw-bold fs-4 text-success">₹{fmt(liveTotals.deposit)}</div>
                </div>
                <span className="text-body-secondary opacity-25 fs-3 d-none d-md-block">|</span>
                <div className="text-center">
                  <div className="text-body-secondary small text-uppercase fw-bold" style={{ fontSize: "11px" }}>બાકી</div>
                  <div className={`fw-bold fs-4 ${liveTotals.pending > 0 ? "text-danger" : "text-success"}`}>
                    ₹{fmt(liveTotals.pending)}
                  </div>
                </div>
              </div>
            )}

            {/* ══════ BOTTOM ACTIONS ══════ */}
            <div className="d-flex gap-3 pt-3">
              <Button outline color="secondary" size="lg" className="fw-medium px-4 border-secondary-subtle" onClick={() => navigate(-1)}>
                Go Back
              </Button>
            </div>

          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default SubAgentCommissionCalculation;
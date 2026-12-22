import React, { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Card, CardBody, Col, Container, Form, FormGroup,
  Input, Label, Button, Row, Spinner, FormFeedback
} from "reactstrap";
import { useNavigate, useParams } from "react-router-dom";
import { APIClient } from "../../helpers/api_helper";
import { toast } from "react-toastify";

const api = new APIClient();

// ── helpers ──────────────────────────────────────────────────────────────────
const ALL_SERIES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function seriesBetween(start: string, end: string): string[] {
  if (!start || !end) return [];
  const s = start.toUpperCase();
  const e = end.toUpperCase();
  if (s > e) return [];
  return ALL_SERIES.filter((c) => c >= s && c <= e);
}

// ── types ─────────────────────────────────────────────────────────────────────
interface SeriesRow {
  series: string;
  ticket_start: number | string;
  ticket_end: number | string;
}

interface GiftItem {
  name: string;
  quantity: number | "";
}

type Tab = "basic" | "series";

// ── component ─────────────────────────────────────────────────────────────────
const SchemeEdit: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const thumbRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    scheme_name: "",
    total_draws: "",
    ticket_price: "",
    commission: "",
    management_commission: "",
    field_master_commission: "",
    agent_commission: "",
    sub_agent_commission: "",
    draw_location: "",
    start_series: "",
    end_series: "",
    is_active: true,
  });

  const [gifts, setGifts] = useState<GiftItem[]>([{ name: "", quantity: "" }]);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);
  const [seriesRows, setSeriesRows] = useState<SeriesRow[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("basic");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // bulk fill state
  const [bulkStart, setBulkStart] = useState("");
  const [bulkEnd, setBulkEnd] = useState("");

  // ── fetch scheme data ─────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchScheme = async () => {
      try {
        const res: any = await api.get(`/api/admin/schemes/${id}`);
        const s = res.data?.data || res.data || res;

        setForm({
          scheme_name: s.scheme_name || "",
          total_draws: s.total_draws || "",
          ticket_price: s.ticket_price || "",
          commission: s.commission || "",
          management_commission: s.management_commission || "",
          field_master_commission: s.field_master_commission || "",
          agent_commission: s.agent_commission || "",
          sub_agent_commission: s.sub_agent_commission || "",
          draw_location: s.draw_location || "",
          start_series: s.start_series || "",
          end_series: s.end_series || "",
          is_active: s.is_active ?? true,
        });

        // Thumbnail
        if (s.thumbnail) setThumbPreview(`/storage/${s.thumbnail}`);

        // Gifts
        if (s.gifts) {
          const giftsArray = typeof s.gifts === "string" ? JSON.parse(s.gifts) : s.gifts;
          if (Array.isArray(giftsArray)) {
            setGifts(giftsArray.map((g: any) => ({ name: g.name || g, quantity: g.quantity || "" })));
          }
        }

        // Series config (Robust parsing for stringified or double-stringified JSON)
        let sc = s.series_config;
        try {
          if (typeof sc === "string") sc = JSON.parse(sc);
          if (typeof sc === "string") sc = JSON.parse(sc); // in case of double encoding
        } catch (e) {
          console.error("Error parsing series config", e);
        }

        if (Array.isArray(sc) && sc.length > 0) {
          const rows = sc.map((item: any) => ({
            series: String(item.series || "").toUpperCase(),
            ticket_start: item.ticket_start !== undefined && item.ticket_start !== null ? item.ticket_start : "",
            ticket_end: item.ticket_end !== undefined && item.ticket_end !== null ? item.ticket_end : "",
          }));
          setSeriesRows(rows);
        } else if (s.start_series && s.end_series) {
          const srs = seriesBetween(s.start_series, s.end_series);
          setSeriesRows(srs.map((ser) => ({ series: ser, ticket_start: "", ticket_end: "" })));
        }

      } catch {
        toast.error(t("fetch_failed"));
        navigate("/schemes");
      } finally {
        setFetching(false);
      }
    };
    fetchScheme();
  }, [id, navigate, t]);

  // ── handlers ─────────────────────────────────────────────────────────────────
  const handleBasic = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    setErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleThumb = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setThumbFile(file);
    if (file) setThumbPreview(URL.createObjectURL(file));
  };

  const addGift = () => setGifts((p) => [...p, { name: "", quantity: "" }]);
  const removeGift = (i: number) => setGifts((p) => p.filter((_, idx) => idx !== i));
  const updateGift = (i: number, key: keyof GiftItem, val: string) =>
    setGifts((p) => p.map((g, idx) => (idx === i ? { ...g, [key]: val } : g)));

  // ── tab navigation ────────────────────────────────────────────────────────────
  const goToSeries = () => {
    const e: Record<string, string> = {};
    if (!form.scheme_name.trim()) e.scheme_name = "Scheme name is required";
    if (!form.total_draws || Number(form.total_draws) < 1) e.total_draws = "Min 1 draw required";
    if (!form.ticket_price || Number(form.ticket_price) < 0) e.ticket_price = "Required";
    if (form.commission && Number(form.commission) < 0) e.commission = "Invalid";
    if (!form.draw_location.trim()) e.draw_location = "Required";
    if (!form.start_series.trim()) e.start_series = "Required";
    if (!form.end_series.trim()) e.end_series = "Required";
    if (form.start_series && form.end_series && form.start_series.toUpperCase() > form.end_series.toUpperCase())
      e.end_series = "End must be ≥ Start";
    if (Object.keys(e).length) { setErrors(e); return; }

    const srs = seriesBetween(form.start_series, form.end_series);
    
    // Map existing rows securely using uppercase keys to prevent mismatches
    setSeriesRows((prev) => {
      const map = Object.fromEntries(prev.map((r) => [(r.series || "").toUpperCase(), r]));
      return srs.map((s) => ({
        series: s,
        ticket_start: map[s]?.ticket_start !== undefined ? map[s].ticket_start : "",
        ticket_end: map[s]?.ticket_end !== undefined ? map[s].ticket_end : "",
      }));
    });
    
    setErrors({});
    setActiveTab("series");
  };

  // ── bulk fills ────────────────────────────────────────────────────────────────
  const applyBulkSeries = () => {
    setSeriesRows((p) =>
      p.map((r) => ({
        ...r,
        ticket_start: bulkStart ? Number(bulkStart) : r.ticket_start,
        ticket_end: bulkEnd ? Number(bulkEnd) : r.ticket_end,
      }))
    );
  };

  // ── computed ──────────────────────────────────────────────────────────────────
  const totalTickets = seriesRows.reduce((sum, r) => {
    if (r.ticket_start !== "" && r.ticket_end !== "" && Number(r.ticket_end) >= Number(r.ticket_start))
      return sum + (Number(r.ticket_end) - Number(r.ticket_start) + 1);
    return sum;
  }, 0);

  const seriesComplete = seriesRows.filter(
    (r) => r.ticket_start !== "" && r.ticket_end !== "" && Number(r.ticket_end) >= Number(r.ticket_start)
  ).length;

  // ── submit ────────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const e: Record<string, string> = {};
    seriesRows.forEach((r, i) => {
      if (r.ticket_start === "" || Number(r.ticket_start) < 1)
        e[`series_start_${i}`] = "Required";
      if (r.ticket_end === "" || Number(r.ticket_end) < 1)
        e[`series_end_${i}`] = "Required";
      if (r.ticket_start !== "" && r.ticket_end !== "" && Number(r.ticket_end) < Number(r.ticket_start))
        e[`series_end_${i}`] = "End must be ≥ Start";
    });
    if (Object.keys(e).length) { setErrors(e); return; }

    setLoading(true);
    try {
      const series_config = seriesRows.map((r) => ({
        series: r.series,
        ticket_start: Number(r.ticket_start),
        ticket_end: Number(r.ticket_end),
        ticket_limit: Number(r.ticket_end) - Number(r.ticket_start) + 1,
      }));

      const fd = new FormData();
      fd.append("scheme_name", form.scheme_name);
      fd.append("total_draws", form.total_draws);
      fd.append("ticket_price", form.ticket_price);
      fd.append("commission", form.commission);
      fd.append("management_commission", form.management_commission);
      fd.append("field_master_commission", form.field_master_commission);
      fd.append("agent_commission", form.agent_commission);
      fd.append("sub_agent_commission", form.sub_agent_commission);
      fd.append("draw_location", form.draw_location);
      fd.append("start_series", form.start_series.toUpperCase());
      fd.append("end_series", form.end_series.toUpperCase());
      fd.append("is_active", form.is_active ? "1" : "0");
      fd.append("series_config", JSON.stringify(series_config));
      fd.append("ticket_limit", String(totalTickets));
      fd.append("_method", "PUT");

      const validGifts = gifts.filter((g) => g.name.trim());
      if (validGifts.length) fd.append("gifts", JSON.stringify(validGifts));
      if (thumbFile) fd.append("thumbnail", thumbFile);

      await api.create(`/api/admin/schemes/${id}`, fd);

      toast.success(t("scheme_updated"));
      setTimeout(() => navigate("/schemes"), 1500);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? err?.message ?? "Something went wrong";
      setErrors({ submit: msg });
    } finally {
      setLoading(false);
    }
  };

  // ── styles ────────────────────────────────────────────────────────────────────
  const getTabStyle = (tab: Tab): React.CSSProperties => {
    const isDone = tab === "basic" && activeTab !== "basic";
    return {
      background: "transparent",
      border: "none",
      padding: "12px 28px",
      fontWeight: activeTab === tab ? 700 : 500,
      fontSize: "0.88rem",
      color: activeTab === tab ? "#1d4ed8" : isDone ? "#16a34a" : "var(--bs-secondary-color)",
      borderBottom: activeTab === tab ? "2px solid #1d4ed8" : "2px solid transparent",
      marginBottom: "-2px",
      cursor: "pointer",
      letterSpacing: "0.01em",
      transition: "all 0.15s",
      whiteSpace: "nowrap" as const,
    };
  };

  const seriesBadge: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 36,
    borderRadius: 8,
    background: "linear-gradient(135deg, #1d4ed8, #3b82f6)",
    color: "#fff",
    fontWeight: 800,
    fontSize: "1rem",
    boxShadow: "0 2px 6px rgba(59,130,246,0.35)",
  };

  const thStyle: React.CSSProperties = {
    padding: "11px 16px",
    fontSize: "0.72rem",
    fontWeight: 700,
    letterSpacing: "0.09em",
    textAlign: "left" as const,
    borderBottom: "2px solid var(--bs-border-color)",
  };

  const tdStyle: React.CSSProperties = {
    padding: "9px 16px",
    verticalAlign: "middle",
  };

  if (fetching) {
    return (
      <div className="page-content d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        <Spinner color="primary" />
      </div>
    );
  }

  // ── render ────────────────────────────────────────────────────────────────────
  return (
    <div className="page-content">
      <Container fluid>
        <Row className="justify-content-center">
          <Col lg={12}>

            <div className="mb-3">
              <h4 style={{ fontWeight: 700, marginBottom: 2 }}>Edit Scheme</h4>
              <p className="text-muted" style={{ fontSize: "0.85rem", margin: 0 }}>
                Update basic info → adjust per-series ticket number ranges
              </p>
            </div>

            {/* Tab bar */}
            <div
              style={{
                display: "flex",
                borderBottom: "2px solid var(--bs-border-color)",
                backgroundColor: "var(--bs-card-bg)",
                borderRadius: "12px 12px 0 0",
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                overflow: "hidden",
              }}
            >
              {(["basic", "series"] as Tab[]).map((tab) => {
                const labels: Record<Tab, string> = {
                  basic: "① Basic Info",
                  series: "② Series & Ticket Ranges",
                };
                const isDone = tab === "basic" && activeTab !== "basic";
                return (
                  <button key={tab} style={getTabStyle(tab)}
                    onClick={() => {
                      if (tab === "basic") setActiveTab("basic");
                      if (tab === "series") goToSeries();
                    }}
                  >
                    {isDone ? "✓ " : ""}{labels[tab]}
                    {tab === "series" && activeTab === "series" && seriesRows.length > 0 && (
                      <span style={{ marginLeft: 8, background: "rgba(29, 78, 216, 0.1)", color: "#1d4ed8", fontSize: "0.7rem", fontWeight: 700, padding: "1px 7px", borderRadius: 99 }}>
                        {seriesComplete}/{seriesRows.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <Card style={{ borderRadius: "0 0 12px 12px", boxShadow: "0 2px 12px rgba(0,0,0,0.08)", border: "1px solid var(--bs-border-color)", borderTop: "none" }}>
              <CardBody className="p-4">

                {/* ══════════ TAB 1: BASIC INFO ══════════ */}
                {activeTab === "basic" && (
                  <Form>
                    <Row className="g-3">
                      <Col md={6}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>SCHEME NAME <span className="text-danger">*</span></Label>
                          <Input name="scheme_name" value={form.scheme_name} onChange={handleBasic} invalid={!!errors.scheme_name} placeholder="e.g. Gold Mega Offer 2026" style={{ borderRadius: 8 }} />
                          <FormFeedback>{errors.scheme_name}</FormFeedback>
                        </FormGroup>
                      </Col>
                      <Col md={2}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>TOTAL DRAWS <span className="text-danger">*</span></Label>
                          <Input type="number" name="total_draws" value={form.total_draws} onChange={handleBasic} invalid={!!errors.total_draws} min={1} placeholder="12" style={{ borderRadius: 8 }} />
                          <FormFeedback>{errors.total_draws}</FormFeedback>
                        </FormGroup>
                      </Col>
                      <Col md={2}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>TICKET PRICE (₹) <span className="text-danger">*</span></Label>
                          <Input type="number" name="ticket_price" value={form.ticket_price} onChange={handleBasic} invalid={!!errors.ticket_price} min={0} placeholder="500" style={{ borderRadius: 8 }} />
                          <FormFeedback>{errors.ticket_price}</FormFeedback>
                        </FormGroup>
                      </Col>
                      {/* <Col md={2}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>COMMISSION (₹)</Label>
                          <Input type="number" name="commission" value={form.commission} onChange={handleBasic} invalid={!!errors.commission} min={0} placeholder="e.g. 50" style={{ borderRadius: 8 }} />
                          <FormFeedback>{errors.commission}</FormFeedback>
                        </FormGroup>
                      </Col> */}
                    </Row>
                    <Row className="g-3 mt-1">
                      <Col md={3}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>MGT. COMMISSION (₹)</Label>
                          <Input type="number" name="management_commission" value={form.management_commission} onChange={handleBasic} invalid={!!errors.management_commission} min={0} placeholder="e.g. 100" style={{ borderRadius: 8 }} />
                        </FormGroup>
                      </Col>
                      <Col md={3}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>FM COMMISSION (₹)</Label>
                          <Input type="number" name="field_master_commission" value={form.field_master_commission} onChange={handleBasic} invalid={!!errors.field_master_commission} min={0} placeholder="e.g. 120" style={{ borderRadius: 8 }} />
                        </FormGroup>
                      </Col>
                      <Col md={3}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>MAIN AGENT COMM. (₹)</Label>
                          <Input type="number" name="agent_commission" value={form.agent_commission} onChange={handleBasic} invalid={!!errors.agent_commission} min={0} placeholder="e.g. 150" style={{ borderRadius: 8 }} />
                        </FormGroup>
                      </Col>
                      <Col md={3}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>SUB AGENT COMM. (₹)</Label>
                          <Input type="number" name="sub_agent_commission" value={form.sub_agent_commission} onChange={handleBasic} invalid={!!errors.sub_agent_commission} min={0} placeholder="e.g. 200" style={{ borderRadius: 8 }} />
                        </FormGroup>
                      </Col>
                    </Row>
                    <Row className="g-3 mt-1">
                      <Col md={4}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>DRAW LOCATION <span className="text-danger">*</span></Label>
                          <Input name="draw_location" value={form.draw_location} onChange={handleBasic} invalid={!!errors.draw_location} placeholder="e.g. Ahmedabad" style={{ borderRadius: 8 }} />
                          <FormFeedback>{errors.draw_location}</FormFeedback>
                        </FormGroup>
                      </Col>

                      {/* Series start/end */}
                      <Col md={4}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>START SERIES <span className="text-danger">*</span></Label>
                          <Input
                            name="start_series"
                            value={form.start_series}
                            onChange={(e) => {
                              const v = e.target.value.toUpperCase().slice(0, 1);
                              setForm((p) => ({ ...p, start_series: v }));
                              setErrors((p) => ({ ...p, start_series: "" }));
                            }}
                            invalid={!!errors.start_series}
                            placeholder="A"
                            maxLength={1}
                            style={{ borderRadius: 8, textTransform: "uppercase", fontWeight: 800, fontSize: "1.2rem", textAlign: "center" }}
                          />
                          <FormFeedback>{errors.start_series}</FormFeedback>
                        </FormGroup>
                      </Col>
                      <Col md={4}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>END SERIES <span className="text-danger">*</span></Label>
                          <Input
                            name="end_series"
                            value={form.end_series}
                            onChange={(e) => {
                              const v = e.target.value.toUpperCase().slice(0, 1);
                              setForm((p) => ({ ...p, end_series: v }));
                              setErrors((p) => ({ ...p, end_series: "" }));
                            }}
                            invalid={!!errors.end_series}
                            placeholder="N"
                            maxLength={1}
                            style={{ borderRadius: 8, textTransform: "uppercase", fontWeight: 800, fontSize: "1.2rem", textAlign: "center" }}
                          />
                          <FormFeedback>{errors.end_series}</FormFeedback>
                        </FormGroup>
                      </Col>

                      {/* Preview pill */}
                      {form.start_series && form.end_series && !errors.end_series && seriesBetween(form.start_series, form.end_series).length > 0 && (
                        <Col md={4} className="d-flex align-items-end">
                          <div style={{ background: "rgba(29, 78, 216, 0.1)", border: "1px solid rgba(29, 78, 216, 0.2)", borderRadius: 8, padding: "8px 14px", fontSize: "0.8rem", color: "#3b82f6", fontWeight: 600, width: "100%" }}>
                            📋 {seriesBetween(form.start_series, form.end_series).length} series: {seriesBetween(form.start_series, form.end_series).join(" · ")}
                          </div>
                        </Col>
                      )}

                      <Col md={4}>
                        <FormGroup className="mb-0">
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em" }}>THUMBNAIL</Label>
                          <Input type="file" accept="image/jpeg,image/png,image/webp" innerRef={thumbRef} onChange={handleThumb} style={{ borderRadius: 8 }} />
                          {thumbPreview && <img src={thumbPreview} alt="preview" style={{ marginTop: 8, maxHeight: 70, borderRadius: 6, border: "1px solid var(--bs-border-color)" }} />}
                        </FormGroup>
                      </Col>
                      <Col md={2} className="d-flex align-items-center">
                        <FormGroup check className="mt-3 mb-0">
                          <Input type="checkbox" id="is_active" name="is_active" checked={form.is_active} onChange={handleBasic} />
                          <Label check for="is_active" style={{ fontWeight: 600 }}>Active</Label>
                        </FormGroup>
                      </Col>

                      {/* Gifts */}
                      <Col md={12}>
                        <div style={{ borderTop: "1px solid var(--bs-border-color)", paddingTop: 18, marginTop: 4 }}>
                          <Label className="text-muted" style={{ fontWeight: 600, fontSize: "0.78rem", letterSpacing: "0.07em", marginBottom: 10, display: "block" }}>GIFTS (OPTIONAL)</Label>
                          {gifts.map((g, i) => (
                            <Row key={i} className="mb-2 g-2 align-items-center">
                              <Col md={5}>
                                <Input placeholder="Gift name" value={g.name} onChange={(e) => updateGift(i, "name", e.target.value)} style={{ borderRadius: 8 }} />
                              </Col>
                              <Col md={2}>
                                <Input type="number" placeholder="Qty" value={g.quantity} onChange={(e) => updateGift(i, "quantity", e.target.value)} min={1} style={{ borderRadius: 8 }} />
                              </Col>
                              <Col md={2}>
                                <Button color="danger" outline size="sm" onClick={() => removeGift(i)} disabled={gifts.length === 1} style={{ borderRadius: 8 }}>Remove</Button>
                              </Col>
                            </Row>
                          ))}
                          <Button color="secondary" outline size="sm" onClick={addGift} style={{ borderRadius: 8, marginTop: 4 }}>+ Add Gift</Button>
                        </div>
                      </Col>
                    </Row>

                    <div className="mt-4 d-flex justify-content-end">
                      <Button color="primary" onClick={goToSeries} style={{ borderRadius: 8, padding: "9px 28px", fontWeight: 600 }}>
                        Next: Series & Ticket Ranges →
                      </Button>
                    </div>
                  </Form>
                )}

                {/* ══════════ TAB 2: SERIES MATRIX ══════════ */}
                {activeTab === "series" && (
                  <>
                    <div className="d-flex align-items-start justify-content-between flex-wrap gap-3 mb-3">
                      <div>
                        <h5 style={{ fontWeight: 700, marginBottom: 4 }}>Series Ticket Ranges</h5>
                        <p className="text-muted" style={{ fontSize: "0.83rem", margin: 0 }}>
                          Set start &amp; end ticket number for each series.
                          e.g. <strong>A → 1 to 5000</strong>, <strong>N → 1 to 4000</strong>
                        </p>
                      </div>

                      {/* Bulk fill */}
                      <div className="bg-light border" style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 10, padding: "8px 14px" }}>
                        <span className="text-muted" style={{ fontSize: "0.75rem", fontWeight: 600, whiteSpace: "nowrap" }}>Fill all:</span>
                        <Input type="number" placeholder="Start #" value={bulkStart} onChange={(e) => setBulkStart(e.target.value)} style={{ width: 80, borderRadius: 7, fontSize: "0.83rem" }} min={1} />
                        <span className="text-muted" style={{ fontWeight: 700 }}>→</span>
                        <Input type="number" placeholder="End #" value={bulkEnd} onChange={(e) => setBulkEnd(e.target.value)} style={{ width: 90, borderRadius: 7, fontSize: "0.83rem" }} min={1} />
                        <Button color="primary" size="sm" outline onClick={applyBulkSeries} style={{ borderRadius: 7, whiteSpace: "nowrap" }}>Apply All</Button>
                      </div>
                    </div>

                    {/* Summary bar */}
                    {totalTickets > 0 && (
                      <div style={{ display: "flex", gap: 28, flexWrap: "wrap", background: "rgba(29, 78, 216, 0.05)", border: "1px solid rgba(29, 78, 216, 0.2)", borderRadius: 10, padding: "12px 20px", marginBottom: 16, fontSize: "0.83rem" }}>
                        <div><span className="text-muted">Range: </span><strong style={{ color: "#3b82f6" }}>{form.start_series.toUpperCase()} → {form.end_series.toUpperCase()}</strong></div>
                        <div><span className="text-muted">Series: </span><strong style={{ color: "#3b82f6" }}>{seriesRows.length}</strong></div>
                        <div><span className="text-muted">Configured: </span><strong style={{ color: "#16a34a" }}>{seriesComplete}/{seriesRows.length}</strong></div>
                        <div><span className="text-muted">Total Tickets: </span><strong style={{ color: "#3b82f6", fontSize: "0.95rem" }}>{totalTickets.toLocaleString()}</strong></div>
                      </div>
                    )}

                    {errors.submit && (
                      <div className="mb-3" style={{ background: "rgba(220, 38, 38, 0.1)", border: "1px solid rgba(220, 38, 38, 0.3)", borderRadius: 8, padding: "10px 16px", color: "#ef4444", fontSize: "0.85rem" }}>
                        ⚠ {errors.submit}
                      </div>
                    )}

                    {/* Series table */}
                    <div style={{ border: "1px solid var(--bs-border-color)", borderRadius: 10, overflow: "hidden", maxHeight: 460, overflowY: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead className="bg-light text-muted">
                          <tr>
                            <th style={{ ...thStyle, width: 80 }}>SERIES</th>
                            <th style={thStyle}>TICKET START #</th>
                            <th style={thStyle}>TICKET END #</th>
                            <th style={{ ...thStyle, textAlign: "center", width: 140 }}>COUNT</th>
                            <th style={{ ...thStyle, textAlign: "center", width: 70 }}>OK</th>
                          </tr>
                        </thead>
                        <tbody>
                          {seriesRows.map((row, i) => {
                            const count =
                              row.ticket_start !== "" && row.ticket_end !== "" &&
                              Number(row.ticket_end) >= Number(row.ticket_start)
                                ? Number(row.ticket_end) - Number(row.ticket_start) + 1
                                : null;
                            const isComplete = count !== null;
                            const hasError = !!errors[`series_start_${i}`] || !!errors[`series_end_${i}`];

                            return (
                              <tr key={row.series} style={{ borderBottom: "1px solid var(--bs-border-color)", background: hasError ? "rgba(220, 38, 38, 0.1)" : isComplete ? "rgba(22, 163, 74, 0.05)" : "transparent", transition: "background 0.15s" }}>
                                <td style={tdStyle}>
                                  <div style={seriesBadge}>{row.series}</div>
                                </td>
                                <td style={tdStyle}>
                                  <Input
                                    type="number"
                                    value={row.ticket_start}
                                    invalid={!!errors[`series_start_${i}`]}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setSeriesRows((p) => p.map((r, idx) => idx === i ? { ...r, ticket_start: v === "" ? "" : Number(v) } : r));
                                      setErrors((p) => ({ ...p, [`series_start_${i}`]: "" }));
                                    }}
                                    min={1}
                                    placeholder="1"
                                    style={{ maxWidth: 140, borderRadius: 7 }}
                                  />
                                  {errors[`series_start_${i}`] && <div style={{ color: "#ef4444", fontSize: "0.72rem", marginTop: 2 }}>{errors[`series_start_${i}`]}</div>}
                                </td>
                                <td style={tdStyle}>
                                  <Input
                                    type="number"
                                    value={row.ticket_end}
                                    invalid={!!errors[`series_end_${i}`]}
                                    onChange={(e) => {
                                      const v = e.target.value;
                                      setSeriesRows((p) => p.map((r, idx) => idx === i ? { ...r, ticket_end: v === "" ? "" : Number(v) } : r));
                                      setErrors((p) => ({ ...p, [`series_end_${i}`]: "" }));
                                    }}
                                    min={1}
                                    placeholder="5000"
                                    style={{ maxWidth: 140, borderRadius: 7 }}
                                  />
                                  {errors[`series_end_${i}`] && <div style={{ color: "#ef4444", fontSize: "0.72rem", marginTop: 2 }}>{errors[`series_end_${i}`]}</div>}
                                </td>
                                <td style={{ ...tdStyle, textAlign: "center" }}>
                                  {count !== null ? (
                                    <span style={{ display: "inline-block", background: "rgba(22, 163, 74, 0.15)", color: "#22c55e", fontWeight: 700, fontSize: "0.8rem", padding: "3px 12px", borderRadius: 99 }}>
                                      {count.toLocaleString()} tickets
                                    </span>
                                  ) : (
                                    <span className="text-muted" style={{ fontSize: "0.8rem" }}>—</span>
                                  )}
                                </td>
                                <td style={{ ...tdStyle, textAlign: "center" }}>
                                  {isComplete
                                    ? <span style={{ color: "#22c55e", fontSize: "1.25rem" }}>✓</span>
                                    : <span className="text-muted">⏳</span>
                                  }
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        {totalTickets > 0 && (
                          <tfoot className="bg-light">
                            <tr style={{ borderTop: "2px solid var(--bs-border-color)" }}>
                              <td colSpan={3} style={{ ...tdStyle, fontWeight: 700, fontSize: "0.85rem" }}>Total</td>
                              <td style={{ ...tdStyle, textAlign: "center" }}>
                                <strong style={{ color: "#3b82f6", fontSize: "0.95rem" }}>{totalTickets.toLocaleString()} tickets</strong>
                              </td>
                              <td />
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>

                    <div className="mt-4 d-flex justify-content-between align-items-center">
                      <Button color="secondary" outline onClick={() => setActiveTab("basic")} style={{ borderRadius: 8, padding: "9px 22px" }}>← Back</Button>

                      {/* Summary */}
                      <div style={{ textAlign: "center", flex: 1, padding: "0 16px" }}>
                        <small className="text-muted" style={{ fontSize: "0.78rem" }}>
                          <strong>{form.scheme_name || "Scheme"}</strong>
                          {" · "}{seriesRows.length} series
                          {" · "}{totalTickets.toLocaleString()} tickets
                        </small>
                      </div>

                      <Button
                        type="button"
                        color="success"
                        onClick={handleSubmit}
                        disabled={loading || seriesComplete < seriesRows.length}
                        style={{ borderRadius: 8, padding: "9px 28px", fontWeight: 700, minWidth: 160, opacity: seriesComplete < seriesRows.length ? 0.55 : 1 }}
                      >
                        {loading ? <><Spinner size="sm" className="me-2" />Updating...</> : "✓ Update Scheme"}
                      </Button>
                    </div>
                  </>
                )}

              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default SchemeEdit;
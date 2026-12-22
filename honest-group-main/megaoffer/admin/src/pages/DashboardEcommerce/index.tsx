// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React, { useEffect, useState, useRef } from "react";
import { Container, Row, Col, Modal, ModalHeader, ModalBody, FormGroup, Label, Input, Button, Spinner, Table, Badge } from "reactstrap";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { APIClient, getRoleId } from "../../helpers/api_helper";
import CountUp from "react-countup";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";

const api = new APIClient();
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ─── Skeleton box ─────────────────────────── */
const Skel = ({ w = "100%", h = 16, r = 8 }: { w?: any; h?: number; r?: number }) => (
  <div className="hg-skel" style={{ width: w, height: h, borderRadius: r }} />
);

/* ─── Custom bar tooltip ────────────────────── */
const BarTip = ({ active, payload, label }: any) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  return (
    <div className="hg-tip">
      <div className="hg-tip-label">{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="hg-tip-row" style={{ color: p.color }}>
          <span className="hg-tip-dot" style={{ background: p.color }} />
          {t(p.name)}: <b>₹{Number(p.value).toLocaleString("en-IN")}</b>
        </div>
      ))}
    </div>
  );
};

/* ─── Custom pie tooltip ────────────────────── */
const PieTip = ({ active, payload }: any) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="hg-tip">
      <div className="hg-tip-row" style={{ color: p.payload.fill }}>
        <span className="hg-tip-dot" style={{ background: p.payload.fill }} />
        {t(p.name)}: <b>{Number(p.value).toLocaleString("en-IN")}</b>
      </div>
    </div>
  );
};

/* ─── Animated ring ─────────────────────────── */
const Ring = ({ pct, color, size = 90 }: { pct: number; color: string; size?: number }) => {
  const r = size / 2 - 10;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth={10} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={10}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1.2s cubic-bezier(.22,1,.36,1)", filter: `drop-shadow(0 0 6px ${color}66)` }}
      />
    </svg>
  );
};

/* ─── 3D Tilt wrapper for stat cards ────────── */
const Tilt: React.FC<{ children: React.ReactNode; glow: string; gradient: string; index: number }> = ({
  children, glow, gradient, index,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px) scale(1.02)`;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0) scale(1)";
  };

  return (
    <div
      ref={ref}
      className="hg-stat"
      style={{ background: gradient, boxShadow: `0 8px 28px ${glow}`, animationDelay: `${index * 0.07}s` }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="hg-stat-shine" />
      {children}
    </div>
  );
};

/* ─── ₹ Rain Canvas (pure rAF, no deps) ────── */
const RupeeRain: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const hero = canvas.parentElement;
    if (!hero) return;

    const resize = () => {
      canvas.width = hero.offsetWidth;
      canvas.height = hero.offsetHeight;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(hero);

    const COUNT = 20;
    type Drop = {
      x: number; y: number; size: number; speed: number;
      alpha: number; drift: number; rot: number; angle: number; delay: number;
    };

    const drops: Drop[] = Array.from({ length: COUNT }, () => ({
      x: Math.random() * hero.offsetWidth,
      y: Math.random() * hero.offsetHeight - hero.offsetHeight,
      size: Math.random() < 0.5
        ? 10 + Math.random() * 6   // small: 10-16px
        : 18 + Math.random() * 10, // large: 18-28px
      speed: 0.28 + Math.random() * 0.45, // very slow fall
      alpha: 0.45 + Math.random() * 0.45, // INCREASED ALPHA FOR DARKER ICONS
      drift: (Math.random() - 0.5) * 0.15,
      rot: (Math.random() - 0.5) * 0.010,
      angle: Math.random() * Math.PI * 2,
      delay: Math.random() * 10, // stagger start
    }));

    let raf: number;
    let last = 0;

    const draw = (ts: number) => {
      const dt = Math.min(ts - last, 50);
      last = ts;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      drops.forEach((d) => {
        if (d.delay > 0) { d.delay -= dt / 1000; return; }
        d.y += d.speed * (dt / 16);
        d.x += d.drift;
        d.angle += d.rot;

        if (d.y > canvas.height + 40) {
          d.y = -40;
          d.x = Math.random() * canvas.width;
          d.delay = Math.random() * 4;
        }

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.angle);
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = "#8B6508"; // DARK GOLD COLOR
        ctx.font = `bold ${d.size}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("₹", 0, 0);
        ctx.restore();
      });

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame((ts) => { last = ts; draw(ts); });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
};

const DashboardEcommerce: React.FC = () => {
  const { t } = useTranslation();
  document.title = "Admin / Dashboard";
  const navigate = useNavigate();

  // ── ROLE CHECK ──
  const roleId = getRoleId();
  const isAdmin = roleId === 1;
  const isFieldMaster = roleId === 4;
  const isMainAgent = roleId === 5;
  const isSubAgent = roleId === 6;

  const selectUser = createSelector(
    (state: any) => state.Profile,
    (profile) => profile?.user,
  );
  const reduxUser = useSelector(selectUser);
  const sessionUserRaw = sessionStorage.getItem("authUser");
  const sessionUser = sessionUserRaw ? JSON.parse(sessionUserRaw)?.user : null;
  const user = reduxUser || sessionUser;
  const adminName = user?.name || user?.email || "Admin";
  const hour = new Date().getHours();

  let greetingKey = "good_morning";
  let greetEmoji = "🌤️";
  if (hour < 12) { greetingKey = "good_morning"; greetEmoji = "🌤️"; }
  else if (hour < 17) { greetingKey = "good_afternoon"; greetEmoji = "☀️"; }
  else { greetingKey = "good_evening"; greetEmoji = "🌙"; }

  /* ── State ── */
  const [fieldMasterCount, setFieldMasterCount] = useState(0);
  const [agentCount, setAgentCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [activeTickets, setActiveTickets] = useState(0);
  const [totalCollection, setTotalCollection] = useState(0);
  const [pendingDues, setPendingDues] = useState(0);
  const [ledgerCollection, setLedgerCollection] = useState(0);
  const [depositCollection, setDepositCollection] = useState(0);
  const [dashboardDate, setDashboardDate] = useState("");
  const [activeSchemes, setActiveSchemes] = useState(0);

  // Custom Subscription Ledger Modal State
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subSchemes, setSubSchemes] = useState<any[]>([]);
  const [subForm, setSubForm] = useState({ schemeId: "", drawNumber: "", agentCode: "", mobile: "" });
  const [subLoading, setSubLoading] = useState(false);
  const [subError, setSubError] = useState("");
  const [subResults, setSubResults] = useState<any[] | null>(null);

  useEffect(() => {
    if (subModalOpen && subSchemes.length === 0) {
      api.get("/api/admin/schemes").then((res: any) => {
        let list = res?.data?.data ?? res?.data ?? [];
        list = list.filter((s: any) => String(s.is_active) === "1" || s.is_active === true);
        setSubSchemes(list);
        if (list.length > 0) {
            setSubForm(prev => ({ ...prev, schemeId: list[0].id }));
        }
      }).catch(console.error);
    }
  }, [subModalOpen]);

  const handleSubModalSubmit = async () => {
      setSubError("");
      setSubResults(null);
      if (!subForm.schemeId) { setSubError("Scheme is required"); return; }
      if (!subForm.agentCode && !subForm.mobile) { setSubError("Please enter Sub Agent Code or Mobile Number"); return; }
      
      setSubLoading(true);
      try {
          const params: any = { scheme_id: subForm.schemeId };
          if (subForm.drawNumber) params.draw = subForm.drawNumber;
          
          const res: any = await api.get("/api/admin/subscriptions/search", params);
          let d: any[] = [];
          if (Array.isArray(res)) d = res;
          else if (Array.isArray(res?.data)) d = res.data;
          else if (Array.isArray(res?.data?.data)) d = res.data.data;
          
          if (subForm.agentCode) {
              d = d.filter(r => r.sub_agent_code?.toLowerCase().includes(subForm.agentCode.toLowerCase()));
          }
          if (subForm.mobile) {
              d = d.filter(r => r.phone?.includes(subForm.mobile));
          }
          
          if (d.length === 0) {
              setSubError("No matching Sub Agent found.");
          } else {
              setSubResults(d);
          }
      } catch (err) {
          setSubError("Error fetching data.");
      } finally {
          setSubLoading(false);
      }
  };

  const [winnerCount, setWinnerCount] = useState(0);
  const [oldMgmtCount, setOldMgmtCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(true);
  
  // PWA Install Prompt State
  const handleInstallClick = () => {
    const promptEvent = (window as any).pwaDeferredPrompt;
    if (promptEvent) {
      promptEvent.prompt();
      promptEvent.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === "accepted") {
          console.log("User accepted the install prompt");
        }
        (window as any).pwaDeferredPrompt = null;
      });
    } else {
      toast.info("App is already installed, or your browser does not support this feature. Try using the browser menu (Add to Home screen).", { autoClose: 5000 });
    }
  };
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<any[]>([]);
  const [recentLoading, setRecentLoading] = useState(true);
  const [activePie, setActivePie] = useState<number | null>(null);

  const [financeScheme, setFinanceScheme] = useState("all");
  const [schemesList, setSchemesList] = useState<any[]>([]);

  const buildFallbackMonths = () => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { month: MONTHS[d.getMonth()], collection: 0, dues: 0, sortKey: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` };
    });
  };

  /* ── Fetch ── */
  useEffect(() => {
    const safeCount = (r: any) => {
      if (!r) return 0;
      if (typeof r === "number") return r;
      if (typeof r?.data === "number") return r.data;
      const t = r?.data?.total ?? r?.total ?? r?.data?.count ?? r?.count;
      if (t !== undefined && t !== null) return Number(t);
      const arr = r?.data?.data?.data || r?.data?.data || r?.data || r;
      if (Array.isArray(arr)) return arr.length;
      if (typeof arr === "object" && arr !== null) return Object.keys(arr).length;
      return 0;
    };

    // 1. Fetch Standard Counts (NO REPORTS ENDPOINTS HERE)
    Promise.allSettled([
      api.get("/api/admin/field-masters").then((r: any) => setFieldMasterCount(safeCount(r))),
      api.get("/api/admin/agents").then((r: any) => setAgentCount(safeCount(r))),
      api.get("/api/admin/customers?per_page=1").then((r: any) => setCustomerCount(safeCount(r))),
      api.get("/api/admin/tickets/active").then((r: any) => setActiveTickets(safeCount(r))),
      api.get("/api/admin/schemes?status=active").then((r: any) => setActiveSchemes(safeCount(r))),
      api.get("/api/admin/winners/count").then((r: any) => setWinnerCount(safeCount(r))),
      api.get("/api/admin/managements/old-count?days=60").then((r: any) => setOldMgmtCount(safeCount(r))).catch(() => { }),
    ]).finally(() => setLoading(false));

    // 2. 🔥 DYNAMICALLY FETCH SUBSCRIPTIONS MOVED TO SEPARATE USE EFFECT 🔥

    // 3. Fetch Recent Customers
    api.get("/api/admin/customers?per_page=6&sort=latest")
      .then((r: any) => {
        let d = r?.data?.data?.data || r?.data?.data || r?.data || [];
        if (!Array.isArray(d) && typeof d === "object" && d !== null) d = Object.values(d);
        setRecentCustomers(Array.isArray(d) ? d.slice(0, 6) : []);
      })
      .catch(() => { })
      .finally(() => setRecentLoading(false));
  }, []);

  useEffect(() => {
    setChartLoading(true);
    const dateParam = dashboardDate ? `date=${dashboardDate}` : "";
    const schemeParam = financeScheme !== "all" ? `scheme_id=${financeScheme}` : "";
    const params = [schemeParam, dateParam].filter(Boolean).join("&");
    const query = params ? `?${params}` : "";

    api.get(`/api/admin/dashboard/stats${query}`)
      .then((r: any) => {
        const d = r?.data || r;
        setTotalCollection(d.total_collection || 0);
        setPendingDues(d.pending_dues || 0);
        setMonthlyData(d.monthly || buildFallbackMonths());
        if (d.schemes && schemesList.length === 0) {
          setSchemesList(d.schemes);
        }
      })
      .catch(() => {
        setMonthlyData(buildFallbackMonths());
      })
      .finally(() => setChartLoading(false));

    // Fetch ledger/deposit collections date-wise
    const effectiveDate = dashboardDate || new Date().toLocaleDateString('en-CA'); // 'YYYY-MM-DD' local time
    const dateQuery = `?date=${effectiveDate}`;
    api.get(`/api/admin/reports/user-collection${dateQuery}`)
      .then((r: any) => {
          let result = r;
          if (r?.data?.data !== undefined) result = r.data;
          else if (r?.data !== undefined && Array.isArray(r.data)) result = r;
          else if (r?.data !== undefined) result = r.data;
          const fetchedData = result.data || [];
          
          const ledgerTotal = fetchedData.filter((row:any) => row.type === 'Ticket Marked').reduce((acc: number, row: any) => acc + Number(row.collected_amount || 0), 0);
          const depositTotal = fetchedData.filter((row:any) => row.type === 'Ledger Deposit').reduce((acc: number, row: any) => acc + Number(row.collected_amount || 0), 0);
          
          setLedgerCollection(ledgerTotal);
          setDepositCollection(depositTotal);
      })
      .catch(console.error);

  }, [financeScheme, dashboardDate]);

  /* ── Derived ── */
  const hasChart = monthlyData.some((m) => m.collection > 0 || m.dues > 0);
  const totalMoney = totalCollection + pendingDues;
  const collPct = totalMoney > 0 ? Math.round((totalCollection / totalMoney) * 100) : 0;
  const duesPct = totalMoney > 0 ? Math.round((pendingDues / totalMoney) * 100) : 0;

  const PIE_COLORS = ["#6366f1", "#10b981", "#f43f5e", "#f59e0b", "#3b82f6"];
  const pieData = [
    { name: t("nav_customers"), value: customerCount },
    { name: t("nav_main_agents"), value: agentCount },
    { name: t("nav_field_masters"), value: fieldMasterCount },
    ...(!isFieldMaster ? [{ name: "Winners", value: winnerCount }] : []),
  ].filter((d) => d.value > 0);

  const allStats = [
    { key: "fm", label: t("nav_field_masters"), value: fieldMasterCount, prefix: "", icon: "ri-building-4-line", gradient: "linear-gradient(135deg,#667eea,#764ba2)", glow: "rgba(102,126,234,0.35)", nav: "/field-masters", navLabel: t("manage_field_masters", "Manage field masters"), visibleTo: [1, 2, 3] },
    { key: "agents", label: t("nav_main_agents"), value: agentCount, prefix: "", icon: "ri-user-star-line", gradient: "linear-gradient(135deg,#3b82f6,#06b6d4)", glow: "rgba(59,130,246,0.35)", nav: "/agents", navLabel: t("manage_agents", "Manage agents"), visibleTo: [1, 2, 3, 4] },
    { key: "customers", label: t("nav_customers"), value: customerCount, prefix: "", icon: "ri-team-line", gradient: "linear-gradient(135deg,#f093fb,#f5576c)", glow: "rgba(245,87,108,0.35)", nav: "/customers", navLabel: t("view_all_customers", "View all customers"), visibleTo: [1, 2, 3, 4, 5, 6] },
    { key: "tickets", label: t("active_tickets"), value: activeTickets, prefix: "", icon: "ri-coupon-3-line", gradient: "linear-gradient(135deg,#4facfe,#00f2fe)", glow: "rgba(79,172,254,0.35)", nav: "/tickets", navLabel: t("view_all_tickets", "View all tickets"), visibleTo: [1, 2, 3, 4, 5, 6] },
    { key: "ledger_coll", isFinance: true, label: "Today લેજર કલેક્શન", value: ledgerCollection, prefix: "₹", icon: "ri-book-read-line", gradient: "linear-gradient(135deg,#6366f1,#4f46e5)", glow: "rgba(99,102,241,0.35)", nav: "/reports/user-collection", navLabel: "View User Collection", visibleTo: [1, 2, 3, 5, 6] },
    { key: "deposit_coll", isFinance: true, label: "Today ડીપોઝીટ કલેક્શન", value: depositCollection, prefix: "₹", icon: "ri-safe-line", gradient: "linear-gradient(135deg,#10b981,#059669)", glow: "rgba(16,185,129,0.35)", nav: "/reports/user-collection", navLabel: "View User Collection", visibleTo: [1, 2, 3, 5, 6] },
    { key: "today_total_coll", isFinance: true, label: "Today ટોટલ કલેક્શન", value: ledgerCollection + depositCollection, prefix: "₹", icon: "ri-money-rupee-circle-line", gradient: "linear-gradient(135deg,#e53935,#fb8c00)", glow: "rgba(229,57,53,0.35)", nav: "/subscriptions", navLabel: "View all subscriptions", visibleTo: [1, 2, 3, 5, 6] },
    { key: "winners", label: t("draw_winners"), value: winnerCount, prefix: "", icon: "ri-trophy-line", gradient: "linear-gradient(135deg,#f7971e,#ffd200)", glow: "rgba(247,151,30,0.35)", nav: "/winners", navLabel: t("view_all_winners", "View all winners"), visibleTo: [1, 2, 3, 5, 6] },
    // { key: "oldMgmt", label: "Due for Auto-Delete (60d)", value: oldMgmtCount, prefix: "", icon: "ri-timer-line", gradient: "linear-gradient(135deg,#f59e0b,#d97706)", glow: "rgba(245,158,11,0.35)", nav: "/management?trashed=1", navLabel: "View soon-to-delete", visibleTo: [1, 2, 3, 4, 5, 6] },
  ];
  const stats = allStats.filter((s) => s.visibleTo.includes(roleId));
  const allQuickActions = [
    { label: t("add_customer"), icon: "ri-user-add-line", color: "#6366f1", bg: "rgba(99,102,241,0.1)", action: () => navigate("/customers/create"), allowedRoles: [1, 2] },
    { label: t("add_agent"), icon: "ri-user-star-line", color: "#10b981", bg: "rgba(16,185,129,0.1)", action: () => navigate("/agents/create"), allowedRoles: [1, 2] },
    { label: t("nav_field_masters"), icon: "ri-building-4-line", color: "#f5576c", bg: "rgba(245,87,108,0.1)", action: () => navigate("/field-masters"), allowedRoles: [1, 2, 3] },
    { label: t("nav_main_agents"), icon: "ri-user-star-line", color: "#3b82f6", bg: "rgba(59,130,246,0.1)", action: () => navigate("/agents"), allowedRoles: [1, 2, 3, 4] },
    { label: t("nav_sub_agents"), icon: "ri-user-2-line", color: "#8b5cf6", bg: "rgba(139,92,246,0.1)", action: () => navigate("/sub-agents"), allowedRoles: [1, 2, 3, 4, 5] },
    { label: t("nav_customers"), icon: "ri-team-line", color: "#0ea5e9", bg: "rgba(14,165,233,0.1)", action: () => navigate("/customers"), allowedRoles: [1, 2, 3, 4, 5, 6] },
    { label: t("roles"), icon: "ri-shield-user-line", color: "#64748b", bg: "rgba(100,116,139,0.1)", action: () => navigate("/admins"), allowedRoles: [1] },
    { label: t("nav_subscriptions", "Subscriptions"), icon: "ri-bill-line", color: "#f97316", bg: "rgba(249,115,22,0.1)", action: () => {
        if ([1, 2, 3].includes(roleId)) {
            setSubModalOpen(true);
        } else {
            navigate("/subscriptions");
        }
    }, allowedRoles: [1, 2, 3, 5, 6] },
  ];
  const quickActions = allQuickActions.filter((a) => a.allowedRoles.includes(roleId));

  const AVATAR_COLORS = ["#6366f1", "#10b981", "#f43f5e", "#f59e0b", "#a855f7", "#3b82f6"];

  /* ─────────────────────────── RENDER ─────────────────────────── */
  return (
    <div className="page-content hg-page" style={{ paddingTop: 100, paddingBottom: 100, minHeight: "100vh" }}>
      <style>{`
        /* ══════════ BASE ══════════ */
        .hg-page { background:#f0f4f8; }
        [data-bs-theme="dark"] .hg-page { background:#070d1a; }

        @media (prefers-reduced-motion: reduce) {
          .hg-page *, .hg-page *::before, .hg-page *::after { animation-duration:.01ms !important; transition-duration:.01ms !important; }
        }

        /* ══════════ SKELETON ══════════ */
        .hg-skel {
          background:linear-gradient(90deg,rgba(148,163,184,.15) 25%,rgba(148,163,184,.28) 50%,rgba(148,163,184,.15) 75%);
          background-size:200% 100%; animation:hg-shimmer 1.3s infinite;
        }
        [data-bs-theme="dark"] .hg-skel {
          background:linear-gradient(90deg,rgba(30,41,59,.6) 25%,rgba(51,65,85,.7) 50%,rgba(30,41,59,.6) 75%);
          background-size:200% 100%;
        }
        @keyframes hg-shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

        /* ══════════ HERO ══════════ */
        .hg-hero {
          background:linear-gradient(120deg,#1a1f36 0%,#252c4a 55%,#2d3561 100%);
          border-radius:22px; 
          
          /* 👇 Boss, yahan top aur bottom padding ko 30px se 60px kar diya hai height badhane ke liye */
          padding:60px 38px; 
          
          margin-bottom:26px;
          position:relative; overflow:hidden;
          box-shadow:0 8px 40px rgba(26,31,54,0.32);
          animation:hg-hero-in .7s cubic-bezier(.22,1,.36,1) both;
        }
        @keyframes hg-hero-in { from{opacity:0;transform:translateY(-14px) scale(.99)} to{opacity:1;transform:none} }
        [data-bs-theme="dark"] .hg-hero { background:linear-gradient(120deg,#0f172a 0%,#1a2040 55%,#1e2860 100%); }

        .hg-hero .hg-orb {
          position:absolute; border-radius:50%; filter:blur(45px); opacity:.5; pointer-events:none;
          animation:hg-orb-float 9s ease-in-out infinite;
        }
        .hg-orb.o1 { width:240px; height:240px; background:#6366f1; top:-90px; right:6%; }
        .hg-orb.o2 { width:190px; height:190px; background:#0ab39c; bottom:-90px; right:30%; animation-delay:-3s; }
        .hg-orb.o3 { width:160px; height:160px; background:#ec4899; top:-50px; left:-40px; animation-delay:-6s; opacity:.35; }
        @keyframes hg-orb-float {
          0%,100% { transform:translate(0,0) scale(1); }
          33%     { transform:translate(22px,14px) scale(1.08); }
          66%     { transform:translate(-16px,-10px) scale(.94); }
        }
        .hg-hero::after {
          content:""; position:absolute; inset:0;
          background-image:radial-gradient(rgba(255,255,255,0.05) 1px,transparent 1px);
          background-size:26px 26px; pointer-events:none;
        }
        .hg-hero-inner { position:relative; z-index:1; }

        /* ── EMOJI FIX FOR GRADIENT OVERLAP ── */
        .hg-hero-name {
          margin:0 0 4px; display: flex; align-items: center; gap: 8px; font-size:23px; font-weight:800;
        }
        .hg-hero-text {
          background:linear-gradient(90deg,#fff 20%,#a5b4fc 40%,#5eead4 60%,#fff 80%);
          background-size:250% auto;
          -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent;
          animation:hg-text-shimmer 5s linear infinite;
        }
        .hg-hero-emoji {
          -webkit-text-fill-color: initial; /* Keeps original emoji color */
        }

        @keyframes hg-text-shimmer { to { background-position:250% center; } }
        .hg-hero-sub { font-size:13px; color:rgba(203,213,225,0.65); margin:0; }
        .hg-hero-pills { display:flex; gap:10px; flex-wrap:wrap; justify-content:flex-end; }
        .hg-pill {
          display:inline-flex; align-items:center; gap:6px;
          padding:9px 18px; border-radius:10px; font-size:13px; font-weight:600;
          cursor:pointer; border:1.5px solid rgba(255,255,255,0.18);
          background:rgba(255,255,255,0.1); color:#fff;
          transition:all .2s cubic-bezier(.22,1,.36,1); backdrop-filter:blur(6px);
        }
        .hg-pill:hover { background:rgba(255,255,255,0.22); transform:translateY(-2px); box-shadow:0 6px 18px rgba(0,0,0,.25); }
        .hg-pill:active { transform:translateY(0) scale(.97); }
        .hg-pill.solid { background:#fff; color:#1a1f36; border-color:transparent; }
        .hg-pill.solid:hover { background:#e8edff; }

        .hg-live {
          display:inline-flex; align-items:center; gap:6px; margin-top:8px;
          font-size:11px; font-weight:700; color:#5eead4; letter-spacing:.06em;
        }
        .hg-live-dot { width:8px; height:8px; border-radius:50%; background:#10b981; position:relative; }
        .hg-live-dot::after {
          content:""; position:absolute; inset:-4px; border-radius:50%;
          border:2px solid #10b981; animation:hg-ping 1.6s cubic-bezier(0,0,.2,1) infinite;
        }
        @keyframes hg-ping { 0%{transform:scale(.6);opacity:1} 100%{transform:scale(1.8);opacity:0} }

        /* ══════════ SECTION LABEL ══════════ */
        .hg-sec {
          font-size:10px; font-weight:800; letter-spacing:.12em; text-transform:uppercase;
          color:#94a3b8; margin:0 0 13px; display:flex; align-items:center; gap:10px;
        }
        .hg-sec::after { content:""; flex:1; height:1px; background:linear-gradient(90deg,rgba(148,163,184,.3),transparent); }

        /* ══════════ QUICK ACTIONS ══════════ */
        .hg-qa-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:10px; margin-bottom:28px; }
        .hg-qa-tile {
          background:#fff; border-radius:14px; padding:15px 10px;
          display:flex; flex-direction:column; align-items:center; gap:8px;
          cursor:pointer; border:1.5px solid #e2e8f0; text-align:center;
          box-shadow:0 1px 3px rgba(0,0,0,0.04);
          transition:all .25s cubic-bezier(.22,1,.36,1);
          animation:hg-rise .55s cubic-bezier(.22,1,.36,1) both;
          position:relative; overflow:hidden;
        }
        .hg-qa-grid .hg-qa-tile:nth-child(1){animation-delay:.02s} .hg-qa-grid .hg-qa-tile:nth-child(2){animation-delay:.06s}
        .hg-qa-grid .hg-qa-tile:nth-child(3){animation-delay:.10s} .hg-qa-grid .hg-qa-tile:nth-child(4){animation-delay:.14s}
        .hg-qa-grid .hg-qa-tile:nth-child(5){animation-delay:.18s} .hg-qa-grid .hg-qa-tile:nth-child(6){animation-delay:.22s}
        .hg-qa-grid .hg-qa-tile:nth-child(7){animation-delay:.26s} .hg-qa-grid .hg-qa-tile:nth-child(8){animation-delay:.30s}
        .hg-qa-grid .hg-qa-tile:nth-child(9){animation-delay:.34s} 
        
        .hg-qa-tile::before {
          content:""; position:absolute; top:50%; left:50%; width:0; height:0; border-radius:50%;
          background:radial-gradient(circle,rgba(99,102,241,.12),transparent 70%);
          transform:translate(-50%,-50%); transition:width .45s ease,height .45s ease;
        }
        .hg-qa-tile:hover::before { width:220px; height:220px; }
        .hg-qa-tile:hover { border-color:#c7d0e0; box-shadow:0 10px 26px rgba(0,0,0,0.12); transform:translateY(-4px); }
        .hg-qa-tile:active { transform:translateY(-1px) scale(.97); }
        [data-bs-theme="dark"] .hg-qa-tile       { background:#1e293b; border-color:rgba(255,255,255,0.07); }
        [data-bs-theme="dark"] .hg-qa-tile:hover { border-color:rgba(255,255,255,0.16); box-shadow:0 10px 26px rgba(0,0,0,0.4); }
        .hg-qa-icon {
          width:42px; height:42px; border-radius:12px;
          display:flex; align-items:center; justify-content:center; font-size:18px;
          transition:transform .3s cubic-bezier(.34,1.56,.64,1); position:relative; z-index:1;
        }
        .hg-qa-tile:hover .hg-qa-icon { transform:scale(1.18) rotate(-6deg); }
        .hg-qa-label { font-size:11px; font-weight:700; color:#334155; line-height:1.25; position:relative; z-index:1; }
        [data-bs-theme="dark"] .hg-qa-label { color:#cbd5e1; }

        /* ══════════ STAT CARDS ══════════ */
        .hg-stat {
          border-radius:18px; padding:22px 22px 16px;
          position:relative; overflow:hidden; height:100%;
          background-size:200% 200% !important;
          animation:hg-rise .6s cubic-bezier(.22,1,.36,1) both, gradient-shift 5s ease-in-out infinite;
          transition:transform .25s cubic-bezier(.22,1,.36,1), box-shadow .25s ease;
          will-change:transform; transform-style:preserve-3d; cursor:default;
        }
        @keyframes hg-rise { from{opacity:0;transform:translateY(20px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes gradient-shift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

        .hg-stat-shine {
          position:absolute; inset:0; pointer-events:none; opacity:0; transition:opacity .3s; z-index:2;
          background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,0.22),transparent 60%);
        }
        .hg-stat:hover .hg-stat-shine { opacity:1; }

        .hg-stat::before {
          content:""; position:absolute; top:-28px; right:-28px;
          width:110px; height:110px; border-radius:50%;
          background:rgba(255,255,255,0.11); pointer-events:none;
          animation:hg-orb-float 7s ease-in-out infinite;
        }
        .hg-stat::after {
          content:""; position:absolute; bottom:-50px; left:-20px;
          width:150px; height:150px; border-radius:50%;
          background:rgba(255,255,255,0.06); pointer-events:none;
          animation:hg-orb-float 9s ease-in-out infinite reverse;
        }
        .hg-stat-in   { position:relative; z-index:3; }
        .hg-stat-row  { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:14px; }
        .hg-stat-lbl  { font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.08em; color:rgba(255,255,255,0.72); margin-bottom:8px; }
        .hg-stat-num  { font-size:34px; font-weight:800; color:#fff; line-height:1; letter-spacing:-1px; text-shadow:0 2px 12px rgba(0,0,0,.18); }
        .hg-stat-pfx  { font-size:19px; font-weight:700; }
        .hg-stat-ico  {
          width:48px; height:48px; border-radius:13px;
          background:rgba(255,255,255,0.18); backdrop-filter:blur(4px);
          display:flex; align-items:center; justify-content:center; font-size:21px; color:#fff; flex-shrink:0;
          transition:transform .35s cubic-bezier(.34,1.56,.64,1);
        }
        .hg-stat:hover .hg-stat-ico { transform:scale(1.12) rotate(8deg); }
        .hg-stat-hr  { border:none; border-top:1px solid rgba(255,255,255,0.18); margin:12px 0 9px; }
        .hg-stat-lnk {
          font-size:12px; font-weight:600; color:rgba(255,255,255,0.82);
          background:none; border:none; padding:0; cursor:pointer;
          display:inline-flex; align-items:center; gap:5px; transition:all .2s;
        }
        .hg-stat-lnk:hover { color:#fff; gap:10px; text-shadow:0 0 12px rgba(255,255,255,.5); }
        .hg-grd-skel {
          background:linear-gradient(90deg,rgba(255,255,255,0.18) 25%,rgba(255,255,255,0.32) 50%,rgba(255,255,255,0.18) 75%);
          background-size:200% 100%; animation:hg-shimmer 1.3s infinite; border-radius:8px;
        }

        /* ══════════ WHITE CARDS ══════════ */
        .hg-card {
          background:#fff; border-radius:18px; padding:24px;
          border:1.5px solid #e8edf3; box-shadow:0 2px 12px rgba(0,0,0,0.05); height:100%;
          position:relative; animation:hg-rise .6s cubic-bezier(.22,1,.36,1) both;
          transition:box-shadow .3s ease, border-color .3s ease;
        }
        .hg-card:hover { box-shadow:0 10px 32px rgba(99,102,241,0.10); border-color:rgba(99,102,241,.3); }
        [data-bs-theme="dark"] .hg-card { background:#1e293b; border-color:rgba(255,255,255,0.07); box-shadow:0 2px 12px rgba(0,0,0,0.35); }
        [data-bs-theme="dark"] .hg-card:hover { border-color:rgba(129,140,248,.35); }
        .hg-card-ttl { font-size:15px; font-weight:700; color:#0f172a; margin-bottom:3px; }
        [data-bs-theme="dark"] .hg-card-ttl { color:#e2e8f0; }
        .hg-card-sub { font-size:12px; color:#94a3b8; margin-bottom:20px; }

        /* ══════════ CHART ══════════ */
        .hg-chart-wrap { position:relative; }
        .hg-chart-loading {
          position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
          background:rgba(255,255,255,0.7); border-radius:12px; z-index:5; backdrop-filter:blur(2px);
        }
        [data-bs-theme="dark"] .hg-chart-loading { background:rgba(30,41,59,0.7); }
        .hg-spinner {
          width:36px; height:36px; border-radius:50%;
          border:3px solid rgba(99,102,241,0.2); border-top-color:#6366f1;
          animation:hg-spin .7s linear infinite;
        }
        @keyframes hg-spin { to{transform:rotate(360deg)} }
        .hg-chart-empty {
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          gap:6px; color:#94a3b8; font-size:13px; padding:30px 0;
        }
        .hg-chart-empty i { font-size:30px; opacity:.35; animation:hg-bob 2.4s ease-in-out infinite; }
        @keyframes hg-bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
        [data-bs-theme="dark"] .hg-chart-empty { color:#475569; }

        /* ══════════ LEGEND ══════════ */
        .hg-legend {
          display:flex; align-items:center; gap:20px; flex-wrap:wrap;
          padding-top:14px; margin-top:14px; border-top:1px solid #f1f5f9;
        }
        [data-bs-theme="dark"] .hg-legend { border-top-color:rgba(255,255,255,0.06); }
        .hg-l-item { display:flex; align-items:center; gap:7px; font-size:12px; color:#64748b; font-weight:600; }
        [data-bs-theme="dark"] .hg-l-item { color:#475569; }
        .hg-l-dot  { width:10px; height:10px; border-radius:3px; }
        .hg-l-note { margin-left:auto; font-size:11px; color:#cbd5e1; }
        [data-bs-theme="dark"] .hg-l-note { color:#334155; }

        /* ══════════ TOOLTIP ══════════ */
        .hg-tip {
          background:#fff; border:1px solid #e2e8f0; border-radius:10px;
          padding:10px 14px; box-shadow:0 4px 20px rgba(0,0,0,0.12); min-width:160px;
          animation:hg-tip-in .15s ease both;
        }
        @keyframes hg-tip-in { from{opacity:0;transform:scale(.92)} to{opacity:1;transform:scale(1)} }
        [data-bs-theme="dark"] .hg-tip { background:#1e293b; border-color:rgba(255,255,255,0.1); }
        .hg-tip-label { font-size:13px; font-weight:700; color:#0f172a; margin-bottom:7px; }
        [data-bs-theme="dark"] .hg-tip-label { color:#e2e8f0; }
        .hg-tip-row   { display:flex; align-items:center; gap:7px; font-size:13px; margin:3px 0; }
        .hg-tip-dot   { width:8px; height:8px; border-radius:50%; flex-shrink:0; }

        /* ══════════ PIE ══════════ */
        .hg-pie-spin { animation:hg-pie-in .9s cubic-bezier(.22,1,.36,1) both; transform-origin:center; }
        @keyframes hg-pie-in { from{opacity:0;transform:rotate(-80deg) scale(.85)} to{opacity:1;transform:rotate(0) scale(1)} }
        .hg-pie-outer { display:flex; gap:20px; align-items:center; flex-wrap:wrap; }
        .hg-pie-leg   { flex:1; display:flex; flex-direction:column; gap:8px; min-width:120px; }
        .hg-pie-item  { display:flex; align-items:center; gap:8px; font-size:13px; color:#475569; cursor:pointer; border-radius:8px; padding:4px 6px; transition:all .2s; }
        .hg-pie-item:hover,.hg-pie-item.active { background:rgba(99,102,241,0.07); transform:translateX(4px); }
        [data-bs-theme="dark"] .hg-pie-item  { color:#94a3b8; }
        [data-bs-theme="dark"] .hg-pie-item:hover,[data-bs-theme="dark"] .hg-pie-item.active { background:rgba(99,102,241,0.12); }
        .hg-pie-dot   { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
        .hg-pie-cnt   { margin-left:auto; font-weight:700; font-size:14px; color:#0f172a; }
        [data-bs-theme="dark"] .hg-pie-cnt  { color:#e2e8f0; }

        /* ══════════ RATIO CARDS ══════════ */
        .hg-ratio-row { display:flex; flex-wrap:wrap; gap:12px; margin-top:8px; }
        .hg-ratio-card {
          flex:1; border-radius:14px; padding:14px 16px;
          display:flex; align-items:center; gap:14px;
          border:1.5px solid #e8edf3; transition:all .25s ease;
        }
        .hg-ratio-card:hover { transform:translateY(-3px); box-shadow:0 8px 22px rgba(0,0,0,.08); }
        [data-bs-theme="dark"] .hg-ratio-card { border-color:rgba(255,255,255,0.07); }
        .hg-ratio-lbl  { font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase; letter-spacing:.06em; margin-bottom:4px; }
        .hg-ratio-val  { font-size:22px; font-weight:800; color:#0f172a; line-height:1; }
        [data-bs-theme="dark"] .hg-ratio-val { color:#e2e8f0; }
        .hg-ratio-sub  { font-size:11px; color:#94a3b8; margin-top:2px; }

        /* ══════════ TABLE ══════════ */
        .hg-tbl { width:100%; border-collapse:collapse; }
        .hg-tbl th {
          font-size:10px; font-weight:800; text-transform:uppercase; letter-spacing:.07em;
          color:#94a3b8; padding:0 10px 10px; text-align:left; border-bottom:1.5px solid #f1f5f9;
        }
        [data-bs-theme="dark"] .hg-tbl th { color:#475569; border-bottom-color:rgba(255,255,255,0.06); }
        .hg-tbl tbody tr { animation:hg-row-in .45s cubic-bezier(.22,1,.36,1) both; }
        .hg-tbl tbody tr:nth-child(1){animation-delay:.05s} .hg-tbl tbody tr:nth-child(2){animation-delay:.10s}
        .hg-tbl tbody tr:nth-child(3){animation-delay:.15s} .hg-tbl tbody tr:nth-child(4){animation-delay:.20s}
        .hg-tbl tbody tr:nth-child(5){animation-delay:.25s} .hg-tbl tbody tr:nth-child(6){animation-delay:.30s}
        @keyframes hg-row-in { from{opacity:0;transform:translateX(-14px)} to{opacity:1;transform:none} }
        .hg-tbl td {
          padding:11px 10px; font-size:13px; color:#334155;
          border-bottom:1px solid #f8fafc; vertical-align:middle; transition:background .15s;
        }
        [data-bs-theme="dark"] .hg-tbl td { color:#cbd5e1; border-bottom-color:rgba(255,255,255,0.04); }
        .hg-tbl tr:last-child td { border-bottom:none; }
        .hg-tbl tbody tr:hover td { background:#fafbff; }
        .hg-tbl tbody tr:hover .hg-avatar { transform:scale(1.15) rotate(-5deg); }
        [data-bs-theme="dark"] .hg-tbl tbody tr:hover td { background:rgba(255,255,255,0.025); }
        .hg-badge { display:inline-block; padding:3px 9px; border-radius:20px; font-size:11px; font-weight:700; }
        .hg-badge.active   { background:#dcfce7; color:#16a34a; }
        .hg-badge.inactive { background:#fee2e2; color:#dc2626; }
        .hg-badge.pending  { background:#fef9c3; color:#ca8a04; }
        [data-bs-theme="dark"] .hg-badge.active   { background:rgba(22,163,74,.2);  color:#4ade80; }
        [data-bs-theme="dark"] .hg-badge.inactive { background:rgba(220,38,38,.2);  color:#f87171; }
        [data-bs-theme="dark"] .badge.pending  { background:rgba(202,138,4,.2);  color:#facc15; }
        .hg-avatar {
          width:32px; height:32px; border-radius:10px;
          display:inline-flex; align-items:center; justify-content:center;
          font-size:12px; font-weight:700; color:#fff; flex-shrink:0; margin-right:9px;
          transition:transform .3s cubic-bezier(.34,1.56,.64,1);
        }
        .hg-name-cell { display:flex; align-items:center; color:#334155; font-weight:500; }
        [data-bs-theme="dark"] .hg-name-cell { color:#cbd5e1; }
        .hg-td-sec   { color:#64748b; font-size:13px; }
        .hg-td-muted { color:#94a3b8; font-size:12px; }
        .hg-tbl-skel {
          height:42px; border-radius:8px;
          background:linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%);
          background-size:200% 100%; animation:hg-shimmer 1.3s infinite;
        }
        [data-bs-theme="dark"] .hg-tbl-skel {
          background:linear-gradient(90deg,#263346 25%,#2d3d52 50%,#263346 75%);
          background-size:200% 100%;
        }

        /* ══════════ VIEW ALL ══════════ */
        .hg-va {
          background:rgba(99,102,241,0.07); border:none; border-radius:8px;
          padding:5px 12px; font-size:12px; font-weight:600; color:#6366f1;
          cursor:pointer; transition:all .2s;
        }
        .hg-va:hover { background:rgba(99,102,241,0.16); transform:translateX(2px); }
        [data-bs-theme="dark"] .hg-va { background:rgba(99,102,241,0.14); color:#818cf8; }

        /* ══════════ SUMMARY ══════════ */
        .hg-sum-item {
          display:flex; align-items:center; gap:13px;
          padding:11px 13px; border-radius:12px;
          transition:all .25s cubic-bezier(.22,1,.36,1);
          animation:hg-rise .5s cubic-bezier(.22,1,.36,1) both;
        }
        .hg-sum-item:nth-child(3){animation-delay:.05s} .hg-sum-item:nth-child(4){animation-delay:.10s}
        .hg-sum-item:nth-child(5){animation-delay:.15s} .hg-sum-item:nth-child(6){animation-delay:.20s}
        .hg-sum-item:nth-child(7){animation-delay:.25s}
        .hg-sum-item:hover { transform:translateX(6px) scale(1.01); }
        .hg-sum-ico {
          width:36px; height:36px; border-radius:10px;
          display:flex; align-items:center; justify-content:center; font-size:16px; flex-shrink:0;
          transition:transform .3s cubic-bezier(.34,1.56,.64,1);
        }
        .hg-sum-item:hover .hg-sum-ico { transform:scale(1.2) rotate(-8deg); }
        .hg-sum-lbl { font-size:11px; font-weight:600; color:#64748b; margin-bottom:1px; }
        .hg-sum-val { font-size:17px; font-weight:800; color:#0f172a; }
        [data-bs-theme="dark"] .hg-sum-val { color:#e2e8f0; }

        /* ══════════ EMPTY ══════════ */
        .hg-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:44px 0; color:#94a3b8; font-size:13px; gap:8px; }
        .hg-empty i { font-size:34px; opacity:.3; animation:hg-bob 2.4s ease-in-out infinite; }
        [data-bs-theme="dark"] .hg-empty { color:#475569; }

        .recharts-bar-rectangle:hover { opacity:.85; }
      `}</style>

      <Container fluid>

        {/* ══════════ HERO ══════════ */}
        <div className="hg-hero">
          {/* ── ₹ Gold Rain Canvas ── */}
          <RupeeRain />

          {/* ── Aurora orbs ── */}
          <span className="hg-orb o1" />
          <span className="hg-orb o2" />
          <span className="hg-orb o3" />

          <Row className="align-items-center gy-3">
            <Col md={7}>
              <div className="hg-hero-inner">
                {/* ── EMOJI SEPARATED FOR ORIGINAL COLORS ── */}
                <h4 className="hg-hero-name">
                  <span className="hg-hero-emoji">{greetEmoji}</span>
                  <span className="hg-hero-text">{t(greetingKey, { name: adminName })}!</span>
                </h4>
                <p className="hg-hero-sub">{t("scheme_overview")}</p>
                <div className="hg-live"><span className="hg-live-dot" /> LIVE</div>
              </div>
            </Col>
            <Col md={5}>
              <div className="hg-hero-inner hg-hero-pills">
                {/* isAdmin && (
                  <button className="hg-pill solid" style={{ background: '#25a0e2' }} onClick={handleInstallClick}>
                    <i className="ri-download-cloud-2-line" /> {t("install_app", "Install App")}
                  </button>
                ) */}
                {isAdmin && (
                  <button className="hg-pill solid" onClick={() => navigate("/customers/create")}>
                    <i className="ri-user-add-line" /> {t("add_customer")}
                  </button>
                )}
                {/* {(isAdmin || isSubAgent) && (
                  <button className="hg-pill solid" onClick={() => navigate("/customers/create")}>
                    <i className="ri-user-add-line" /> {t("add_customer")}
                  </button>
                )} */}
                {isAdmin && (
                  <button className="hg-pill" onClick={() => navigate("/winners/declare")}>
                    <i className="ri-trophy-line" /> {t("declare_draw")}
                  </button>
                )}
              </div>
            </Col>
          </Row>
        </div>

        {/* ── QUICK ACTIONS ── */}
        {quickActions.length > 0 && (
          <>
            <p className="hg-sec">{t("quick_actions")}</p>
            <div className="hg-qa-grid">
              {quickActions.map((a) => (
                <div key={a.label} className="hg-qa-tile" onClick={a.action}>
                  <div className="hg-qa-icon" style={{ background: a.bg, color: a.color }}>
                    <i className={a.icon} />
                  </div>
                  <span className="hg-qa-label">{a.label}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── HIDE EVERYTHING BELOW FOR MAIN AGENTS & SUB AGENTS ── */}
        {!(isMainAgent || isSubAgent) && (
          <>
            {/* ── STAT CARDS ── */}
            <p className="hg-sec">{t("scheme_overview_title")}</p>
            <Row className="g-3 mb-4">
          {stats.map((s, i) => (
            <Col xl={3} md={6} key={s.key}>
              <Tilt glow={s.glow} gradient={s.gradient} index={i}>
                <div className="hg-stat-in">
                  <div className="hg-stat-row">
                    <div>
                      <div className="hg-stat-lbl" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {s.label}
                        {s.isFinance && (
                          <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                            {schemesList.length > 0 && (
                              <select 
                                value={financeScheme} 
                                onChange={(e) => setFinanceScheme(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                style={{ 
                                  background: "rgba(255,255,255,0.2)", 
                                  color: "#fff", 
                                  border: "none", 
                                  borderRadius: "4px", 
                                  fontSize: "10px", 
                                  padding: "2px 4px",
                                  outline: "none",
                                  cursor: "pointer"
                                }}
                              >
                                <option value="all" style={{ color: "#000" }}>{t("All Schemes")}</option>
                                {schemesList.map((sch: any) => (
                                  <option key={sch.id} value={sch.id} style={{ color: "#000" }}>{sch.name}</option>
                                ))}
                              </select>
                            )}
                            <input 
                              type="date" 
                              value={dashboardDate} 
                              onChange={(e) => setDashboardDate(e.target.value)} 
                              onClick={(e) => e.stopPropagation()} 
                              style={{ 
                                background: "rgba(255,255,255,0.2)", 
                                color: "#fff", 
                                border: "none", 
                                borderRadius: "4px", 
                                fontSize: "10px", 
                                padding: "2px 4px",
                                outline: "none",
                                cursor: "pointer",
                                colorScheme: "dark"
                              }} 
                            />
                          </div>
                        )}
                      </div>
                      <div className="hg-stat-num">
                        {loading
                          ? <div className="hg-grd-skel" style={{ width: 80, height: 38 }} />
                          : <>{s.prefix && <span className="hg-stat-pfx">{s.prefix}</span>}<CountUp end={s.value} duration={1.6} separator="," /></>
                        }
                      </div>
                    </div>
                    <div className="hg-stat-ico"><i className={s.icon} /></div>
                  </div>
                  <hr className="hg-stat-hr" />
                  <button className="hg-stat-lnk" onClick={() => navigate(s.nav)}>
                    {s.navLabel} <i className="ri-arrow-right-line" />
                  </button>
                </div>
              </Tilt>
            </Col>
          ))}
        </Row>

        {/* ── ANALYTICS ── */}
        <p className="hg-sec">Analytics</p>
        <Row className="g-3 mb-3">

          {/* BAR CHART */}
          <Col xl={8} md={12}>
            <div className="hg-card">
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 4 }}>
                <div style={{ flex: "1 1 200px" }}>
                  <div className="hg-card-ttl">{t("monthly_collection_vs_dues", "Monthly Deposited vs Pending Amounts")}</div>
                  <div className="hg-card-sub">{t("last_6_months_overview", "Last 6 months financial overview")}</div>
                </div>
                {!loading && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    <div style={{ background: "rgba(99,102,241,0.08)", borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: "#6366f1" }}>
                      ₹{Number(totalCollection).toLocaleString("en-IN")} {t("deposited", "Deposited")}
                    </div>
                    <div style={{ background: "rgba(244,63,94,0.08)", borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, color: "#f43f5e" }}>
                      ₹{Number(pendingDues).toLocaleString("en-IN")} {t("pending", "Pending")}
                    </div>
                  </div>
                )}
              </div>

              <div className="hg-chart-wrap">
                {chartLoading && <div className="hg-chart-loading"><div className="hg-spinner" /></div>}

                <ResponsiveContainer width="100%" height={270}>
                  <BarChart data={monthlyData} barCategoryGap="38%" barGap={4}>
                    <defs>
                      <linearGradient id="gradColl" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#818cf8" stopOpacity={0.8} />
                      </linearGradient>
                      <linearGradient id="gradDues" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f43f5e" />
                        <stop offset="100%" stopColor="#fb7185" stopOpacity={0.8} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8", fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false}
                      domain={hasChart ? undefined : [0, 10]}
                      tickFormatter={(v: number) => hasChart ? (v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`) : `${v}`}
                    />
                    <Tooltip content={<BarTip />} cursor={{ fill: "rgba(99,102,241,0.05)", radius: 8 }} />
                    <Bar dataKey="collection" name="Deposited" fill={hasChart ? "url(#gradColl)" : "rgba(148,163,184,0.18)"} radius={[6, 6, 0, 0]} maxBarSize={40} animationDuration={1200} animationEasing="ease-out" />
                    <Bar dataKey="dues" name="Pending" fill={hasChart ? "url(#gradDues)" : "rgba(148,163,184,0.1)"} radius={[6, 6, 0, 0]} maxBarSize={40} animationDuration={1200} animationBegin={250} animationEasing="ease-out" />
                  </BarChart>
                </ResponsiveContainer>

                {!chartLoading && !hasChart && (
                  <div className="hg-chart-empty">
                    <i className="ri-bar-chart-2-line" />
                    {t("no_data_yet", "No data yet — transactions will appear here")}
                  </div>
                )}
              </div>

              <div className="hg-legend">
                <div className="hg-l-item"><span className="hg-l-dot" style={{ background: "#6366f1" }} />{t("Deposited")}</div>
                <div className="hg-l-item"><span className="hg-l-dot" style={{ background: "#f43f5e" }} />{t("Pending")}</div>
                <span className="hg-l-note">{t("aggregated_from_ledger", "Aggregated from real-time ledger")}</span>
              </div>

              {!loading && totalMoney > 0 && (
                <div className="hg-ratio-row" style={{ marginTop: 16 }}>
                  <div className="hg-ratio-card">
                    <Ring pct={collPct} color="#6366f1" size={72} />
                    <div>
                      <div className="hg-ratio-lbl">{t("Deposited")}</div>
                      <div className="hg-ratio-val" style={{ color: "#6366f1" }}>{collPct}%</div>
                      <div className="hg-ratio-sub">{t("of_total", "of total")}</div>
                    </div>
                  </div>
                  <div className="hg-ratio-card">
                    <Ring pct={duesPct} color="#f43f5e" size={72} />
                    <div>
                      <div className="hg-ratio-lbl">{t("Pending")}</div>
                      <div className="hg-ratio-val" style={{ color: "#f43f5e" }}>{duesPct}%</div>
                      <div className="hg-ratio-sub">{t("of_total", "of total")}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </Col>

          {/* PIE CHART */}
          <Col xl={4} md={12}>
            <div className="hg-card" style={{ display: "flex", flexDirection: "column" }}>
              <div className="hg-card-ttl">{t("member_distribution", "Member Distribution")}</div>
              <div className="hg-card-sub">{t("member_distribution_sub", "Customers, agents and field masters")}</div>

              {loading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                  <Skel h={180} r={12} />
                  {[1, 2, 3, 4].map(i => <Skel key={i} h={32} r={8} />)}
                </div>
              ) : pieData.length === 0 ? (
                <div className="hg-empty"><i className="ri-pie-chart-2-line" />{t("no_member_data", "No member data yet")}</div>
              ) : (
                <>
                  <div className="hg-pie-outer">
                    <div style={{ flexShrink: 0 }} className="hg-pie-spin">
                      <ResponsiveContainer width={160} height={160}>
                        <PieChart>
                          <defs>
                            {PIE_COLORS.map((c, i) => (
                              <linearGradient key={i} id={`pieGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={c} />
                                <stop offset="100%" stopColor={c} stopOpacity={0.75} />
                              </linearGradient>
                            ))}
                          </defs>
                          <Pie
                            data={pieData} cx="50%" cy="50%"
                            innerRadius={48} outerRadius={72}
                            paddingAngle={3} dataKey="value" stroke="none"
                            animationDuration={1100} animationEasing="ease-out"
                            onMouseEnter={(_, i) => setActivePie(i)}
                            onMouseLeave={() => setActivePie(null)}
                          >
                            {pieData.map((_, i) => (
                              <Cell
                                key={i} fill={`url(#pieGrad${i})`}
                                style={{
                                  transition: "transform .25s, filter .25s",
                                  transformOrigin: "center",
                                  transform: activePie === i ? "scale(1.06)" : "scale(1)",
                                  filter: activePie === i ? `drop-shadow(0 0 8px ${PIE_COLORS[i % PIE_COLORS.length]}88)` : "none",
                                }}
                              />
                            ))}
                          </Pie>
                          <Tooltip content={<PieTip />} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div style={{ textAlign: "center", marginTop: -4 }}>
                        <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>{t("TOTAL")}</div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
                          <CountUp end={pieData.reduce((s, d) => s + d.value, 0)} duration={1.4} separator="," />
                        </div>
                      </div>
                    </div>

                    <div className="hg-pie-leg">
                      {pieData.map((d, i) => (
                        <div
                          key={d.name}
                          className={`hg-pie-item ${activePie === i ? "active" : ""}`}
                          onMouseEnter={() => setActivePie(i)}
                          onMouseLeave={() => setActivePie(null)}
                        >
                          <span className="hg-pie-dot" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                          <span style={{ flex: 1 }}>{d.name}</span>
                          <span className="hg-pie-cnt">{d.value.toLocaleString("en-IN")}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 8 }}>
                    {pieData.map((d, i) => {
                      const total = pieData.reduce((s, x) => s + x.value, 0);
                      const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
                      return (
                        <div key={d.name}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 600, color: "#64748b", marginBottom: 4 }}>
                            <span>{d.name}</span>
                            <span style={{ color: PIE_COLORS[i % PIE_COLORS.length] }}>{pct}%</span>
                          </div>
                          <div style={{ height: 6, borderRadius: 4, background: "rgba(148,163,184,0.15)", overflow: "hidden" }}>
                            <div style={{
                              height: "100%", borderRadius: 4,
                              background: `linear-gradient(90deg,${PIE_COLORS[i % PIE_COLORS.length]},${PIE_COLORS[i % PIE_COLORS.length]}aa)`,
                              width: `${pct}%`,
                              transition: `width 1.2s cubic-bezier(.22,1,.36,1) ${i * 0.12}s`,
                              boxShadow: `0 0 8px ${PIE_COLORS[i % PIE_COLORS.length]}55`,
                            }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </Col>
        </Row>

        {/* ── RECENT CUSTOMERS + SUMMARY ── */}
        <Row className="g-3 mb-2">
          <Col xl={8} md={12}>
            <div className="hg-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <div className="hg-card-ttl">{t("recent_customers", "Recent Customers")}</div>
                <button className="hg-va" onClick={() => navigate("/customers")}>{t("view_all", "View all")} →</button>
              </div>
              <div className="hg-card-sub">{t("latest_enrolled_customers", "Latest enrolled customers")}</div>

              {recentLoading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {[...Array(4)].map((_, i) => <div key={i} className="hg-tbl-skel" />)}
                </div>
              ) : recentCustomers.length === 0 ? (
                <div className="hg-empty"><i className="ri-team-line" />{t("no_customers_enrolled", "No customers enrolled yet")}</div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table className="hg-tbl">
                    <thead>
                      <tr>
                        <th>{t("Name")}</th><th>{t("Phone")}</th><th>{t("Scheme")}</th><th>{t("Status")}</th><th>{t("Joined")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentCustomers.map((c: any, i: number) => {
                        const initials = (c.name || c.customer_name || "?")
                          .split(" ").slice(0, 2).map((w: string) => w[0]).join("").toUpperCase();
                        const status = c.status || "active";
                        const joined = c.created_at
                          ? new Date(c.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                          : "—";
                        return (
                          <tr key={c.id || i} style={{ cursor: "pointer" }} onClick={() => navigate(`/customers/${c.id}`)}>
                            <td>
                              <div className="hg-name-cell">
                                <span className="hg-avatar" style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>{initials}</span>
                                {c.name || c.customer_name || "—"}
                              </div>
                            </td>
                            <td className="hg-td-sec">{c.phone || c.mobile || "—"}</td>
                            <td className="hg-td-sec">{c.scheme?.name || c.scheme_name || "—"}</td>
                            <td><span className={`hg-badge ${status}`}>{status.charAt(0).toUpperCase() + status.slice(1)}</span></td>
                            <td className="hg-td-muted">{joined}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Col>

          <Col xl={4} md={12}>
            <div className="hg-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="hg-card-ttl">{t("quick_summary", "Quick Summary")}</div>
              <div className="hg-card-sub" style={{ marginBottom: 4 }}>{t("key_metrics", "Key metrics at a glance")}</div>

              {[
                { label: t("deposited_vs_pending_ratio", "Deposited vs Pending Ratio"), value: pendingDues > 0 ? `${collPct}%` : totalCollection > 0 ? "100%" : "—", icon: "ri-percent-line", color: "#10b981", bg: "rgba(16,185,129,0.08)" },
                { label: t("avg_customers_per_agent", "Avg Customers per Agent"), value: agentCount > 0 ? Math.round(customerCount / agentCount).toLocaleString("en-IN") : "—", icon: "ri-user-shared-line", color: "#6366f1", bg: "rgba(99,102,241,0.08)" },
                { label: t("active_schemes", "Active Schemes"), value: activeSchemes.toLocaleString("en-IN"), icon: "ri-calendar-check-line", color: "#a855f7", bg: "rgba(168,85,247,0.08)" },
                { label: t("total_draw_winners", "Total Draw Winners"), value: winnerCount.toLocaleString("en-IN"), icon: "ri-trophy-line", color: "#f59e0b", bg: "rgba(245,158,11,0.08)" },
                { label: t("pending_dues_total", "Pending Dues (Total)"), value: `₹${Number(pendingDues).toLocaleString("en-IN")}`, icon: "ri-alarm-warning-line", color: "#ef4444", bg: "rgba(239,68,68,0.08)" },
              ].map((item) => (
                <div key={item.label} className="hg-sum-item" style={{ background: item.bg }}>
                  <div className="hg-sum-ico" style={{ background: item.bg, color: item.color }}>
                    <i className={item.icon} />
                  </div>
                  <div>
                    <div className="hg-sum-lbl">{item.label}</div>
                    <div className="hg-sum-val">{loading ? "—" : item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </Col>
        </Row>
          </>
        )}
        {/* ── CUSTOM SUBSCRIPTION LEDGER MODAL ── */}
        <Modal isOpen={subModalOpen} toggle={() => setSubModalOpen(false)} centered className="border-0 shadow-lg">
            <ModalHeader toggle={() => setSubModalOpen(false)} className="bg-body-tertiary border-bottom-0 pb-0 pt-4 px-4 px-md-5">
                <span className="fw-bold fs-4">Search Subscription Ledger</span>
            </ModalHeader>
            <ModalBody className="p-4 p-md-5 bg-body-tertiary">
                {subError && <div className="alert alert-danger py-2">{subError}</div>}
                
                {subResults ? (
                    <div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="fw-bold mb-0">Search Results ({subResults.length})</h6>
                            <Button color="link" size="sm" className="text-decoration-none" onClick={() => setSubResults(null)}>
                                ← Back to Search
                            </Button>
                        </div>
                        <div className="list-group">
                            {subResults.map((sa: any) => (
                                <button key={sa.id} type="button" className="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3" onClick={() => {
                                    setSubModalOpen(false);
                                    setTimeout(() => setSubResults(null), 300);
                                    navigate(`/subscriptions/custom-ledger/${sa.id}?scheme_id=${subForm.schemeId}&draw_number=${subForm.drawNumber || "all"}`);
                                }}>
                                    <div>
                                        <div className="fw-bold fs-6 text-primary">{sa.sub_agent_code}</div>
                                        <div className="fw-bold text-dark">{sa.name}</div>
                                        <div className="text-muted small mt-1">{sa.phone} • {sa.village || "No Village"}</div>
                                    </div>
                                    <div>
                                        <i className="ri-arrow-right-s-line fs-4 text-muted"></i>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        <Row className="g-4">
                            <Col md={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-bold text-body-secondary small text-uppercase">Scheme <span className="text-danger">*</span></Label>
                                    <Input type="select" className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                        value={subForm.schemeId} onChange={e => setSubForm(p => ({ ...p, schemeId: e.target.value, drawNumber: "" }))}>
                                        <option value="">Select Scheme</option>
                                        {subSchemes.map(s => <option key={s.id} value={s.id}>{s.scheme_name}</option>)}
                                    </Input>
                                </FormGroup>
                            </Col>
                            <Col md={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-bold text-body-secondary small text-uppercase">Draw Number</Label>
                                    <Input type="select" className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                        value={subForm.drawNumber} onChange={e => setSubForm(p => ({ ...p, drawNumber: e.target.value }))}>
                                        <option value="">All Draws</option>
                                        {subSchemes.find(s => String(s.id) === String(subForm.schemeId))?.total_draws 
                                            ? Array.from({ length: subSchemes.find(s => String(s.id) === String(subForm.schemeId)).total_draws }, (_, i) => i + 1).map(d => (
                                                <option key={d} value={d}>Draw {d}</option>
                                            ))
                                            : null}
                                    </Input>
                                </FormGroup>
                            </Col>
                            <Col md={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-bold text-body-secondary small text-uppercase">Sub Agent Code</Label>
                                    <Input className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                        value={subForm.agentCode} onChange={e => setSubForm(p => ({ ...p, agentCode: e.target.value }))} placeholder="Enter Sub Agent Code" />
                                </FormGroup>
                            </Col>
                            <Col md={6}>
                                <FormGroup className="mb-0">
                                    <Label className="fw-bold text-body-secondary small text-uppercase">Mobile Number</Label>
                                    <Input className="shadow-none border-secondary-subtle form-control-lg bg-body"
                                        value={subForm.mobile} onChange={e => setSubForm(p => ({ ...p, mobile: e.target.value }))} placeholder="Enter Mobile Number" />
                                </FormGroup>
                            </Col>
                        </Row>
                        <div className="d-flex justify-content-end gap-3 mt-4 pt-3">
                            <Button outline color="secondary" className="fw-medium px-4 py-2" onClick={() => setSubModalOpen(false)}>Cancel</Button>
                            <Button color="primary" className="fw-bold px-5 py-2 shadow-sm" onClick={handleSubModalSubmit} disabled={subLoading}>
                                {subLoading ? <Spinner size="sm" /> : "Search"}
                            </Button>
                        </div>
                    </>
                )}
            </ModalBody>
        </Modal>

      </Container>
    </div>
  );
};

export default DashboardEcommerce;
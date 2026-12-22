// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/pages/MemberDetailsPage.tsx   (complete replacement)
//
// FIXES:
//  1. Replaced complex name mapping strictly with `scheme_name || name || "ફૂડ ઓફર"`
//     to exactly match SubscriptionLedger.tsx behavior.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useState, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../service/api_helper';
import { useLang } from '../hooks/useLang';
import WatermarkLogo from '../assets/logo/Sn foodmall.png';

// ─── Types ───────────────────────────────────────────────────────────
interface Scheme {
  id: number;
  name?: string | null;
  scheme_name?: string | null;
  name_gu?: string | null;
  total_draws: number;
  ticket_price: number;
  thumbnail: string | null;
}
interface PaymentStatus {
  [draw: string]: {
    status: 'paid' | 'pending';
    marked_by: string | null;
    amount: number;
    installment_id?: number;
    draw_date?: string | null;
  };
}
interface Winning {
  round: number | null;
  prize_name: string;
  prize_amount: number;
  draw_date: string | null;
}
interface SubAgent {
  name: string;
  sub_agent_code: string;
  phone: string | null;
  village: string | null;
  agent?: {
    name: string;
    agent_code: string;
    phone: string | null;
    village: string | null;
  } | null;
}
interface MemberData {
  customer_id: number;
  name: string;
  mobile: string;
  ticket_number: string;
  series: string;
  village: string | null;
  gift_choice: string | null;
  scheme: Scheme;
  payment_status: PaymentStatus;
  paid_draws: number;
  pending_draws: number;
  winnings: Winning[];
  sub_agent?: SubAgent | null;
  notice_message?: string | null;
}
interface ApiResponse {
  success: boolean;
  data: MemberData[];
  error?: string;
}

// ─── Watermark Generator ─────────────────────────────────────────────
const getWatermarkSvgDataUri = () => {
  const text = 'SN HIGHWAY FOOD MALL   ';
  const rowH = 60;
  const rows: string[] = [];
  for (let y = -1000; y < 3000; y += rowH) {
    rows.push(
      `<text x="-1500" y="${y}"
             font-family="Arial,Helvetica,sans-serif" font-size="30" font-weight="900"
             fill="#000000" fill-opacity="0.25" letter-spacing="4">
                ${Array(60).fill(text).join('')}
             </text>`
    );
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="2000" viewBox="0 0 2000 2000">
        <g transform="rotate(-25 1000 1000)">
            ${rows.join('\n')}
        </g>
    </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// ─── Grid Animation ──────────────────────────────────────────────────
const GRID_SIZE = 60;
const RAY_SPEED = 85;
const RAY_LEN = 200;
const CYCLE_PAUSE = 1800;

const RAY_DEFS = [
  { type: 'h' as const, lane: 1, dir: 1, opacity: 0.45, width: 1.2 },
  { type: 'h' as const, lane: 4, dir: -1, opacity: 0.38, width: 1.0 },
  { type: 'v' as const, lane: 2, dir: 1, opacity: 0.42, width: 1.1 },
  { type: 'v' as const, lane: 6, dir: -1, opacity: 0.35, width: 1.0 },
];
type RayDef = typeof RAY_DEFS[number];
interface RayState { def: RayDef; head: number; done: boolean; }

function initRay(def: RayDef, W: number, H: number): RayState {
  const span = def.type === 'h' ? W : H;
  return { def, head: def.dir === 1 ? -RAY_LEN : span + RAY_LEN, done: false };
}
function updateRay(r: RayState, dt: number, W: number, H: number) {
  if (r.done) return;
  r.head += r.def.dir * RAY_SPEED * dt;
  const span = r.def.type === 'h' ? W : H;
  if (r.def.dir === 1 ? r.head - RAY_LEN > span : r.head + RAY_LEN < 0) r.done = true;
}
function drawRay(ctx: CanvasRenderingContext2D, r: RayState) {
  if (r.done) return;
  const { def, head } = r;
  const pos = def.lane * GRID_SIZE;
  const tail = head - def.dir * RAY_LEN;
  const op = def.opacity;
  let grd: CanvasGradient;
  if (def.type === 'h') grd = ctx.createLinearGradient(tail, pos, head, pos);
  else grd = ctx.createLinearGradient(pos, tail, pos, head);
  grd.addColorStop(0, `rgba(197,160,89,0)`);
  grd.addColorStop(0.35, `rgba(197,160,89,${op * 0.25})`);
  grd.addColorStop(0.80, `rgba(197,160,89,${op})`);
  grd.addColorStop(1, `rgba(255,238,160,${op})`);
  ctx.beginPath(); ctx.strokeStyle = grd; ctx.lineWidth = def.width;
  if (def.type === 'h') { ctx.moveTo(tail, pos); ctx.lineTo(head, pos); }
  else { ctx.moveTo(pos, tail); ctx.lineTo(pos, head); }
  ctx.stroke();
  const tx = def.type === 'h' ? head : pos;
  const ty = def.type === 'h' ? pos : head;
  const g2 = ctx.createRadialGradient(tx, ty, 0, tx, ty, 7);
  g2.addColorStop(0, `rgba(255,232,120,${op})`);
  g2.addColorStop(1, `rgba(197,160,89,0)`);
  ctx.beginPath(); ctx.fillStyle = g2; ctx.arc(tx, ty, 7, 0, Math.PI * 2); ctx.fill();
}
function drawGrid(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.clearRect(0, 0, W, H);
  ctx.lineWidth = 0.5;
  ctx.strokeStyle = 'rgba(197,160,89,0.055)';
  for (let x = 0; x <= W; x += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}

function useGridAnim(ref: React.RefObject<HTMLCanvasElement>) {
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let W = 0, H = 0, rafId = 0, last: number | null = null;
    let rays: RayState[] = [], phase: 'run' | 'pause' = 'pause', pauseMs = 0;
    const start = () => { rays = RAY_DEFS.map(d => initRay(d, W, H)); phase = 'run'; };
    const resize = () => {
      const parent = canvas.parentElement;
      W = (parent ? parent.offsetWidth : canvas.offsetWidth) || 800;
      H = (parent ? parent.offsetHeight : canvas.offsetHeight) || 600;
      canvas.width = Math.floor(W); canvas.height = Math.floor(H);
    };
    resize();
    const t0 = setTimeout(start, 400);
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const loop = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min((ts - last) / 1000, 0.05); last = ts;
      drawGrid(ctx, W, H);
      if (phase === 'run') {
        rays.forEach(r => { updateRay(r, dt, W, H); drawRay(ctx, r); });
        if (rays.every(r => r.done)) { phase = 'pause'; pauseMs = 0; }
      } else {
        pauseMs += dt * 1000;
        if (pauseMs >= CYCLE_PAUSE) start();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => { clearTimeout(t0); cancelAnimationFrame(rafId); ro.disconnect(); };
  }, [ref]);
}

// ─── Background Canvas ───────────────────────────────────────────────
function BgCanvas({ canvasRef }: { canvasRef: React.RefObject<HTMLCanvasElement> }) {
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0,
        width: '100%', height: '100%',
        display: 'block', pointerEvents: 'none', zIndex: 0,
      }}
    />
  );
}

// ─── Win Overlay ─────────────────────────────────────────────────────
function WinOverlay({ winnings, lang, onClose }: { winnings: Winning[]; lang: string; onClose: () => void }) {
  const { t } = useLang();
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'var(--overlay-bg)',
      backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 16px',
      animation: 'mdOverlayIn 0.22s ease',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-surface)', borderRadius: 28,
        border: '1.5px solid var(--border-gold)',
        boxShadow: '0 0 0 1px var(--border-gold), 0 40px 100px rgba(0,0,0,0.4)',
        width: '100%', maxWidth: 560,
        maxHeight: '88vh', overflowY: 'auto', position: 'relative',
        animation: 'mdCardIn 0.32s cubic-bezier(0.34,1.48,0.64,1)',
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--gold) 0%, #f0d080 40%, var(--gold) 70%, #7a5520 100%)',
          borderRadius: '26px 26px 0 0', padding: '32px 28px 28px',
          textAlign: 'center', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%)',
            animation: 'shimmer 2.4s ease-in-out infinite',
          }} />
          <button onClick={onClose} style={{
            position: 'absolute', top: 14, right: 14,
            background: 'rgba(0,0,0,0.22)', border: '1.5px solid rgba(255,255,255,0.3)',
            borderRadius: 10, width: 34, height: 34, display: 'flex', alignItems: 'center',
            justifyContent: 'center', cursor: 'pointer', color: '#fff',
            fontSize: '0.95rem', fontWeight: 700, fontFamily: 'var(--ff-body)', zIndex: 2,
          }}>✕</button>
          <div style={{ fontSize: '3.2rem', marginBottom: 10, position: 'relative', zIndex: 1 }}>🏆</div>
          <h2 style={{
            margin: 0, fontSize: 'clamp(1.3rem,3.5vw,1.6rem)', fontWeight: 800,
            color: '#1a0f00', fontFamily: 'var(--ff-body)',
            letterSpacing: '-0.02em', position: 'relative', zIndex: 1,
          }}>{t('winningPrizes')}</h2>
          <p style={{
            margin: '6px 0 0', color: 'rgba(30,15,0,0.75)', fontWeight: 700,
            fontSize: '0.9rem', fontFamily: 'var(--ff-body)', position: 'relative', zIndex: 1,
          }}>{winnings.length} {t('prizesWon')}</p>
        </div>

        <div style={{ padding: '20px 20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {winnings.map((w, i) => (
            <div key={i} style={{
              background: 'rgba(255,255,255,0.05)', border: '1.5px solid var(--border-gold)',
              borderRadius: 18, padding: '18px 20px',
              display: 'flex', alignItems: 'center', gap: 16,
              boxShadow: '0 2px 16px rgba(0,0,0,0.2)',
            }}>
              <div style={{
                flexShrink: 0, width: 52, height: 52,
                background: 'linear-gradient(135deg, var(--gold), #7a5520)',
                borderRadius: 15, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(var(--gold-rgb),0.4)',
              }}>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.5rem', fontWeight: 700, letterSpacing: '0.06em', fontFamily: 'var(--ff-body)', textAlign: 'center', lineHeight: 1.2 }}>
                  {lang === 'gu' ? 'ગીફ્ટ' : 'GIFT'}
                </span>
                <span style={{ color: '#fff', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1, fontFamily: 'var(--ff-body)' }}>
                  {w.round ?? '?'}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)', fontFamily: 'var(--ff-body)', letterSpacing: '-0.01em', marginBottom: 4 }}>
                  {w.prize_name}
                </div>
                {w.draw_date && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--ff-body)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>📅</span> {w.draw_date}
                  </div>
                )}
              </div>
              <div style={{
                flexShrink: 0, background: 'rgba(var(--gold-rgb),0.15)',
                border: '1.5px solid var(--border-gold)', borderRadius: 12, padding: '8px 16px',
                fontWeight: 800, fontSize: '1.05rem', color: 'var(--gold)',
                fontFamily: 'var(--ff-body)',
              }}>
                ₹{Number(w.prize_amount).toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '0 20px 24px', textAlign: 'center' }}>
          <button onClick={onClose} style={{
            background: 'linear-gradient(135deg, var(--gold), #7a5520)',
            border: 'none', borderRadius: 14, padding: '13px 40px',
            color: '#fff', fontWeight: 800, fontSize: '0.95rem',
            fontFamily: 'var(--ff-body)', cursor: 'pointer', letterSpacing: '0.02em',
            boxShadow: '0 4px 16px rgba(var(--gold-rgb),0.35)',
            width: '100%', maxWidth: 260,
          }}>{t('close')}</button>
        </div>
      </div>
    </div>
  );
}

// ─── Payment Result Toast ────────────────────────────────────────────
function PayToast({ msg, type, onDone }: { msg: string; type: 'success' | 'error'; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 3500); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{
      position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)',
      zIndex: 99999, display: 'flex', alignItems: 'center', gap: 10,
      background: type === 'success' ? '#0f2718' : '#2a0a0a',
      border: `1.5px solid ${type === 'success' ? '#22c55e' : '#ef4444'}`,
      borderRadius: 14, padding: '14px 22px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      fontFamily: 'var(--ff-body)', color: type === 'success' ? '#22c55e' : '#ef4444',
      fontWeight: 700, fontSize: '0.95rem',
      animation: 'mdOverlayIn 0.2s ease',
      maxWidth: 'calc(100vw - 40px)',
    }}>
      <span style={{ fontSize: '1.2rem' }}>{type === 'success' ? '✅' : '❌'}</span>
      {msg}
    </div>
  );
}

// ─── Default fallback notice (Gujarati) ─────────────────────────────
const DEFAULT_GUJARATI_NOTICE =
  'ઓફિસ થી મળેલ લવાજમ ભર્યા ની પાકી પહોંચ દર મહિને એજન્ટ પાસે થી લેવી ફરજીયાત છે. ઓફિસ પહોંચ વગર નું લવાજમ માન્ય રાખવામાં આવશે નહી. લવાજમ ભરેલ નહી હોઈ એવા મેમ્બર ને નિયમો અનુસાર ગિફ્ટ રાઉન્ડનો લાભ મળવા પાત્ર નથી. ઓનલાઈન લવાજમ માહિતી અને રિઝલ્ટ માહિતી જોવા માટે નીચેની લીંક નો ઉપયોગ કરવો\nhttps://megaoffer.snhighwayfoodmall.in';

// ─── Main ────────────────────────────────────────────────────────────
export default function MemberDetailsPage() {
  const { t, lang } = useLang();
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as { mobile?: string; preSelectedSchemeId?: string } | null;
  const mobile = state?.mobile || '';
  const preSelectedSchemeId = state?.preSelectedSchemeId || '';

  const canvasRef = useRef<HTMLCanvasElement>(null);
  useGridAnim(canvasRef);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [members, setMembers] = useState<MemberData[]>([]);
  const [overlay, setOverlay] = useState<Winning[] | null>(null);
  const [selectedOfferId, setSelectedOfferId] = useState<string>(preSelectedSchemeId);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // ── Fetch ────────────────────────────────────────────────────────
  const fetchMembers = useCallback(() => {
    if (!mobile) { navigate('/results'); return; }
    setLoading(true);
    api.get<ApiResponse>(`/member/details?mobile=${mobile}`)
      .then(r => {
        if (r.data.success) setMembers(r.data.data);
        else setError(r.data.error || t('failed'));
      })
      .catch(() => setError(t('noMemberFound')))
      .finally(() => setLoading(false));
  }, [mobile, navigate, t]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);

  // ── Print Receipt ────────────────────────────────────────────────
  const handlePrintReceipt = (member: MemberData, drawNumber: string, amount: number) => {
    let printDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const rawDate = member.payment_status[drawNumber]?.draw_date;
    if (rawDate) {
      printDate = new Date(rawDate).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }
    const today = printDate;
    const wmSvgUri = getWatermarkSvgDataUri();

    const logoUrl = WatermarkLogo.startsWith('http') || WatermarkLogo.startsWith('data:')
      ? WatermarkLogo
      : window.location.origin + (WatermarkLogo.startsWith('/') ? '' : '/') + WatermarkLogo;

    // Sub-agent — read safely from member.sub_agent
    const subAgentName = member.sub_agent?.name?.trim() || '';
    const subAgentPhone = member.sub_agent?.phone?.trim() ? `(${member.sub_agent.phone.trim()})` : '';
    const subAgentVillage = member.sub_agent?.village?.trim() || '';

    // Notice — prefer dynamic DB message, else static fallback
    const noticeText = member.notice_message?.trim() || DEFAULT_GUJARATI_NOTICE;

    // Receipt / installment number
    const receiptNum = member.payment_status[drawNumber]?.installment_id || drawNumber;

    const ticketHtml = `
      <div class="ticket-card">
          <div class="watermark-container">
              <div class="wm-svg-bg" style="background-image: url('${wmSvgUri}');"></div>
              <img src="${logoUrl}" class="watermark-logo-img" alt="" onerror="this.style.display='none'" />
          </div>
          <div class="t-content">
              <div class="t-header">
                  <div class="diamond-box">
                      <div class="diamond-inner">
                          <div class="d-offer">ઓફર</div>
                          <div class="d-scheme">${member.scheme.scheme_name || member.scheme.name || "ફૂડ ઓફર"}</div>
                      </div>
                  </div>
                  <div class="id-section">
                      <div class="id-label">મેમ્બર આઈ.ડી.નંબર</div>
                      <div class="id-value">${member.series}-${member.ticket_number}</div>
                  </div>
                  <div class="mega-badge">
                      <div class="mb-sp">SPECIAL</div>
                      <div class="mb-mg">MEGA</div>
                      <div class="mb-of">OFFER</div>
                  </div>
              </div>
              <div class="t-title">ફૂડ ઓફર ઈન્ટોલમેન્ટ-(રાઉન્ડ ${drawNumber})</div>
              <div class="t-form">
                  <div class="t-row">
                      <span class="t-label">નામ:-</span>
                      <span class="t-val">${member.name || ''}</span>
                  </div>
                  <div class="t-row">
                      <span class="t-label">ગામ:-</span>
                      <span class="t-val">${member.village || ''}</span>
                  </div>
                  <div class="t-row">
                      <span class="t-label">મોબાઈલ નંબર:-</span>
                      <span class="t-val">${member.mobile || ''}</span>
                  </div>
                  <div class="split-row">
                      <div class="t-row">
                          <span class="t-label">રીસીપ નંબર:-</span>
                          <span class="t-val">${receiptNum}</span>
                      </div>
                      <div class="t-row">
                          <span class="t-label">તારીખ:-</span>
                          <span class="t-val">${today}</span>
                      </div>
                  </div>
                  <div class="t-row notice">
                      <span class="t-label" style="align-items:flex-start;padding-top:6px;">સુચના :-</span>
                      <span class="t-val" style="font-size:10px;align-items:flex-start;padding-top:6px;line-height:1.35;white-space:pre-wrap;">${noticeText}</span>
                  </div>
                  <div class="t-row" style="display: flex; padding: 4px 6px; align-items: stretch;">
                      <div style="flex: 1; border-right: 1px dashed #ccc; padding-right: 6px;">
                          <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">સબ એજન્ટ નામ</div>
                          <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                              <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.name || "—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.sub_agent_code || "—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.village || "—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.phone || "—"}</td></tr>
                          </table>
                      </div>
                      <div style="flex: 1; padding-left: 6px;">
                          <div style="color: #d11212; font-weight: bold; font-size: 11px; margin-bottom: 3px; border-bottom: 1px solid #eee; padding-bottom: 2px;">મેઇન એજન્ટ</div>
                          <table style="width:100%; border-collapse: collapse; font-size: 10px; line-height: 1.3; border: none;">
                              <tr><td style="width: 40px; font-weight:bold; vertical-align:top; color:#555;">નામ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.agent?.name || "—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">કોડ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.agent?.agent_code || "—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">ગામ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.agent?.village || "—"}</td></tr>
                              <tr><td style="font-weight:bold; vertical-align:top; color:#555;">મોબાઈલ:</td><td style="font-weight:bold; vertical-align:top;">${member.sub_agent?.agent?.phone || "—"}</td></tr>
                          </table>
                      </div>
                  </div>
                  <div class="t-row signature-row">
                      <span class="t-label">સહી..</span>
                      <span class="t-val" style="font-size: 16px; color: #16a34a; text-align:left; padding-left:10px;">✓</span>
                  </div>
              </div>
          </div>
      </div>`;

    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`<!DOCTYPE html>
    <html><head>
    <meta charset="utf-8"/>
    <title>Receipt — ${member.name}</title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;900&display=swap" rel="stylesheet"/>
    <style>
        @page { margin:0; size:portrait; }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { margin:0; padding:8mm; font-family:'Noto Sans Gujarati',Arial,sans-serif; font-size:15px; color:#000; background:#fff; }
        .tickets-page { padding:0; display:flex; justify-content:center; }
        .ticket-grid { width:100%; max-width:10cm; }
        .ticket-card {
            background:#ffffff; border:1.5px dashed #888; padding:10px 20px;
            position:relative; font-family:Arial,sans-serif; break-inside:avoid;
            page-break-inside:avoid; overflow:hidden; display:flex; flex-direction:column;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
            height:148.5mm;
        }
        .watermark-container {
            position:absolute; top:0; left:0; right:0; bottom:0;
            pointer-events:none; z-index:0; overflow:hidden;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .wm-svg-bg {
            position:absolute; top:0; left:0; width:100%; height:100%;
            background-repeat:no-repeat; background-size:100% 100%;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .watermark-logo-img {
            position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);
            width:320px; opacity:0.15; filter:grayscale(100%) contrast(1.5);
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        @media print {
            .watermark-container,.wm-svg-bg,.watermark-logo-img { display:block !important; visibility:visible !important; }
        }
        .t-content { position:relative; z-index:1; display:flex; flex-direction:column; height:100%; }
        .t-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px; }
        .diamond-box {
            width:60px; height:60px; background:#e6f2ff; border:1.5px solid #000;
            transform:rotate(45deg); display:flex; align-items:center; justify-content:center;
            margin-top:8px; margin-left:8px;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .diamond-inner { transform:rotate(-45deg); text-align:center; line-height:1.2; }
        .d-offer { font-weight:900; font-size:11px; color:#002244; }
        .d-scheme {
            font-weight:900; font-size:13px; color:#cc0000;
            max-width:52px; overflow:hidden; text-overflow:ellipsis;
            white-space:nowrap; display:block; min-height:12px;
        }
        .id-section { display:flex; flex-direction:column; align-items:center; }
        .id-label {
            background:#ffffe0; border:1px solid #999; padding:2px 15px;
            border-radius:4px; font-weight:bold; font-size:11px; margin-bottom:4px; color:#000;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .id-value {
            background:#ffe6f2; border:1px solid #999; padding:2px 25px;
            border-radius:12px; font-weight:bold; font-size:13px;
            min-width:120px; text-align:center; color:#000;
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .mega-badge {
            background:#000; border:2.5px solid #ffb300; border-radius:50%;
            width:60px; height:60px; display:flex; flex-direction:column;
            align-items:center; justify-content:center; line-height:1.1;
            box-shadow:2px 2px 5px rgba(0,0,0,0.2);
            -webkit-print-color-adjust:exact !important; print-color-adjust:exact !important;
        }
        .mb-sp { color:#ffb300; font-size:7px; font-weight:bold; letter-spacing:1px; }
        .mb-mg { color:#fff; font-size:16px; font-weight:900; }
        .mb-of { color:#fff; font-size:10px; font-weight:bold; }
        .t-title { text-align:center; color:#cc0000; font-weight:900; font-size:15px; margin:8px 0; letter-spacing:0.5px; }
        .t-form { display:flex; flex-direction:column; flex-grow:1; gap:8px; padding-bottom:8px; }
        .t-row { display:flex; background:#fff; border:1px solid #aaa; min-height:32px; align-items:stretch; }
        .t-row.notice { min-height:50px; }
        .t-row.signature-row { margin-top:auto; min-height:36px; border-bottom:1px solid #aaa; }
        .t-label { color:#cc0000; font-weight:bold; font-size:12.5px; padding:3px 8px; white-space:nowrap; display:flex; align-items:center; }
        .t-val { flex:1; padding:3px 8px; font-weight:bold; font-size:11.5px; color:#000; display:flex; align-items:center; }
        .split-row { display:flex; gap:10px; }
        .split-row .t-row { flex:1; }
    </style></head><body>
        <div class="tickets-page">
            <div class="ticket-grid">${ticketHtml}</div>
        </div>
        <script>window.onload=function(){window.print();setTimeout(function(){window.close();},800);};<\/script>
    </body></html>`);
    win.document.close();
  };

  // ── Loading ──────────────────────────────────────────────────────
  if (loading) return (
    <div className="md-page" style={pageStyle}>
      <style>{CSS}</style>
      <BgCanvas canvasRef={canvasRef} />
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center' }}>
          <div className="md-spinner" />
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--ff-body)', marginTop: 16 }}>{t('loading')}</p>
        </div>
      </div>
    </div>
  );

  // ── Error ────────────────────────────────────────────────────────
  if (error) return (
    <div className="md-page" style={pageStyle}>
      <style>{CSS}</style>
      <BgCanvas canvasRef={canvasRef} />
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, position: 'relative', zIndex: 1 }}>
        <div style={{
          maxWidth: 420, textAlign: 'center',
          background: 'var(--card-bg)', backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)', padding: 40, borderRadius: 20,
          boxShadow: 'var(--shadow-md)', border: '1.5px solid var(--border-gold)',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
          <h2 style={{ color: '#c0392b', marginBottom: 10, fontFamily: 'var(--ff-body)' }}>{error}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontFamily: 'var(--ff-body)' }}>{t('checkMobile')}</p>
          <button onClick={() => navigate('/results')} className="md-back-btn">{t('goBack')}</button>
        </div>
      </div>
    </div>
  );

  // ── Unique schemes for filter ─────────────────────────────────────
  const uniqueSchemes = Array.from(new Map(members.map(m => [m.scheme.id, m.scheme])).values());
  const filteredMembers = selectedOfferId
    ? members.filter(m => m.scheme.id.toString() === selectedOfferId)
    : members;

  return (
    <div className="md-page" style={pageStyle}>
      <style>{CSS}</style>
      <BgCanvas canvasRef={canvasRef} />
      {overlay && <WinOverlay winnings={overlay} lang={lang} onClose={() => setOverlay(null)} />}
      {toast && <PayToast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}

      <div style={{
        position: 'relative', zIndex: 1, maxWidth: 1000, margin: '0 auto',
        padding: 'clamp(80px,10vh,110px) 20px clamp(60px,8vh,80px)',
      }}>
        {/* Title row */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 28, flexWrap: 'wrap', gap: 12,
        }}>
          <h1 style={{
            margin: 0, fontSize: 'clamp(1.4rem,3vw,1.9rem)', fontWeight: 800,
            color: 'var(--text-primary)', fontFamily: 'var(--ff-body)', letterSpacing: '-0.025em',
          }}>{t('memberDetails')}</h1>
          <button onClick={() => navigate('/results')} className="md-back-btn">
            ← {t('goBack')}
          </button>
        </div>

        {/* Offer filter */}
        {uniqueSchemes.length > 1 && (
          <div className="md-filter-wrap">
            <label className="md-filter-label">{t('offerLabel') || 'Filter by Offer'}</label>
            <div className="md-select-container">
              <select
                className="md-select"
                value={selectedOfferId}
                onChange={e => setSelectedOfferId(e.target.value)}
              >
                <option value="">{lang === 'gu' ? 'બધી યોજનાઓ' : 'All Offers'}</option>
                {uniqueSchemes.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.scheme_name || s.name || "ફૂડ ઓફર"}
                  </option>
                ))}
              </select>
              <svg className="md-select-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>
        )}

        {filteredMembers.map((member, idx) => {
          const winningRounds = new Set(
            member.winnings.map(w => w.round != null ? String(w.round) : null).filter(Boolean) as string[]
          );
          const hasWins = member.winnings.length > 0;
          const minWinRound = hasWins
            ? Math.min(...member.winnings.map(w => w.round ?? Infinity))
            : Infinity;
          const filteredPayments = Object.entries(member.payment_status)
            .filter(([draw]) => Number(draw) <= minWinRound);
          const totalDraws = filteredPayments.length;
          const paidDraws = filteredPayments.filter(([, d]) => d.status === 'paid').length;
          const pendingDraws = filteredPayments.filter(([, d]) => d.status === 'pending').length;

          return (
            <div key={idx} className="md-card">

              {/* Member header */}
              <div className="md-member-head">
                <div className="md-avatar">{member.name.charAt(0).toUpperCase()}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="md-member-name">{member.name}</div>
                  <div className="md-member-meta">
                    <span className="md-meta-chip">📞 {member.mobile}</span>
                    <span className="md-meta-chip">🎫 {member.ticket_number} · {member.series}</span>
                    {member.village && <span className="md-meta-chip">📍 {member.village}</span>}
                    {member.gift_choice && <span className="md-meta-chip">🎁 {member.gift_choice}</span>}
                  </div>
                </div>
                {member.scheme.thumbnail && (
                  <div className="md-scheme-thumb-wrap">
                    <img src={`/storage/${member.scheme.thumbnail}`} alt="Scheme" className="md-scheme-thumb" />
                    <span className="md-scheme-thumb-label">
                      {member.scheme.scheme_name || member.scheme.name || "ફૂડ ઓફર"}
                    </span>
                  </div>
                )}
              </div>

              {!member.scheme.thumbnail && (
                <div className="md-scheme-pill">
                  {member.scheme.scheme_name || member.scheme.name || "ફૂડ ઓફર"}
                </div>
              )}

              {/* Stats */}
              <div className="md-stats-row">
                <div className="md-stat">
                  <span className="md-stat-num" style={{ color: 'var(--text-primary)' }}>{totalDraws}</span>
                  <span className="md-stat-lbl">{t('totalDraws')}</span>
                </div>
                <div className="md-stat">
                  <span className="md-stat-num" style={{ color: 'var(--green)' }}>{paidDraws}</span>
                  <span className="md-stat-lbl">{t('paid')}</span>
                </div>
                <div className="md-stat">
                  <span className="md-stat-num" style={{ color: '#f97316' }}>{pendingDraws}</span>
                  <span className="md-stat-lbl">{t('pending')}</span>
                </div>
              </div>

              {/* Sub-agent info card (shown on page if sub_agent exists) */}
              {member.sub_agent && (
                <div className="md-subagent-row">
                  <span className="md-meta-chip">👤 {member.sub_agent.name}</span>
                  {member.sub_agent.phone && <span className="md-meta-chip">📞 {member.sub_agent.phone}</span>}
                  {member.sub_agent.village && <span className="md-meta-chip">📍 {member.sub_agent.village}</span>}
                </div>
              )}

              {/* Payment table */}
              <div className="md-section-title">{t('drawPaymentStatus')}</div>
              <div className="md-table-wrap">
                <div style={{ overflowX: 'auto' }}>
                  <table className="md-table">
                    <thead>
                      <tr>
                        <th>{lang === 'gu' ? 'ગીફ્ટ રાઉન્ડ' : 'Gift Round'}</th>
                        <th>{t('amount')}</th>
                        <th>{t('status')}</th>
                        <th>{lang === 'gu' ? 'એક્શન' : 'Action'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPayments.map(([draw, data]) => {
                        const won = winningRounds.has(draw);
                        return (
                          <tr key={draw} className={won ? 'md-tr-win' : ''}>
                            <td className="md-td-draw">
                              {won
                                ? <span className="md-draw-win"><span>🏆</span>{draw}</span>
                                : <span className="md-draw-num">{draw}</span>}
                            </td>
                            <td className="md-td-amt">₹{Number(data.amount).toLocaleString('en-IN')}</td>
                            <td style={{ padding: '12px 16px' }}>
                              <span className={`md-badge md-badge--${data.status}`}>
                                {data.status === 'paid' ? t('paid') : t('pending')}
                              </span>
                            </td>
                            <td className="md-td-pay">
                              {data.status === 'paid' ? (
                                <button
                                  className="md-pay-btn md-btn-receipt"
                                  onClick={() => handlePrintReceipt(member, draw, data.amount)}
                                >
                                  🧾 {lang === 'gu' ? 'રસીદ' : 'Receipt'}
                                </button>
                              ) : null}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          );
        })}

        {filteredMembers.length === 0 && !loading && !error && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontFamily: 'var(--ff-body)' }}>
            No records found for the selected offer.
          </div>
        )}
      </div>
    </div>
  );
}

const pageStyle: React.CSSProperties = {
  position: 'relative',
  minHeight: '100vh',
  background: 'var(--bg-page)',
  overflow: 'hidden',
  transition: 'background-color 0.3s ease',
};

// ─── CSS ──────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700;800&display=swap');

@keyframes mdSpinKf    { to { transform: rotate(360deg); } }
@keyframes mdOverlayIn { from { opacity:0 } to { opacity:1 } }
@keyframes mdCardIn {
  from { opacity:0; transform: scale(0.88) translateY(24px); }
  to   { opacity:1; transform: scale(1)    translateY(0);    }
}
@keyframes shimmer {
  0%   { transform: translateX(-100%); }
  60%  { transform: translateX(100%); }
  100% { transform: translateX(100%); }
}

.md-page::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 160px;
  background: linear-gradient(to bottom, transparent 0%, var(--bg-page) 100%);
  pointer-events: none;
  z-index: 0;
}

.md-spinner {
  width:38px; height:38px; border-radius:50%; margin:0 auto;
  border:3px solid var(--border-gold); border-top-color:var(--gold);
  animation: mdSpinKf 0.7s linear infinite;
}

.md-back-btn {
  display:inline-flex; align-items:center; gap:6px;
  background:rgba(var(--gold-rgb),0.07); border:1.5px solid var(--border-gold);
  color:var(--gold); padding:9px 20px 9px 14px; border-radius:11px;
  font-weight:700; cursor:pointer; font-size:0.88rem; font-family:var(--ff-body);
  transition:background 0.18s, color 0.18s;
}
.md-back-btn:hover { background:rgba(var(--gold-rgb),0.15); }

.md-filter-wrap { margin-bottom: 24px; display: flex; flex-direction: column; gap: 8px; }
.md-filter-label {
  font-size: 0.8rem; font-weight: 700; color: var(--text-secondary);
  text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--ff-body);
}
.md-select-container { position: relative; max-width: 320px; }
.md-select {
  width: 100%; appearance: none; -webkit-appearance: none;
  padding: 12px 40px 12px 16px; border-radius: 12px;
  background: var(--bg-surface-2); border: 1.5px solid var(--border-gold);
  color: var(--text-primary); font-size: 0.95rem; font-family: var(--ff-body);
  outline: none; cursor: pointer; transition: all 0.2s ease;
}
.md-select:focus { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(var(--gold-rgb), 0.1); }
.md-select-icon {
  position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
  pointer-events: none; color: var(--gold);
}

.md-card {
  background: var(--card-bg);
  backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px);
  border-radius:22px; border:1.5px solid var(--border-gold);
  padding:clamp(20px,4vw,34px); margin-bottom:24px;
  box-shadow:var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
  transition: background-color 0.3s ease, border-color 0.3s ease;
}

.md-member-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 20px; }
.md-avatar {
  width: 56px; height: 56px; border-radius: 16px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--gold) 0%, #7a5520 100%);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.5rem; font-weight: 800; color: #fff;
  font-family: var(--ff-body); box-shadow: 0 4px 14px rgba(var(--gold-rgb), 0.3);
}
.md-member-name {
  font-size: clamp(1.15rem,2.5vw,1.45rem); font-weight: 800;
  color: var(--text-primary); font-family: var(--ff-body);
  letter-spacing: -0.02em; margin-bottom: 10px; line-height: 1.2;
}
.md-member-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.md-meta-chip {
  display: inline-flex; align-items: center; gap: 4px;
  background: var(--bg-surface-2); border: 1px solid var(--border-gold);
  border-radius: 8px; padding: 4px 10px;
  font-size: 0.8rem; font-weight: 600; color: var(--text-secondary);
  font-family: var(--ff-body); white-space: nowrap;
}
.md-scheme-thumb-wrap { display: flex; flex-direction: column; align-items: center; gap: 5px; flex-shrink: 0; }
.md-scheme-thumb {
  width: 54px; height: 54px; border-radius: 13px; object-fit: cover;
  border: 1.5px solid var(--border-gold); box-shadow: 0 3px 12px rgba(0,0,0,0.3);
}
.md-scheme-thumb-label {
  font-size: 0.62rem; font-weight: 700; color: var(--gold); font-family: var(--ff-body);
  text-align: center; max-width: 64px; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; letter-spacing: 0.02em;
  background: rgba(var(--gold-rgb),0.1); border: 1px solid var(--border-gold);
  border-radius: 6px; padding: 2px 6px;
}
.md-scheme-pill {
  display: inline-block; font-size: 0.88rem; font-weight: 700;
  color: var(--gold); font-family: var(--ff-body);
  background: rgba(var(--gold-rgb),0.09); border: 1.5px solid var(--border-gold);
  border-radius: 10px; padding: 6px 16px; margin-bottom: 20px;
}

.md-subagent-row {
  display: flex; flex-wrap: wrap; gap: 6px;
  margin-bottom: 16px; padding: 10px 14px;
  background: var(--bg-surface-2); border: 1px solid var(--border-gold);
  border-radius: 10px;
}

.md-stats-row {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 12px; margin-bottom: 24px;
}

.md-stat {
  position: relative; background: var(--bg-surface-2);
  border: 1px solid var(--border-gold); border-radius: 14px; padding: 18px 14px;
  text-align: center; display: flex; flex-direction: column; align-items: center; gap: 5px;
}
.md-stat-num { font-size: 1.65rem; font-weight: 800; line-height: 1; font-family: var(--ff-body); }
.md-stat-lbl {
  font-size: 0.7rem; font-weight: 700; color: var(--text-muted);
  text-transform: uppercase; letter-spacing: 0.06em; font-family: var(--ff-body);
}

.md-section-title {
  font-size: 0.92rem; font-weight: 700; color: var(--text-primary);
  font-family: var(--ff-body); margin-bottom: 10px;
}

.md-table-wrap { border-radius: 14px; border: 1.5px solid var(--border-gold); overflow: hidden; }
.md-table { width: 100%; border-collapse: collapse; min-width: 320px; font-family: var(--ff-body); }
.md-table thead tr { background: var(--bg-surface-2); border-bottom: 2px solid var(--border-gold); }
.md-table th {
  padding: 11px 16px; text-align: left; font-size: 0.7rem; font-weight: 700;
  color: var(--gold); text-transform: uppercase; letter-spacing: 0.08em;
}
.md-table tbody tr { border-bottom: 1px solid var(--border-gold); transition: background 0.12s; }
.md-table tbody tr:last-child { border-bottom: none; }
.md-table tbody tr:hover { background: rgba(var(--gold-rgb),0.05); }
.md-tr-win { background: rgba(var(--gold-rgb),0.10) !important; }
.md-td-draw { padding: 13px 16px; }
.md-draw-num {
  display: inline-flex; align-items: center;
  font-weight: 700; color: var(--text-secondary); font-size: 0.9rem; font-family: var(--ff-body);
}
.md-draw-win {
  display: inline-flex; align-items: center; gap: 7px;
  font-weight: 800; color: var(--gold); font-size: 0.9rem; font-family: var(--ff-body);
}
.md-td-amt { padding: 13px 16px; font-weight: 700; color: var(--text-primary); font-size: 0.9rem; }

.md-td-pay { padding: 8px 14px; white-space: nowrap; }
.md-pay-btn {
  display: inline-flex; align-items: center; gap: 6px;
  background: linear-gradient(135deg, #16a34a, #15803d);
  border: none; border-radius: 9px; padding: 7px 14px;
  color: #fff; font-size: 0.78rem; font-weight: 700;
  font-family: var(--ff-body); cursor: pointer; letter-spacing: 0.02em;
  box-shadow: 0 3px 10px rgba(22,163,74,0.3);
  transition: transform 0.14s ease, box-shadow 0.14s ease, opacity 0.14s;
}
.md-pay-btn:hover:not(:disabled) {
  transform: translateY(-2px); box-shadow: 0 6px 18px rgba(22,163,74,0.4);
}
.md-pay-btn:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }

.md-btn-receipt {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  box-shadow: 0 3px 10px rgba(245,158,11,0.3);
}
.md-btn-receipt:hover:not(:disabled) {
  box-shadow: 0 6px 18px rgba(245,158,11,0.4);
}

.md-badge {
  display: inline-block; padding: 4px 14px; border-radius: 20px;
  font-size: 0.72rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.04em; font-family: var(--ff-body);
}
.md-badge--paid    { background: #d4edda; color: #155724; }
.md-badge--pending { background: #fff3cd; color: #856404; }

@media (max-width:600px) {
  .md-table { min-width: 300px; }
  .md-table th, .md-td-draw, .md-td-amt { padding: 9px 10px; }
  .md-td-pay { padding: 6px 8px; }
  .md-pay-btn { font-size: 0.72rem; padding: 6px 10px; }
  .md-member-meta { gap: 5px; }
  .md-avatar { width: 46px; height: 46px; font-size: 1.2rem; border-radius: 12px; }
}
`;
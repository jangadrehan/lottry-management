import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../hooks/useLang';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import dummySlider from '../assets/dummy image/slider.webp';

interface HeroProps {
  onNavigate: (page: string) => void;
}

const slidesCaptions = [
  { captionGu: 'ભવ્ય ઇનામ જીતો', captionEn: 'Win Grand Prizes', sub: 'Every week, new winners emerge' },
  { captionGu: 'કાર જીતવાની તક', captionEn: 'Chance to Win a Car', sub: 'Luxury vehicles up for grabs' },
  { captionGu: 'સોના-ચાંદીના ઇનામ', captionEn: 'Gold & Silver Prizes', sub: 'Pure gold coins & silver bars' },
];

// ✅ Default fallback text
const DEFAULT_TITLE_GU = 'મેગા ઓફર';
const DEFAULT_TITLE_EN = 'Mega Offer';

const stats = [
  { value: 'Trusted', label: 'Service', icon: '🤝', glowColor: '34,197,94' },
  { value: 'Instant', label: 'Payout', icon: '⚡', glowColor: '234,179,8' },
  { value: 'Secure', label: 'Platform', icon: '🔒', glowColor: '59,130,246' },
  { value: '24/7', label: 'Support', icon: '🕒', glowColor: '197,160,89' },
];

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];

// 🔥 Animation exactly kept the same!
const svgLineVariants: Variants = {
  hidden: { strokeDashoffset: 800, fillOpacity: 0 },
  visible: (custom: number) => ({
    strokeDashoffset: 0,
    fillOpacity: 1,
    transition: {
      strokeDashoffset: { duration: 2.5, ease: 'easeInOut', delay: custom * 0.4 },
      fillOpacity: { duration: 1, ease: 'easeIn', delay: custom * 0.4 + 1.8 },
    },
  }),
};

const fadeUp = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease, delay } },
});

function useIsMobile(breakpoint = 968) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false
  );
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [breakpoint]);
  return isMobile;
}

// ✅ HELPER: Text Splitter to dynamically wrap SVG text into multiple lines safely
const splitText = (text: string, maxChars: number) => {
  if (!text) return [];
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';
  words.forEach(word => {
    if (currentLine.length + word.length > maxChars) {
      if (currentLine.trim() !== '') lines.push(currentLine.trim());
      currentLine = word + ' ';
    } else {
      currentLine += word + ' ';
    }
  });
  if (currentLine.trim() !== '') lines.push(currentLine.trim());
  return lines;
};

const STYLE_ID = 'hero-merged-styles';
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = `
@keyframes fadeInUp   { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
@keyframes pulse      { 0%{transform:scale(1);opacity:.5} 100%{transform:scale(2.8);opacity:0} }
@keyframes progress   { from{transform:scaleX(0)} to{transform:scaleX(1)} }
@keyframes shimmerSlide{ 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
@keyframes skeletonPulse{ 0%,100%{opacity:.35} 50%{opacity:.7} }
@keyframes spinRing   { to{transform:rotate(360deg)} }

.hero{position:relative;min-height:100vh;display:flex;align-items:center;overflow:hidden;
  background-color:var(--bg-page);color:var(--text-primary);padding:120px 0 60px;
  z-index:1;transition:background-color .3s ease,color .3s ease}
.hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:160px;
  background:linear-gradient(to bottom,transparent 0%,var(--bg-page) 100%);
  pointer-events:none;z-index:2}

.hero .hero-ambient{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.hero .hero-ambient canvas{position:absolute;inset:0;width:100%;height:100%}

.hero .container{position:relative;z-index:3;max-width:1280px;margin:0 auto;padding:0 24px;width:100%}
.hero .hero-grid{display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center;margin-bottom:72px}

.hero-badge{display:inline-flex;align-items:center;gap:10px;padding:6px 16px;
  background:var(--gold-pale);border:1.5px solid var(--border-gold);border-radius:var(--radius-xl);
  font-size:.8rem;font-weight:700;font-family:var(--ff-body);color:var(--gold);
  letter-spacing:.04em;margin-bottom:24px}
.hero-badge .badge-pulse{width:8px;height:8px;background:#2eb85c;border-radius:50%;position:relative;flex-shrink:0}
.hero-badge .badge-pulse::after{content:'';position:absolute;inset:-4px;border-radius:50%;
  background:#2eb85c;animation:pulse 2s ease-out infinite}

.hero-svg-title{display:flex;flex-direction:column;gap:0;margin-bottom:12px;width:100%;
  max-width:520px;align-items:flex-start;margin-left:0;margin-right:auto}
@media(max-width:968px){
  .hero-svg-title{max-width:100%;align-items:center;margin-left:auto;margin-right:auto}
}
.hero-svg-line{width:100%;height:auto;overflow:visible}
.hero-svg-text{fill:transparent;stroke-width:1.5;paint-order:stroke fill}

/* ✅ Reduced Font Sizes */
.hero-svg-text--gu{font-family:'Noto Sans Gujarati',var(--ff-display);font-size:54px;font-weight:800;
  stroke:var(--gold);fill:var(--gold);filter:drop-shadow(0 4px 12px rgba(197,160,89,.2))}
.hero-svg-text--en{font-family:var(--ff-display);font-size:36px;font-style:italic;font-weight:500;
  stroke:var(--text-secondary);fill:var(--text-secondary);letter-spacing:.02em}

.hero-tagline{font-size:clamp(1rem,1.8vw,1.15rem);font-style:italic;font-family:var(--ff-display);
  color:var(--text-primary);margin-bottom:10px;font-weight:500;line-height:1.6}
.hero-desc{font-size:.95rem;font-family:'Noto Sans Gujarati',var(--ff-body);color:var(--text-secondary);
  line-height:1.75;margin-bottom:32px;max-width:460px}

.hero-buttons{display:flex;gap:14px;margin-bottom:36px;flex-wrap:wrap}
.hero-buttons button{display:inline-flex;align-items:center;gap:10px;padding:13px 28px;
  border-radius:var(--radius-md);font-size:.9rem;font-weight:600;font-family:var(--ff-body);
  cursor:pointer;transition:all var(--trans);letter-spacing:.04em}
.hero-buttons button svg{width:17px;height:17px;transition:transform var(--trans)}
.hero-buttons button:hover svg{transform:translateX(3px)}
.btn-primary{background:var(--navy);color:var(--gold);border:1px solid var(--gold)}
.btn-primary:hover{background:var(--gold);color:#fff;box-shadow:0 6px 22px rgba(197,160,89,.35);transform:translateY(-2px)}
.btn-secondary{background:transparent;color:var(--text-primary);border:1px solid var(--border-soft)}
.btn-secondary:hover{border-color:var(--gold);color:var(--gold);background:var(--gold-pale);transform:translateY(-2px)}

.trust-badges{display:flex;gap:20px;flex-wrap:wrap}
.trust-badges .trust-item{display:flex;align-items:center;gap:7px;font-size:.8rem;
  font-family:var(--ff-body);color:var(--text-muted)}

.hero-visual{perspective:1200px}
.hero-visual .slider-container{position:relative;width:100%;height:460px;
  border-radius:var(--radius-xl);transform-style:preserve-3d}
.hero-visual .slider-track{position:relative;width:100%;height:100%;transform-style:preserve-3d}

.hero-visual .slide{position:absolute;inset:0;border-radius:var(--radius-xl);overflow:hidden;
  transition:transform .7s cubic-bezier(.4,0,.2,1),opacity .7s ease;box-shadow:var(--shadow-lg)}
.hero-visual .slide.active{box-shadow:var(--shadow-lg),0 0 0 3px rgba(197,160,89,.25)}
.hero-visual .slide .slide-image-wrapper{position:relative;width:100%;height:100%;overflow:hidden}
.hero-visual .slide .slide-image-wrapper img{width:100%;height:100%;object-fit:cover;
  transition:transform .7s ease;display:block}
.hero-visual .slide.active .slide-image-wrapper img{transform:scale(1.04)}
.hero-visual .slide .slide-image-wrapper .slide-shimmer{position:absolute;inset:0;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);
  transform:translateX(-100%);animation:shimmerSlide 2.5s infinite}

.hero-visual .slide-skeleton-overlay{position:absolute;inset:0;border-radius:var(--radius-xl);
  background:rgba(0,0,0,0.42);backdrop-filter:blur(2px);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;
  z-index:20;pointer-events:none}
.hero-visual .slide-skeleton-ring{width:48px;height:48px;border-radius:50%;
  border:3px solid rgba(197,160,89,.2);border-top-color:var(--gold);
  animation:spinRing 1s linear infinite}
.hero-visual .slide-skeleton-text{font-size:.78rem;font-family:var(--ff-body);
  color:rgba(255,255,255,.7);letter-spacing:.06em;animation:skeletonPulse 1.8s ease-in-out infinite}

.hero-visual .slider-arrow{position:absolute;top:50%;transform:translateY(-50%);
  width:42px;height:42px;border-radius:50%;background:var(--bg-surface);
  border:1px solid var(--border-soft);box-shadow:var(--shadow-sm);color:var(--text-primary);
  display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:10;transition:all var(--trans)}
.hero-visual .slider-arrow svg{width:18px;height:18px}
.hero-visual .slider-arrow:hover{background:var(--gold);border-color:var(--gold);color:#fff;
  transform:translateY(-50%) scale(1.08);box-shadow:var(--shadow-md)}
.hero-visual .slider-arrow.prev{left:14px}
.hero-visual .slider-arrow.next{right:14px}

.hero-visual .slider-dots{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);
  display:flex;gap:8px;z-index:10}
.hero-visual .slider-dots .dot{position:relative;width:28px;height:4px;border-radius:var(--radius-sm);
  background:rgba(255,255,255,.4);border:none;cursor:pointer;overflow:hidden;transition:all var(--trans)}
.hero-visual .slider-dots .dot .dot-progress{position:absolute;inset:0;background:var(--gold);
  border-radius:var(--radius-sm);animation:progress 5s linear;transform-origin:left}
.hero-visual .slider-dots .dot.active{width:38px;background:rgba(197,160,89,.4)}
.hero-visual .slider-dots .dot:hover{background:rgba(255,255,255,.6)}

.hero-stats{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.stat-card{position:relative;overflow:hidden;background:var(--card-bg);border:1px solid var(--card-border);
  border-radius:14px;padding:20px 12px 16px;text-align:center;cursor:default;
  transition:transform .3s ease,border-color .3s ease,box-shadow .3s ease,background .3s ease;
  animation:fadeInUp .6s ease-out both;animation-delay:var(--delay,0s);
  z-index:2;box-shadow:0 2px 12px rgba(0,0,0,.06)}
.stat-card::before{content:'';position:absolute;inset:0;border-radius:14px;
  background:radial-gradient(120px circle at var(--mx,50%) var(--my,50%),var(--glow,rgba(197,160,89,.18)) 0%,transparent 70%);
  opacity:0;transition:opacity .35s ease;pointer-events:none;z-index:0}
.stat-card:hover::before{opacity:1}
.stat-card:hover{transform:translateY(-6px) scale(1.02);border-color:var(--border-gold);box-shadow:0 12px 32px rgba(0,0,0,.1)}
.stat-card .stat-icon{font-size:1.6rem;margin-bottom:8px;display:block;position:relative;z-index:1;transition:transform .3s ease}
.stat-card:hover .stat-icon{transform:scale(1.18) translateY(-2px)}
.stat-card .stat-value{font-size:1.05rem;font-weight:700;font-family:var(--ff-display);color:var(--gold);
  margin-bottom:4px;line-height:1;position:relative;z-index:1}
.stat-card .stat-label{font-size:.72rem;font-family:'Noto Sans Gujarati',var(--ff-body);
  color:var(--text-muted);letter-spacing:.04em;position:relative;z-index:1}

@media(max-width:968px){
  .hero .hero-grid{grid-template-columns:1fr;gap:40px;text-align:center}
  .hero-desc{margin-left:auto;margin-right:auto}
  .hero-buttons{justify-content:center}
  .trust-badges{justify-content:center}
  .hero-visual .slider-container{height:380px}
}
@media(max-width:768px){
  .hero{padding:100px 0 50px}
  .hero-stats{grid-template-columns:repeat(2,1fr)}
  /* ✅ Properly reduced fonts for Mobile screen to prevent overflow */
  .hero-svg-text--gu{font-size:38px !important}
  .hero-svg-text--en{font-size:26px !important}
}
`;
  document.head.appendChild(s);
}

const GRID_SIZE = 60, RAY_SPEED = 85, RAY_LEN = 200, CYCLE_PAUSE = 1800;
const RAY_DEFS = [
  { type: 'h', lane: 1, dir: 1, opacity: 0.45, width: 1.2 },
  { type: 'h', lane: 4, dir: -1, opacity: 0.38, width: 1.0 },
  { type: 'v', lane: 2, dir: 1, opacity: 0.42, width: 1.1 },
  { type: 'v', lane: 6, dir: -1, opacity: 0.35, width: 1.0 },
] as const;
type RayDef = typeof RAY_DEFS[number];
interface RayState { def: RayDef; head: number | null; done: boolean }
function initRay(def: RayDef, W: number, H: number): RayState {
  const span = def.type === 'h' ? W : H;
  return { def, head: def.dir === 1 ? -RAY_LEN : span + RAY_LEN, done: false };
}
function updateRay(ray: RayState, dt: number, W: number, H: number) {
  if (ray.head === null || ray.done) return;
  ray.head += ray.def.dir * RAY_SPEED * dt;
  const span = ray.def.type === 'h' ? W : H;
  if (ray.def.dir === 1 ? ray.head - RAY_LEN > span : ray.head + RAY_LEN < 0) ray.done = true;
}
function drawRay(ctx: CanvasRenderingContext2D, ray: RayState) {
  if (ray.head === null || ray.done) return;
  const { def, head } = ray;
  const pos = def.lane * GRID_SIZE, tail = head - def.dir * RAY_LEN;
  let grd: CanvasGradient;
  if (def.type === 'h') grd = ctx.createLinearGradient(tail, pos, head, pos);
  else grd = ctx.createLinearGradient(pos, tail, pos, head);
  grd.addColorStop(0, `rgba(197,160,89,0)`);
  grd.addColorStop(0.35, `rgba(197,160,89,${def.opacity * 0.25})`);
  grd.addColorStop(0.80, `rgba(197,160,89,${def.opacity})`);
  grd.addColorStop(1, `rgba(255,238,160,${def.opacity})`);
  ctx.beginPath(); ctx.strokeStyle = grd; ctx.lineWidth = def.width;
  if (def.type === 'h') { ctx.moveTo(tail, pos); ctx.lineTo(head, pos); }
  else { ctx.moveTo(pos, tail); ctx.lineTo(pos, head); }
  ctx.stroke();
  const tx = def.type === 'h' ? head : pos, ty = def.type === 'h' ? pos : head;
  const g2 = ctx.createRadialGradient(tx, ty, 0, tx, ty, 7);
  g2.addColorStop(0, `rgba(255,232,120,${def.opacity})`);
  g2.addColorStop(1, `rgba(197,160,89,0)`);
  ctx.beginPath(); ctx.fillStyle = g2; ctx.arc(tx, ty, 7, 0, Math.PI * 2); ctx.fill();
}
function drawGridLines(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.clearRect(0, 0, W, H);
  ctx.lineWidth = 0.5; ctx.strokeStyle = 'rgba(197,160,89,0.055)';
  for (let x = 0; x <= W; x += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += GRID_SIZE) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
function useGridAnimation(canvasRef: React.RefObject<HTMLCanvasElement>) {
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d')!; if (!ctx) return;
    let W = 0, H = 0, rafId = 0, last: number | null = null;
    let rays: RayState[] = [], cycleState: 'running' | 'pausing' = 'pausing', pauseTimer = 0;
    const el = canvas;
    const startCycle = () => { rays = RAY_DEFS.map(d => initRay(d, W, H)); cycleState = 'running'; };
    const resize = () => { W = el.offsetWidth; H = el.offsetHeight; el.width = W; el.height = H; };
    resize();
    const initTimer = setTimeout(startCycle, 500);
    const ro = new ResizeObserver(resize); ro.observe(el);
    const loop = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min((ts - last) / 1000, 0.05); last = ts;
      drawGridLines(ctx, W, H);
      if (cycleState === 'running') {
        rays.forEach(r => { updateRay(r, dt, W, H); drawRay(ctx, r); });
        if (rays.every(r => r.done)) { cycleState = 'pausing'; pauseTimer = 0; }
      } else {
        pauseTimer += dt * 1000;
        if (pauseTimer >= CYCLE_PAUSE) startCycle();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => { clearTimeout(initTimer); cancelAnimationFrame(rafId); ro.disconnect(); };
  }, [canvasRef]);
}

interface StatCardProps { stat: typeof stats[number]; delay: number }
function StatCard({ stat, delay }: StatCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const c = ref.current; if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    c.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const onLeave = () => { const c = ref.current; if (!c) return; c.style.setProperty('--mx', '50%'); c.style.setProperty('--my', '50%'); };
  return (
    <div ref={ref} className="stat-card"
      style={{ '--delay': `${delay}s`, '--glow': `rgba(${stat.glowColor},.22)` } as React.CSSProperties}
      onMouseMove={onMove} onMouseLeave={onLeave}>
      <span className="stat-icon">{stat.icon}</span>
      <div className="stat-value">{stat.value}</div>
      <div className="stat-label">{stat.label}</div>
    </div>
  );
}

interface SvgTitleLineProps { viewBox: string; text: string; y: number; className: string; custom: number; isMobile: boolean; vbWidth: number }
function SvgTitleLine({ viewBox, text, y, className, custom, isMobile, vbWidth }: SvgTitleLineProps) {
  const x = isMobile ? vbWidth / 2 : 12;
  const anchor = isMobile ? 'middle' : 'start';
  return (
    <svg viewBox={viewBox} xmlns="http://www.w3.org/2000/svg" className="hero-svg-line">
      <motion.text x={x} y={y} textAnchor={anchor}
        className={`hero-svg-text ${className}`}
        custom={custom} variants={svgLineVariants} style={{ strokeDasharray: 800 }}>
        {text}
      </motion.text>
    </svg>
  );
}

// ─── API config ───────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL || '';

function buildImageUrl(imagePath: string | null | undefined): string | null {
  if (!imagePath) return null;
  if (imagePath.startsWith('http')) return imagePath;
  const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
  return `${STORAGE_URL}/${cleanPath}`;
}

type SlideStatus = 'loading' | 'ready' | 'empty' | 'error';

interface SlideRecord {
  src: string;
  title_gu: string;
  title_en: string;
  subtitle_gu: string;
  subtitle_en: string;
  link_url: string | null;
}

function useSliderImages() {
  const [slides, setSlides] = useState<SlideRecord[]>([]);
  const [status, setStatus] = useState<SlideStatus>('loading');

  useEffect(() => {
    const ctrl = new AbortController();

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/public/sliders`, {
          headers: { 'Accept': 'application/json' },
          signal: ctrl.signal,
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const sliders: any[] = json.data || [];

        const active = sliders.find((s: any) => s.is_active !== false) ?? sliders[0];

        if (active?.slides?.length) {
          const mapped: SlideRecord[] = (active.slides as any[])
            .filter((sl: any) => sl.is_active !== false)
            .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((sl: any): SlideRecord | null => {
              const src = sl.image_url || buildImageUrl(sl.image_path);
              if (!src) return null;
              return {
                src,
                title_gu: sl.title_gu || '',
                title_en: sl.title_en || '',
                subtitle_gu: sl.subtitle_gu || '',
                subtitle_en: sl.subtitle_en || '',
                link_url: sl.link_url || null,
              };
            })
            .filter((s): s is SlideRecord => !!s);

          if (mapped.length > 0) {
            setSlides(mapped);
            setStatus('ready');
            return;
          }
        }

        setStatus('empty');
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.warn('[Hero] Slider API error:', err.message);
        setStatus('error');
      }
    })();

    return () => ctrl.abort();
  }, []);

  return { slides, status };
}

export default function Hero({ onNavigate }: HeroProps) {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const { slides, status } = useSliderImages();

  const sliderImages = slides.map((s, i) => ({
    src: s.src,
    title_gu: s.title_gu,
    title_en: s.title_en,
    subtitle_gu: s.subtitle_gu,
    subtitle_en: s.subtitle_en,
    captionGu: s.title_gu || slidesCaptions[i % slidesCaptions.length].captionGu,
    captionEn: s.title_en || slidesCaptions[i % slidesCaptions.length].captionEn,
  }));

  const SLIDE_COUNT = sliderImages.length;

  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useGridAnimation(canvasRef);

  useEffect(() => {
    if (SLIDE_COUNT > 0) setCurrent(SLIDE_COUNT * 1000);
  }, [SLIDE_COUNT]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setStatsVisible(true), { threshold: 0.2 }
    );
    const el = statsRef.current;
    if (el) obs.observe(el);
    return () => { if (el) obs.unobserve(el); };
  }, []);

  const next = useCallback(() => {
    if (isAnimating || SLIDE_COUNT < 2) return;
    setIsAnimating(true); setCurrent(c => c + 1);
    setTimeout(() => setIsAnimating(false), 700);
  }, [isAnimating, SLIDE_COUNT]);

  const prev = useCallback(() => {
    if (isAnimating || SLIDE_COUNT < 2) return;
    setIsAnimating(true); setCurrent(c => c - 1);
    setTimeout(() => setIsAnimating(false), 700);
  }, [isAnimating, SLIDE_COUNT]);

  const goTo = useCallback((target: number) => {
    if (isAnimating || SLIDE_COUNT < 1) return;
    const active = ((current % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT;
    let steps = target - active;
    if (steps === 0) return;
    if (steps < 0) steps += SLIDE_COUNT;
    setIsAnimating(true); setCurrent(c => c + steps);
    setTimeout(() => setIsAnimating(false), 700);
  }, [isAnimating, current, SLIDE_COUNT]);

  useEffect(() => {
    if (SLIDE_COUNT < 2) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next, SLIDE_COUNT]);

  const activeIndex = SLIDE_COUNT > 0 ? ((current % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT : 0;

  const activeSlideData = SLIDE_COUNT > 0 ? sliderImages[activeIndex] : undefined;

  const heroTitleGu = activeSlideData?.title_gu || DEFAULT_TITLE_GU;
  const heroTitleEn = activeSlideData?.title_en || DEFAULT_TITLE_EN;

  const heroTagline = lang === 'gu'
    ? (activeSlideData?.subtitle_gu || activeSlideData?.subtitle_en || t('tagline'))
    : (activeSlideData?.subtitle_en || activeSlideData?.subtitle_gu || t('tagline'));

  const renderSliderPanel = () => {
    if (status === 'loading') {
      return (
        <>
          <div className="slide active" style={{ zIndex: 5 }}>
            <div className="slide-image-wrapper">
              <img src={dummySlider} alt="Mega Offer" loading="eager" />
              <div className="slide-shimmer" />
            </div>
          </div>
          <div className="slide-skeleton-overlay">
            <div className="slide-skeleton-ring" />
            <span className="slide-skeleton-text">{t('loading')}</span>
          </div>
        </>
      );
    }

    if (status === 'empty' || status === 'error' || SLIDE_COUNT === 0) {
      return (
        <div className="slide active" style={{ zIndex: 5 }}>
          <div className="slide-image-wrapper">
            <img src={dummySlider} alt="Mega Offer" loading="eager" />
            <div className="slide-shimmer" />
          </div>
        </div>
      );
    }

    return (
      <>
        <div className="slider-track">
          {sliderImages.map((img, i) => {
            let offset = i - current;
            offset = offset % SLIDE_COUNT;
            if (offset > SLIDE_COUNT / 2) offset -= SLIDE_COUNT;
            if (offset < -SLIDE_COUNT / 2) offset += SLIDE_COUNT;
            const absOffset = Math.abs(offset);
            const isActive = i === activeIndex;
            return (
              <div key={i} className={`slide${isActive ? ' active' : ''}`}
                style={{
                  transform: `translateX(${offset * 60}%) translateZ(${isActive ? 0 : -200}px) rotateY(${offset * -15}deg) scale(${isActive ? 1 : 0.85})`,
                  opacity: absOffset > 1 ? 0 : 1 - absOffset * 0.4,
                  zIndex: isActive ? 10 : 5 - absOffset,
                }}>
                <div className="slide-image-wrapper">
                  <img
                    src={img.src}
                    alt={lang === 'gu' ? img.captionGu : img.captionEn}
                    loading={i === 0 ? 'eager' : 'lazy'}
                  />
                  <div className="slide-shimmer" />
                </div>
              </div>
            );
          })}
        </div>

        {SLIDE_COUNT > 1 && (
          <>
            <button className="slider-arrow prev" onClick={prev} aria-label="Previous">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6" /></svg>
            </button>
            <button className="slider-arrow next" onClick={next} aria-label="Next">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
            <div className="slider-dots">
              {sliderImages.map((_, i) => (
                <button key={i} className={`dot${i === activeIndex ? ' active' : ''}`}
                  onClick={() => goTo(i)} aria-label={`Slide ${i + 1}`}>
                  {i === activeIndex && <span className="dot-progress" />}
                </button>
              ))}
            </div>
          </>
        )}
      </>
    );
  };

  // ✅ SAFELY WRAP TEXT INTO MULTIPLE LINES
  const guMaxChars = isMobile ? 14 : 22; // Mobile ~14 chars, Desktop ~22 chars
  const enMaxChars = isMobile ? 22 : 34;

  const guLines = splitText(heroTitleGu, guMaxChars);
  const enLines = splitText(heroTitleEn, enMaxChars);

  return (
    <section className="hero">
      <div className="hero-ambient"><canvas ref={canvasRef} /></div>
      <div className="container">
        <div className="hero-grid">

          <div className="hero-content">
            <motion.div className="hero-badge" variants={fadeUp(0.1)} initial="hidden" animate="visible">
              <span className="badge-pulse" />
              <span>{t('currentPart')}</span>
            </motion.div>

            <motion.div className="hero-svg-title" initial="hidden" animate="visible" aria-label="Mega Offer">
              {/* ✅ Mapped multiple SVGs stacked vertically to act as word wrap */}
              {guLines.map((line, idx) => (
                <SvgTitleLine key={`gu-${idx}`} viewBox="0 0 500 80" vbWidth={500} text={line} y={60} className="hero-svg-text--gu" custom={0} isMobile={isMobile} />
              ))}
              {enLines.map((line, idx) => (
                <SvgTitleLine key={`en-${idx}`} viewBox="0 0 500 55" vbWidth={500} text={line} y={40} className="hero-svg-text--en" custom={1} isMobile={isMobile} />
              ))}
            </motion.div>

            <motion.p className="hero-tagline" variants={fadeUp(1.2)} initial="hidden" animate="visible">
              {heroTagline}
            </motion.p>
            {/* <motion.p className="hero-desc" variants={fadeUp(1.4)} initial="hidden" animate="visible">
              {t('heroSubtitle')}
            </motion.p> */}

            <motion.div className="hero-buttons" variants={fadeUp(1.6)} initial="hidden" animate="visible">
              <button className="btn-primary" onClick={() => onNavigate('schemes')}>
                <span>{t('joinNow')}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </button>
              <button className="btn-secondary" onClick={() => onNavigate('results')}>
                <span>{t('viewResults')}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
              </button>
            </motion.div>

            <motion.div className="trust-badges" variants={fadeUp(1.8)} initial="hidden" animate="visible">
              <div className="trust-item"><span>🔒</span><span>{t('securePayment')}</span></div>
              <div className="trust-item"><span>⚡</span><span>{t('instantResults')}</span></div>
              <div className="trust-item"><span>🛡️</span><span>{t('trusted')}</span></div>
            </motion.div>
          </div>

          <motion.div className="hero-visual"
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5, ease }}>
            <div className="slider-container">
              {renderSliderPanel()}
            </div>
          </motion.div>
        </div>

        <div className={`hero-stats${statsVisible ? ' visible' : ''}`} ref={statsRef}>
          {stats.map((stat, i) => <StatCard key={i} stat={stat} delay={i * 0.1} />)}
        </div>
      </div>
    </section>
  );
}
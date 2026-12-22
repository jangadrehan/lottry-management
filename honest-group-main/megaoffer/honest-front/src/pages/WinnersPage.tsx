import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { useLang } from '../hooks/useLang';
import api from '../service/api_helper';
import { getAllSchemes } from '../service/api/Offer';

/* ─── Professional Icons ─── */
const Icon = {
    trophy: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
            <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
    ),
    medal: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="9" r="5" />
            <path d="m9 14-2 8" />
            <path d="m15 14 2 8" />
            <path d="M12 9v.01" />
        </svg>
    ),
    search: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
        </svg>
    ),
    close: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    ),
    arrowLeft: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
        </svg>
    ),
};

interface Winner {
    id: number;
    ticket_number: string;
    prize_name: string;
    prize_amount?: number | null;
}

/* ─── Grid Animation (Exact match to Hero) ─── */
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
interface RayState { def: RayDef; head: number | null; done: boolean; }

function initRay(def: RayDef, W: number, H: number): RayState {
    const span = def.type === 'h' ? W : H;
    const head = def.dir === 1 ? -RAY_LEN : span + RAY_LEN;
    return { def, head, done: false };
}

function updateRay(ray: RayState, dt: number, W: number, H: number): void {
    if (ray.head === null || ray.done) return;
    ray.head += ray.def.dir * RAY_SPEED * dt;
    const span = ray.def.type === 'h' ? W : H;
    const fin = ray.def.dir === 1 ? ray.head - RAY_LEN > span : ray.head + RAY_LEN < 0;
    if (fin) ray.done = true;
}

function drawRay(ctx: CanvasRenderingContext2D, ray: RayState, W: number, H: number): void {
    if (ray.head === null || ray.done) return;
    const { def, head } = ray;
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

    ctx.beginPath();
    ctx.strokeStyle = grd;
    ctx.lineWidth = def.width;
    if (def.type === 'h') { ctx.moveTo(tail, pos); ctx.lineTo(head, pos); }
    else { ctx.moveTo(pos, tail); ctx.lineTo(pos, head); }
    ctx.stroke();

    const tx = def.type === 'h' ? head : pos;
    const ty = def.type === 'h' ? pos : head;
    const g2 = ctx.createRadialGradient(tx, ty, 0, tx, ty, 7);
    g2.addColorStop(0, `rgba(255,232,120,${op})`);
    g2.addColorStop(1, `rgba(197,160,89,0)`);
    ctx.beginPath();
    ctx.fillStyle = g2;
    ctx.arc(tx, ty, 7, 0, Math.PI * 2);
    ctx.fill();
}

function drawGridLines(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = `rgba(197,160,89,0.055)`;
    for (let x = 0; x <= W; x += GRID_SIZE) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += GRID_SIZE) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
}

function useGridAnimation(canvasRef: React.RefObject<HTMLCanvasElement>) {
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
        if (!ctx) return;

        let W = 0, H = 0, rafId = 0, last: number | null = null;
        let rays: RayState[] = [];
        let cycleState: 'running' | 'pausing' = 'pausing';
        let pauseTimer = 0;

        function startCycle() {
            rays = RAY_DEFS.map(d => initRay(d, W, H));
            cycleState = 'running';
        }

        function resize() {
            if (!canvas) return;
            const parent = canvas.parentElement;
            W = (parent ? parent.offsetWidth : canvas.offsetWidth) || 800;
            H = (parent ? parent.offsetHeight : canvas.offsetHeight) || 600;
            canvas.width = Math.floor(W);
            canvas.height = Math.floor(H);
        }

        resize();
        const initTimer = setTimeout(startCycle, 300);

        const ro = new ResizeObserver(() => resize());
        ro.observe(canvas);

        function loop(ts: number) {
            if (!last) last = ts;
            const dt = Math.min((ts - last) / 1000, 0.05);
            last = ts;

            drawGridLines(ctx, W, H);

            if (cycleState === 'running') {
                rays.forEach(r => { updateRay(r, dt, W, H); drawRay(ctx, r, W, H); });
                if (rays.every(r => r.done)) { cycleState = 'pausing'; pauseTimer = 0; }
            } else {
                pauseTimer += dt * 1000;
                if (pauseTimer >= CYCLE_PAUSE) startCycle();
            }
            rafId = requestAnimationFrame(loop);
        }

        rafId = requestAnimationFrame(loop);

        return () => {
            clearTimeout(initTimer);
            cancelAnimationFrame(rafId);
            ro.disconnect();
        };
    }, [canvasRef]);
}

/* ═══════════════════════════════════════════════════════ */
const BATCH_SIZE = 40;

/* ═══════════════════════════════════════════════════════ */
export default function WinnersPage() {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const { t, lang } = useLang();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useGridAnimation(canvasRef);

    const state = location.state as {
        winners?: Winner[];
        offerName?: string;
        round?: string;
        offerId?: string;
        installmentId?: string;
        lang?: string;
    } | null;

    const offerIdParam = searchParams.get('offerId') || state?.offerId || '';
    const installmentIdParam = searchParams.get('installmentId') || state?.installmentId || '';
    const roundParam = searchParams.get('round') || state?.round || '';
    const offerNameParam = searchParams.get('offerName') || state?.offerName || '';

    const [winners, setWinners] = useState<Winner[]>(state?.winners ?? []);
    const [offerName, setOfferName] = useState<string>(offerNameParam);
    const [round, setRound] = useState<string>(roundParam);
    const [loading, setLoading] = useState<boolean>(!state?.winners && !!(offerIdParam && installmentIdParam));
    const [searchQuery, setSearchQuery] = useState('');
    const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
    const sentinelRef = useRef<HTMLTableRowElement | null>(null);

    const pageLang = state?.lang || lang || 'en';

    // Fetch winners from API if not passed via location state
    const fetchWinnersData = useCallback(async () => {
        if (state?.winners && state.winners.length > 0) {
            return;
        }
        if (!offerIdParam || !installmentIdParam) {
            return;
        }

        setLoading(true);
        try {
            const [winnersRes, schemes] = await Promise.all([
                api.get(`/winners/scheme/${offerIdParam}/installment/${installmentIdParam}`),
                getAllSchemes().catch(() => []),
            ]);

            const resData = winnersRes.data;
            const list = Array.isArray(resData?.data) ? resData.data : (Array.isArray(resData) ? resData : []);
            setWinners(list);

            if (!offerName && schemes.length > 0) {
                const foundScheme = schemes.find(s => s.id.toString() === offerIdParam);
                if (foundScheme) {
                    setOfferName(pageLang === 'gu' ? (foundScheme.titleGu || foundScheme.name) : (foundScheme.titleEn || foundScheme.name));
                }
            }
            if (!round && roundParam) {
                setRound(roundParam);
            }
        } catch (err) {
            console.error('Failed to load winners:', err);
        } finally {
            setLoading(false);
        }
    }, [state?.winners, offerIdParam, installmentIdParam, offerName, round, roundParam, pageLang]);

    useEffect(() => {
        fetchWinnersData();
    }, [fetchWinnersData]);

    const filteredWinners = useMemo(() => {
        if (!searchQuery.trim()) return winners;
        const q = searchQuery.trim().toLowerCase();
        return winners.filter(w => w.ticket_number.toLowerCase().includes(q));
    }, [winners, searchQuery]);

    // Reset visibleCount whenever search query or winners change
    useEffect(() => {
        setVisibleCount(BATCH_SIZE);
    }, [searchQuery, winners]);

    // Progressive Lazy Load: IntersectionObserver to load next batch on scroll
    useEffect(() => {
        if (visibleCount >= filteredWinners.length) return;
        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredWinners.length));
                }
            },
            { rootMargin: '350px' }
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [visibleCount, filteredWinners.length]);

    const visibleWinners = useMemo(() => {
        return filteredWinners.slice(0, visibleCount);
    }, [filteredWinners, visibleCount]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    const title = round
        ? (pageLang === 'gu' ? `${offerName || 'ઓફર'} — ${t('round')} ${round}` : `${offerName || 'Offer'} — ${t('round')} ${round}`)
        : (offerName || t('results'));

    /* ── Loading State ── */
    if (loading) {
        return (
            <div className="winners-page" style={styles.page}>
                <style>{globalStyles}</style>
                <canvas ref={canvasRef} className="winners-bg-canvas" />
                <div className="winners-container" style={styles.container}>
                    <div style={styles.topBar}>
                        <Link to="/results" style={styles.backLink}>
                            <span style={styles.backIcon}>{Icon.arrowLeft}</span>
                            {t('back')}
                        </Link>
                    </div>
                    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                        <div className="wov-spinner" />
                        <p style={{ fontFamily: 'var(--ff-body)', color: 'var(--text-muted)', marginTop: 16 }}>
                            {t('loading')}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    /* ── No-data fallback ── */
    if (!state && winners.length === 0 && !loading) {
        return (
            <div className="winners-page" style={styles.page}>
                <style>{globalStyles}</style>
                <canvas ref={canvasRef} className="winners-bg-canvas" />
                <div className="winners-container" style={styles.container}>
                    <div style={styles.topBar}>
                        <Link to="/results" style={styles.backLink}>
                            <span style={styles.backIcon}>{Icon.arrowLeft}</span>
                            {t('back')}
                        </Link>
                    </div>
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <p style={{ fontFamily: 'var(--ff-body)', color: 'var(--text-muted)' }}>
                            {t('noDataAvailable')}
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="winners-page" style={styles.page}>
            <style>{globalStyles}</style>

            <canvas ref={canvasRef} className="winners-bg-canvas" />

            <div className="winners-container" style={styles.container}>

                {/* Back button */}
                <div style={styles.topBar}>
                    <Link to="/results" style={styles.backLink}>
                        <span style={styles.backIcon}>{Icon.arrowLeft}</span>
                        {t('back')}
                    </Link>
                </div>

                {/* Header */}
                <div style={styles.header}>
                    <div style={styles.trophyBox}>{Icon.trophy}</div>
                    <h1 style={styles.title}>{title}</h1>
                    <p style={styles.subtitle}>
                        {filteredWinners.length} {t('Winners')}
                    </p>
                </div>

                {/* Search Bar */}
                <div style={styles.searchWrapper}>
                    <span style={styles.searchIcon}>{Icon.search}</span>
                    <input
                        type="text"
                        placeholder={t('searchTicketPlaceholder')}
                        value={searchQuery}
                        onChange={handleSearchChange}
                        style={styles.searchInput}
                        aria-label={t('searchTicketAria')}
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            style={styles.clearBtn}
                            aria-label="Clear"
                        >
                            {Icon.close}
                        </button>
                    )}
                </div>

                {/* Table */}
                {filteredWinners.length === 0 ? (
                    <div style={styles.emptyState}>
                        <p>{t('noResultsFound')}</p>
                    </div>
                ) : (
                    <div style={styles.tableContainer}>
                        <table style={styles.table}>
                            <thead>
                                <tr style={styles.tableHeaderRow}>
                                    <th style={styles.thRank}>{t('rank')}</th>
                                    <th style={styles.thTicket}>{t('ticketNo')}</th>
                                    <th style={styles.thPrize}>{t('prize')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleWinners.map((w, idx) => {
                                    const rank = idx + 1;
                                    const isTop = rank <= 3;
                                    return (
                                        <tr
                                            key={w.id || `${w.ticket_number}-${idx}`}
                                            style={{ ...styles.tableRow, ...(isTop ? styles.topRow : {}) }}
                                        >
                                            <td style={styles.tdRank}>
                                                <span className={`wov-rank ${rank === 1 ? 'r1' : rank === 2 ? 'r2' : rank === 3 ? 'r3' : ''}`}>
                                                    {rank}
                                                </span>
                                            </td>
                                            <td style={styles.tdTicket}>
                                                <span style={styles.ticketChip}>
                                                    {isTop && (
                                                        <span style={{
                                                             ...styles.ticketMedal,
                                                             color: rank === 1 ? 'var(--gold)' : rank === 2 ? '#9e9e9e' : '#cd7f32',
                                                         }}>
                                                            {Icon.medal}
                                                        </span>
                                                    )}
                                                    {w.ticket_number}
                                                </span>
                                            </td>
                                            <td style={styles.tdPrize}>
                                                <div style={styles.prizeName}>{w.prize_name}</div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {/* Progressive loading sentinel */}
                                {visibleCount < filteredWinners.length && (
                                    <tr ref={sentinelRef}>
                                        <td colSpan={3} style={{ textAlign: 'center', padding: '16px', color: 'var(--text-muted)' }}>
                                            <div className="wov-loading-dot" />
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

/* ─── Inline Styles ─── */
const styles: Record<string, React.CSSProperties> = {
    page: {
        position: 'relative',
        minHeight: '100vh',
        background: 'var(--bg-page)',
        padding: '80px 20px 80px',
        fontFamily: 'var(--ff-body)',
        color: 'var(--text-primary)',
        transition: 'background-color 0.3s ease, color 0.3s ease',
    },
    container: {
        position: 'relative',
        zIndex: 1,
        maxWidth: '1100px',
        margin: '0 auto',
        background: 'var(--card-bg)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid var(--border-gold)',
        borderRadius: 'var(--radius-xl)',
        padding: 'clamp(28px, 5vw, 48px)',
        boxShadow: 'var(--shadow-sm), inset 0 0 0 1px var(--glass-border)',
    },
    topBar: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: '20px',
    },
    backLink: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        color: 'var(--gold)',
        textDecoration: 'none',
        fontWeight: 700,
        fontSize: '0.88rem',
        letterSpacing: '0.01em',
        padding: '7px 14px 7px 10px',
        borderRadius: 10,
        border: '1.5px solid var(--border-gold)',
        background: 'rgba(var(--gold-rgb),0.06)',
        transition: 'background 0.18s, color 0.18s',
        fontFamily: 'var(--ff-body)',
    },
    backIcon: {
        width: 16,
        height: 16,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    header: {
        textAlign: 'center',
        marginBottom: '36px',
    },
    trophyBox: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 56,
        height: 56,
        background: 'linear-gradient(135deg, var(--gold), #8a6a2a)',
        borderRadius: 16,
        marginBottom: 16,
        boxShadow: '0 4px 14px rgba(var(--gold-rgb),0.35)',
        color: '#fff',
    },
    title: {
        fontSize: 'clamp(1.25rem, 2.8vw, 1.75rem)',
        fontWeight: 700,
        margin: '0 0 6px',
        lineHeight: 1.25,
        letterSpacing: '-0.01em',
        fontFamily: 'var(--ff-body)',
        color: 'var(--text-primary)',
    },
    subtitle: {
        fontSize: '0.9rem',
        color: 'var(--gold)',
        fontWeight: 600,
        margin: '0 0 4px',
        fontFamily: 'var(--ff-body)',
    },
    searchWrapper: {
        position: 'relative',
        maxWidth: 420,
        margin: '0 auto 36px',
        display: 'flex',
        alignItems: 'center',
    },
    searchIcon: {
        position: 'absolute',
        left: 14,
        color: 'var(--text-muted)',
        width: 18,
        height: 18,
        zIndex: 2,
    },
    searchInput: {
        width: '100%',
        padding: '12px 40px 12px 42px',
        borderRadius: 12,
        border: '1.5px solid var(--border-gold)',
        background: 'var(--input-bg)',
        fontSize: '0.95rem',
        fontFamily: 'var(--ff-body)',
        outline: 'none',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        boxSizing: 'border-box',
        color: 'var(--text-primary)',
    },
    clearBtn: {
        position: 'absolute',
        right: 10,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: 'var(--text-muted)',
        padding: 4,
        display: 'flex',
        alignItems: 'center',
        zIndex: 2,
    },
    tableContainer: {
        overflowX: 'auto',
        borderRadius: 14,
        border: '1.5px solid var(--border-gold)',
        background: 'var(--glass-bg)',
        WebkitOverflowScrolling: 'touch',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        minWidth: 480,
        fontFamily: 'var(--ff-body)',
    },
    tableHeaderRow: {
        background: 'var(--bg-surface-2)',
        borderBottom: '2px solid var(--border-gold)',
        position: 'sticky' as const,
        top: 0,
    },
    thRank: {
        padding: '14px 16px',
        fontWeight: 700,
        color: 'var(--gold)',
        textTransform: 'uppercase',
        letterSpacing: '.08em',
        fontSize: '0.72rem',
        textAlign: 'center',
        width: 80,
        fontFamily: 'var(--ff-body)',
    },
    thTicket: {
        padding: '14px 16px 14px 32px',
        fontWeight: 700,
        color: 'var(--gold)',
        textTransform: 'uppercase',
        letterSpacing: '.08em',
        fontSize: '0.72rem',
        textAlign: 'left',
        fontFamily: 'var(--ff-body)',
    },
    thPrize: {
        padding: '14px 16px',
        fontWeight: 700,
        color: 'var(--gold)',
        textTransform: 'uppercase',
        letterSpacing: '.08em',
        fontSize: '0.72rem',
        textAlign: 'left',
        fontFamily: 'var(--ff-body)',
    },
    tableRow: {
        borderBottom: '1px solid var(--border-gold)',
        transition: 'background 0.15s',
    },
    topRow: {
        background: 'rgba(var(--gold-rgb),0.06)',
    },
    tdRank: { textAlign: 'center', padding: '16px' },
    tdTicket: { padding: '16px 16px 16px 32px' },
    tdPrize: { padding: '16px' },
    ticketChip: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 14px',
        background: 'rgba(var(--gold-rgb),0.08)',
        border: '1.5px solid var(--border-gold)',
        borderRadius: 24,
        fontSize: '0.9rem',
        fontWeight: 700,
        color: 'var(--text-primary)',
        letterSpacing: '.02em',
        fontFamily: 'var(--ff-body)',
    },
    ticketMedal: {
        width: 14,
        height: 14,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    prizeName: {
        fontWeight: 700,
        fontSize: '0.95rem',
        color: 'var(--text-primary)',
        fontFamily: 'var(--ff-body)',
        letterSpacing: '-0.01em',
    },
    emptyState: {
        textAlign: 'center',
        padding: '3rem',
        color: 'var(--text-muted)',
        fontFamily: 'var(--ff-body)',
    },
};

/* ── Global Styles ── */
const globalStyles = `
  .winners-bg-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    pointer-events: none;
    z-index: 0;
  }

  .winners-page {
    position: relative;
    isolation: isolate;
  }

  .wov-spinner {
    width: 36px;
    height: 36px;
    border: 3px solid var(--border-gold);
    border-top-color: var(--gold);
    border-radius: 50%;
    margin: 0 auto;
    animation: wov-spin 0.7s linear infinite;
  }
  @keyframes wov-spin { to { transform: rotate(360deg); } }

  .wov-loading-dot {
    width: 8px;
    height: 8px;
    background: var(--gold);
    border-radius: 50%;
    margin: 0 auto;
    animation: wov-pulse 1s infinite alternate;
  }
  @keyframes wov-pulse { from { opacity: 0.3; transform: scale(0.8); } to { opacity: 1; transform: scale(1.3); } }

  .wov-rank {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    font-size: 0.82rem;
    font-weight: 700;
    border: 1.5px solid var(--border-gold);
    color: var(--text-muted);
    background: var(--bg-surface);
    font-family: var(--ff-body);
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
    transition: background-color 0.3s ease, color 0.3s ease;
  }
  .wov-rank.r1 {
    background: linear-gradient(135deg, var(--gold), #8a6a2a);
    border-color: var(--gold);
    color: #fff;
    box-shadow: 0 3px 12px rgba(var(--gold-rgb),0.45);
    width: 40px;
    height: 40px;
    font-size: 0.9rem;
  }
  .wov-rank.r2 {
    background: linear-gradient(135deg, #bdbdbd, #757575);
    border-color: #bdbdbd;
    color: #fff;
    box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  }
  .wov-rank.r3 {
    background: linear-gradient(135deg, #cd7f32, #8b4513);
    border-color: #cd7f32;
    color: #fff;
    box-shadow: 0 2px 8px rgba(205,127,50,0.3);
  }

  .winners-page input::placeholder {
    color: var(--text-muted);
    font-family: var(--ff-body);
  }
  .winners-page input:focus {
    border-color: var(--gold) !important;
    box-shadow: 0 0 0 3px rgba(var(--gold-rgb),0.1);
  }

  .winners-page a[href]:hover {
    background: rgba(var(--gold-rgb),0.12) !important;
    color: #a07835 !important;
  }

  @media (max-width: 600px) {
    .winners-page {
      padding: 70px 8px 30px;
    }
    .winners-container {
      padding: 16px 12px !important;
      border-radius: 14px !important;
    }
    .winners-container table {
      min-width: 300px !important;
    }
    .winners-container th,
    .winners-container td {
      padding: 8px 6px !important;
      font-size: 0.75rem !important;
    }
    .wov-rank {
      width: 28px !important;
      height: 28px !important;
      font-size: 0.7rem !important;
    }
    .wov-rank.r1 {
      width: 32px !important;
      height: 32px !important;
      font-size: 0.8rem !important;
    }
  }
`;
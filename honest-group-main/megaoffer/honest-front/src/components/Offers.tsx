import { useRef, useEffect, useState } from 'react';
import { useLang } from '../hooks/useLang';
import { getAllSchemes, type Scheme } from '../service/api/Offer';

interface OffersProps {
  onNavigate: (page: string, params?: Record<string, unknown>) => void;
}

interface OfferCardProps {
  scheme: Scheme;
  lang: string;
  onNavigate: OffersProps['onNavigate'];
  index: number;
  total: number;
}

function OfferCard({ scheme, lang, onNavigate, index, total }: OfferCardProps) {
  const { t } = useLang();
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const prizeLabel = scheme.prize_description
    ? scheme.prize_description
    : scheme.gifts && scheme.gifts.length > 0
      ? scheme.gifts.map((g: { name: any }) => g.name).join(', ')
      : '—';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
    const wrap = wrapRef.current;
    const card = cardRef.current;
    if (!wrap || !card) return;
    const rect = wrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const tiltX = (y - 0.5) * -22;
    const tiltY = (x - 0.5) * 22;
    wrap.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
    card.style.setProperty('--glow-opacity', '1');
  };

  const handleMouseLeave = () => {
    const wrap = wrapRef.current;
    const card = cardRef.current;
    if (!wrap || !card) return;
    wrap.style.transform = `perspective(900px) rotateX(0deg) rotateY(0deg)`;
    card.style.setProperty('--glow-opacity', '0');
  };

  const handleClick = () => {
    onNavigate('results', { offerId: scheme.id, schemeName: scheme.name });
  };

  const delay = `${index * 80}ms`;

  return (
    <div
      ref={wrapRef}
      className="card-tilt-wrap"
      style={{ '--delay': delay } as React.CSSProperties}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div
        ref={cardRef}
        className="offer-card"
        style={{ '--mx': '50%', '--my': '50%', '--glow-opacity': '0' } as React.CSSProperties}
      >
        <div className="card-glow" />
        <div className="card-shine" />
        <div className="card-inner">
          <div className="card-accent-bar" />
          <div className="card-header">
            <div className="part-badge">
              <span className="part-num">{scheme.name}</span>
              <span className="part-lbl">{t('part')}</span>
            </div>
          </div>
          <div className="prize-row">
            <svg className="trophy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
            <span className="prize-text" title={prizeLabel}>{prizeLabel}</span>
          </div>
          <div className="card-footer">
            <button
              className="btn-info"
              onClick={(e) => { e.stopPropagation(); onNavigate('results', { offerId: scheme.id, tab: 'member' }); }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              {t('info')}
            </button>
            <button className="btn-result" onClick={(e) => { e.stopPropagation(); handleClick(); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              {t('result')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="card-tilt-wrap skeleton-wrap">
      <div className="offer-card skeleton-card">
        <div className="card-inner">
          <div className="sk sk-header" />
          <div className="sk sk-prize" />
          <div className="sk sk-footer" />
        </div>
      </div>
    </div>
  );
}

function gridClass(count: number): string {
  if (count === 1) return 'single';
  if (count === 2) return 'two';
  return '';
}

export default function Offers({ onNavigate }: OffersProps) {
  const { t, lang } = useLang();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [skeletonCount, setSkeletonCount] = useState(3);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => {
      abortController.abort();
    }, 10000);

    let cancelled = false;
    setLoading(true);
    setError(null);

    getAllSchemes(abortController.signal)
      .then((data) => {
        if (!cancelled) {
          const activeList = data.filter((s: any) => s.is_active === 1 || s.is_active === true || s.is_active === "1" || s.status === "active");
          setSchemes(activeList);
          setSkeletonCount(activeList.length > 0 ? activeList.length : 3);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          if (err.name === 'AbortError') {
            setError('Request timed out. Please try again.');
          } else {
            setError(err.message);
          }
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
        clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      abortController.abort();
      clearTimeout(timeoutId);
    };
  }, []);

  const sorted = [...schemes].reverse();

  return (
    <section className="offers-page" id="offers">
      <div className="container">
        <div className="header">
          <div className="tag"><span className="pulse" />{t('offersBadge')}</div>
          <div className="divider" />
          <h1>{t('megaOffers')}</h1>
          {/* <p>{t('offersDesc')}</p> */}
        </div>

        <div className={`grid ${loading ? gridClass(skeletonCount) : gridClass(sorted.length)}`}>
          {loading ? (
            Array.from({ length: skeletonCount }).map((_, i) => <SkeletonCard key={i} />)
          ) : error ? (
            <div className="error-box">
              <p>{t('loadError')}{error}</p>
              <button onClick={() => window.location.reload()}>
                {t('retry')}
              </button>
            </div>
          ) : sorted.length === 0 ? (
            <div className="empty">{t('noOffers')}</div>
          ) : (
            sorted.map((scheme, i) => (
              <OfferCard
                key={scheme.id}
                scheme={scheme}
                lang={lang}
                onNavigate={onNavigate}
                index={i}
                total={sorted.length}
              />
            ))
          )}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&display=swap');

        .offers-page {
          min-height: 100vh;
          padding: clamp(90px,12vh,130px) 0 clamp(60px,8vh,100px);
          background: var(--bg-page);
          color: var(--text-primary);
          transition: background-color 0.3s ease, color 0.3s ease;
          position: relative;
        }
        .offers-page::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 160px;
          background: linear-gradient(to bottom, var(--bg-page) 0%, transparent 100%);
          pointer-events: none;
          z-index: 0;
        }
        .offers-page .container {
          max-width: 1160px;
          margin: 0 auto;
          padding: 0 clamp(16px,4vw,40px);
          position: relative;
          z-index: 1;
        }

        .offers-page .header {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: clamp(36px,5vw,56px);
        }
        .offers-page .header .tag {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 16px;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-gold);
          border-radius: 50px;
          font-size: 11px;
          font-weight: 700;
          color: var(--gold);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 14px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.06);
          width: fit-content;
        }
        .offers-page .header .tag .pulse {
          width: 7px; height: 7px;
          background: var(--green);
          border-radius: 50%;
          flex-shrink: 0;
          display: inline-block;
          animation: pulseAnim 2s infinite;
        }
        @keyframes pulseAnim {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:0.5; transform:scale(1.4); }
        }
        .offers-page .header .divider {
          width: 40px; height: 3px;
          background: var(--gold);
          border-radius: 2px;
          margin: 0 auto 16px;
        }
        .offers-page .header h1 {
          font-size: clamp(2rem,5vw,3rem);
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 10px;
          line-height: 1.2;
        }
        .offers-page .header p {
          font-style: italic;
          color: var(--text-muted);
          font-size: clamp(0.85rem,2vw,1rem);
          max-width: 520px;
          margin: 0 auto;
          line-height: 1.7;
        }

        .offers-page .grid {
          display: grid;
          /* FIX: Changed 1fr to minmax(0, 1fr) to force grid to contain long text */
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: clamp(14px,2.5vw,28px);
          align-items: start;
        }
        .offers-page .grid.single {
          display: flex;
          justify-content: center;
        }
        .offers-page .grid.single .card-tilt-wrap {
          width: min(100%, 360px);
        }
        .offers-page .grid.two {
          /* FIX: Changed 1fr to minmax(0, 1fr) */
          grid-template-columns: repeat(2, minmax(0, 1fr));
          max-width: 720px;
          margin: 0 auto;
        }

        .skeleton-wrap {
          min-height: 200px;
        }

        .card-tilt-wrap {
          transform-style: preserve-3d;
          transition: transform 0.08s linear;
          cursor: pointer;
          border-radius: 22px;
          animation: cardIn 0.55s cubic-bezier(0.22,1,0.36,1) both;
          animation-delay: var(--delay, 0ms);
          will-change: transform;
          touch-action: pan-y !important;
          -webkit-tap-highlight-color: transparent;
        }
        @keyframes cardIn {
          from { opacity:0; transform: perspective(900px) translateY(32px) scale(0.97); }
          to   { opacity:1; transform: perspective(900px) translateY(0) scale(1); }
        }
        .card-tilt-wrap:not(:hover) {
          transition: transform 0.45s cubic-bezier(0.22,1,0.36,1);
        }

        .offers-page .offer-card {
          position: relative;
          border-radius: 22px;
          overflow: hidden;
          width: 100%; /* Ensure card takes exactly 100% of grid cell */
          touch-action: pan-y !important;
        }

        .offers-page .offer-card .card-glow {
          position: absolute;
          inset: -1px;
          border-radius: 22px;
          pointer-events: none !important;
          z-index: 0;
          background: radial-gradient(
            120px circle at var(--mx,50%) var(--my,50%),
            rgba(var(--gold-rgb),0.15) 0%,
            transparent 70%
          );
          opacity: var(--glow-opacity,0);
          transition: opacity 0.25s ease;
        }

        .offers-page .offer-card .card-shine {
          position: absolute;
          inset: 0;
          border-radius: 22px;
          pointer-events: none !important;
          z-index: 3;
          background: linear-gradient(
            115deg,
            transparent 40%,
            rgba(255,255,255,0.03) 50%,
            transparent 60%
          );
          background-size: 200% 100%;
          background-position: 200% 0;
          transition: background-position 0s;
        }
        .card-tilt-wrap:hover .card-shine {
          background-position: -200% 0;
          transition: background-position 0.55s ease;
        }

        .offers-page .offer-card .card-inner {
          position: relative;
          z-index: 2;
          background: var(--card-bg);
          backdrop-filter: blur(20px);
          border: 1.5px solid var(--border-gold);
          border-radius: 22px;
          padding: 26px 24px 22px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          box-shadow:
            0 4px 24px rgba(0,0,0,0.08),
            0 1px 0 rgba(255,255,255,0.06) inset,
            0 -1px 0 rgba(0,0,0,0.12) inset;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
          width: 100%; /* Ensure card-inner doesn't stretch */
          box-sizing: border-box;
          touch-action: pan-y !important;
        }

        .card-tilt-wrap:hover .card-inner {
          border-color: rgba(var(--gold-rgb),0.4);
          box-shadow:
            0 16px 40px rgba(0,0,0,0.14),
            0 2px 8px rgba(0,0,0,0.08),
            0 1px 0 rgba(255,255,255,0.06) inset;
        }

        .offers-page .card-accent-bar {
          position: absolute;
          top: 0; left: 24px; right: 24px;
          height: 2px;
          border-radius: 0 0 2px 2px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 4;
          pointer-events: none !important;
        }

        .offers-page .card-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
        }
        .offers-page .part-badge {
          display: flex;
          align-items: baseline;
          gap: 7px;
        }
        .offers-page .part-num {
          font-size: clamp(3rem,5.5vw,4rem);
          font-weight: 800;
          color: var(--gold);
          line-height: 1;
          letter-spacing: -0.02em;
          transition: transform 0.3s ease;
          display: block;
        }

        .card-tilt-wrap:hover .part-num {
          transform: scale(1.02);
        }

        .offers-page .part-lbl {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--text-muted);
          letter-spacing: 0.1em;
          padding-bottom: 4px;
        }

        .offers-page .prize-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 14px;
          border-radius: 12px;
          background: var(--gold-pale);
          border: 1px solid var(--border-gold);
          min-width: 0;
          max-width: 100%; /* FIX: Prevents row from stretching beyond card */
          box-sizing: border-box; /* FIX: Ensures padding doesn't add to width */
          transition: background 0.2s ease, border-color 0.2s ease;
        }

        .card-tilt-wrap:hover .prize-row {
          background: var(--gold-pale);
          border-color: var(--border-gold);
        }

        .offers-page .trophy-icon {
          width: 17px; height: 17px;
          color: var(--gold);
          flex-shrink: 0;
        }
        
        .offers-page .prize-text {
          font-size: 13px;
          font-weight: 700;
          color: var(--text-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
          flex: 1; /* FIX: Forces the text to fill available space but shrink when needed */
          letter-spacing: 0.02em;
        }

        .offers-page .card-footer {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .offers-page .card-footer button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 11px 10px;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          letter-spacing: 0.02em;
        }
        .offers-page .card-footer button svg {
          width: 14px; height: 14px;
          flex-shrink: 0;
        }
        .offers-page .btn-info {
          background: var(--glass-bg);
          border: 1.5px solid var(--border-gold) !important;
          color: var(--text-primary);
        }
        .offers-page .btn-info:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(var(--gold-rgb),0.4) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .offers-page .btn-result {
          background: rgba(46,184,92,0.08);
          border: 1.5px solid rgba(46,184,92,0.35) !important;
          color: var(--green);
        }
        .offers-page .btn-result:hover {
          background: rgba(46,184,92,0.12);
          border-color: rgba(46,184,92,0.5) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(46,184,92,0.1);
        }

        .offers-page .skeleton-card .card-inner {
          pointer-events: none;
        }
        .offers-page {
          --sk-base: #f0eeea;
          --sk-shine: #e2dfd8;
        }

        [data-theme="dark"] .offers-page {
          --sk-base: rgba(255, 255, 255, 0.07);
          --sk-shine: rgba(255, 255, 255, 0.13);
        }
        .offers-page .sk {
          border-radius: 8px;
          background: linear-gradient(
            90deg,
            var(--sk-base) 25%,
            var(--sk-shine) 50%,
            var(--sk-base) 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
        }
        .offers-page .sk-header { height: 60px; }
        .offers-page .sk-prize  { height: 44px; border-radius: 12px; }
        .offers-page .sk-footer { height: 46px; }
        @keyframes shimmer {
          to { background-position: -200% 0; }
        }

        .offers-page .empty {
          text-align: center; padding: 60px;
          color: var(--text-muted); font-size: 1rem;
          grid-column: 1/-1;
        }
        .offers-page .error-box {
          text-align: center; padding: 40px;
          color: #b02a37; grid-column: 1/-1;
          background: rgba(220,53,69,0.06);
          border: 1px solid rgba(220,53,69,0.2);
          border-radius: 14px;
        }
        .offers-page .error-box button {
          margin-top: 12px; padding: 8px 20px;
          border-radius: 8px; cursor: pointer;
          background: #b02a37; color: #fff;
          border: none; font-weight: 600; font-size: 13px;
        }

        @media (max-width: 900px) {
          /* FIX: Changed 1fr to minmax(0, 1fr) here too */
          .offers-page .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .offers-page .grid.single { display: flex; }
        }
        @media (max-width: 560px) {
          /* FIX: Ensure mobile single column respects boundaries */
          .offers-page .grid,
          .offers-page .grid.two { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 360px) {
          .offers-page .card-footer { grid-template-columns: 1fr; }
        }
        @media (pointer: coarse), (max-width: 768px) {
          .card-tilt-wrap {
            transform: none !important;
            transform-style: flat !important;
            will-change: auto !important;
            touch-action: pan-y !important;
          }
          .card-tilt-wrap:hover {
            transform: none !important;
          }
          .offers-page .offer-card,
          .offers-page .card-inner {
            touch-action: pan-y !important;
          }
        }
      `}</style>
    </section>
  );
}
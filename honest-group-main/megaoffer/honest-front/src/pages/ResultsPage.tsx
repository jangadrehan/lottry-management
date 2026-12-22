
// import { useState, useEffect } from 'react';
// import { useLang } from '../hooks/useLang';
// import { useSearchParams, useNavigate } from 'react-router-dom';
// import { getAllSchemes, getInstallmentsByScheme, type Scheme } from '../service/api/Offer';
// import api from '../service/api_helper';

// /* ─── Icons ─── */
// const Icon = {
//   search: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//       <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
//     </svg>
//   ),
//   user: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
//     </svg>
//   ),
//   chevron: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//       <polyline points="6 9 12 15 18 9" />
//     </svg>
//   ),
//   alert: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
//       <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
//     </svg>
//   ),
//   info: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
//     </svg>
//   ),
//   trophy: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
//       <path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
//       <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
//       <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
//     </svg>
//   ),
// };

// export default function ResultsPage() {
//   const { t, lang } = useLang();
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();

//   const [tab, setTab] = useState<'check' | 'member'>(() => {
//     const params = new URLSearchParams(window.location.search);
//     return params.get('offerId') ? 'check' : 'check'; // always check by default
//   });
//   const [offersList, setOffersList] = useState<Scheme[]>([]);
//   const [selectedOffer, setSelectedOffer] = useState('');
//   const [selectedRound, setSelectedRound] = useState('');
//   const [mobile, setMobile] = useState('');
//   const [message, setMessage] = useState('');
//   const [msgType, setMsgType] = useState<'info' | 'error'>('info');
//   const [roundsList, setRoundsList] = useState<any[]>([]);
//   const [loadingRounds, setLoadingRounds] = useState(false);
//   const [loadingCheck, setLoadingCheck] = useState(false);

//   useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);

//   useEffect(() => {
//     getAllSchemes().then(setOffersList).catch(err => console.error('Failed to load offers', err));
//   }, []);

//   useEffect(() => {
//     if (offersList.length === 0) return;
//     const offerIdFromParams = searchParams.get('offerId');
//     const tabFromParams = searchParams.get('tab') as 'check' | 'member' | null;
//     if (offerIdFromParams) {
//       setSelectedOffer(offerIdFromParams);
//       setTab(tabFromParams === 'member' ? 'member' : 'check');
//     }
//   }, [searchParams, offersList]);

//   useEffect(() => {
//     if (!selectedOffer) { setRoundsList([]); setSelectedRound(''); return; }
//     setLoadingRounds(true);
//     getInstallmentsByScheme(selectedOffer)
//       .then(data => {
//         let rounds: any[] = [];
//         if (data && data.length > 0) {
//           rounds = data.map((inst: any) => ({
//             id: inst.installment_number,
//             installmentId: inst.id,
//             nameEn: `Round ${inst.installment_number}`,
//             nameGu: `રાઉન્ડ ${inst.installment_number}`,
//             draw_date: inst.draw_date,
//             amount: inst.amount,
//           }));
//         } else {
//           const scheme = offersList.find(s => s.id.toString() === selectedOffer);
//           const total = scheme?.total_draws || 0;
//           rounds = Array.from({ length: total }, (_, i) => ({
//             id: i + 1, installmentId: null,
//             nameEn: `Round ${i + 1}`, nameGu: `રાઉન્ડ ${i + 1}`,
//             draw_date: null, amount: null,
//           }));
//         }
//         setRoundsList(rounds);
//         if (rounds.length > 0) setSelectedRound(rounds[0].id.toString());
//         else setSelectedRound('');
//       })
//       .catch(() => {
//         const scheme = offersList.find(s => s.id.toString() === selectedOffer);
//         const total = scheme?.total_draws || 0;
//         if (total > 0) {
//           const rounds = Array.from({ length: total }, (_, i) => ({
//             id: i + 1, installmentId: null,
//             nameEn: `Round ${i + 1}`, nameGu: `રાઉન્ડ ${i + 1}`,
//             draw_date: null, amount: null,
//           }));
//           setRoundsList(rounds);
//           setSelectedRound(rounds[0].id.toString());
//         } else { setRoundsList([]); setSelectedRound(''); }
//       })
//       .finally(() => setLoadingRounds(false));
//   }, [selectedOffer, offersList]);

//   const handleSubmit = async () => {
//     if (tab === 'check') {
//       if (!selectedOffer || !selectedRound) {
//         setMessage(t('selectOfferRound'));
//         setMsgType('error'); return;
//       }
//       const roundObj = roundsList.find(r => r.id.toString() === selectedRound);
//       const installmentDbId = roundObj?.installmentId;
//       if (!installmentDbId) {
//         setMessage(t('drawNotDeclared'));
//         setMsgType('info'); return;
//       }

//       setLoadingCheck(true);
//       setMessage('');
//       try {
//         const res = await api.get(`/winners/scheme/${selectedOffer}/installment/${installmentDbId}`);
//         const data = res.data;
//         const list = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);

//         if (list.length === 0) {
//           setMessage(`${t('noWinnersDeclared')} ${selectedRound}`);
//           setMsgType('info');
//         } else {
//           const offerObj = offersList.find(o => o.id.toString() === selectedOffer);
//           const offerName = lang === 'gu' ? (offerObj?.titleGu || offerObj?.name) : (offerObj?.titleEn || offerObj?.name);
//           navigate('/winners', {
//             state: {
//               winners: list,
//               offerName,
//               round: selectedRound,
//               offerId: selectedOffer,
//               installmentId: installmentDbId,
//               lang,
//             },
//           });
//         }
//       } catch {
//         setMessage(t('failedToLoad'));
//         setMsgType('error');
//       } finally { setLoadingCheck(false); }
//     } else {
//       if (!mobile || mobile.length < 10) {
//         setMessage(t('enterValidMobile'));
//         setMsgType('error');
//         return;
//       }
//       navigate('/member-details', { state: { mobile } });
//     }
//   };

//   const switchTab = (newTab: 'check' | 'member') => {
//     setTab(newTab); setMessage(''); setSelectedOffer('');
//     setSelectedRound(''); setMobile(''); setRoundsList([]);
//   };

//   return (
//     <div className="results-page">
//       <div className="container">
//         <div
//           className="card-wrapper"
//           onMouseMove={e => {
//             const card = e.currentTarget, rect = card.getBoundingClientRect();
//             card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
//             card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
//             card.style.setProperty('--glow-opacity', '1');
//           }}
//           onMouseLeave={e => e.currentTarget.style.setProperty('--glow-opacity', '0')}
//         >
//           <div className="glow-layer" />

//           <div className="header">
//             <div className="tag-badge"><span className="pulse" />{t('resultsBadge')}</div>
//             <div className="divider" />
//             <h1>{t('results')}</h1>
//             <p>{t('resultsSub')}</p>
//           </div>

//           <div className="tabs-wrapper">
//             <button className={`tab-btn ${tab === 'check' ? 'active' : ''}`} onClick={() => switchTab('check')}>
//               {Icon.search}{t('checkResult')}
//             </button>
//             <button className={`tab-btn ${tab === 'member' ? 'active' : ''}`} onClick={() => switchTab('member')}>
//               {Icon.user}{t('memberInfo')}
//             </button>
//           </div>

//           <div className={`form-content ${tab === 'check' ? 'grid-2' : ''}`}>
//             {tab === 'check' ? (
//               <>
//                 <div className="field">
//                   <label>{t('offerLabel')}</label>
//                   <div className="input-wrap">
//                     <select value={selectedOffer} onChange={e => setSelectedOffer(e.target.value)}>
//                       <option value="" disabled hidden>{t('selectOffer')}</option>
//                       {offersList.map(o => (
//                         <option key={o.id} value={o.id}>
//                           {lang === 'gu' ? (o.titleGu || o.name) : (o.titleEn || o.name)}
//                         </option>
//                       ))}
//                     </select>
//                     <span className="chevron">{Icon.chevron}</span>
//                   </div>
//                 </div>
//                 <div className="field">
//                   <label>{t('roundLabel')}</label>
//                   <div className="input-wrap">
//                     {loadingRounds ? (
//                       <div className="round-loading">
//                         <span className="rp-spinner" />
//                         {t('loading')}
//                       </div>
//                     ) : (
//                       <>
//                         <select value={selectedRound} onChange={e => setSelectedRound(e.target.value)} disabled={roundsList.length === 0}>
//                           <option value="" disabled hidden>
//                             {roundsList.length === 0 && selectedOffer ? t('noRounds') : t('selectRoundPlaceholder')}
//                           </option>
//                           {roundsList.map(r => (
//                             <option key={r.id} value={r.id}>{lang === 'gu' ? r.nameGu : r.nameEn}</option>
//                           ))}
//                         </select>
//                         <span className="chevron">{Icon.chevron}</span>
//                       </>
//                     )}
//                   </div>
//                 </div>
//               </>
//             ) : (
//               <div className="field">
//                 <label>{t('enterMobileLabel')}</label>
//                 <input
//                   type="tel" inputMode="numeric"
//                   placeholder={t('enterMobilePlaceholder')}
//                   value={mobile}
//                   onChange={e => { const v = e.target.value.replace(/\D/g, ''); if (v.length <= 10) setMobile(v); }}
//                   maxLength={10}
//                 />
//               </div>
//             )}

//             <button className="btn-primary" onClick={handleSubmit} disabled={loadingCheck}>
//               {loadingCheck
//                 ? <><span className="rp-spinner" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} />{t('searching')}</>
//                 : tab === 'check'
//                   ? <>{Icon.trophy}{t('checkResult')}</>
//                   : <>{Icon.search}{t('searchMember')}</>
//               }
//             </button>
//           </div>

//           {message && (
//             <div className={`msg-box ${msgType}`}>
//               {msgType === 'error' ? Icon.alert : Icon.info}
//               <span>{message}</span>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* ─── Updated Styles with CSS Variables ─── */}
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

//         .results-page {
//           min-height: 100vh;
//           padding: clamp(80px,12vh,120px) 0 clamp(40px,8vh,80px);
//           background: var(--bg-page);
//           color: var(--text-primary);
//           font-family: var(--ff-body);
//           transition: background-color 0.3s ease, color 0.3s ease;
//         }
//         .results-page .container {
//           max-width: 680px; margin: 0 auto;
//           padding: 0 clamp(16px,4vw,32px);
//         }

//         .results-page .card-wrapper {
//           position: relative;
//           background: var(--card-bg);
//           backdrop-filter: blur(14px);
//           border: 1.5px solid var(--border-gold);
//           border-radius: var(--radius-lg);
//           padding: clamp(28px,5vw,44px);
//           box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
//           transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
//         }
//         .results-page .card-wrapper:hover {
//           transform: translateY(-4px);
//           box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
//           border-color: rgba(var(--gold-rgb),0.5);
//         }
//         .results-page .glow-layer {
//           position: absolute; inset: 0; border-radius: var(--radius-lg);
//           pointer-events: none; z-index: 0;
//           background: radial-gradient(130px circle at var(--mx,50%) var(--my,50%), rgba(var(--gold-rgb),0.12) 0%, transparent 70%);
//           opacity: var(--glow-opacity,0); transition: opacity .3s ease;
//         }
//         .results-page .card-wrapper > *:not(.glow-layer) { position: relative; z-index: 1; }

//         .results-page .header { text-align: center; margin-bottom: clamp(24px,4vw,32px); }
//         .results-page .tag-badge {
//           display: inline-flex; align-items: center; gap: 7px;
//           padding: 5px 16px; background: var(--glass-bg);
//           backdrop-filter: blur(12px); border: 1px solid var(--border-gold);
//           border-radius: var(--radius-pill); font-size: 11px; font-weight: 700; color: var(--gold);
//           letter-spacing: .1em; text-transform: uppercase; margin-bottom: 14px;
//         }
//         .results-page .tag-badge .pulse {
//           width: 7px; height: 7px; background: var(--green);
//           border-radius: 50%; flex-shrink: 0;
//           animation: pulseAnim 2s infinite;
//         }
//         @keyframes pulseAnim {
//           0%,100% { opacity:1; transform:scale(1); }
//           50% { opacity:0.5; transform:scale(1.4); }
//         }
//         .results-page .divider {
//           width: 40px; height: 3px; background: var(--gold);
//           border-radius: 2px; margin: 0 auto 16px;
//         }
//         .results-page .header h1 {
//           font-size: clamp(1.5rem,4vw,2rem); font-weight: 800;
//           color: var(--text-primary); margin-bottom: 6px; line-height: 1.2;
//         }
//         .results-page .header p {
//           font-style: italic; color: var(--text-muted);
//           font-size: clamp(.85rem,2vw,.95rem); max-width: 480px;
//           margin: 0 auto; line-height: 1.7;
//         }

//         .results-page .tabs-wrapper {
//           display: flex; gap: 10px; margin-bottom: clamp(24px,4vw,32px);
//           padding: 6px; background: var(--glass-bg);
//           border: 1px solid var(--border-gold); border-radius: 14px;
//         }
//         .results-page .tab-btn {
//           flex: 1; display: flex; align-items: center; justify-content: center;
//           gap: 8px; padding: clamp(10px,2vw,12px) clamp(12px,3vw,16px);
//           border-radius: 10px; border: none; background: transparent;
//           color: var(--text-muted); font-size: clamp(.85rem,2vw,.95rem);
//           font-weight: 600; cursor: pointer; transition: all .25s ease; white-space: nowrap;
//         }
//         .results-page .tab-btn svg { width: 18px; height: 18px; flex-shrink: 0; }
//         .results-page .tab-btn.active {
//           background: var(--gold); color: #fff;
//           box-shadow: 0 4px 15px rgba(var(--gold-rgb),0.25);
//         }
//         .results-page .tab-btn:not(.active):hover { color: var(--text-primary); background: rgba(var(--gold-rgb),0.08); }

//         .results-page .form-content { display: grid; grid-template-columns: 1fr; gap: 18px; }
//         .results-page .form-content.grid-2 { grid-template-columns: 1fr 1fr; }
//         .results-page .form-content .btn-primary { grid-column: 1/-1; }
//         .results-page .field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
//         .results-page .field label {
//           font-size: clamp(.75rem,1.8vw,.85rem); font-weight: 600;
//           color: var(--text-secondary); text-transform: uppercase; letter-spacing: .06em;
//         }
//         .results-page .input-wrap { position: relative; }
//         .results-page .input-wrap .chevron {
//           position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
//           width: 16px; height: 16px; color: var(--text-muted); pointer-events: none;
//         }
//         .results-page select, .results-page input {
//           width: 100%; appearance: none; -webkit-appearance: none;
//           padding: clamp(12px,2.5vw,14px) clamp(14px,3vw,16px);
//           border-radius: var(--radius-md); background: var(--input-bg);
//           border: 1px solid var(--border-gold); color: var(--text-primary);
//           font-size: clamp(.9rem,2vw,1rem); outline: none;
//           transition: all .2s ease; cursor: pointer; box-sizing: border-box;
//         }
//         .results-page select { padding-right: 40px; }
//         .results-page select:focus, .results-page input:focus {
//           border-color: var(--gold); background: var(--bg-surface);
//           box-shadow: 0 0 0 3px rgba(var(--gold-rgb),0.08);
//         }
//         .results-page input::placeholder { color: var(--text-muted); }
//         .results-page select option { background: var(--bg-surface); color: var(--text-primary); }
//         .results-page select option:first-child { color: var(--text-muted); display: none; }

//         .results-page .round-loading {
//           display: flex; align-items: center; gap: 8px;
//           padding: clamp(12px,2.5vw,14px) clamp(14px,3vw,16px);
//           border-radius: var(--radius-md); background: var(--glass-bg);
//           border: 1px solid var(--border-gold); color: var(--text-muted);
//           font-size: clamp(.9rem,2vw,1rem);
//         }
//         .rp-spinner {
//           width: 16px; height: 16px; border: 2px solid var(--border-gold);
//           border-top-color: var(--gold); border-radius: 50%;
//           animation: rp-spin .7s linear infinite; flex-shrink: 0;
//         }
//         @keyframes rp-spin { to { transform: rotate(360deg); } }

//         .results-page .btn-primary {
//           width: 100%; padding: clamp(14px,3vw,16px);
//           border-radius: var(--radius-md); border: none;
//           background: linear-gradient(135deg, var(--gold), #8a6a2a);
//           color: #fff; font-size: clamp(.95rem,2.2vw,1.05rem); font-weight: 700;
//           cursor: pointer; transition: all .25s ease;
//           box-shadow: 0 4px 20px rgba(var(--gold-rgb),0.2); margin-top: 4px;
//           display: flex; align-items: center; justify-content: center; gap: 8px;
//         }
//         .results-page .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(var(--gold-rgb),0.35); }
//         .results-page .btn-primary:active { transform: translateY(0); }
//         .results-page .btn-primary:disabled { opacity: .65; cursor: not-allowed; transform: none; }
//         .results-page .btn-primary svg { width: 18px; height: 18px; flex-shrink: 0; }

//         .results-page .msg-box {
//           margin-top: clamp(16px,3vw,20px); padding: clamp(14px,3vw,16px) clamp(16px,3vw,20px);
//           border-radius: var(--radius-md); display: flex; align-items: flex-start;
//           gap: 12px; font-size: clamp(.85rem,2vw,.95rem); line-height: 1.5;
//           animation: rp-msgIn .3s ease;
//         }
//         @keyframes rp-msgIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
//         .results-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }
//         .results-page .msg-box.error { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
//         .results-page .msg-box.info { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

//         @media (max-width: 768px) {
//           .results-page .form-content.grid-2 { grid-template-columns: 1fr; }
//         }
//       `}</style>
//     </div>
//   );
// }

import { useState, useEffect } from 'react';
import { useLang } from '../hooks/useLang';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getAllSchemes, getInstallmentsByScheme, type Scheme } from '../service/api/Offer';
import api from '../service/api_helper';

/* ─── Icons ─── */
const Icon = {
  search: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  ),
  chevron: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  trophy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  ),
};

export default function ResultsPage() {
  const { t, lang } = useLang();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'check' | 'member'>('check');
  const [offersList, setOffersList] = useState<Scheme[]>([]);
  const [selectedOffer, setSelectedOffer] = useState('');
  const [selectedRound, setSelectedRound] = useState('');
  const [roundsList, setRoundsList] = useState<any[]>([]);
  const [loadingRounds, setLoadingRounds] = useState(false);
  const [loadingCheck, setLoadingCheck] = useState(false);
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState<'info' | 'error'>('info');

  // Member Info tab state
  const [mobile, setMobile] = useState('');
  const [memberOffer, setMemberOffer] = useState(''); // offer selected in member tab

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);

  useEffect(() => {
    getAllSchemes().then(setOffersList).catch(err => console.error('Failed to load offers', err));
  }, []);

  // Handle URL params for deep-linking
  useEffect(() => {
    if (offersList.length === 0) return;
    const offerIdFromParams = searchParams.get('offerId');
    const tabFromParams = searchParams.get('tab') as 'check' | 'member' | null;
    if (offerIdFromParams) {
      if (tabFromParams === 'member') {
        setTab('member');
        setMemberOffer(offerIdFromParams);
      } else {
        setTab('check');
        setSelectedOffer(offerIdFromParams);
      }
    }
  }, [searchParams, offersList]);

  // Load rounds when offer changes (check tab)
  useEffect(() => {
    if (!selectedOffer) { setRoundsList([]); setSelectedRound(''); return; }
    setLoadingRounds(true);
    getInstallmentsByScheme(selectedOffer)
      .then(data => {
        let rounds: any[] = [];
        if (data && data.length > 0) {
          rounds = data.map((inst: any) => ({
            id: inst.installment_number,
            installmentId: inst.id,
            nameEn: `Round ${inst.installment_number}`,
            nameGu: `રાઉન્ડ ${inst.installment_number}`,
            draw_date: inst.draw_date,
            amount: inst.amount,
          }));
        } else {
          const scheme = offersList.find(s => s.id.toString() === selectedOffer);
          const total = scheme?.total_draws || 0;
          rounds = Array.from({ length: total }, (_, i) => ({
            id: i + 1, installmentId: null,
            nameEn: `Round ${i + 1}`, nameGu: `રાઉન્ડ ${i + 1}`,
            draw_date: null, amount: null,
          }));
        }
        setRoundsList(rounds);
        if (rounds.length > 0) setSelectedRound(rounds[0].id.toString());
        else setSelectedRound('');
      })
      .catch(() => {
        const scheme = offersList.find(s => s.id.toString() === selectedOffer);
        const total = scheme?.total_draws || 0;
        if (total > 0) {
          const rounds = Array.from({ length: total }, (_, i) => ({
            id: i + 1, installmentId: null,
            nameEn: `Round ${i + 1}`, nameGu: `રાઉન્ડ ${i + 1}`,
            draw_date: null, amount: null,
          }));
          setRoundsList(rounds);
          setSelectedRound(rounds[0].id.toString());
        } else { setRoundsList([]); setSelectedRound(''); }
      })
      .finally(() => setLoadingRounds(false));
  }, [selectedOffer, offersList]);

  const handleSubmit = async () => {
    if (tab === 'check') {
      if (!selectedOffer || !selectedRound) {
        setMessage(t('selectOfferRound')); setMsgType('error'); return;
      }
      const roundObj = roundsList.find(r => r.id.toString() === selectedRound);
      const installmentDbId = roundObj?.installmentId;
      if (!installmentDbId) {
        setMessage(t('drawNotDeclared')); setMsgType('info'); return;
      }
      setLoadingCheck(true); setMessage('');
      try {
        const res = await api.get(`/winners/scheme/${selectedOffer}/installment/${installmentDbId}`);
        const data = res.data;
        const list = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
        if (list.length === 0) {
          setMessage(`${t('noWinnersDeclared')} ${selectedRound}`);
          setMsgType('info');
        } else {
          const offerObj = offersList.find(o => o.id.toString() === selectedOffer);
          const offerName = lang === 'gu' ? (offerObj?.titleGu || offerObj?.name) : (offerObj?.titleEn || offerObj?.name);
          navigate(`/winners?offerId=${selectedOffer}&installmentId=${installmentDbId}&round=${selectedRound}`, {
            state: { winners: list, offerName, round: selectedRound, offerId: selectedOffer, installmentId: installmentDbId, lang },
          });
        }
      } catch {
        setMessage(t('failedToLoad')); setMsgType('error');
      } finally { setLoadingCheck(false); }

    } else {
      // Member Info tab
      if (!mobile || mobile.length < 10) {
        setMessage(t('enterValidMobile')); setMsgType('error'); return;
      }
      // Pass selected offer (if any) so MemberDetailsPage can pre-filter
      navigate('/member-details', {
        state: {
          mobile,
          preSelectedSchemeId: memberOffer || '',
        },
      });
    }
  };

  const switchTab = (newTab: 'check' | 'member') => {
    setTab(newTab); setMessage(''); setSelectedOffer('');
    setSelectedRound(''); setMobile(''); setRoundsList([]);
    setMemberOffer('');
  };

  return (
    <div className="results-page">
      <div className="container">
        <div
          className="card-wrapper"
          onMouseMove={e => {
            const card = e.currentTarget, rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
            card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
            card.style.setProperty('--glow-opacity', '1');
          }}
          onMouseLeave={e => e.currentTarget.style.setProperty('--glow-opacity', '0')}
        >
          <div className="glow-layer" />

          <div className="header">
            <div className="tag-badge"><span className="pulse" />{t('resultsBadge')}</div>
            <div className="divider" />
            <h1>{t('results')}</h1>
            <p>{t('resultsSub')}</p>
          </div>

          <div className="tabs-wrapper">
            <button className={`tab-btn ${tab === 'check' ? 'active' : ''}`} onClick={() => switchTab('check')}>
              {Icon.search}{t('checkResult')}
            </button>
            <button className={`tab-btn ${tab === 'member' ? 'active' : ''}`} onClick={() => switchTab('member')}>
              {Icon.user}{t('memberInfo')}
            </button>
          </div>

          {/* ── Check Result Tab ── */}
          {tab === 'check' && (
            <div className="form-content grid-2">
              <div className="field">
                <label>{t('offerLabel')}</label>
                <div className="input-wrap">
                  <select value={selectedOffer} onChange={e => setSelectedOffer(e.target.value)}>
                    <option value="" disabled hidden>{t('selectOffer')}</option>
                    {offersList.map(o => (
                      <option key={o.id} value={o.id}>
                        {lang === 'gu' ? (o.titleGu || o.name) : (o.titleEn || o.name)}
                      </option>
                    ))}
                  </select>
                  <span className="chevron">{Icon.chevron}</span>
                </div>
              </div>

              <div className="field">
                <label>{t('roundLabel')}</label>
                <div className="input-wrap">
                  {loadingRounds ? (
                    <div className="round-loading">
                      <span className="rp-spinner" />{t('loading')}
                    </div>
                  ) : (
                    <>
                      <select value={selectedRound} onChange={e => setSelectedRound(e.target.value)} disabled={roundsList.length === 0}>
                        <option value="" disabled hidden>
                          {roundsList.length === 0 && selectedOffer ? t('noRounds') : t('selectRoundPlaceholder')}
                        </option>
                        {roundsList.map(r => (
                          <option key={r.id} value={r.id}>{lang === 'gu' ? r.nameGu : r.nameEn}</option>
                        ))}
                      </select>
                      <span className="chevron">{Icon.chevron}</span>
                    </>
                  )}
                </div>
              </div>

              <button className="btn-primary" onClick={handleSubmit} disabled={loadingCheck}>
                {loadingCheck
                  ? <><span className="rp-spinner" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} />{t('searching')}</>
                  : <>{Icon.trophy}{t('checkResult')}</>
                }
              </button>
            </div>
          )}

          {/* ── Member Info Tab ── */}
          {tab === 'member' && (
            <div className="form-content">
              {/* Offer selector — pick which offer to search under */}
              <div className="field">
                <label>{t('offerLabel') || 'Select Offer (optional)'}</label>
                <div className="input-wrap">
                  <select value={memberOffer} onChange={e => setMemberOffer(e.target.value)}>
                    <option value="">{lang === 'gu' ? 'બધી યોજનાઓ (All Offers)' : 'All Offers'}</option>
                    {offersList.map(o => (
                      <option key={o.id} value={o.id}>
                        {lang === 'gu' ? (o.titleGu || o.name) : (o.titleEn || o.name)}
                      </option>
                    ))}
                  </select>
                  <span className="chevron">{Icon.chevron}</span>
                </div>
              </div>

              {/* Mobile number */}
              <div className="field">
                <label>{t('enterMobileLabel')}</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder={t('enterMobilePlaceholder')}
                  value={mobile}
                  onChange={e => {
                    const v = e.target.value.replace(/\D/g, '');
                    if (v.length <= 10) setMobile(v);
                  }}
                  maxLength={10}
                />
              </div>

              <button className="btn-primary" onClick={handleSubmit} disabled={loadingCheck}>
                {loadingCheck
                  ? <><span className="rp-spinner" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} />{t('searching')}</>
                  : <>{Icon.search}{t('searchMember')}</>
                }
              </button>
            </div>
          )}

          {message && (
            <div className={`msg-box ${msgType}`}>
              {msgType === 'error' ? Icon.alert : Icon.info}
              <span>{message}</span>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

        .results-page {
          min-height: 100vh;
          padding: clamp(80px,12vh,120px) 0 clamp(40px,8vh,80px);
          background: var(--bg-page); color: var(--text-primary);
          font-family: var(--ff-body);
          transition: background-color 0.3s ease, color 0.3s ease;
        }
        .results-page .container { max-width: 680px; margin: 0 auto; padding: 0 clamp(16px,4vw,32px); }

        .results-page .card-wrapper {
          position: relative; background: var(--card-bg);
          backdrop-filter: blur(14px); border: 1.5px solid var(--border-gold);
          border-radius: var(--radius-lg); padding: clamp(28px,5vw,44px);
          box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
        }
        .results-page .card-wrapper:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
          border-color: rgba(var(--gold-rgb),0.5);
        }
        .results-page .glow-layer {
          position: absolute; inset: 0; border-radius: var(--radius-lg);
          pointer-events: none; z-index: 0;
          background: radial-gradient(130px circle at var(--mx,50%) var(--my,50%), rgba(var(--gold-rgb),0.12) 0%, transparent 70%);
          opacity: var(--glow-opacity,0); transition: opacity .3s ease;
        }
        .results-page .card-wrapper > *:not(.glow-layer) { position: relative; z-index: 1; }

        .results-page .header { text-align: center; margin-bottom: clamp(24px,4vw,32px); }
        .results-page .tag-badge {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 5px 16px; background: var(--glass-bg);
          backdrop-filter: blur(12px); border: 1px solid var(--border-gold);
          border-radius: var(--radius-pill); font-size: 11px; font-weight: 700; color: var(--gold);
          letter-spacing: .1em; text-transform: uppercase; margin-bottom: 14px;
        }
        .results-page .tag-badge .pulse {
          width: 7px; height: 7px; background: var(--green);
          border-radius: 50%; flex-shrink: 0; animation: pulseAnim 2s infinite;
        }
        @keyframes pulseAnim {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:0.5; transform:scale(1.4); }
        }
        .results-page .divider {
          width: 40px; height: 3px; background: var(--gold);
          border-radius: 2px; margin: 0 auto 16px;
        }
        .results-page .header h1 {
          font-size: clamp(1.5rem,4vw,2rem); font-weight: 800;
          color: var(--text-primary); margin-bottom: 6px; line-height: 1.2;
        }
        .results-page .header p {
          font-style: italic; color: var(--text-muted);
          font-size: clamp(.85rem,2vw,.95rem); max-width: 480px;
          margin: 0 auto; line-height: 1.7;
        }

        .results-page .tabs-wrapper {
          display: flex; gap: 10px; margin-bottom: clamp(24px,4vw,32px);
          padding: 6px; background: var(--glass-bg);
          border: 1px solid var(--border-gold); border-radius: 14px;
        }
        .results-page .tab-btn {
          flex: 1; display: flex; align-items: center; justify-content: center;
          gap: 8px; padding: clamp(10px,2vw,12px) clamp(12px,3vw,16px);
          border-radius: 10px; border: none; background: transparent;
          color: var(--text-muted); font-size: clamp(.85rem,2vw,.95rem);
          font-weight: 600; cursor: pointer; transition: all .25s ease; white-space: nowrap;
        }
        .results-page .tab-btn svg { width: 18px; height: 18px; flex-shrink: 0; }
        .results-page .tab-btn.active {
          background: var(--gold); color: #fff;
          box-shadow: 0 4px 15px rgba(var(--gold-rgb),0.25);
        }
        .results-page .tab-btn:not(.active):hover { color: var(--text-primary); background: rgba(var(--gold-rgb),0.08); }

        .results-page .form-content { display: grid; grid-template-columns: 1fr; gap: 18px; }
        .results-page .form-content.grid-2 { grid-template-columns: 1fr 1fr; }
        .results-page .form-content .btn-primary { grid-column: 1/-1; }
        .results-page .field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .results-page .field label {
          font-size: clamp(.75rem,1.8vw,.85rem); font-weight: 600;
          color: var(--text-secondary); text-transform: uppercase; letter-spacing: .06em;
        }
        .results-page .input-wrap { position: relative; }
        .results-page .input-wrap .chevron {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          width: 16px; height: 16px; color: var(--text-muted); pointer-events: none;
        }
        .results-page select, .results-page input {
          width: 100%; appearance: none; -webkit-appearance: none;
          padding: clamp(12px,2.5vw,14px) clamp(14px,3vw,16px);
          border-radius: var(--radius-md); background: var(--input-bg);
          border: 1px solid var(--border-gold); color: var(--text-primary);
          font-size: clamp(.9rem,2vw,1rem); outline: none;
          transition: all .2s ease; cursor: pointer; box-sizing: border-box;
        }
        .results-page select { padding-right: 40px; }
        .results-page select:focus, .results-page input:focus {
          border-color: var(--gold); background: var(--bg-surface);
          box-shadow: 0 0 0 3px rgba(var(--gold-rgb),0.08);
        }
        .results-page input::placeholder { color: var(--text-muted); }
        .results-page select option { background: var(--bg-surface); color: var(--text-primary); }

        .results-page .round-loading {
          display: flex; align-items: center; gap: 8px;
          padding: clamp(12px,2.5vw,14px) clamp(14px,3vw,16px);
          border-radius: var(--radius-md); background: var(--glass-bg);
          border: 1px solid var(--border-gold); color: var(--text-muted);
          font-size: clamp(.9rem,2vw,1rem);
        }
        .rp-spinner {
          width: 16px; height: 16px; border: 2px solid var(--border-gold);
          border-top-color: var(--gold); border-radius: 50%;
          animation: rp-spin .7s linear infinite; flex-shrink: 0;
        }
        @keyframes rp-spin { to { transform: rotate(360deg); } }

        .results-page .btn-primary {
          width: 100%; padding: clamp(14px,3vw,16px);
          border-radius: var(--radius-md); border: none;
          background: linear-gradient(135deg, var(--gold), #8a6a2a);
          color: #fff; font-size: clamp(.95rem,2.2vw,1.05rem); font-weight: 700;
          cursor: pointer; transition: all .25s ease;
          box-shadow: 0 4px 20px rgba(var(--gold-rgb),0.2); margin-top: 4px;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .results-page .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(var(--gold-rgb),0.35); }
        .results-page .btn-primary:active { transform: translateY(0); }
        .results-page .btn-primary:disabled { opacity: .65; cursor: not-allowed; transform: none; }
        .results-page .btn-primary svg { width: 18px; height: 18px; flex-shrink: 0; }

        .results-page .msg-box {
          margin-top: clamp(16px,3vw,20px); padding: clamp(14px,3vw,16px) clamp(16px,3vw,20px);
          border-radius: var(--radius-md); display: flex; align-items: flex-start;
          gap: 12px; font-size: clamp(.85rem,2vw,.95rem); line-height: 1.5;
          animation: rp-msgIn .3s ease;
        }
        @keyframes rp-msgIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        .results-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }
        .results-page .msg-box.error { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
        .results-page .msg-box.info  { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

        @media (max-width: 768px) {
          .results-page .form-content.grid-2 { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
// import { useState, useRef, useEffect } from 'react';
// import { useLang } from '../hooks/useLang';
// import { submitComplaint } from '../service/api/Contact';
// import { getAllSchemes, type Scheme } from '../service/api/Offer';

// /* ─── InfoItem ────────────────────────────────────────────────────────────── */
// function InfoItem({ icon, text, className }: { icon: React.ReactNode; text: string; className?: string }) {
//   const spanRef = useRef<HTMLSpanElement>(null);
//   const [showTooltip, setShowTooltip] = useState(false);

//   const handleMouseEnter = () => {
//     const el = spanRef.current;
//     if (el && el.scrollWidth > el.clientWidth) setShowTooltip(true);
//   };

//   return (
//     <div
//       className={`info-item ${className ?? ''}`}
//       onMouseEnter={handleMouseEnter}
//       onMouseLeave={() => setShowTooltip(false)}
//     >
//       {icon}
//       <span ref={spanRef}>{text}</span>
//       {showTooltip && <div className="info-tooltip">{text}</div>}
//     </div>
//   );
// }

// const Icon = {
//   mail: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
//       <polyline points="22,6 12,13 2,6" />
//     </svg>
//   ),
//   phone: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.07 6.07l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
//     </svg>
//   ),
//   mapPin: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
//       <circle cx="12" cy="10" r="3" />
//     </svg>
//   ),
//   send: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//       <line x1="22" y1="2" x2="11" y2="13" />
//       <polygon points="22 2 15 22 11 13 2 9 22 2" />
//     </svg>
//   ),
//   success: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
//       <polyline points="22 4 12 14.01 9 11.01" />
//     </svg>
//   ),
//   alert: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
//       <line x1="12" y1="9" x2="12" y2="13" />
//       <line x1="12" y1="17" x2="12.01" y2="17" />
//     </svg>
//   ),
//   info: (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//       <circle cx="12" cy="12" r="10" />
//       <line x1="12" y1="16" x2="12" y2="12" />
//       <line x1="12" y1="8" x2="12.01" y2="8" />
//     </svg>
//   ),
// };

// export default function ContactPage() {
//   const { t, lang } = useLang();
//   const [name, setName] = useState('');
//   const [mobile, setMobile] = useState('');
//   const [subject, setSubject] = useState('');
//   const [messageText, setMessageText] = useState('');
//   const [schemeId, setSchemeId] = useState<number | null>(null);
//   const [userId, setUserId] = useState('');
//   const [schemes, setSchemes] = useState<Scheme[]>([]);
//   const [message, setMessage] = useState('');
//   const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     getAllSchemes().then(setSchemes).catch(() => setSchemes([]));
//   }, []);

//   const handleSubmit = async () => {
//     if (!name.trim()) {
//       setMessage(t('nameRequired'));
//       setMsgType('error');
//       return;
//     }
//     if (!mobile || mobile.length < 10) {
//       setMessage(t('mobileInvalid'));
//       setMsgType('error');
//       return;
//     }
//     if (!subject.trim()) {
//       setMessage(t('subjectRequired'));
//       setMsgType('error');
//       return;
//     }
//     if (!messageText.trim()) {
//       setMessage(t('messageRequired'));
//       setMsgType('error');
//       return;
//     }

//     setLoading(true);
//     setMessage('');

//     try {
//       await submitComplaint({
//         subject: subject.trim(),
//         phone: mobile,
//         message: `Name: ${name.trim()}\nMobile: ${mobile}\n\n${messageText.trim()}`,
//         scheme_id: schemeId ?? undefined,
//         user_id: userId ? Number(userId) : undefined,
//       });

//       setMsgType('success');
//       setMessage(t('successMessage'));
//       setName('');
//       setMobile('');
//       setSubject('');
//       setMessageText('');
//       setSchemeId(null);
//       setUserId('');
//     } catch (err: any) {
//       setMsgType('error');
//       const errors = err?.response?.data?.errors;
//       if (errors) {
//         const firstError = Object.values(errors)[0] as string[];
//         setMessage(firstError[0]);
//       } else {
//         const fallback = t('errorFallback');
//         setMessage(err?.response?.data?.message || err?.message || fallback);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="contact-page">
// <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

//         .contact-page {
//           min-height: 100vh;
//           padding: clamp(80px, 12vh, 120px) 0 clamp(40px, 8vh, 80px);
//           background: var(--bg-page);
//           color: var(--text-primary);
//           font-family: var(--ff-body);
//           transition: background-color 0.3s ease, color 0.3s ease;
//         }

//         .contact-page .container {
//           max-width: 760px;
//           margin: 0 auto;
//           padding: 0 clamp(16px, 4vw, 32px);
//         }

//         .contact-page .card-wrapper {
//           position: relative;
//           background: var(--card-bg);
//           backdrop-filter: blur(14px);
//           -webkit-backdrop-filter: blur(14px);
//           border: 1.5px solid var(--border-gold);
//           border-radius: var(--radius-lg);
//           padding: clamp(28px, 5vw, 44px);
//           box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
//           transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
//           overflow: visible;
//         }

//         .contact-page .card-wrapper:hover {
//           transform: translateY(-4px);
//           box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
//           border-color: rgba(var(--gold-rgb), 0.5);
//         }

//         .contact-page .card-wrapper .glow-layer {
//           position: absolute;
//           inset: 0;
//           border-radius: var(--radius-lg);
//           pointer-events: none;
//           z-index: 0;
//           background: radial-gradient(130px circle at var(--mx, 50%) var(--my, 50%), rgba(var(--gold-rgb), 0.12) 0%, transparent 70%);
//           opacity: var(--glow-opacity, 0);
//           transition: opacity 0.3s ease;
//         }

//         .contact-page .card-wrapper > *:not(.glow-layer) {
//           position: relative;
//           z-index: 1;
//         }

//         .contact-page .header {
//           text-align: center;
//           margin-bottom: clamp(24px, 4vw, 32px);
//         }

//         .contact-page .header .tag-badge {
//           display: inline-flex;
//           align-items: center;
//           gap: 7px;
//           padding: 5px 16px;
//           background: var(--glass-bg);
//           backdrop-filter: blur(12px);
//           -webkit-backdrop-filter: blur(12px);
//           border: 1px solid var(--border-gold);
//           border-radius: var(--radius-pill);
//           font-size: 11px;
//           font-weight: 700;
//           color: var(--gold);
//           letter-spacing: 0.1em;
//           text-transform: uppercase;
//           margin-bottom: 14px;
//           box-shadow: var(--shadow-sm);
//           font-family: var(--ff-body);
//         }

//         .contact-page .header .tag-badge .pulse {
//           width: 7px;
//           height: 7px;
//           background: var(--green);
//           border-radius: 50%;
//           flex-shrink: 0;
//           animation: pulseAnim 2s ease-in-out infinite;
//         }

//         @keyframes pulseAnim {
//           0%, 100% { opacity: 1; transform: scale(1); }
//           50% { opacity: 0.5; transform: scale(0.8); }
//         }

//         .contact-page .header .divider {
//           width: 40px;
//           height: 3px;
//           background: var(--gold);
//           border-radius: 2px;
//           margin: 0 auto 16px;
//         }

//         .contact-page .header h1 {
//           font-family: var(--ff-display);
//           font-size: clamp(1.5rem, 4vw, 2rem);
//           font-weight: 800;
//           color: var(--text-primary);
//           margin-bottom: 6px;
//           line-height: 1.2;
//         }

//         .contact-page .header p {
//           font-family: var(--ff-italic);
//           font-style: italic;
//           color: var(--text-muted);
//           font-size: clamp(0.85rem, 2vw, 0.95rem);
//           max-width: 480px;
//           margin: 0 auto;
//           line-height: 1.7;
//         }

//         .contact-page .info-strip {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           grid-template-rows: auto auto;
//           gap: 10px;
//           margin-bottom: clamp(24px, 4vw, 32px);
//           justify-items: center;
//         }

//         .contact-page .info-item--email   { grid-column: 1 / -1; width: fit-content; max-width: 100%; }
//         .contact-page .info-item--phone   { grid-column: 1; width: fit-content; justify-self: end; }
//         .contact-page .info-item--location{ grid-column: 2; width: fit-content; justify-self: start; }

//         .contact-page .info-item {
//           position: relative;
//           display: inline-flex;
//           align-items: center;
//           gap: 10px;
//           padding: 12px 16px;
//           background: var(--glass-bg);
//           backdrop-filter: blur(8px);
//           -webkit-backdrop-filter: blur(8px);
//           border: 1px solid var(--border-gold);
//           border-radius: var(--radius-md);
//           font-size: clamp(0.78rem, 1.8vw, 0.85rem);
//           color: var(--text-secondary);
//           font-family: var(--ff-body);
//           font-weight: 600;
//           transition: all 0.2s ease;
//           overflow: hidden;
//           min-width: 0;
//           max-width: 100%;
//           box-sizing: border-box;
//         }

//         .contact-page .info-item:hover {
//           border-color: var(--gold);
//           background: var(--gold-pale);
//           color: var(--text-primary);
//           overflow: visible;
//           z-index: 10;
//         }

//         .contact-page .info-item svg { width: 16px; height: 16px; color: var(--gold); flex-shrink: 0; }
//         .contact-page .info-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }

//         .contact-page .info-tooltip {
//           position: absolute;
//           bottom: calc(100% + 8px);
//           left: 50%;
//           transform: translateX(-50%);
//           background: var(--text-primary);
//           color: var(--bg-page);
//           font-size: 0.78rem;
//           font-family: var(--ff-body);
//           font-weight: 600;
//           padding: 6px 12px;
//           border-radius: 8px;
//           white-space: nowrap;
//           pointer-events: none;
//           box-shadow: var(--shadow-md);
//           z-index: 100;
//           animation: msgIn 0.15s ease;
//         }

//         .contact-page .info-tooltip::after {
//           content: '';
//           position: absolute;
//           top: 100%;
//           left: 50%;
//           transform: translateX(-50%);
//           border: 5px solid transparent;
//           border-top-color: var(--text-primary);
//         }

//         .contact-page .form-content {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 18px;
//         }

//         .contact-page .form-content .field-full { grid-column: 1 / -1; }
//         .contact-page .form-content .btn-row   { grid-column: 1 / -1; }

//         .contact-page .field {
//           display: flex;
//           flex-direction: column;
//           gap: 6px;
//           min-width: 0;
//         }

//         .contact-page .field label {
//           font-size: clamp(0.75rem, 1.8vw, 0.85rem);
//           font-weight: 600;
//           color: var(--text-secondary);
//           text-transform: uppercase;
//           letter-spacing: 0.06em;
//           margin-bottom: 2px;
//           font-family: var(--ff-body);
//         }

//         .contact-page input,
//         .contact-page textarea,
//         .contact-page select {
//           width: 100%;
//           padding: clamp(12px, 2.5vw, 14px) clamp(14px, 3vw, 16px);
//           border-radius: var(--radius-md);
//           background: var(--input-bg);
//           backdrop-filter: blur(8px);
//           -webkit-backdrop-filter: blur(8px);
//           border: 1px solid var(--border-gold);
//           color: var(--text-primary);
//           font-size: clamp(0.9rem, 2vw, 1rem);
//           font-family: var(--ff-body);
//           outline: none;
//           transition: all 0.2s ease;
//           box-sizing: border-box;
//           appearance: none;
//           -webkit-appearance: none;
//         }

//         .contact-page select {
//           background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23a07830' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
//           background-repeat: no-repeat;
//           background-position: right 14px center;
//           padding-right: 36px;
//           cursor: pointer;
//         }

//         .contact-page select option {
//           background: var(--bg-surface, #1a1a1a);
//           color: var(--text-primary);
//         }

//         .contact-page input:focus,
//         .contact-page textarea:focus,
//         .contact-page select:focus {
//           border-color: var(--gold);
//           background: var(--bg-surface);
//           box-shadow: 0 0 0 3px rgba(var(--gold-rgb), 0.08);
//         }

//         .contact-page input::placeholder,
//         .contact-page textarea::placeholder { color: var(--text-muted); }

//         .contact-page textarea {
//           resize: vertical;
//           min-height: 120px;
//           line-height: 1.6;
//         }

//         /* user_id badge — readonly pill */
//         .contact-page .user-id-badge {
//           display: flex;
//           align-items: center;
//           gap: 8px;
//           padding: clamp(12px, 2.5vw, 14px) clamp(14px, 3vw, 16px);
//           border-radius: var(--radius-md);
//           background: var(--gold-pale);
//           border: 1px dashed var(--border-gold);
//           color: var(--text-muted);
//           font-size: clamp(0.88rem, 2vw, 0.95rem);
//           font-family: var(--ff-body);
//           font-weight: 600;
//           box-sizing: border-box;
//         }

//         .contact-page .user-id-badge span.uid-val {
//           color: var(--gold);
//           font-weight: 700;
//         }

//         .contact-page .btn-primary {
//           width: 100%;
//           padding: clamp(14px, 3vw, 16px);
//           border-radius: var(--radius-md);
//           border: none;
//           background: linear-gradient(135deg, var(--gold), #8a6a2a);
//           color: #fff;
//           font-size: clamp(0.95rem, 2.2vw, 1.05rem);
//           font-weight: 700;
//           font-family: var(--ff-body);
//           cursor: pointer;
//           transition: all 0.25s ease;
//           box-shadow: 0 4px 20px rgba(var(--gold-rgb), 0.2);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           gap: 8px;
//           margin-top: 4px;
//         }

//         .contact-page .btn-primary svg { width: 18px; height: 18px; }

//         .contact-page .btn-primary:hover:not(:disabled) {
//           transform: translateY(-2px);
//           box-shadow: 0 8px 30px rgba(var(--gold-rgb), 0.35);
//         }

//         .contact-page .btn-primary:active:not(:disabled) { transform: translateY(0); }
//         .contact-page .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

//         .contact-page .btn-primary .spinner {
//           width: 18px; height: 18px;
//           border: 2px solid rgba(255,255,255,0.4);
//           border-top-color: #fff;
//           border-radius: 50%;
//           animation: spin 0.7s linear infinite;
//           flex-shrink: 0;
//         }

//         @keyframes spin { to { transform: rotate(360deg); } }

//         .contact-page .msg-box {
//           margin-top: clamp(16px, 3vw, 20px);
//           padding: clamp(14px, 3vw, 16px) clamp(16px, 3vw, 20px);
//           border-radius: var(--radius-md);
//           display: flex;
//           align-items: flex-start;
//           gap: 12px;
//           font-size: clamp(0.85rem, 2vw, 0.95rem);
//           line-height: 1.5;
//           animation: msgIn 0.3s ease;
//           font-family: var(--ff-body);
//         }

//         @keyframes msgIn {
//           from { opacity: 0; transform: translateY(-8px); }
//           to   { opacity: 1; transform: translateY(0); }
//         }

//         .contact-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }

//         .contact-page .msg-box.error   { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
//         .contact-page .msg-box.success { background: rgba(46,213,115,0.08); border: 1px solid rgba(46,213,115,0.2); color: var(--green); }
//         .contact-page .msg-box.info    { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

//         .contact-page textarea::-webkit-scrollbar { width: 6px; }
//         .contact-page textarea::-webkit-scrollbar-track { background: var(--bg-surface-2); border-radius: 10px; }
//         .contact-page textarea::-webkit-scrollbar-thumb { background: var(--gold); border-radius: 10px; }
//         .contact-page textarea::-webkit-scrollbar-thumb:hover { background: var(--gold-light); }

//         @media (max-width: 600px) {
//           .contact-page .form-content { grid-template-columns: 1fr; }
//           .contact-page .info-strip { grid-template-columns: 1fr; }
//           .contact-page .info-item--email,
//           .contact-page .info-item--phone,
//           .contact-page .info-item--location {
//             grid-column: 1; width: 100%; justify-self: stretch;
//           }
//         }
//       `}</style>

//       <div className="container">
//         <div
//           className="card-wrapper"
//           onMouseMove={(e) => {
//             const card = e.currentTarget;
//             const rect = card.getBoundingClientRect();
//             card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
//             card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
//             card.style.setProperty('--glow-opacity', '1');
//           }}
//           onMouseLeave={(e) => e.currentTarget.style.setProperty('--glow-opacity', '0')}
//         >
//           <div className="glow-layer" />

//           <div className="header">
//             <div className="tag-badge">
//               <span className="pulse" />
//               {t('contactBadge')}
//             </div>
//             <div className="divider" />
//             <h1>{t('contactUs')}</h1>
//             <p>{t('contactSub')}</p>
//           </div>

//           {/* <div className="info-strip">
//             <InfoItem icon={Icon.mail} text={t('infoEmail')} className="info-item--email" />
//             <InfoItem icon={Icon.phone} text={t('infoPhone')} className="info-item--phone" />
//             <InfoItem icon={Icon.mapPin} text={t('addressValue')} className="info-item--location" />
//           </div> */}

//           <div className="form-content">
//             <div className="field">
//               <label>{t('name')}</label>
//               <input
//                 type="text"
//                 placeholder={t('namePlaceholder')}
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//               />
//             </div>

//             <div className="field">
//               <label>{t('mobile')}</label>
//               <input
//                 type="tel"
//                 inputMode="numeric"
//                 placeholder={t('mobilePlaceholder')}
//                 value={mobile}
//                 onChange={(e) => {
//                   const val = e.target.value.replace(/\D/g, '');
//                   if (val.length <= 10) setMobile(val);
//                 }}
//                 maxLength={10}
//               />
//             </div>

//             <div className="field">
//               <label>{t('userId')}</label>
//               <input
//                 type="number"
//                 inputMode="numeric"
//                 placeholder={t('userIdPlaceholder')}
//                 value={userId}
//                 onChange={(e) => setUserId(e.target.value)}
//               />
//             </div>

//             <div className="field">
//               <label>{t('schemeOptional')}</label>
//               <select
//                 value={schemeId ?? ''}
//                 onChange={(e) => setSchemeId(e.target.value ? Number(e.target.value) : null)}
//               >
//                 <option value="">{t('selectScheme')}</option>
//                 {schemes.map((s) => (
//                   <option key={s.id} value={s.id}>{s.name}</option>
//                 ))}
//               </select>
//             </div>

//             <div className="field field-full">
//               <label>{t('subject')}</label>
//               <input
//                 type="text"
//                 placeholder={t('subjectPlaceholder')}
//                 value={subject}
//                 onChange={(e) => setSubject(e.target.value)}
//               />
//             </div>

//             <div className="field field-full">
//               <label>{t('message')}</label>
//               <textarea
//                 placeholder={t('messagePlaceholder')}
//                 value={messageText}
//                 onChange={(e) => setMessageText(e.target.value)}
//                 rows={5}
//               />
//             </div>

//             <div className="btn-row">
//               <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
//                 {loading ? (
//                   <>
//                     <span className="spinner" />
//                     {t('sending')}
//                   </>
//                 ) : (
//                   <>
//                     {Icon.send}
//                     {t('send')}
//                   </>
//                 )}
//               </button>
//             </div>
//           </div>

//           {message && (
//             <div className={`msg-box ${msgType}`}>
//               {msgType === 'error' && Icon.alert}
//               {msgType === 'success' && Icon.success}
//               {msgType === 'info' && Icon.info}
//               <span>{message}</span>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }
import { useState, useRef, useEffect } from 'react';
import { useLang } from '../hooks/useLang';
import { submitComplaint } from '../service/api/Contact';
import { getAllSchemes, type Scheme } from '../service/api/Offer';

/* ─── InfoItem ────────────────────────────────────────────────────────────── */
function InfoItem({ icon, text, className }: { icon: React.ReactNode; text: string; className?: string }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  const handleMouseEnter = () => {
    const el = spanRef.current;
    if (el && el.scrollWidth > el.clientWidth) setShowTooltip(true);
  };

  return (
    <div
      className={`info-item ${className ?? ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {icon}
      <span ref={spanRef}>{text}</span>
      {showTooltip && <div className="info-tooltip">{text}</div>}
    </div>
  );
}

const Icon = {
  send: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
};

export default function SuggestionPage() {
  const { t, lang } = useLang();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [subject, setSubject] = useState('');
  const [messageText, setMessageText] = useState('');
  const [schemeId, setSchemeId] = useState<number | null>(null);
  const [userId, setUserId] = useState('');
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAllSchemes().then(setSchemes).catch(() => setSchemes([]));
  }, []);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setMessage(t('nameRequired'));
      setMsgType('error');
      return;
    }
    if (!mobile || mobile.length < 10) {
      setMessage(t('mobileInvalid'));
      setMsgType('error');
      return;
    }
    if (!subject.trim()) {
      setMessage(t('subjectRequired'));
      setMsgType('error');
      return;
    }
    if (!messageText.trim()) {
      setMessage(t('messageRequired'));
      setMsgType('error');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await submitComplaint({
        subject: subject.trim(),
        phone: mobile,
        message: `Name: ${name.trim()}\nMobile: ${mobile}\n\n${messageText.trim()}`,
        scheme_id: schemeId ?? undefined,
        user_id: userId ? Number(userId) : undefined,
      });

      setMsgType('success');
      setMessage(t('successMessage'));
      setName('');
      setMobile('');
      setSubject('');
      setMessageText('');
      setSchemeId(null);
      setUserId('');
    } catch (err: any) {
      setMsgType('error');
      const errors = err?.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors)[0] as string[];
        setMessage(firstError[0]);
      } else {
        const fallback = t('errorFallback');
        setMessage(err?.response?.data?.message || err?.message || fallback);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="suggestion-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

        .suggestion-page {
          min-height: 100vh;
          padding: clamp(80px, 12vh, 120px) 0 clamp(40px, 8vh, 80px);
          background: var(--bg-page);
          color: var(--text-primary);
          font-family: var(--ff-body);
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .suggestion-page .container {
          max-width: 760px;
          margin: 0 auto;
          padding: 0 clamp(16px, 4vw, 32px);
        }

        .suggestion-page .card-wrapper {
          position: relative;
          background: var(--card-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1.5px solid var(--border-gold);
          border-radius: var(--radius-lg);
          padding: clamp(28px, 5vw, 44px);
          box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          overflow: visible;
        }

        .suggestion-page .card-wrapper:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
          border-color: rgba(var(--gold-rgb), 0.5);
        }

        .suggestion-page .card-wrapper .glow-layer {
          position: absolute;
          inset: 0;
          border-radius: var(--radius-lg);
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(130px circle at var(--mx, 50%) var(--my, 50%), rgba(var(--gold-rgb), 0.12) 0%, transparent 70%);
          opacity: var(--glow-opacity, 0);
          transition: opacity 0.3s ease;
        }

        .suggestion-page .card-wrapper > *:not(.glow-layer) {
          position: relative;
          z-index: 1;
        }

        .suggestion-page .header {
          text-align: center;
          margin-bottom: clamp(24px, 4vw, 32px);
        }

        .suggestion-page .header .tag-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 16px;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-gold);
          border-radius: var(--radius-pill);
          font-size: 11px;
          font-weight: 700;
          color: var(--gold);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 14px;
          box-shadow: var(--shadow-sm);
        }

        .suggestion-page .header .tag-badge .pulse {
          width: 7px;
          height: 7px;
          background: var(--green);
          border-radius: 50%;
          flex-shrink: 0;
          animation: pulseAnim 2s ease-in-out infinite;
        }

        @keyframes pulseAnim {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .suggestion-page .header .divider {
          width: 40px;
          height: 3px;
          background: var(--gold);
          border-radius: 2px;
          margin: 0 auto 16px;
        }

        .suggestion-page .header h1 {
          font-family: var(--ff-display);
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px;
          line-height: 1.2;
        }

        .suggestion-page .header p {
          font-family: var(--ff-italic);
          font-style: italic;
          color: var(--text-muted);
          font-size: clamp(0.85rem, 2vw, 0.95rem);
          max-width: 480px;
          margin: 0 auto;
          line-height: 1.7;
        }

        .suggestion-page .form-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .suggestion-page .form-content .field-full { grid-column: 1 / -1; }
        .suggestion-page .form-content .btn-row   { grid-column: 1 / -1; }

        .suggestion-page .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .suggestion-page .field label {
          font-size: clamp(0.75rem, 1.8vw, 0.85rem);
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 2px;
        }

        .suggestion-page input,
        .suggestion-page textarea,
        .suggestion-page select {
          width: 100%;
          padding: clamp(12px, 2.5vw, 14px) clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          background: var(--input-bg);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid var(--border-gold);
          color: var(--text-primary);
          font-size: clamp(0.9rem, 2vw, 1rem);
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
          appearance: none;
          -webkit-appearance: none;
        }

        .suggestion-page select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23a07830' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 36px;
          cursor: pointer;
        }

        .suggestion-page select option {
          background: var(--bg-surface, #1a1a1a);
          color: var(--text-primary);
        }

        .suggestion-page input:focus,
        .suggestion-page textarea:focus,
        .suggestion-page select:focus {
          border-color: var(--gold);
          background: var(--bg-surface);
          box-shadow: 0 0 0 3px rgba(var(--gold-rgb), 0.08);
        }

        .suggestion-page input::placeholder,
        .suggestion-page textarea::placeholder { color: var(--text-muted); }

        .suggestion-page textarea {
          resize: vertical;
          min-height: 120px;
          line-height: 1.6;
        }

        .suggestion-page .btn-primary {
          width: 100%;
          padding: clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          border: none;
          background: linear-gradient(135deg, var(--gold), #8a6a2a);
          color: #fff;
          font-size: clamp(0.95rem, 2.2vw, 1.05rem);
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 20px rgba(var(--gold-rgb), 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
        }

        .suggestion-page .btn-primary svg { width: 18px; height: 18px; }

        .suggestion-page .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(var(--gold-rgb), 0.35);
        }

        .suggestion-page .btn-primary:active:not(:disabled) { transform: translateY(0); }
        .suggestion-page .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

        .suggestion-page .btn-primary .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .suggestion-page .msg-box {
          margin-top: clamp(16px, 3vw, 20px);
          padding: clamp(14px, 3vw, 16px) clamp(16px, 3vw, 20px);
          border-radius: var(--radius-md);
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: clamp(0.85rem, 2vw, 0.95rem);
          line-height: 1.5;
          animation: msgIn 0.3s ease;
        }

        @keyframes msgIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .suggestion-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }

        .suggestion-page .msg-box.error   { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
        .suggestion-page .msg-box.success { background: rgba(46,213,115,0.08); border: 1px solid rgba(46,213,115,0.2); color: var(--green); }
        .suggestion-page .msg-box.info    { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

        .suggestion-page textarea::-webkit-scrollbar { width: 6px; }
        .suggestion-page textarea::-webkit-scrollbar-track { background: var(--bg-surface-2); border-radius: 10px; }
        .suggestion-page textarea::-webkit-scrollbar-thumb { background: var(--gold); border-radius: 10px; }
        .suggestion-page textarea::-webkit-scrollbar-thumb:hover { background: var(--gold-light); }

        @media (max-width: 600px) {
          .suggestion-page .form-content { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="container">
        <div
          className="card-wrapper"
          onMouseMove={(e) => {
            const card = e.currentTarget;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
            card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
            card.style.setProperty('--glow-opacity', '1');
          }}
          onMouseLeave={(e) => e.currentTarget.style.setProperty('--glow-opacity', '0')}
        >
          <div className="glow-layer" />

          <div className="header">
            <div className="tag-badge">
              <span className="pulse" />
              {lang === 'gu' ? 'તમારું સૂચન' : 'Feedback'}
            </div>
            <div className="divider" />
            <h1>{lang === 'gu' ? 'આપણું સૂચન' : 'Suggestions'}</h1>
            <p>{lang === 'gu' ? 'અમને તમારું સૂચન મોકલો.' : 'We would love to hear your suggestions.'}</p>
          </div>

          <div className="form-content">
            <div className="field">
              <label>{t('name')}</label>
              <input
                type="text"
                placeholder={t('namePlaceholder')}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label>{t('mobile')}</label>
              <input
                type="tel"
                inputMode="numeric"
                placeholder={t('mobilePlaceholder')}
                value={mobile}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 10) setMobile(val);
                }}
                maxLength={10}
              />
            </div>

            {/* <div className="field">
              <label>{t('userId')}</label>
              <input
                type="number"
                inputMode="numeric"
                placeholder={t('userIdPlaceholder')}
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>

            <div className="field">
              <label>{t('schemeOptional')}</label>
              <select
                value={schemeId ?? ''}
                onChange={(e) => setSchemeId(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">{t('selectScheme')}</option>
                {schemes.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div> */}

            <div className="field field-full">
              <label>{t('subject')}</label>
              <input
                type="text"
                placeholder={t('subjectPlaceholder')}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="field field-full">
              <label>{t('message')}</label>
              <textarea
                placeholder={t('messagePlaceholder')}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={5}
              />
            </div>

            <div className="btn-row">
              <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner" />
                    {t('sending')}
                  </>
                ) : (
                  <>
                    {Icon.send}
                    {lang === 'gu' ? 'મોકલો' : 'Send'}
                  </>
                )}
              </button>
            </div>
          </div>

          {message && (
            <div className={`msg-box ${msgType}`}>
              {msgType === 'error' && Icon.alert}
              {msgType === 'success' && Icon.success}
              {msgType === 'info' && Icon.info}
              <span>{message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
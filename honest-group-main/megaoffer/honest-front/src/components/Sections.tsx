// import { useRef, useEffect, useState, useCallback } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useLang } from '../hooks/useLang';
// import { motion } from 'framer-motion';
// import type { Variants } from 'framer-motion';
// import { getAllSchemes, type Scheme } from '../service/api/Offer';
// import { teamMembers } from '../utils/data';

// /* ─── Shared Styles ─────────────────────────────────────────────────────── */
// const STYLE_ID = 'homepage-merged-styles';
// if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
//   const s = document.createElement('style');
//   s.id = STYLE_ID;
//   s.textContent = `
// @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

// @keyframes fadeInUp {
//   from { opacity: 0; transform: translateY(20px); }
//   to   { opacity: 1; transform: translateY(0); }
// }
// @keyframes float-icon {
//   0%,100% { transform: translateY(0); }
//   50%     { transform: translateY(-6px); }
// }
// @keyframes pulseAnim {
//   0%,100% { opacity:1; transform:scale(1); }
//   50% { opacity:0.5; transform:scale(1.4); }
// }
// @keyframes cardIn {
//   from { opacity:0; transform:perspective(900px) translateY(24px); }
//   to { opacity:1; transform:perspective(900px) translateY(0); }
// }
// @keyframes shimmer {
//   to { background-position: -200% 0; }
// }
// @keyframes shimmerSlide {
//   0%   { transform: translateX(-100%); }
//   100% { transform: translateX(100%); }
// }

// /* ─── OFFERS ─── */
// .offers-page {
//   min-height: 100vh;
//   padding: clamp(90px,12vh,130px) 0 clamp(60px,8vh,100px);
//   background: var(--bg-page);
//   color: var(--text-primary);
//   transition: background-color 0.3s ease, color 0.3s ease;
// }
// .offers-page .container {
//   max-width: 1160px;
//   margin: 0 auto;
//   padding: 0 clamp(16px,4vw,40px);
// }
// .offers-page .header {
//   text-align: center;
//   margin-bottom: clamp(36px,5vw,56px);
// }
// .offers-page .header .tag {
//   display: inline-flex;
//   align-items: center;
//   gap: 7px;
//   padding: 5px 16px;
//   background: var(--glass-bg);
//   backdrop-filter: blur(12px);
//   border: 1px solid var(--border-gold);
//   border-radius: var(--radius-pill);
//   font-size: 11px;
//   font-weight: 700;
//   color: var(--gold);
//   letter-spacing: 0.1em;
//   text-transform: uppercase;
//   margin-bottom: 14px;
//   box-shadow: 0 4px 16px rgba(0,0,0,0.06);
// }
// .offers-page .header .tag .pulse {
//   width: 7px; height: 7px;
//   background: var(--green);
//   border-radius: 50%;
//   flex-shrink: 0;
//   animation: pulseAnim 2s infinite;
// }
// .offers-page .header .divider {
//   width: 40px; height: 3px;
//   background: var(--gold);
//   border-radius: 2px;
//   margin: 0 auto 16px;
// }
// .offers-page .header h1 {
//   font-size: clamp(2rem,5vw,3rem);
//   font-weight: 800;
//   color: var(--text-primary);
//   margin-bottom: 10px;
//   line-height: 1.2;
// }
// .offers-page .header p {
//   font-style: italic;
//   color: var(--text-muted);
//   font-size: clamp(0.85rem,2vw,1rem);
//   max-width: 520px;
//   margin: 0 auto;
//   line-height: 1.7;
// }

// .offers-page .grid {
//   display: grid;
//   grid-template-columns: repeat(3, 1fr);
//   gap: clamp(14px,2.5vw,24px);
//   align-items: start;
// }
// .offers-page .grid.single {
//   display: flex;
//   justify-content: center;
// }
// .offers-page .grid.single .offer-card {
//   width: min(100%, 340px);
// }
// .offers-page .grid.two {
//   grid-template-columns: repeat(2, 1fr);
//   max-width: 720px;
//   margin: 0 auto;
// }

// .offers-page .offer-card {
//   position: relative;
//   border-radius: 20px;
//   cursor: pointer;
//   transition: box-shadow 0.15s ease;
//   transform-style: preserve-3d;
//   will-change: transform;
//   animation: cardIn 0.5s ease both;
//   animation-delay: var(--delay, 0ms);
// }
// .offers-page .offer-card .card-glow {
//   position: absolute;
//   inset: 0;
//   border-radius: 20px;
//   pointer-events: none;
//   z-index: 0;
//   background: radial-gradient(
//     160px circle at var(--mx,50%) var(--my,50%),
//     rgba(var(--gold-rgb),0.3) 0%,
//     transparent 80%
//   );
//   opacity: var(--glow-opacity,0);
//   transition: opacity 0.3s ease;
// }
// .offers-page .offer-card .card-inner {
//   position: relative;
//   z-index: 1;
//   background: var(--card-bg);
//   backdrop-filter: blur(16px);
//   border: 1.5px solid var(--border-gold);
//   border-radius: 20px;
//   padding: 22px;
//   display: flex;
//   flex-direction: column;
//   gap: 16px;
//   box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
//   transition: border-color 0.2s ease, box-shadow 0.2s ease;
//   transform-style: preserve-3d;
// }
// .offers-page .offer-card:hover .card-inner {
//   border-color: rgba(var(--gold-rgb),0.7);
//   box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
// }
// .offers-page .card-header {
//   display: flex;
//   align-items: center;
//   justify-content: space-between;
//   transform-style: preserve-3d;
// }
// .offers-page .part-badge {
//   display: flex;
//   align-items: baseline;
//   gap: 5px;
//   transform: translateZ(20px);
//   transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
// }
// .offers-page .part-num {
//   font-size: clamp(2.2rem,4.5vw,3.2rem);
//   font-weight: 800;
//   color: var(--gold);
//   line-height: 1;
//   transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
// }
// .offers-page .offer-card:hover .part-badge {
//   transform: translate3d(0%, -15px, 100px);
// }
// .offers-page .offer-card:hover .part-num {
//   text-shadow: 0 10px 40px rgba(var(--gold-rgb),0.5);
// }
// .offers-page .part-lbl {
//   font-size: 10px;
//   font-weight: 700;
//   text-transform: uppercase;
//   color: var(--text-muted);
//   letter-spacing: 0.06em;
// }
// .offers-page .card-rank {
//   font-size: 11px;
//   font-weight: 700;
//   color: var(--text-muted);
//   letter-spacing: 0.04em;
// }
// .offers-page .prize-row {
//   display: flex;
//   align-items: center;
//   gap: 9px;
//   padding: 10px 13px;
//   border-radius: 11px;
//   background: var(--gold-pale);
//   border: 1px solid var(--border-gold);
//   min-width: 0;
//   transform: translateZ(10px);
//   transition: transform 0.3s ease;
// }
// .offers-page .offer-card:hover .prize-row {
//   transform: translateZ(30px);
// }
// .offers-page .trophy-icon {
//   width: 17px; height: 17px;
//   color: var(--gold);
//   flex-shrink: 0;
// }
// .offers-page .prize-text {
//   font-size: 13px;
//   font-weight: 700;
//   color: var(--text-primary);
//   overflow: hidden;
//   text-overflow: ellipsis;
//   white-space: nowrap;
//   min-width: 0;
// }
// .offers-page .card-footer {
//   display: grid;
//   grid-template-columns: 1fr 1fr;
//   gap: 10px;
//   transform: translateZ(5px);
// }
// .offers-page .card-footer button {
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   gap: 6px;
//   padding: 11px 10px;
//   border-radius: 10px;
//   font-size: 12.5px;
//   font-weight: 700;
//   cursor: pointer;
//   transition: all 0.2s ease;
//   border: none;
// }
// .offers-page .card-footer button svg {
//   width: 14px; height: 14px;
//   flex-shrink: 0;
// }
// .offers-page .btn-info {
//   background: var(--glass-bg);
//   border: 1.5px solid var(--border-gold) !important;
//   color: var(--text-primary);
// }
// .offers-page .btn-info:hover {
//   background: var(--gold-pale);
//   border-color: var(--gold) !important;
//   transform: translateY(-1px);
//   box-shadow: 0 4px 12px rgba(var(--gold-rgb),0.2);
// }
// .offers-page .btn-result {
//   background: rgba(46,184,92,0.08);
//   border: 1.5px solid rgba(46,184,92,0.35) !important;
//   color: var(--green);
// }
// .offers-page .btn-result:hover {
//   background: rgba(46,184,92,0.12);
//   border-color: var(--green) !important;
//   transform: translateY(-1px);
//   box-shadow: 0 4px 12px rgba(46,184,92,0.15);
// }
// .offers-page .skeleton-card .card-inner {
//   pointer-events: none;
// }
// .offers-page .sk {
//   border-radius: 8px;
//   background: linear-gradient(90deg, var(--gray-50) 25%, var(--gray-100) 50%, var(--gray-50) 75%);
//   background-size: 200% 100%;
//   animation: shimmer 1.4s infinite;
// }
// .offers-page .sk-header { height: 36px; }
// .offers-page .sk-prize { height: 42px; border-radius: 11px; }
// .offers-page .sk-footer { height: 44px; }
// .offers-page .empty {
//   text-align: center;
//   padding: 60px;
//   color: var(--text-muted);
//   font-size: 1rem;
//   grid-column: 1/-1;
// }
// .offers-page .error-box {
//   text-align: center;
//   padding: 40px;
//   color: #b02a37;
//   grid-column: 1/-1;
//   background: rgba(220,53,69,0.06);
//   border: 1px solid rgba(220,53,69,0.2);
//   border-radius: 14px;
// }
// .offers-page .error-box button {
//   margin-top: 12px;
//   padding: 8px 20px;
//   border-radius: 8px;
//   cursor: pointer;
//   background: #b02a37;
//   color: #fff;
//   border: none;
//   font-weight: 600;
//   font-size: 13px;
// }

// /* ─── How It Works / Stats / Testimonials ─── */
// .how-section {
//   background: var(--bg-page);
//   padding: clamp(72px, 10vh, 110px) 0;
//   transition: background-color 0.3s ease;
// }
// .how-container {
//   max-width: 1160px;
//   margin: 0 auto;
//   padding: 0 clamp(16px, 4vw, 40px);
// }
// .how-header {
//   display: flex;
//   flex-direction: column;
//   align-items: center;
//   text-align: center;
//   margin-bottom: clamp(32px, 5vw, 52px);
// }
// .how-header .tag {
//   display: inline-flex;
//   align-items: center;
//   gap: 7px;
//   padding: 5px 16px;
//   background: var(--glass-bg);
//   backdrop-filter: blur(12px);
//   border: 1px solid var(--border-gold);
//   border-radius: 50px;
//   font-size: 11px;
//   font-weight: 700;
//   color: var(--gold);
//   letter-spacing: 0.1em;
//   text-transform: uppercase;
//   box-shadow: 0 4px 16px rgba(0,0,0,0.06);
// }
// .how-header .tag .pulse {
//   width: 7px; height: 7px;
//   background: var(--green);
//   border-radius: 50%;
//   flex-shrink: 0;
//     display: inline-block;
//   animation: pulseAnim 2s infinite;
// }
// .how-header .divider {
//   width: 40px; height: 3px;
//   background: var(--gold);
//   border-radius: 2px;
//   margin: 0 auto 16px;
// }
// .how-header h2 {
//   font-size: clamp(1.75rem, 4vw, 2.5rem);
//   font-weight: 800;
//   color: var(--text-primary);
//   margin: 0;
//   line-height: 1.2;
// }
// .how-header p {
//   font-style: italic;
//   color: var(--text-muted);
//   font-size: clamp(0.85rem, 2vw, 1rem);
//   max-width: 520px;
//   margin: 10px auto 0;
//   line-height: 1.7;
// }
// .how-grid {
//   display: grid;
//   grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
//   gap: clamp(14px, 2.5vw, 24px);
// }
// .how-card {
//   position: relative;
//   overflow: hidden;
//   background: var(--glass-bg);
//   backdrop-filter: blur(14px);
//   border: 1.5px solid var(--border-gold);
//   border-radius: var(--radius-xl);
//   box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
//   transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
//   cursor: default;
// }
// .how-card:hover {
//   transform: translateY(-4px);
//   box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
//   border-color: rgba(var(--gold-rgb),0.5);
// }
// .how-card .card-glow {
//   position: absolute;
//   inset: 0;
//   border-radius: var(--radius-xl);
//   pointer-events: none;
//   z-index: 0;
//   opacity: 0;
//   transition: opacity 0.3s ease;
// }
// .how-card .card-inner {
//   position: relative;
//   z-index: 1;
//   height: 100%;
// }
// .how-card .step-number {
//   display: inline-flex;
//   align-items: center;
//   justify-content: center;
//   width: 32px;
//   height: 32px;
//   background: var(--text-primary);
//   color: var(--gold);
//   border-radius: 50%;
//   font-size: 13px;
//   font-weight: 700;
//   margin-bottom: 16px;
//   border: 1px solid var(--border-gold);
// }
// .how-card .icon-wrap {
//   font-size: 2.4rem;
//   margin-bottom: 14px;
//   display: block;
// }
// .how-card h4 {
//   font-size: 1.05rem;
//   font-weight: 700;
//   color: var(--text-primary);
//   margin-bottom: 8px;
// }
// .how-card p {
//   font-size: 0.875rem;
//   color: var(--text-secondary);
//   line-height: 1.7;
// }
// .how-connectors {
//   display: flex;
//   justify-content: center;
//   align-items: center;
//   gap: 8px;
//   margin-top: 32px;
// }
// .how-connectors .dot {
//   width: 10px;
//   height: 10px;
//   border-radius: 50%;
//   background: var(--gold);
//   opacity: 0.7;
// }

// /* ─── STATS ─── */
// .stats-section {
//   background: var(--bg-page);
//   padding: clamp(72px, 10vh, 110px) 0;
//   transition: background-color 0.3s ease;
//   position: relative;
// }
// /* Add smoke fade at top of stats */
// .stats-section::before {
//   content: '';
//   position: absolute;
//   top: 0; left: 0; right: 0;
//   height: 80px;
//   background: linear-gradient(to bottom, var(--bg-page) 0%, transparent 100%);
//   pointer-events: none;
//   z-index: 0;
// }
// .stats-section .how-container {
//   position: relative;
//   z-index: 1;
// }
// .stats-grid {
//   display: grid;
//   grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
//   gap: clamp(12px, 2vw, 20px);
// }
// .stat-card {
//   position: relative;
//   overflow: hidden;
//   background: var(--card-bg);
//   border: 1px solid var(--card-border);
//   border-radius: 14px;
//   padding: 28px 20px;
//   text-align: center;
//   cursor: default;
//   transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
//   animation: fadeInUp 0.6s ease-out both;
//   animation-delay: var(--delay, 0s);
//   z-index: 2;
//   box-shadow: 0 2px 12px rgba(0,0,0,0.06);
// }
// .stat-card .stat-glow {
//   position: absolute;
//   inset: 0;
//   border-radius: 14px;
//   background: radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), var(--glow, rgba(197,160,89,0.18)) 0%, transparent 70%);
//   opacity: 0;
//   transition: opacity 0.35s ease;
//   pointer-events: none;
//   z-index: 0;
// }
// .stat-card:hover .stat-glow { opacity: 1; }
// .stat-card:hover {
//   transform: translateY(-6px) scale(1.02);
//   border-color: var(--border-gold);
//   box-shadow: var(--shadow-xl);
// }
// .stat-card .stat-icon {
//   font-size: 2rem;
//   margin-bottom: 12px;
//   display: block;
//   position: relative;
//   z-index: 1;
//   transition: transform 0.3s ease;
// }
// .stat-card:hover .stat-icon {
//   transform: scale(1.18) translateY(-2px);
// }
// .stat-card .stat-number {
//   font-size: clamp(1.6rem, 3vw, 2.2rem);
//   font-weight: 800;
//   color: var(--gold);
//   line-height: 1;
//   margin-bottom: 8px;
//   letter-spacing: -0.02em;
//   position: relative;
//   z-index: 1;
// }
// .stat-card .stat-label {
//   font-size: 0.82rem;
//   font-weight: 600;
//   color: var(--text-muted);
//   letter-spacing: 0.02em;
//   position: relative;
//   z-index: 1;
// }

// /* ─── TESTIMONIALS ─── */
// .testimonial-section {
//   background: var(--bg-page);
//   padding: clamp(72px, 10vh, 110px) 0;
//   transition: background-color 0.3s ease;
// }
// .testimonial-grid {
//   display: grid;
//   grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
//   gap: clamp(14px, 2.5vw, 24px);
//   align-items: stretch;
// }
// .testimonial-card {
//   height: 100%;
//   position: relative;
//   overflow: hidden;
//   background: var(--glass-bg);
//   backdrop-filter: blur(14px);
//   border: 1.5px solid var(--border-gold);
//   border-radius: var(--radius-xl);
//   box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
//   transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
//   cursor: default;
// }
// .testimonial-card:hover {
//   transform: translateY(-4px);
//   box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
//   border-color: rgba(var(--gold-rgb),0.5);
// }
// .testimonial-card .quote-mark {
//   font-size: 3rem;
//   line-height: 1;
//   color: var(--gold);
//   opacity: 0.25;
//   margin-bottom: -8px;
//   user-select: none;
// }
// .testimonial-card .quote-text {
//   font-style: italic;
//   font-size: 0.9rem;
//   color: var(--text-secondary);
//   line-height: 1.75;
//   flex: 1;
// }
// .testimonial-card .testimonial-footer {
//   display: flex;
//   align-items: center;
//   gap: 12px;
// }
// .testimonial-card .avatar {
//   width: 44px;
//   height: 44px;
//   border-radius: 50%;
//   flex-shrink: 0;
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   font-weight: 700;
//   font-size: 0.95rem;
//   border: 2px solid rgba(var(--gold-rgb), 0.3);
// }
// .testimonial-card .name {
//   font-weight: 700;
//   font-size: 0.95rem;
//   color: var(--text-primary);
// }
// .testimonial-card .city {
//   font-size: 0.75rem;
//   color: var(--text-muted);
// }
// .testimonial-card .badge-part {
//   padding: 2px 9px;
//   background: var(--gold-pale);
//   border: 1px solid var(--border-gold);
//   border-radius: var(--radius-pill);
//   font-size: 10px;
//   font-weight: 700;
//   color: var(--gold);
//   letter-spacing: 0.04em;
//   white-space: nowrap;
// }
// .testimonial-card .badge-prize {
//   font-size: 11px;
//   color: var(--text-secondary);
//   font-weight: 600;
//   white-space: nowrap;
// }

// /* ─── Trust Strip ─── */
// .trust-strip {
//   margin-top: 40px;
//   padding: 18px 28px;
//   background: var(--glass-bg);
//   backdrop-filter: blur(14px);
//   border: 1.5px solid var(--border-gold);
//   border-radius: var(--radius-xl);
//   display: flex;
//   align-items: center;
//   justify-content: center;
//   gap: clamp(16px, 4vw, 48px);
//   flex-wrap: wrap;
//   box-shadow: 0 4px 20px rgba(0,0,0,0.05), inset 0 0 0 1px var(--glass-border);
// }
// .trust-strip .trust-item {
//   display: flex;
//   align-items: center;
//   gap: 8px;
// }
// .trust-strip .trust-item span:first-child {
//   font-size: 1.1rem;
// }
// .trust-strip .trust-item span:last-child {
//   font-size: 0.82rem;
//   font-weight: 700;
//   color: var(--text-secondary);
// }

// /* ─── Responsive ─── */
// @media (max-width: 900px) {
//   .offers-page .grid { grid-template-columns: repeat(2, 1fr); }
// }
// @media (max-width: 768px) {
//   .offers-page .grid { grid-template-columns: 1fr; }
//   .offers-page .grid.two { grid-template-columns: 1fr; }
//   .stats-grid { grid-template-columns: repeat(2, 1fr); }
// }
// @media (max-width: 360px) {
//   .offers-page .card-footer { grid-template-columns: 1fr; }
// }
// `;
//   document.head.appendChild(s);
// }

// /* ─── Shared utility components ─────────────────────────────────────────── */

// function SectionHeader({ tag, title, subtitle }: { tag: string; title: string; subtitle?: string }) {
//   return (
//     <div className="how-header">
//       <div style={{ textAlign: 'center', marginBottom: '14px' }}>
//         <span className="tag">
//           <span className="pulse" />
//           {tag}
//         </span>
//       </div>
//       <div className="divider" />
//       <h2>{title}</h2>
//       {subtitle && <p>{subtitle}</p>}
//     </div>
//   );
// }

// function GlowCard({ children, glowColor = '197,160,89', className = '' }: { children: React.ReactNode; glowColor?: string; className?: string }) {
//   const cardRef = useRef<HTMLDivElement>(null);
//   const glowRef = useRef<HTMLDivElement>(null);

//   const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
//     const card = cardRef.current;
//     const glow = glowRef.current;
//     if (!card || !glow) return;
//     const rect = card.getBoundingClientRect();
//     const x = ((e.clientX - rect.left) / rect.width) * 100;
//     const y = ((e.clientY - rect.top) / rect.height) * 100;
//     glow.style.background = `radial-gradient(130px circle at ${x}% ${y}%, rgba(${glowColor},0.22) 0%, transparent 70%)`;
//     glow.style.opacity = '1';
//   };

//   const onMouseLeave = () => {
//     if (glowRef.current) glowRef.current.style.opacity = '0';
//   };

//   return (
//     <div
//       ref={cardRef}
//       className={`how-card ${className}`}
//       onMouseMove={onMouseMove}
//       onMouseLeave={onMouseLeave}
//     >
//       <div ref={glowRef} className="card-glow" />
//       <div className="card-inner">{children}</div>
//     </div>
//   );
// }

// /* ─── How It Works ──────────────────────────────────────────────────────── */
// export function HowItWorks() {
//   const { t } = useLang();

//   const steps = [
//     { icon: '📝', titleKey: 'step1', descKey: 'step1Desc' },
//     { icon: '🎫', titleKey: 'step2', descKey: 'step2Desc' },
//     { icon: '🏆', titleKey: 'step3', descKey: 'step3Desc' },
//   ];

//   return (
//     <section className="how-section">
//       <div className="how-container">
//         <SectionHeader tag="HOW IT WORKS" title={t('howItWorks')} />

//         <div className="how-grid">
//           {steps.map((step, i) => (
//             <GlowCard key={i} glowColor="197,160,89">
//               <div style={{ padding: '28px 24px', textAlign: 'center' }}>
//                 <div className="step-number">{i + 1}</div>
//                 <div className="icon-wrap" style={{ animation: `float-icon ${3.5 + i * 0.5}s ease-in-out infinite` }}>
//                   {step.icon}
//                 </div>
//                 <h4>{t(step.titleKey)}</h4>
//                 <p>{t(step.descKey)}</p>
//               </div>
//             </GlowCard>
//           ))}
//         </div>

//         <div className="how-connectors">
//           {steps.map((_, i) => (
//             <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//               <div className="dot" />
//               {i < steps.length - 1 && <div style={{ width: 60, height: 1, background: 'var(--gold)', opacity: 0.25 }} />}
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ─── Stats + Testimonials ───────────────────────────────────────────────── */

// const statsData = [
//   { valueRaw: 250, suffix: 'Cr+', labelGu: 'કુલ ઇનામ વહેંચ્યા', labelEn: 'Total Prizes Distributed', prefix: '₹', icon: '💰', glow: '197,160,89' },
//   { valueRaw: 1200, suffix: '+', labelGu: 'ખુશ વિજેતાઓ', labelEn: 'Happy Winners', prefix: '', icon: '🏆', glow: '34,197,94' },
//   { valueRaw: 45, suffix: '', labelGu: 'સફળ ભાગ', labelEn: 'Successful Parts', prefix: '', icon: '🎯', glow: '59,130,246' },
//   { valueRaw: 98, suffix: '%', labelGu: 'સભ્ય સંતોષ', labelEn: 'Member Satisfaction', prefix: '', icon: '⭐', glow: '249,115,22' },
// ];

// const testimonialsData = [
//   {
//     nameGu: 'અમિત પટેલ', nameEn: 'Amit Patel',
//     cityGu: 'વડોદરા', cityEn: 'Vadodara',
//     partGu: 'ભાગ-42', partEn: 'Part-42',
//     prizeGu: 'કાર વિજેતા 🚗', prizeEn: 'Car Winner 🚗',
//     textGu: 'ક્યારેય વિચાર્યું ન હતું કે ઓનેસ્ટ ગ્રૂપ દ્વારા કાર જીતીશ. ખૂબ જ પ્રામાણિક અને પારદર્શક પ્રક્રિયા છે.',
//     textEn: 'Never thought I would win a car through Honest Group. The process is extremely honest and transparent.',
//     initials: 'AP', glow: '197,160,89',
//   },
//   {
//     nameGu: 'સુનીતા શાહ', nameEn: 'Sunita Shah',
//     cityGu: 'સુરત', cityEn: 'Surat',
//     partGu: 'ભાગ-40', partEn: 'Part-40',
//     prizeGu: 'સોનું વિજેતા 🥇', prizeEn: 'Gold Winner 🥇',
//     textGu: 'ભાગ-40 માં 10 ગ્રામ સોનું જીત્યું. ઇનામ સમયસર મળ્યું અને સ્ટાફ ખૂબ સહકારી હતો.',
//     textEn: 'Won 10 grams of gold in Part-40. Prize was delivered on time and staff was very cooperative.',
//     initials: 'SS', glow: '168,85,247',
//   },
//   {
//     nameGu: 'રાજેશ મહેતા', nameEn: 'Rajesh Mehta',
//     cityGu: 'અમદાવાદ', cityEn: 'Ahmedabad',
//     partGu: 'ભાગ-38', partEn: 'Part-38',
//     prizeGu: 'ટ્રેક્ટર વિજેતા 🚜', prizeEn: 'Tractor Winner 🚜',
//     textGu: 'ગ્રામ્ય વિસ્તારમાં ટ્રેક્ટર ખૂબ ઉપયોગી. ઓનેસ્ટ ગ્રૂપ ખરેખર વિશ્વાસપાત્ર છે.',
//     textEn: 'Tractor is very useful in rural areas. Honest Group is truly trustworthy.',
//     initials: 'RM', glow: '34,197,94',
//   },
// ];

// function useCountUp(target: number, duration = 1800, start = false) {
//   const [value, setValue] = useState(0);
//   useEffect(() => {
//     if (!start) return;
//     let startTime: number | null = null;
//     const step = (ts: number) => {
//       if (!startTime) startTime = ts;
//       const progress = Math.min((ts - startTime) / duration, 1);
//       const eased = 1 - Math.pow(1 - progress, 3);
//       setValue(Math.floor(eased * target));
//       if (progress < 1) requestAnimationFrame(step);
//       else setValue(target);
//     };
//     requestAnimationFrame(step);
//   }, [start, target, duration]);
//   return value;
// }

// function StatCard({ stat, lang, index }: { stat: typeof statsData[0]; lang: string; index: number }) {
//   const ref = useRef<HTMLDivElement>(null);
//   const glowRef = useRef<HTMLDivElement>(null);
//   const [visible, setVisible] = useState(false);
//   const count = useCountUp(stat.valueRaw, 1600, visible);

//   useEffect(() => {
//     const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
//     if (ref.current) obs.observe(ref.current);
//     return () => obs.disconnect();
//   }, []);

//   const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
//     const card = ref.current;
//     const glow = glowRef.current;
//     if (!card || !glow) return;
//     const rect = card.getBoundingClientRect();
//     const x = ((e.clientX - rect.left) / rect.width) * 100;
//     const y = ((e.clientY - rect.top) / rect.height) * 100;
//     glow.style.background = `radial-gradient(120px circle at ${x}% ${y}%, rgba(${stat.glow},0.22) 0%, transparent 70%)`;
//     glow.style.opacity = '1';
//   };

//   const onMouseLeave = () => {
//     if (glowRef.current) glowRef.current.style.opacity = '0';
//   };

//   return (
//     <div
//       ref={ref}
//       className="stat-card"
//       style={{ '--delay': `${index * 0.1}s`, '--glow': `rgba(${stat.glow},0.22)` } as React.CSSProperties}
//       onMouseMove={onMouseMove}
//       onMouseLeave={onMouseLeave}
//     >
//       <div ref={glowRef} className="stat-glow" />
//       <span className="stat-icon">{stat.icon}</span>
//       <div className="stat-number">{stat.prefix}{count.toLocaleString()}{stat.suffix}</div>
//       <div className="stat-label">{lang === 'gu' ? stat.labelGu : stat.labelEn}</div>
//     </div>
//   );
// }

// function TestimonialCard({ t: item, lang, index }: { t: typeof testimonialsData[0]; lang: string; index: number }) {
//   return (
//     <div className="testimonial-card">
//       <div style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 16, height: '100%', boxSizing: 'border-box' }}>
//         <div className="quote-mark">"</div>
//         <p className="quote-text">{lang === 'gu' ? item.textGu : item.textEn}</p>
//         <div style={{ height: 1, background: 'var(--border-soft)' }} />
//         <div className="testimonial-footer">
//           <div className="avatar" style={{ background: `rgba(${item.glow}, 0.12)`, borderColor: `rgba(${item.glow}, 0.3)`, color: `rgb(${item.glow})` }}>
//             {item.initials}
//           </div>
//           <div style={{ flex: 1, minWidth: 0 }}>
//             <div className="name">{lang === 'gu' ? item.nameGu : item.nameEn}</div>
//             <div className="city">{lang === 'gu' ? item.cityGu : item.cityEn}</div>
//           </div>
//           <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
//             <div className="badge-part">{lang === 'gu' ? item.partGu : item.partEn}</div>
//             <div className="badge-prize">{lang === 'gu' ? item.prizeGu : item.prizeEn}</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // export function StatsAndTestimonials() {
// //   const { lang } = useLang();

// //   return (
// //     <>
// //       {/* Stats */}
// //       <section className="stats-section">
// //         <div className="how-container">
// //           <SectionHeader
// //             tag="OUR NUMBERS"
// //             title={lang === 'gu' ? 'આપણી સિદ્ધિઓ' : 'Our Achievements'}
// //             subtitle={lang === 'gu' ? '45 ભાગની સફળ યાત્રામાં હજારો પરિવારોના સ્વપ્ન સાકાર થયા' : 'Across 45 successful parts, thousands of families saw their dreams come true'}
// //           />
// //           <div className="stats-grid">
// //             {statsData.map((stat, i) => (
// //               <StatCard key={i} stat={stat} lang={lang} index={i} />
// //             ))}
// //           </div>
// //         </div>
// //       </section>

// //       {/* Testimonials */}
// //       <section className="testimonial-section">
// //         <div className="how-container">
// //           <SectionHeader
// //             tag="WINNERS SAY"
// //             title={lang === 'gu' ? 'વિજેતાઓના અનુભવ' : 'Winner Stories'}
// //             subtitle={lang === 'gu' ? 'સ્વપ્ન જોવાવાળા, ભાગ લેવાવાળા, અને ઇનામ જીતવાવાળા — તેઓ શું કહે છે' : 'Those who dared to dream, participated, and won — hear what they say'}
// //           />
// //           <div className="testimonial-grid">
// //             {testimonialsData.map((item, i) => (
// //               <TestimonialCard key={i} t={item} lang={lang} index={i} />
// //             ))}
// //           </div>

// //           {/* Trust Strip */}
// //           <div className="trust-strip">
// //             {[
// //               { icon: '🔒', labelGu: 'સુરક્ષિત પ્રક્રિયા', labelEn: 'Secure Process' },
// //               { icon: '⚡', labelGu: 'તરત ઇનામ', labelEn: 'Instant Prize' },
// //               { icon: '🛡️', labelGu: '100% પ્રામાણિક', labelEn: '100% Honest' },
// //               { icon: '📋', labelGu: 'નોંધાયેલ સંસ્થા', labelEn: 'Registered Body' },
// //             ].map((item, i) => (
// //               <div key={i} className="trust-item">
// //                 <span>{item.icon}</span>
// //                 <span>{lang === 'gu' ? item.labelGu : item.labelEn}</span>
// //               </div>
// //             ))}
// //           </div>
// //         </div>
// //       </section>
// //     </>
// //   );
// // }

// /* ─── OFFERS ──────────────────────────────────────────────────────────────── */

// interface OffersProps {
//   onNavigate: (page: string, params?: Record<string, unknown>) => void;
// }

// interface OfferCardProps {
//   scheme: Scheme;
//   lang: string;
//   onNavigate: OffersProps['onNavigate'];
//   index: number;
//   total: number;
// }

// function OfferCard({ scheme, lang, onNavigate, index, total }: OfferCardProps) {
//   const cardRef = useRef<HTMLDivElement>(null);

//   const prizeLabel = scheme.prize_description
//     ? scheme.prize_description
//     : scheme.gifts && scheme.gifts.length > 0
//       ? scheme.gifts.map((g: { name: any }) => g.name).join(', ')
//       : '—';

//   const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
//     const card = cardRef.current;
//     if (!card) return;
//     const rect = card.getBoundingClientRect();
//     const x = (e.clientX - rect.left) / rect.width;
//     const y = (e.clientY - rect.top) / rect.height;
//     const rotateX = (y - 0.5) * -18;
//     const rotateY = (x - 0.5) * 18;
//     card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
//     card.style.setProperty('--mx', `${x * 100}%`);
//     card.style.setProperty('--my', `${y * 100}%`);
//     card.style.setProperty('--glow-opacity', '1');
//   };

//   const handleMouseLeave = () => {
//     const card = cardRef.current;
//     if (!card) return;
//     card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
//     card.style.setProperty('--glow-opacity', '0');
//   };

//   const handleClick = () => {
//     onNavigate('results', { offerId: scheme.id, schemeName: scheme.name });
//   };

//   return (
//     <div
//       ref={cardRef}
//       className="offer-card"
//       style={{
//         '--mx': '50%',
//         '--my': '50%',
//         '--glow-opacity': '0',
//         '--delay': `${index * 80}ms`,
//       } as React.CSSProperties}
//       onMouseMove={handleMouseMove}
//       onMouseLeave={handleMouseLeave}
//       onClick={handleClick}
//     >
//       <div className="card-glow" />

//       <div className="card-inner">
//         <div className="card-header">
//           <div className="part-badge">
//             <span className="part-num">{scheme.name}</span>
//             <span className="part-lbl">{lang === 'gu' ? 'ભાગ' : 'Part'}</span>
//           </div>
//           <div className="card-rank">#{total - index}</div>
//         </div>

//         <div className="prize-row">
//           <svg className="trophy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//             <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
//             <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
//             <path d="M4 22h16" />
//             <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
//             <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
//             <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
//           </svg>
//           <span className="prize-text" title={prizeLabel}>{prizeLabel}</span>
//         </div>

//         <div className="card-footer">
//           <button
//             className="btn-info"
//             onClick={(e) => { e.stopPropagation(); onNavigate('member-info', { offerId: scheme.id }); }}
//           >
//             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//               <circle cx="12" cy="12" r="10" />
//               <line x1="12" y1="16" x2="12" y2="12" />
//               <line x1="12" y1="8" x2="12.01" y2="8" />
//             </svg>
//             {lang === 'gu' ? 'માહિતી' : 'Info'}
//           </button>
//           <button className="btn-result" onClick={(e) => { e.stopPropagation(); handleClick(); }}>
//             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//               <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
//               <polyline points="14 2 14 8 20 8" />
//               <line x1="16" y1="13" x2="8" y2="13" />
//               <line x1="16" y1="17" x2="8" y2="17" />
//             </svg>
//             {lang === 'gu' ? 'પરિણામ' : 'Result'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// function SkeletonCard() {
//   return (
//     <div className="offer-card skeleton-card">
//       <div className="card-inner">
//         <div className="sk sk-header" />
//         <div className="sk sk-prize" />
//         <div className="sk sk-footer" />
//       </div>
//     </div>
//   );
// }

// export function Offers({ onNavigate }: OffersProps) {
//   const { lang } = useLang();
//   const [schemes, setSchemes] = useState<Scheme[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     let cancelled = false;
//     setLoading(true);
//     setError(null);
//     getAllSchemes()
//       .then((data) => { if (!cancelled) setSchemes(data); })
//       .catch((err: Error) => { if (!cancelled) setError(err.message); })
//       .finally(() => { if (!cancelled) setLoading(false); });
//     return () => { cancelled = true; };
//   }, []);

//   const sorted = [...schemes].reverse();
//   const isSingle = sorted.length === 1;

//   return (
//     <section className="offers-page" id="offers">
//       <div className="container">
//         <div className="header">
//           <div className="tag"><span className="pulse" />OFFERS</div>
//           <div className="divider" />
//           <h1>{lang === 'gu' ? 'મેગા ઓફર્સ' : 'Mega Offers'}</h1>
//           <p>
//             {lang === 'gu'
//               ? 'ભાગ 1 થી 31ની ભવ્ય સફળતા બાદ — ભાગ-45નો ભવ્ય પ્રારંભ'
//               : 'After the grand success of Part 1 to 31 — Grand beginning of Part-45'}
//           </p>
//         </div>

//         <div className={`grid ${isSingle ? 'single' : sorted.length === 2 ? 'two' : ''}`}>
//           {loading ? (
//             Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
//           ) : error ? (
//             <div className="error-box">
//               <p>{lang === 'gu' ? `ડેટા લોડ કરવામાં ભૂલ: ${error}` : `Failed to load: ${error}`}</p>
//               <button onClick={() => window.location.reload()}>
//                 {lang === 'gu' ? 'ફરી પ્રયાસ કરો' : 'Retry'}
//               </button>
//             </div>
//           ) : sorted.length === 0 ? (
//             <div className="empty">{lang === 'gu' ? 'કોઈ ઓફર મળી નથી' : 'No offers found'}</div>
//           ) : (
//             sorted.map((scheme, i) => (
//               <OfferCard
//                 key={scheme.id}
//                 scheme={scheme}
//                 lang={lang}
//                 onNavigate={onNavigate}
//                 index={i}
//                 total={sorted.length}
//               />
//             ))
//           )}
//         </div>
//       </div>
//     </section>
//   );
// }

// /* ─── EXPORT COMPONENT ────────────────────────────────────────────────────── */
// export default function HomePage({ onNavigate }: OffersProps) {
//   return (
//     <>
//       <Offers onNavigate={onNavigate} />
//       <HowItWorks />
//       {/* <StatsAndTestimonials /> */}
//     </>
//   );
// }


import { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../hooks/useLang';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { getAllSchemes, type Scheme } from '../service/api/Offer';

/* ─── Shared Styles ─────────────────────────────────────────────────────── */
const STYLE_ID = 'homepage-merged-styles';
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const s = document.createElement('style');
  s.id = STYLE_ID;
  s.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes float-icon {
  0%,100% { transform: translateY(0); }
  50%     { transform: translateY(-6px); }
}
@keyframes pulseAnim {
  0%,100% { opacity:1; transform:scale(1); }
  50% { opacity:0.5; transform:scale(1.4); }
}
@keyframes cardIn {
  from { opacity:0; transform:perspective(900px) translateY(24px); }
  to { opacity:1; transform:perspective(900px) translateY(0); }
}
@keyframes shimmer {
  to { background-position: -200% 0; }
}
@keyframes shimmerSlide {
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

/* ─── OFFERS ─── */
.offers-page {
  min-height: 100vh;
  padding: clamp(90px,12vh,130px) 0 clamp(60px,8vh,100px);
  background: var(--bg-page);
  color: var(--text-primary);
  transition: background-color 0.3s ease, color 0.3s ease;
}
.offers-page .container {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 clamp(16px,4vw,40px);
}
.offers-page .header {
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
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 700;
  color: var(--gold);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 14px;
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
}
.offers-page .header .tag .pulse {
  width: 7px; height: 7px;
  background: var(--green);
  border-radius: 50%;
  flex-shrink: 0;
  animation: pulseAnim 2s infinite;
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
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(14px,2.5vw,24px);
  align-items: start;
}
.offers-page .grid.single {
  display: flex;
  justify-content: center;
}
.offers-page .grid.single .offer-card {
  width: min(100%, 340px);
}
.offers-page .grid.two {
  grid-template-columns: repeat(2, 1fr);
  max-width: 720px;
  margin: 0 auto;
}

.offers-page .offer-card {
  position: relative;
  border-radius: 20px;
  cursor: pointer;
  transition: box-shadow 0.15s ease;
  transform-style: preserve-3d;
  will-change: transform;
  animation: cardIn 0.5s ease both;
  animation-delay: var(--delay, 0ms);
}
.offers-page .offer-card .card-glow {
  position: absolute;
  inset: 0;
  border-radius: 20px;
  pointer-events: none;
  z-index: 0;
  background: radial-gradient(
    160px circle at var(--mx,50%) var(--my,50%),
    rgba(var(--gold-rgb),0.3) 0%,
    transparent 80%
  );
  opacity: var(--glow-opacity,0);
  transition: opacity 0.3s ease;
}
.offers-page .offer-card .card-inner {
  position: relative;
  z-index: 1;
  background: var(--card-bg);
  backdrop-filter: blur(16px);
  border: 1.5px solid var(--border-gold);
  border-radius: 20px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  transform-style: preserve-3d;
}
.offers-page .offer-card:hover .card-inner {
  border-color: rgba(var(--gold-rgb),0.7);
  box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
}
.offers-page .card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  transform-style: preserve-3d;
}
.offers-page .part-badge {
  display: flex;
  align-items: baseline;
  gap: 5px;
  transform: translateZ(20px);
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.offers-page .part-num {
  font-size: clamp(2.2rem,4.5vw,3.2rem);
  font-weight: 800;
  color: var(--gold);
  line-height: 1;
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.offers-page .offer-card:hover .part-badge {
  transform: translate3d(0%, -15px, 100px);
}
.offers-page .offer-card:hover .part-num {
  text-shadow: 0 10px 40px rgba(var(--gold-rgb),0.5);
}
.offers-page .part-lbl {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 0.06em;
}
.offers-page .card-rank {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  letter-spacing: 0.04em;
}
.offers-page .prize-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 13px;
  border-radius: 11px;
  background: var(--gold-pale);
  border: 1px solid var(--border-gold);
  min-width: 0;
  transform: translateZ(10px);
  transition: transform 0.3s ease;
}
.offers-page .offer-card:hover .prize-row {
  transform: translateZ(30px);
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
}
.offers-page .card-footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  transform: translateZ(5px);
}
.offers-page .card-footer button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 11px 10px;
  border-radius: 10px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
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
  background: var(--gold-pale);
  border-color: var(--gold) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(var(--gold-rgb),0.2);
}
.offers-page .btn-result {
  background: rgba(46,184,92,0.08);
  border: 1.5px solid rgba(46,184,92,0.35) !important;
  color: var(--green);
}
.offers-page .btn-result:hover {
  background: rgba(46,184,92,0.12);
  border-color: var(--green) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(46,184,92,0.15);
}
.offers-page .skeleton-card .card-inner {
  pointer-events: none;
}
.offers-page .sk {
  border-radius: 8px;
  background: linear-gradient(90deg, var(--gray-50) 25%, var(--gray-100) 50%, var(--gray-50) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
.offers-page .sk-header { height: 36px; }
.offers-page .sk-prize { height: 42px; border-radius: 11px; }
.offers-page .sk-footer { height: 44px; }
.offers-page .empty {
  text-align: center;
  padding: 60px;
  color: var(--text-muted);
  font-size: 1rem;
  grid-column: 1/-1;
}
.offers-page .error-box {
  text-align: center;
  padding: 40px;
  color: #b02a37;
  grid-column: 1/-1;
  background: rgba(220,53,69,0.06);
  border: 1px solid rgba(220,53,69,0.2);
  border-radius: 14px;
}
.offers-page .error-box button {
  margin-top: 12px;
  padding: 8px 20px;
  border-radius: 8px;
  cursor: pointer;
  background: #b02a37;
  color: #fff;
  border: none;
  font-weight: 600;
  font-size: 13px;
}

/* ─── How It Works / Stats / Testimonials ─── */
.how-section {
  background: var(--bg-page);
  padding: clamp(72px, 10vh, 110px) 0;
  transition: background-color 0.3s ease;
}
.how-container {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 40px);
}
.how-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: clamp(32px, 5vw, 52px);
}
.how-header .tag {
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
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
}
.how-header .tag .pulse {
  width: 7px; height: 7px;
  background: var(--green);
  border-radius: 50%;
  flex-shrink: 0;
  display: inline-block;
  animation: pulseAnim 2s infinite;
}
.how-header .divider {
  width: 40px; height: 3px;
  background: var(--gold);
  border-radius: 2px;
  margin: 0 auto 16px;
}
.how-header h2 {
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  font-weight: 800;
  color: var(--text-primary);
  margin: 0;
  line-height: 1.2;
}
.how-header p {
  font-style: italic;
  color: var(--text-muted);
  font-size: clamp(0.85rem, 2vw, 1rem);
  max-width: 520px;
  margin: 10px auto 0;
  line-height: 1.7;
}
.how-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
  gap: clamp(14px, 2.5vw, 24px);
}
.how-card {
  position: relative;
  overflow: hidden;
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  border: 1.5px solid var(--border-gold);
  border-radius: var(--radius-xl);
  box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  cursor: default;
}
.how-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
  border-color: rgba(var(--gold-rgb),0.5);
}
.how-card .card-glow {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-xl);
  pointer-events: none;
  z-index: 0;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.how-card .card-inner {
  position: relative;
  z-index: 1;
  height: 100%;
}
.how-card .step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--text-primary);
  color: var(--gold);
  border-radius: 50%;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 16px;
  border: 1px solid var(--border-gold);
}
.how-card .icon-wrap {
  font-size: 2.4rem;
  margin-bottom: 14px;
  display: block;
}
.how-card h4 {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}
.how-card p {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.7;
}
.how-connectors {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 32px;
}
.how-connectors .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--gold);
  opacity: 0.7;
}

/* ─── STATS ─── */
.stats-section {
  background: var(--bg-page);
  padding: clamp(72px, 10vh, 110px) 0;
  transition: background-color 0.3s ease;
  position: relative;
}
.stats-section::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 80px;
  background: linear-gradient(to bottom, var(--bg-page) 0%, transparent 100%);
  pointer-events: none;
  z-index: 0;
}
.stats-section .how-container {
  position: relative;
  z-index: 1;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
  gap: clamp(12px, 2vw, 20px);
}
.stat-card {
  position: relative;
  overflow: hidden;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 14px;
  padding: 28px 20px;
  text-align: center;
  cursor: default;
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
  animation: fadeInUp 0.6s ease-out both;
  animation-delay: var(--delay, 0s);
  z-index: 2;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}
.stat-card .stat-glow {
  position: absolute;
  inset: 0;
  border-radius: 14px;
  background: radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), var(--glow, rgba(197,160,89,0.18)) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
  z-index: 0;
}
.stat-card:hover .stat-glow { opacity: 1; }
.stat-card:hover {
  transform: translateY(-6px) scale(1.02);
  border-color: var(--border-gold);
  box-shadow: var(--shadow-xl);
}
.stat-card .stat-icon {
  font-size: 2rem;
  margin-bottom: 12px;
  display: block;
  position: relative;
  z-index: 1;
  transition: transform 0.3s ease;
}
.stat-card:hover .stat-icon {
  transform: scale(1.18) translateY(-2px);
}
.stat-card .stat-number {
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  color: var(--gold);
  line-height: 1;
  margin-bottom: 8px;
  letter-spacing: -0.02em;
  position: relative;
  z-index: 1;
}
.stat-card .stat-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.02em;
  position: relative;
  z-index: 1;
}

/* ─── TESTIMONIALS ─── */
.testimonial-section {
  background: var(--bg-page);
  padding: clamp(72px, 10vh, 110px) 0;
  transition: background-color 0.3s ease;
}
.testimonial-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
  gap: clamp(14px, 2.5vw, 24px);
  align-items: stretch;
}
.testimonial-card {
  height: 100%;
  position: relative;
  overflow: hidden;
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  border: 1.5px solid var(--border-gold);
  border-radius: var(--radius-xl);
  box-shadow: 0 4px 20px rgba(0,0,0,0.07), inset 0 0 0 1px var(--glass-border);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  cursor: default;
}
.testimonial-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
  border-color: rgba(var(--gold-rgb),0.5);
}
.testimonial-card .quote-mark {
  font-size: 3rem;
  line-height: 1;
  color: var(--gold);
  opacity: 0.25;
  margin-bottom: -8px;
  user-select: none;
}
.testimonial-card .quote-text {
  font-style: italic;
  font-size: 0.9rem;
  color: var(--text-secondary);
  line-height: 1.75;
  flex: 1;
}
.testimonial-card .testimonial-footer {
  display: flex;
  align-items: center;
  gap: 12px;
}
.testimonial-card .avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.95rem;
  border: 2px solid rgba(var(--gold-rgb), 0.3);
}
.testimonial-card .name {
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--text-primary);
}
.testimonial-card .city {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.testimonial-card .badge-part {
  padding: 2px 9px;
  background: var(--gold-pale);
  border: 1px solid var(--border-gold);
  border-radius: var(--radius-pill);
  font-size: 10px;
  font-weight: 700;
  color: var(--gold);
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.testimonial-card .badge-prize {
  font-size: 11px;
  color: var(--text-secondary);
  font-weight: 600;
  white-space: nowrap;
}

/* ─── Trust Strip ─── */
.trust-strip {
  margin-top: 40px;
  padding: 18px 28px;
  background: var(--glass-bg);
  backdrop-filter: blur(14px);
  border: 1.5px solid var(--border-gold);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(16px, 4vw, 48px);
  flex-wrap: wrap;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05), inset 0 0 0 1px var(--glass-border);
}
.trust-strip .trust-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.trust-strip .trust-item span:first-child {
  font-size: 1.1rem;
}
.trust-strip .trust-item span:last-child {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-secondary);
}

/* ─── Responsive ─── */
@media (max-width: 900px) {
  .offers-page .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 768px) {
  .offers-page .grid { grid-template-columns: 1fr; }
  .offers-page .grid.two { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 360px) {
  .offers-page .card-footer { grid-template-columns: 1fr; }
}
`;
  document.head.appendChild(s);
}

/* ─── Shared utility components ─────────────────────────────────────────── */

function SectionHeader({ tag, title, subtitle }: { tag: string; title: string; subtitle?: string }) {
  return (
    <div className="how-header">
      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
        <span className="tag">
          <span className="pulse" />
          {tag}
        </span>
      </div>
      <div className="divider" />
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

function GlowCard({ children, glowColor = '197,160,89', className = '' }: { children: React.ReactNode; glowColor?: string; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    const glow = glowRef.current;
    if (!card || !glow) return;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    glow.style.background = `radial-gradient(130px circle at ${x}% ${y}%, rgba(${glowColor},0.22) 0%, transparent 70%)`;
    glow.style.opacity = '1';
  };

  const onMouseLeave = () => {
    if (glowRef.current) glowRef.current.style.opacity = '0';
  };

  return (
    <div
      ref={cardRef}
      className={`how-card ${className}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div ref={glowRef} className="card-glow" />
      <div className="card-inner">{children}</div>
    </div>
  );
}

/* ─── How It Works ──────────────────────────────────────────────────────── */
export function HowItWorks() {
  const { t } = useLang();

  const steps = [
    { icon: '📝', titleKey: 'step1', descKey: 'step1Desc' },
    { icon: '🎫', titleKey: 'step2', descKey: 'step2Desc' },
    { icon: '🏆', titleKey: 'step3', descKey: 'step3Desc' },
  ];

  return (
    <section className="how-section">
      <div className="how-container">
        <SectionHeader tag={t('howItWorks').toUpperCase()} title={t('howItWorks')} />

        <div className="how-grid">
          {steps.map((step, i) => (
            <GlowCard key={i} glowColor="197,160,89">
              <div style={{ padding: '28px 24px', textAlign: 'center' }}>
                <div className="step-number">{i + 1}</div>
                <div className="icon-wrap" style={{ animation: `float-icon ${3.5 + i * 0.5}s ease-in-out infinite` }}>
                  {step.icon}
                </div>
                <h4>{t(step.titleKey)}</h4>
                <p>{t(step.descKey)}</p>
              </div>
            </GlowCard>
          ))}
        </div>

        <div className="how-connectors">
          {steps.map((_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div className="dot" />
              {i < steps.length - 1 && <div style={{ width: 60, height: 1, background: 'var(--gold)', opacity: 0.25 }} />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Stats + Testimonials ───────────────────────────────────────────────── */

const statsData = [
  { valueRaw: 250, suffix: 'Cr+', labelGu: 'કુલ ઇનામ વહેંચ્યા', labelEn: 'Total Prizes Distributed', prefix: '₹', icon: '💰', glow: '197,160,89' },
  { valueRaw: 1200, suffix: '+', labelGu: 'ખુશ વિજેતાઓ', labelEn: 'Happy Winners', prefix: '', icon: '🏆', glow: '34,197,94' },
  { valueRaw: 45, suffix: '', labelGu: 'સફળ ભાગ', labelEn: 'Successful Parts', prefix: '', icon: '🎯', glow: '59,130,246' },
  { valueRaw: 98, suffix: '%', labelGu: 'સભ્ય સંતોષ', labelEn: 'Member Satisfaction', prefix: '', icon: '⭐', glow: '249,115,22' },
];

const testimonialsData = [
  {
    nameGu: 'અમિત પટેલ', nameEn: 'Amit Patel',
    cityGu: 'વડોદરા', cityEn: 'Vadodara',
    partGu: 'ભાગ-42', partEn: 'Part-42',
    prizeGu: 'કાર વિજેતા 🚗', prizeEn: 'Car Winner 🚗',
    textGu: 'ક્યારેય વિચાર્યું ન હતું કે ઓનેસ્ટ ગ્રૂપ દ્વારા કાર જીતીશ. ખૂબ જ પ્રામાણિક અને પારદર્શક પ્રક્રિયા છે.',
    textEn: 'Never thought I would win a car through Honest Group. The process is extremely honest and transparent.',
    initials: 'AP', glow: '197,160,89',
  },
  {
    nameGu: 'સુનીતા શાહ', nameEn: 'Sunita Shah',
    cityGu: 'સુરત', cityEn: 'Surat',
    partGu: 'ભાગ-40', partEn: 'Part-40',
    prizeGu: 'સોનું વિજેતા 🥇', prizeEn: 'Gold Winner 🥇',
    textGu: 'ભાગ-40 માં 10 ગ્રામ સોનું જીત્યું. ઇનામ સમયસર મળ્યું અને સ્ટાફ ખૂબ સહકારી હતો.',
    textEn: 'Won 10 grams of gold in Part-40. Prize was delivered on time and staff was very cooperative.',
    initials: 'SS', glow: '168,85,247',
  },
  {
    nameGu: 'રાજેશ મહેતા', nameEn: 'Rajesh Mehta',
    cityGu: 'અમદાવાદ', cityEn: 'Ahmedabad',
    partGu: 'ભાગ-38', partEn: 'Part-38',
    prizeGu: 'ટ્રેક્ટર વિજેતા 🚜', prizeEn: 'Tractor Winner 🚜',
    textGu: 'ગ્રામ્ય વિસ્તારમાં ટ્રેક્ટર ખૂબ ઉપયોગી. ઓનેસ્ટ ગ્રૂપ ખરેખર વિશ્વાસપાત્ર છે.',
    textEn: 'Tractor is very useful in rural areas. Honest Group is truly trustworthy.',
    initials: 'RM', glow: '34,197,94',
  },
];

function useCountUp(target: number, duration = 1800, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else setValue(target);
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return value;
}

function StatCard({ stat, lang, index }: { stat: typeof statsData[0]; lang: string; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const count = useCountUp(stat.valueRaw, 1600, visible);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = ref.current;
    const glow = glowRef.current;
    if (!card || !glow) return;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    glow.style.background = `radial-gradient(120px circle at ${x}% ${y}%, rgba(${stat.glow},0.22) 0%, transparent 70%)`;
    glow.style.opacity = '1';
  };

  const onMouseLeave = () => {
    if (glowRef.current) glowRef.current.style.opacity = '0';
  };

  return (
    <div
      ref={ref}
      className="stat-card"
      style={{ '--delay': `${index * 0.1}s`, '--glow': `rgba(${stat.glow},0.22)` } as React.CSSProperties}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div ref={glowRef} className="stat-glow" />
      <span className="stat-icon">{stat.icon}</span>
      <div className="stat-number">{stat.prefix}{count.toLocaleString()}{stat.suffix}</div>
      <div className="stat-label">{lang === 'gu' ? stat.labelGu : stat.labelEn}</div>
    </div>
  );
}

function TestimonialCard({ t: item, lang, index }: { t: typeof testimonialsData[0]; lang: string; index: number }) {
  return (
    <div className="testimonial-card">
      <div style={{ padding: '24px 22px', display: 'flex', flexDirection: 'column', gap: 16, height: '100%', boxSizing: 'border-box' }}>
        <div className="quote-mark">"</div>
        <p className="quote-text">{lang === 'gu' ? item.textGu : item.textEn}</p>
        <div style={{ height: 1, background: 'var(--border-soft)' }} />
        <div className="testimonial-footer">
          <div className="avatar" style={{ background: `rgba(${item.glow}, 0.12)`, borderColor: `rgba(${item.glow}, 0.3)`, color: `rgb(${item.glow})` }}>
            {item.initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="name">{lang === 'gu' ? item.nameGu : item.nameEn}</div>
            <div className="city">{lang === 'gu' ? item.cityGu : item.cityEn}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
            <div className="badge-part">{lang === 'gu' ? item.partGu : item.partEn}</div>
            <div className="badge-prize">{lang === 'gu' ? item.prizeGu : item.prizeEn}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatsAndTestimonials() {
  const { lang } = useLang();

  function t(key: string) {
    const translations: Record<string, { gu: string; en: string }> = {
      ourNumbers: { gu: 'અમારા આંકડા', en: 'OUR NUMBERS' },
      ourAchievements: { gu: 'આપણી સિદ્ધિઓ', en: 'Our Achievements' },
      achievementsDesc: {
        gu: '45 ભાગની સફળ યાત્રામાં હજારો પરિવારોના સ્વપ્ન સાકાર થયા',
        en: 'Across 45 successful parts, thousands of families saw their dreams come true',
      },
      winnersSay: { gu: 'વિજેતાઓ કહે છે', en: 'WINNERS SAY' },
      winnerStories: { gu: 'વિજેતાઓના અનુભવ', en: 'Winner Stories' },
      winnerStoriesDesc: {
        gu: 'સ્વપ્ન જોવાવાળા, ભાગ લેવાવાળા, અને ઇનામ જીતવાવાળા — તેઓ શું કહે છે',
        en: 'Those who dared to dream, participated, and won — hear what they say',
      },
    };

    return translations[key]?.[lang as 'gu' | 'en'];
  }

  return (
    <>
      {/* Stats */}
      <section className="stats-section">
        <div className="how-container">
          <SectionHeader
            tag={t('ourNumbers')?.toUpperCase() || 'OUR NUMBERS'}
            title={t('ourAchievements') || (lang === 'gu' ? 'આપણી સિદ્ધિઓ' : 'Our Achievements')}
            subtitle={t('achievementsDesc') || (lang === 'gu' ? '45 ભાગની સફળ યાત્રામાં હજારો પરિવારોના સ્વપ્ન સાકાર થયા' : 'Across 45 successful parts, thousands of families saw their dreams come true')}
          />
          <div className="stats-grid">
            {statsData.map((stat, i) => (
              <StatCard key={i} stat={stat} lang={lang} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonial-section">
        <div className="how-container">
          <SectionHeader
            tag={t('winnersSay')?.toUpperCase() || 'WINNERS SAY'}
            title={t('winnerStories') || (lang === 'gu' ? 'વિજેતાઓના અનુભવ' : 'Winner Stories')}
            subtitle={t('winnerStoriesDesc') || (lang === 'gu' ? 'સ્વપ્ન જોવાવાળા, ભાગ લેવાવાળા, અને ઇનામ જીતવાવાળા — તેઓ શું કહે છે' : 'Those who dared to dream, participated, and won — hear what they say')}
          />
          <div className="testimonial-grid">
            {testimonialsData.map((item, i) => (
              <TestimonialCard key={i} t={item} lang={lang} index={i} />
            ))}
          </div>

          {/* Trust Strip */}
          <div className="trust-strip">
            {[
              { icon: '🔒', labelGu: 'સુરક્ષિત પ્રક્રિયા', labelEn: 'Secure Process' },
              { icon: '⚡', labelGu: 'તરત ઇનામ', labelEn: 'Instant Prize' },
              { icon: '🛡️', labelGu: '100% પ્રામાણિક', labelEn: '100% Honest' },
              { icon: '📋', labelGu: 'નોંધાયેલ સંસ્થા', labelEn: 'Registered Body' },
            ].map((item, i) => (
              <div key={i} className="trust-item">
                <span>{item.icon}</span>
                <span>{lang === 'gu' ? item.labelGu : item.labelEn}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* ─── OFFERS ──────────────────────────────────────────────────────────────── */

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
  const cardRef = useRef<HTMLDivElement>(null);

  const prizeLabel = scheme.prize_description
    ? scheme.prize_description
    : scheme.gifts && scheme.gifts.length > 0
      ? scheme.gifts.map((g: { name: any }) => g.name).join(', ')
      : '—';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateX = (y - 0.5) * -18;
    const rotateY = (x - 0.5) * 18;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
    card.style.setProperty('--glow-opacity', '1');
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    card.style.setProperty('--glow-opacity', '0');
  };

  const handleClick = () => {
    onNavigate('results', { offerId: scheme.id, schemeName: scheme.name });
  };

  return (
    <div
      ref={cardRef}
      className="offer-card"
      style={{
        '--mx': '50%',
        '--my': '50%',
        '--glow-opacity': '0',
        '--delay': `${index * 80}ms`,
      } as React.CSSProperties}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div className="card-glow" />

      <div className="card-inner">
        <div className="card-header">
          <div className="part-badge">
            <span className="part-num">{scheme.name}</span>
            <span className="part-lbl">{t('part')}</span>
          </div>
          <div className="card-rank">#{total - index}</div>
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
            onClick={(e) => { e.stopPropagation(); onNavigate('member-info', { offerId: scheme.id }); }}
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
  );
}

function SkeletonCard() {
  return (
    <div className="offer-card skeleton-card">
      <div className="card-inner">
        <div className="sk sk-header" />
        <div className="sk sk-prize" />
        <div className="sk sk-footer" />
      </div>
    </div>
  );
}

export function Offers({ onNavigate }: OffersProps) {
  const { t, lang } = useLang();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getAllSchemes()
      .then((data) => { if (!cancelled) setSchemes(data); })
      .catch((err: Error) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const sorted = [...schemes].reverse();
  const isSingle = sorted.length === 1;

  return (
    <section className="offers-page" id="offers">
      <div className="container">
        <div className="header">
          <div className="tag"><span className="pulse" />{t('offersBadge')}</div>
          <div className="divider" />
          <h1>{t('megaOffers')}</h1>
          <p>{t('offersDesc')}</p>
        </div>

        <div className={`grid ${isSingle ? 'single' : sorted.length === 2 ? 'two' : ''}`}>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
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
    </section>
  );
}

/* ─── EXPORT COMPONENT ────────────────────────────────────────────────────── */
export default function HomePage({ onNavigate }: OffersProps) {
  return (
    <>
      <Offers onNavigate={onNavigate} />
      <HowItWorks />
      <StatsAndTestimonials />
    </>
  );
}
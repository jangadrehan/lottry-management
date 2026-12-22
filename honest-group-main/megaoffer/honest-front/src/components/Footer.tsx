import React, { useEffect } from "react";
import logo from "../assets/Logos/SN_LOGO-1.png";
import { useLang } from "../hooks/useLang";

const TwitterIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const FacebookIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.82 0-1.666.253-2.028.694-.362.44-.362 1.196-.362 2.37v.916h4.376l-.601 3.667h-3.775v7.98z"/>
  </svg>
);

const InstagramIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const LinkedInIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
  </svg>
);

interface FooterProps {
  setRef?: React.RefObject<HTMLElement> | null;
}

export default function Footer({ setRef }: FooterProps) {
  const { t } = useLang();

  // ─── Inject footer-specific CSS on mount ──────────────────────────────
  useEffect(() => {
    const styleId = 'footer-inline-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @import url("https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Nunito+Sans:wght@300;400;600;700&family=Baloo+2:wght@400..800&display=swap");

        :root {
          --white: #ffffff;
          --off-white: #faf9f6;
          --gray-50: #f4f4f4;
          --gray-100: #eaeaea;
          --gray-200: #d1d1d1;
          --gray-400: #888888;
          --gray-600: #555555;
          --gray-800: #222222;
          --navy: #111111;
          --gold: #c5a059;
          --gold-light: #dfbd73;
          --gold-pale: rgba(197, 160, 89, 0.1);
          --radius-sm: 4px;
          --radius-md: 8px;
          --radius-lg: 12px;
          --radius-xl: 20px;
          --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.04);
          --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.06);
          --shadow-lg: 0 16px 40px rgba(0, 0, 0, 0.08);
          --shadow-bottom: 0 20px 50px rgba(0, 0, 0, 0.25);
          --nav-h: 80px;
          --topbar-h: 40px;
          --trans: 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          --ff-display: "Playfair Display", Georgia, serif;
          --ff-body: "Nunito Sans", system-ui, sans-serif;
        }

        /* ─── App Wrapper & Natural Sticky Footer ─────────────────────────── */
        .app-wrapper {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: var(--bg-page);
        }

        .content-layer {
          position: relative;
          flex: 1 0 auto;
          width: 100%;
          background: transparent;
          margin-bottom: 0 !important;
        }

        /* ─── Footer ─────────────────────────────────────────────────────── */
        .footer-layer {
          position: relative !important;
          width: 100%;
          margin-top: auto;
          z-index: 10;
          background: var(--navy);
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          overflow: hidden;
        }

        .footer-content {
          padding: 4.5rem 3rem 2rem;
          position: relative;
          z-index: 2;
        }

        .footer-watermark {
          position: absolute;
          bottom: -8%;
          left: 50%;
          transform: translateX(-50%);
          font-size: 20vw;
          font-family: var(--ff-display);
          font-weight: 700;
          white-space: nowrap;
          cursor: default;
          z-index: 0;
          pointer-events: auto;
          background: linear-gradient(120deg, rgba(255,255,255,0.02) 20%, rgba(197,160,89,0.15) 50%, rgba(255,255,255,0.02) 80%);
          background-size: 200% auto;
          color: transparent;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: watermarkShine 15s linear infinite;
        }

        .footer-watermark:hover {
          background: linear-gradient(120deg, rgba(255,255,255,0.05) 20%, rgba(197,160,89,0.25) 50%, rgba(255,255,255,0.05) 80%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
        }

        @keyframes watermarkShine {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .footer-top {
          position: relative;
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 4rem;
          max-width: 1200px;
          margin: 0 auto 4rem;
          padding-bottom: 4rem;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }

        .footer-top::after {
          content: "";
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 0px;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          animation: expandGoldLine 3s ease-in-out forwards;
          animation-delay: 0.5s;
        }

        @keyframes expandGoldLine {
          0% { width: 0px; opacity: 0; }
          100% { width: 100%; opacity: 1; }
        }

        .footer-brand img {
          height: 55px;
          margin-bottom: 1.5rem;
        }

        .footer-logo-frame {
          display: inline-block;
          position: relative;
        }
        .footer-logo-frame::before,
        .footer-logo-frame::after {
          display: none;
        }

        @keyframes gold-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes gold-pulse {
          0%,100% { opacity: 0.55; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.04); }
        }

        .footer-brand p {
          font-size: 14px;
          line-height: 1.8;
          max-width: 350px;
          color: rgba(255,255,255,0.5);
        }

        .footer-socials {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
          margin-top: 2rem;
        }

        .social-icon-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(197,160,89,0.4);
          background: rgba(197,160,89,0.08);
          color: var(--gold);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          transition: all var(--trans);
        }
        .social-icon-btn:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: var(--white);
          transform: translateY(-3px);
          box-shadow: 0 6px 16px rgba(197,160,89,0.3);
        }

        .footer-col h4 {
          font-size: 12px;
          font-family: var(--ff-body);
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: var(--white);
          margin-bottom: 2rem;
        }

        .footer-col ul {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .footer-col li {
          font-size: 14px;
          color: rgba(255,255,255,0.5);
          display: flex;
          align-items: flex-start;
          gap: 10px;
          transition: color var(--trans);
          line-height: 1.5;
        }
        .footer-col li:hover {
          color: var(--gold);
        }
        .footer-col a {
          color: rgba(255,255,255,0.5);
          transition: color var(--trans);
        }
        .footer-col a:hover {
          color: var(--gold);
        }
        .footer-col li svg {
          flex-shrink: 0;
          margin-top: 3px;
          color: var(--gold);
        }

        .footer-bottom {
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          max-width: 1200px;
          margin: 0 auto;
          flex-wrap: wrap;
          gap: 1rem;
          letter-spacing: 0.03em;
          text-align: center;
        }
        .footer-bottom a {
          color: var(--gold);
          font-weight: 600;
        }

        /* ─── Responsive ─────────────────────────────────────────────────── */
        @media (max-width: 992px) {
          .footer-top {
            grid-template-columns: 1fr 1fr;
            gap: 3rem;
          }
        }

        @media (max-width: 768px) {
          .footer-layer {
            position: relative;
            height: auto;
            display: block;
          }
          .footer-watermark {
            font-size: 30vw;
            bottom: 0;
            opacity: 0.5;
          }
          .footer-top {
            grid-template-columns: 1fr;
            gap: 2.5rem;
            text-align: center;
          }
          .footer-brand p {
            margin: 0 auto;
          }
          .footer-socials {
            justify-content: center;
          }
          .footer-col ul {
            align-items: center;
          }
          .footer-col li {
            justify-content: center;
          }
          .footer-content {
            padding: 4rem 1.5rem 2rem;
          }
          .footer-bottom {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }
          .footer-logo-frame {
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            width: 120px;
            height: 120px;
            margin: 0 auto 1.5rem;
          }
          .footer-logo-frame::before {
            display: block;
            content: "";
            position: absolute;
            inset: 0;
            border-radius: 50%;
            border: 2px dashed var(--gold);
            animation: gold-spin 8s linear infinite;
            opacity: 0.75;
          }
          .footer-logo-frame::after {
            display: block;
            content: "";
            position: absolute;
            inset: 8px;
            border-radius: 50%;
            border: 1.5px solid var(--gold-light);
            animation: gold-pulse 3s ease-in-out infinite;
          }
          .footer-logo-frame img {
            width: 84px;
            height: 84px;
            object-fit: contain;
            border-radius: 50%;
            background: rgba(255,255,255,0.06);
            padding: 10px;
            margin: 0;
            position: relative;
            z-index: 1;
          }
        }

        @media (max-width: 480px) {
          .footer-watermark {
            font-size: 30vw;
          }
        }
      `;
      document.head.appendChild(style);
    }

    return () => {
      const styleEl = document.getElementById(styleId);
      if (styleEl) styleEl.remove();
    };
  }, []);

  // ─── Honest Group Content ──────────────────────────────────────────────
  const NAV_LINKS = [
    { labelKey: "home", href: "/" },
    { labelKey: "schemes", href: "/schemes" },
    { labelKey: "results", href: "/results" },
    { labelKey: "contact", href: "/contact" },
  ];

  const SOCIALS = [
    { label: "Twitter", href: "https://twitter.com/honestgroup", icon: TwitterIcon },
    { label: "Facebook", href: "https://facebook.com/honestgroup", icon: FacebookIcon },
    { label: "Instagram", href: "https://www.instagram.com/honestgroups.in2009", icon: InstagramIcon },
    { label: "LinkedIn", href: "https://linkedin.com/company/honestgroup", icon: LinkedInIcon },
  ];

  // const CONTACT = [
  //   { icon: MapPin, textKey: "addressValue", href: undefined },
  //   { icon: Phone, textKey: "infoPhone", href: "tel:+919104951111" },
  //   { icon: Mail, textKey: "infoEmail", href: "mailto:contact@snhighwayfoodmall.in" },
  //   { icon: Clock, textKey: "openingHours", href: undefined },
  // ];

  return (
    <footer className="footer-layer" ref={setRef}>
      <div className="footer-watermark" title="HONEST">SNHFM</div>
      <div className="footer-content">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-logo-frame">
              <img src={logo} alt="Honest Group" />
            </div>
            <p>{t('footerDesc')}</p>
            <div className="footer-socials">
              {SOCIALS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-icon-btn"
                  aria-label={label}
                  title={label}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
          <div className="footer-col">
            <h4>{t('quickLinks')}</h4>
            <ul>
              {NAV_LINKS.map(l => (
                <li key={l.labelKey}><a href={l.href}>{t(l.labelKey)}</a></li>
              ))}
            </ul>
          </div>
          {/* <div className="footer-col">
            <h4>{t('contactInfo')}</h4>
            <ul>
              {CONTACT.map((item, index) => (
                <li key={index}>
                  <item.icon size={13} />
                  {item.href ? (
                    <a href={item.href}>{t(item.textKey)}</a>
                  ) : (
                    <span>{t(item.textKey)}</span>
                  )}
                </li>
              ))}
            </ul>
          </div> */}
        </div>
        <div className="footer-bottom">
          <span className="footer-copyright">
            © {new Date().getFullYear()} {t('allRights')}
          </span>
        </div>
      </div>
    </footer>
  );
}
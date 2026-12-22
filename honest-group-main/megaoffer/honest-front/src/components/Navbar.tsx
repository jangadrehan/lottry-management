import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion";
import { Menu, X, Instagram } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/Logos/SN_LOGO-1.png";
import { useLang } from "../hooks/useLang";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];

const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: (custom: number) => ({
    opacity: 1, x: 0,
    transition: { duration: 0.6, ease, delay: custom * 0.1 },
  }),
};
const fadeRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: (custom: number) => ({
    opacity: 1, x: 0,
    transition: { duration: 0.6, ease, delay: custom * 0.1 },
  }),
};
const fadeScale: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.7, ease } },
};

const NAV_LEFT = [
  { key: "home", labelKey: "home", path: "/" },
  { key: "schemes", labelKey: "schemes", path: "/schemes" },
];
const NAV_RIGHT = [
  { key: "results", labelKey: "results", path: "/results" },
  { key: "agent", labelKey: "agent", path: "/agent" },
  { key: "contact", labelKey: "contact", path: "/contact" },
];
const ALL_LINKS = [...NAV_LEFT, ...NAV_RIGHT];

// ── Theme helpers ──────────────────────────────────────────────────────────
function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  const saved = localStorage.getItem('theme') as 'light' | 'dark' | null;
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
}

export default function Navbar() {
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => { applyTheme(theme); }, [theme]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');
  const isActive = (path: string) => pathname === path;
  const handleNav = (path: string) => { navigate(path); setMobileOpen(false); };

  const ThemeIcon = () => (
    <span style={{ fontSize: '1rem', lineHeight: 1 }}>
      {theme === 'light' ? '🌙' : '☀️'}
    </span>
  );

  return (
    <>
      <nav className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
        {/* LEFT NAV */}
        <div className="nav-left">
          <ul className="nav-links hide-mobile">
            {NAV_LEFT.map((l, i) => (
              <motion.li key={l.key} variants={fadeLeft} initial="hidden" animate="visible" custom={i}>
                <button
                  className={`nav-link ${isActive(l.path) ? "nav-link--active" : ""}`}
                  onClick={() => handleNav(l.path)}
                >
                  {t(l.labelKey)}
                </button>
              </motion.li>
            ))}
          </ul>
        </div>

        {/* CENTER LOGO */}
        <motion.div className="nav-logo-wrap" variants={fadeScale} initial="hidden" animate="visible">
          <button className="nav-logo" onClick={() => handleNav("/")}>
            <img src={logo} alt="Honest Group" />
          </button>
        </motion.div>

        {/* RIGHT NAV */}
        <div className="nav-right">
          <ul className="nav-links hide-mobile">
            {NAV_RIGHT.map((l, i) => (
              <motion.li key={l.key} variants={fadeRight} initial="hidden" animate="visible" custom={i}>
                <button
                  className={`nav-link ${isActive(l.path) ? "nav-link--active" : ""}`}
                  onClick={() => handleNav(l.path)}
                >
                  {/* Inline condition added here */}
                  {l.key === 'agent' ? (lang === 'gu' ? 'એજન્ટ' : 'Agent') : t(l.labelKey)}
                </button>
              </motion.li>
            ))}
          </ul>

          <motion.div className="nav-cta-wrap" variants={fadeRight} initial="hidden" animate="visible" custom={NAV_RIGHT.length}>
            {/* Language toggle: shows opposite language */}
            <button className="nav-lang-btn" onClick={() => setLang(lang === "gu" ? "en" : "gu")}>
              {t('langToggle')}
            </button>

            <a href="https://www.instagram.com/honestgroups.in2009" target="_blank" rel="noreferrer" aria-label="Instagram" className="nav-insta">
              <Instagram size={18} />
            </a>

            <button className="nav-theme-btn" onClick={toggleTheme} aria-label="Toggle theme" title={theme === 'light' ? 'Dark mode' : 'Light mode'}>
              <ThemeIcon />
            </button>
          </motion.div>

          <button className="nav-hamburger" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
          >
            <button className="mobile-close" onClick={() => setMobileOpen(false)}>
              <X size={26} />
            </button>

            <img src={logo} alt="SNHFM" className="mobile-logo" />

            <div className="mobile-meta">
              <button className="nav-lang-btn" onClick={() => setLang(lang === "gu" ? "en" : "gu")}>
                {t('langToggle')}
              </button>
              <a href="https://www.instagram.com/honestgroups.in2009" target="_blank" rel="noreferrer" className="nav-insta">
                <Instagram size={18} />
              </a>
              <button className="nav-theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
                <ThemeIcon />
              </button>
            </div>

            <ul className="mobile-links">
              {ALL_LINKS.map((l) => (
                <li key={l.key}>
                  <button
                    className={`mobile-link ${isActive(l.path) ? "mobile-link--active" : ""}`}
                    onClick={() => handleNav(l.path)}
                  >
                    {/* Inline condition added here for mobile menu too */}
                    {l.key === 'agent' ? (lang === 'gu' ? 'એજન્ટ' : 'Agent') : t(l.labelKey)}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
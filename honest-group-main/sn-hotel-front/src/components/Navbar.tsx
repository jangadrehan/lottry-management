import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion"; // ✅ 1
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/Logos/SN_LOGO-1.png";

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number]; // ✅ 2

// ─── Variants (previously imported from ./Animations) ──────────────────
const fadeLeft: Variants = { // ✅ 3
    hidden: { opacity: 0, x: -20 },
    visible: (custom: number) => ({
        opacity: 1,
        x: 0,
        transition: { duration: 0.6, ease, delay: custom * 0.1 },
    }),
};

const fadeRight: Variants = { // ✅ 3
    hidden: { opacity: 0, x: 20 },
    visible: (custom: number) => ({
        opacity: 1,
        x: 0,
        transition: { duration: 0.6, ease, delay: custom * 0.1 },
    }),
};

const fadeScale: Variants = { // ✅ 3
    hidden: { opacity: 0, scale: 0.85 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: 0.7, ease },
    },
};

// ─── Navigation Data ────────────────────────────────────────────────────
const NAV_LEFT = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
];

const NAV_RIGHT = [
    { label: "Facilities", href: "/facilities" },
    { label: "Contact", href: "/contact" },
];

const ALL_LINKS = [...NAV_LEFT, ...NAV_RIGHT];

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const { pathname } = useLocation();

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 50);
        window.addEventListener("scroll", fn, { passive: true });
        return () => window.removeEventListener("scroll", fn);
    }, []);

    const isActive = (href: string) => pathname === href;

    return (
        <>
            <nav className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
                {/* LEFT NAV */}
                <div className="nav-left">
                    <ul className="nav-links">
                        {NAV_LEFT.map((l, i) => (
                            <motion.li
                                key={l.label}
                                variants={fadeLeft}
                                initial="hidden"
                                animate="visible"
                                custom={i}
                            >
                                <Link
                                    to={l.href}
                                    className={`nav-link ${isActive(l.href) ? "nav-link--active" : ""}`}
                                >
                                    {l.label}
                                </Link>
                            </motion.li>
                        ))}
                    </ul>
                </div>

                {/* CENTER LOGO */}
                <motion.div
                    className="nav-logo-wrap"
                    variants={fadeScale}
                    initial="hidden"
                    animate="visible"
                >
                    <Link to="/" className="nav-logo">
                        <img src={logo} alt="SN Highway Food Mall" />
                    </Link>
                </motion.div>

                {/* RIGHT NAV */}
                <div className="nav-right">
                    <ul className="nav-links hide-mobile">
                        {NAV_RIGHT.map((l, i) => (
                            <motion.li
                                key={l.label}
                                variants={fadeRight}
                                initial="hidden"
                                animate="visible"
                                custom={i}
                            >
                                <Link
                                    to={l.href}
                                    className={`nav-link ${isActive(l.href) ? "nav-link--active" : ""}`}
                                >
                                    {l.label}
                                </Link>
                            </motion.li>
                        ))}
                    </ul>

                    {/* 👇 CTA wrapper — margin-left: auto pushes it to far right */}
                    <motion.div
                        className="nav-cta-wrap"
                        variants={fadeRight}
                        initial="hidden"
                        animate="visible"
                        custom={NAV_RIGHT.length}
                    >
                        <Link to="/menu" className="nav-cta">
                            View Menu
                        </Link>
                    </motion.div>

                    <button
                        className="nav-hamburger"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        aria-label="Toggle menu"
                    >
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
                        <img
                            src={logo}
                            alt="SN Highway Food Mall"
                            className="mobile-logo"
                        />
                        <ul className="mobile-links">
                            {ALL_LINKS.map((l) => (
                                <li key={l.label}>
                                    <Link
                                        to={l.href}
                                        className={`mobile-link ${isActive(l.href) ? "mobile-link--active" : ""}`}
                                        onClick={() => setMobileOpen(false)}
                                    >
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Link
                            to="/menu"
                            className="mobile-cta"
                            onClick={() => setMobileOpen(false)}
                        >
                            View Menu
                        </Link>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
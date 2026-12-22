import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion'; // ✅ 1
import { Home, ChevronRight, X, ZoomIn, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Menu.css';

// ── Explicit imports from actual file locations ──
// The Blue Leaf
import bl1 from '../../assets/menu/The Blue Leaf/b11.jpg';
import bl2 from '../../assets/menu/The Blue Leaf/b1.jpg';
import bl3 from '../../assets/menu/The Blue Leaf/b2.jpg';
import bl4 from '../../assets/menu/The Blue Leaf/b3.jpg';
import bl5 from '../../assets/menu/The Blue Leaf/b4.jpg';

// Sankalp Express
import s1 from '../../assets/menu/Sankalp Express/2.jpg';
import s2 from '../../assets/menu/Sankalp Express/1.jpg';

// La Pino'z Pizza
import lp1 from '../../assets/menu/La Pino\'z Pizza/lp1.jpg';
import lp2 from '../../assets/menu/La Pino\'z Pizza/lp2.jpg';
import lp3 from '../../assets/menu/La Pino\'z Pizza/lp3.jpg';
import lp4 from '../../assets/menu/La Pino\'z Pizza/lp4.jpg';

// Tea Post
import tp1 from '../../assets/menu/Tea Post/tp1.jpg';
import tp2 from '../../assets/menu/Tea Post/tp2.jpg';

// Chatar Patar
import cp1 from '../../assets/menu/Chatar Patar/cp1.jpg';
import cp2 from '../../assets/menu/Chatar Patar/cp2.jpg';
import cp3 from '../../assets/menu/Chatar Patar/cp3.jpg';
import cp4 from '../../assets/menu/Chatar Patar/cp4.jpg';
import cp5 from '../../assets/menu/Chatar Patar/cp5.jpg';

// Choice Snack Bar
import ch1 from '../../assets/menu/Choice Snack Bar/choice1.jpg';
import ch2 from '../../assets/menu/Choice Snack Bar/choice2.jpg';
import ch3 from '../../assets/menu/Choice Snack Bar/choice3.jpg';
import ch4 from '../../assets/menu/Choice Snack Bar/choice4.jpg';
import ch5 from '../../assets/menu/Choice Snack Bar/choice5.jpg';
import ch6 from '../../assets/menu/Choice Snack Bar/choice6.jpg';
import ch7 from '../../assets/menu/Choice Snack Bar/choice7.jpg';
import ch8 from '../../assets/menu/Choice Snack Bar/choice8.jpg';

// Momoman
import m1 from '../../assets/menu/Momoman/momoman1.jpg';
import m2 from '../../assets/menu/Momoman/momoman2.jpg';
import m3 from '../../assets/menu/Momoman/momoman3.jpg';
import m4 from '../../assets/menu/Momoman/momoman4.jpg';
import m5 from '../../assets/menu/Momoman/momoman5.jpg';
import m6 from '../../assets/menu/Momoman/momoman6.jpg';

/* ─── Animation variants ───────────────────────────────────────────────── */
const ease = [0.22, 1, 0.36, 1] as [number, number, number, number]; // ✅ 2

const fadeUp = (delay: number = 0): Variants => ({ // ✅ 3
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease, delay }, // ✅ uses ease
    },
});

const staggerContainer: Variants = { // ✅ 3
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.05 },
    },
};

const backdropVariants: Variants = { // ✅ 3
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.25 } },
};

const modalVariants: Variants = { // ✅ 3
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: 0.3, ease }, // ✅ uses ease
    },
    exit: {
        opacity: 0,
        scale: 0.95,
        transition: { duration: 0.2 },
    },
};

/* ─── Menu Data ────────────────────────────────────────────────────────── */
type MenuItem = {
    id: string;
    brand: string;
    filter: string;
    src: string;
    alt: string;
};

const menuItems: MenuItem[] = [
    // The Blue Leaf
    { id: 'bl1', brand: 'The Blue Leaf', filter: 'bl', src: bl1, alt: 'Blue Leaf Menu 1' },
    { id: 'bl2', brand: 'The Blue Leaf', filter: 'bl', src: bl2, alt: 'Blue Leaf Menu 2' },
    { id: 'bl3', brand: 'The Blue Leaf', filter: 'bl', src: bl3, alt: 'Blue Leaf Menu 3' },
    { id: 'bl4', brand: 'The Blue Leaf', filter: 'bl', src: bl4, alt: 'Blue Leaf Menu 4' },
    { id: 'bl5', brand: 'The Blue Leaf', filter: 'bl', src: bl5, alt: 'Blue Leaf Menu 5' },

    // Sankalp Express
    { id: 's1', brand: 'Sankalp Express', filter: 'sankalp', src: s1, alt: 'Sankalp Menu 1' },
    { id: 's2', brand: 'Sankalp Express', filter: 'sankalp', src: s2, alt: 'Sankalp Menu 2' },

    // La Pino'z Pizza
    { id: 'lp1', brand: "La Pino'z Pizza", filter: 'lp', src: lp1, alt: 'La Pinoz Menu 1' },
    { id: 'lp2', brand: "La Pino'z Pizza", filter: 'lp', src: lp2, alt: 'La Pinoz Menu 2' },
    { id: 'lp3', brand: "La Pino'z Pizza", filter: 'lp', src: lp3, alt: 'La Pinoz Menu 3' },
    { id: 'lp4', brand: "La Pino'z Pizza", filter: 'lp', src: lp4, alt: 'La Pinoz Menu 4' },

    // Tea Post
    { id: 'tp1', brand: 'Tea Post', filter: 'tp', src: tp1, alt: 'Tea Post Menu 1' },
    { id: 'tp2', brand: 'Tea Post', filter: 'tp', src: tp2, alt: 'Tea Post Menu 2' },

    // Chatar Patar
    { id: 'cp1', brand: 'Chatar Patar', filter: 'cp', src: cp1, alt: 'Chatar Patar Menu 1' },
    { id: 'cp2', brand: 'Chatar Patar', filter: 'cp', src: cp2, alt: 'Chatar Patar Menu 2' },
    { id: 'cp3', brand: 'Chatar Patar', filter: 'cp', src: cp3, alt: 'Chatar Patar Menu 3' },
    { id: 'cp4', brand: 'Chatar Patar', filter: 'cp', src: cp4, alt: 'Chatar Patar Menu 4' },
    { id: 'cp5', brand: 'Chatar Patar', filter: 'cp', src: cp5, alt: 'Chatar Patar Menu 5' },

    // Choice Snack Bar
    { id: 'ch1', brand: 'Choice Snack Bar', filter: 'choice', src: ch1, alt: 'Choice Menu 1' },
    { id: 'ch2', brand: 'Choice Snack Bar', filter: 'choice', src: ch2, alt: 'Choice Menu 2' },
    { id: 'ch3', brand: 'Choice Snack Bar', filter: 'choice', src: ch3, alt: 'Choice Menu 3' },
    { id: 'ch4', brand: 'Choice Snack Bar', filter: 'choice', src: ch4, alt: 'Choice Menu 4' },
    { id: 'ch5', brand: 'Choice Snack Bar', filter: 'choice', src: ch5, alt: 'Choice Menu 5' },
    { id: 'ch6', brand: 'Choice Snack Bar', filter: 'choice', src: ch6, alt: 'Choice Menu 6' },
    { id: 'ch7', brand: 'Choice Snack Bar', filter: 'choice', src: ch7, alt: 'Choice Menu 7' },
    { id: 'ch8', brand: 'Choice Snack Bar', filter: 'choice', src: ch8, alt: 'Choice Menu 8' },

    // Momoman
    { id: 'm1', brand: 'Momoman', filter: 'momoman', src: m1, alt: 'Momoman Menu 1' },
    { id: 'm2', brand: 'Momoman', filter: 'momoman', src: m2, alt: 'Momoman Menu 2' },
    { id: 'm3', brand: 'Momoman', filter: 'momoman', src: m3, alt: 'Momoman Menu 3' },
    { id: 'm4', brand: 'Momoman', filter: 'momoman', src: m4, alt: 'Momoman Menu 4' },
    { id: 'm5', brand: 'Momoman', filter: 'momoman', src: m5, alt: 'Momoman Menu 5' },
    { id: 'm6', brand: 'Momoman', filter: 'momoman', src: m6, alt: 'Momoman Menu 6' },
];

const brands = [
    { id: 'all', label: 'Show All' },
    { id: 'bl', label: 'The Blue Leaf' },
    { id: 'hocco', label: 'The Hocco Kitchen' },
    { id: 'lp', label: "La Pino'z Pizza" },
    { id: 'sankalp', label: 'Sankalp Express' },
    { id: 'tp', label: 'Tea Post' },
    { id: 'choice', label: 'Choice Snack Bar' },
    { id: 'burgrill', label: 'Burgrill' },
    { id: 'biryani', label: 'Biryani Queen' },
    { id: 'cp', label: 'Chatar Patar' },
    { id: 'momoman', label: 'Momoman' },
];

const Menu: React.FC = () => {
    const [activeFilter, setActiveFilter] = useState('all');
    const [selectedImage, setSelectedImage] = useState<MenuItem | null>(null);

    const filteredItems = activeFilter === 'all'
        ? menuItems
        : menuItems.filter((item) => item.filter === activeFilter);

    const openImage = (item: MenuItem) => setSelectedImage(item);
    const closeImage = useCallback(() => setSelectedImage(null), []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeImage();
        };
        if (selectedImage) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [selectedImage, closeImage]);

    return (
        <div className="menu-page">
            {/* ─── HERO BREADCRUMB ───────────────────────────────────────── */}
            <section className="menu-hero">
                <div className="menu-hero-inner">
                    <h1 className="menu-hero-title">Menu - SN Highway Food Mall</h1>
                    <nav className="menu-breadcrumb">
                        <Link to="/" className="breadcrumb-link">
                            <Home size={14} />
                            Home
                        </Link>
                        <ChevronRight size={14} className="breadcrumb-sep" />
                        <span className="breadcrumb-current">Menu</span>
                    </nav>
                </div>
            </section>

            {/* ─── FILTER TABS ───────────────────────────────────────────── */}
            <section className="menu-filter-section">
                <div className="menu-filter-inner">
                    <div className="menu-filter-header">
                        <Filter size={18} className="filter-icon" />
                        <span>Filter by Brand</span>
                    </div>
                    <div className="menu-filter-tabs">
                        {brands.map((brand) => (
                            <button
                                key={brand.id}
                                className={`filter-tab ${activeFilter === brand.id ? 'filter-tab--active' : ''}`}
                                onClick={() => setActiveFilter(brand.id)}
                            >
                                {brand.label}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── GALLERY GRID ──────────────────────────────────────────── */}
            <section className="menu-gallery-section">
                <div className="menu-gallery-inner">
                    <motion.div
                        className="menu-gallery-grid"
                        variants={staggerContainer}
                        initial="hidden"
                        animate="visible"
                        key={activeFilter}
                    >
                        <AnimatePresence mode="popLayout">
                            {filteredItems.map((item, idx) => (
                                <motion.div
                                    key={item.id}
                                    className="menu-gallery-item"
                                    variants={fadeUp(idx * 0.05)}
                                    initial="hidden"
                                    animate="visible"
                                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                    layout
                                >
                                    {/* ── Only image, no card wrapper ── */}
                                    <div
                                        className="menu-image-wrap"
                                        onClick={() => openImage(item)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => e.key === 'Enter' && openImage(item)}
                                    >
                                        <img
                                            src={item.src}
                                            alt={item.alt}
                                            className="menu-image"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                        <div className="menu-image-overlay">
                                            <ZoomIn size={32} />
                                            <span className="menu-image-brand">{item.brand}</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>

                    {filteredItems.length === 0 && (
                        <div className="menu-empty">
                            <p>No menu items found for this filter.</p>
                        </div>
                    )}
                </div>
            </section>

            {/* ─── IMAGE POPUP / LIGHTBOX ───────────────────────────────── */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        className="menu-lightbox-backdrop"
                        variants={backdropVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        onClick={closeImage}
                    >
                        <motion.div
                            className="menu-lightbox-content"
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="menu-lightbox-close"
                                onClick={closeImage}
                                aria-label="Close image preview"
                            >
                                <X size={22} />
                            </button>
                            <div className="menu-lightbox-frame">
                                <img
                                    src={selectedImage.src}
                                    alt={selectedImage.alt}
                                    className="menu-lightbox-img"
                                    loading="lazy"
                                />
                            </div>
                            <p className="menu-lightbox-caption">
                                {selectedImage.brand} — {selectedImage.alt}
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Menu;
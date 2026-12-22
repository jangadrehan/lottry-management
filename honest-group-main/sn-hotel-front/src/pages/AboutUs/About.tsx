import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
    MapPin, Phone, Clock, Star, Users, Utensils,
    Sparkles, X, ZoomIn, Home, ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AboutMap from '../../assets/About map/map1.jpg';
import './About.css';

/* ─── Animation variants ───────────────────────────────────────────────── */
const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];

const fadeUp = (delay: number = 0): Variants => ({
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease, delay },
    },
});

const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.12, delayChildren: 0.2 },
    },
};

const scaleIn: Variants = {
    hidden: { opacity: 0, scale: 0.92 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: 0.7, ease },
    },
};

const backdropVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.25 } },
};

const modalVariants: Variants = {
    hidden: { opacity: 0, scale: 0.85, y: 20 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: 0.4, ease },
    },
    exit: { opacity: 0, scale: 0.9, y: 20, transition: { duration: 0.25 } },
};

const About: React.FC = () => {
    const [isImageOpen, setIsImageOpen] = useState(false);
    const openImage = () => setIsImageOpen(true);
    const closeImage = useCallback(() => setIsImageOpen(false), []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeImage();
        };
        if (isImageOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isImageOpen, closeImage]);

    return (
        <div className="about-page">
            {/* ─── HERO BREADCRUMB ───────────────────────────────────────── */}
            <section className="about-hero">
                <div className="about-hero-inner">
                    <h1 className="about-hero-title">About Us</h1>
                    <nav className="about-breadcrumb">
                        <Link to="/" className="breadcrumb-link">
                            <Home size={14} />
                            Home
                        </Link>
                        <ChevronRight size={14} className="breadcrumb-sep" />
                        <span className="breadcrumb-current">About</span>
                    </nav>
                </div>
            </section>

            {/* ─── MAIN CONTENT SECTION ──────────────────────────────────── */}
            <section className="about-main-section">
                <div className="about-main-inner">
                    {/* LEFT: MAP IMAGE */}
                    <motion.div
                        className="about-left-col"
                        variants={scaleIn}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-80px' }}
                    >
                        <div className="about-map-card">
                            <div className="about-map-badge">
                                <MapPin size={14} />
                                <span>NH-48, Gujarat</span>
                            </div>
                            <div
                                className="about-map-frame about-map-clickable"
                                onClick={openImage}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => e.key === 'Enter' && openImage()}
                                aria-label="Click to enlarge map"
                            >
                                <img
                                    src={AboutMap}
                                    alt="SN Highway Food Mall Route Map"
                                    className="about-map-image"
                                />
                                <div className="about-map-zoom-overlay">
                                    <ZoomIn size={28} />
                                    <span>Click to Enlarge</span>
                                </div>
                            </div>
                            <div className="about-map-caption">
                                <Sparkles size={14} />
                                <span>Strategically located on the Ahmedabad–Rajkot highway</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* RIGHT: TEXT + STATS */}
                    <motion.div
                        className="about-right-col"
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-80px' }}
                    >
                        <motion.div variants={fadeUp(0)}>
                            <h2 className="about-section-title">
                                For the People Who <span className="gold-text">Wander Wisely</span>
                            </h2>
                            <div className="about-title-line" />
                        </motion.div>

                        <motion.p className="about-lead-text" variants={fadeUp(0.1)}>
                            <strong>When you love food, you will have a great day!</strong> People always get confused about deciding breakpoints in a family journey. To solve this problem, <strong className="highlight-name">Mr. Baldev Bhai Chavda</strong> (Founder of SN Highway Food Mall) decided to bring a one‑stop solution for the people of Gujarat. We are in a competitive world where people love quality over quantity.
                        </motion.p>

                        <motion.p className="about-body-text" variants={fadeUp(0.2)}>
                            <strong>A perfect Hangout Destination for YOUNG HEARTED people!</strong> SN Highway Food Mall always tries to bring a smile on our customer's face. Our mission is to provide you a homely atmosphere by providing the best hospitality. With a seating capacity of <strong>600+ people</strong> and a <strong>double‑height atrium</strong> zoned with national and international cuisines.
                        </motion.p>

                        {/* ─── STAT CHIPS ──────────────────────────────── */}
                        <motion.div className="about-stats-bar" variants={fadeUp(0.3)}>
                            <div className="stat-pill">
                                <div className="stat-pill-icon">
                                    <Utensils size={20} strokeWidth={1.8} />
                                </div>
                                <div className="stat-pill-info">
                                    <span className="stat-pill-number">12+</span>
                                    <span className="stat-pill-label">Brands</span>
                                </div>
                            </div>
                            <div className="stat-pill">
                                <div className="stat-pill-icon">
                                    <Users size={20} strokeWidth={1.8} />
                                </div>
                                <div className="stat-pill-info">
                                    <span className="stat-pill-number">600+</span>
                                    <span className="stat-pill-label">Seating</span>
                                </div>
                            </div>
                            <div className="stat-pill">
                                <div className="stat-pill-icon">
                                    <Star size={20} strokeWidth={1.8} />
                                </div>
                                <div className="stat-pill-info">
                                    <span className="stat-pill-number">4.8</span>
                                    <span className="stat-pill-label">Rating</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* ─── CONTACT STRIP ───────────────────────────── */}
                        <motion.div className="about-contact-strip" variants={fadeUp(0.4)}>
                            <div className="contact-item">
                                <div className="contact-icon-wrap">
                                    <MapPin size={16} />
                                </div>
                                <span>NH-48, Tokrala, Surendranagar</span>
                            </div>
                            <div className="contact-divider" />
                            <div className="contact-item">
                                <div className="contact-icon-wrap">
                                    <Phone size={16} />
                                </div>
                                <span>+91 91049 51111</span>
                            </div>
                            <div className="contact-divider" />
                            <div className="contact-item">
                                <div className="contact-icon-wrap">
                                    <Clock size={16} />
                                </div>
                                <span>7:30 AM – 11:30 PM</span>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* ─── IMAGE POPUP / LIGHTBOX ───────────────────────────────── */}
            <AnimatePresence>
                {isImageOpen && (
                    <motion.div
                        className="image-lightbox-backdrop"
                        variants={backdropVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        onClick={closeImage}
                    >
                        <motion.div
                            className="image-lightbox-content"
                            variants={modalVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="image-lightbox-close"
                                onClick={closeImage}
                                aria-label="Close image preview"
                            >
                                <X size={22} />
                            </button>
                            <div className="image-lightbox-frame">
                                <img
                                    src={AboutMap}
                                    alt="SN Highway Food Mall Route Map - Enlarged"
                                    className="image-lightbox-img"
                                />
                            </div>
                            <p className="image-lightbox-caption">
                                NH-48, Tokrala, Surendranagar — Route Map
                            </p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default About;
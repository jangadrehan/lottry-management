import React from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { Link } from 'react-router-dom';
import './Facilities.css';
import { Users, Accessibility, Baby, Droplets, Award, Building, Zap, Table, Battery, Truck, Home, ChevronRight } from 'lucide-react';
const ease = [0.22, 1, 0.36, 1] as [number, number, number, number]; // ✅ 2

// ✅ 3 – type + ease constant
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
        transition: { staggerChildren: 0.1, delayChildren: 0.15 },
    },
};
/* ─── Data ─────────────────────────────────────────────────────────────── */
const customerFacilities = [
    {
        icon: Users,
        title: 'Children Play Area',
        desc: 'An exclusive area for children having facilities of playing indoor, outdoor and informal games.',
    },
    {
        icon: Accessibility,
        title: 'Washroom Facilities',
        desc: 'We care for our customers and design a personal washroom for physically challenged people.',
    },
    {
        icon: Baby,
        title: 'Baby Change Room',
        desc: 'A room for babies where one can change their outfits and maintain privacy.',
    },
    {
        icon: Droplets,
        title: 'Drinking Water',
        desc: 'The facility of Water Dispenser and portable water cooler to maintain hygiene and healthy environment.',
    },
];

const brandFacilities = [
    {
        icon: Award,
        title: 'Professionally Managed By Food Mall Experts',
    },
    {
        icon: Building,
        title: 'Centralized Exhaust Chimney',
    },
    {
        icon: Zap,
        title: 'Bare Shell With Single Point Power Supply And Water Facility',
    },
    {
        icon: Table,
        title: 'Spacious Double Height Common Seating Area',
    },
    {
        icon: Battery,
        title: 'Generator Backup With Metered Supply',
    },
    {
        icon: Truck,
        title: 'Unloading Bay Via Service Passage',
    },
];

const Facilities: React.FC = () => {
    return (
        <div className="facilities-page">
            {/* ─── BREADCRUMB HERO ────────────────────────────────────── */}
            <section className="facilities-hero">
                <div className="facilities-hero-inner">
                    <h1 className="facilities-hero-title">Our Facilities</h1>
                    <nav className="facilities-breadcrumb">
                        <Link to="/" className="breadcrumb-link">
                            <Home size={14} />
                            Home
                        </Link>
                        <ChevronRight size={14} className="breadcrumb-sep" />
                        <span className="breadcrumb-current">Facilities</span>
                    </nav>
                </div>
            </section>

            {/* ─── INTRO ───────────────────────────────────────────────── */}
            <motion.section
                className="facilities-intro"
                variants={fadeUp(0)}
                initial="hidden"
                animate="visible"
            >
                <div className="facilities-intro-inner">
                    <p>
                        SN Highway Food Mall always believes in Customer Satisfaction and offers various services for its customers. SN Highway Food Mall consists of all the lavatory services, ample parking facilities, 600+ people seating arrangements, and air-conditioned food court.
                    </p>
                </div>
            </motion.section>

            {/* ─── CUSTOMERS SECTION ─────────────────────────────────── */}
            <section className="facilities-section">
                <div className="facilities-section-inner">
                    <motion.div
                        className="facilities-section-header"
                        variants={fadeUp(0)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-80px' }}
                    >
                        <h2 className="facilities-section-title">
                            Facilities for <span className="gold-text">Customers</span>
                        </h2>
                        <div className="facilities-title-line" />
                    </motion.div>

                    <motion.div
                        className="facilities-grid facilities-grid--4"
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-60px' }}
                    >
                        {customerFacilities.map((item, idx) => (
                            <motion.div
                                key={item.title}
                                className="facility-card"
                                variants={fadeUp(idx * 0.08)}
                            >
                                <div className="facility-icon-wrap">
                                    <item.icon size={28} strokeWidth={1.8} />
                                </div>
                                <h3 className="facility-card-title">{item.title}</h3>
                                <p className="facility-card-desc">{item.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ─── BRAND OWNERS SECTION ────────────────────────────────── */}
            <section className="facilities-section facilities-section--alt">
                <div className="facilities-section-inner">
                    <motion.div
                        className="facilities-section-header"
                        variants={fadeUp(0)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-80px' }}
                    >
                        <h2 className="facilities-section-title">
                            Facilities for <span className="gold-text">Brand Owners</span>
                        </h2>
                        <div className="facilities-title-line" />
                    </motion.div>

                    <motion.div
                        className="facilities-grid facilities-grid--3"
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-60px' }}
                    >
                        {brandFacilities.map((item, idx) => (
                            <motion.div
                                key={item.title}
                                className="facility-card facility-card--compact"
                                variants={fadeUp(idx * 0.08)}
                            >
                                <div className="facility-icon-wrap">
                                    <item.icon size={28} strokeWidth={1.8} />
                                </div>
                                <h3 className="facility-card-title">{item.title}</h3>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Facilities;
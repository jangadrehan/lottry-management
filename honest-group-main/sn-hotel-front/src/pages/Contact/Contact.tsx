import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
    MapPin,
    Clock,
    Mail,
    Phone,
    Home,
    ChevronRight,
    Send,
    CheckCircle,
    Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './Contact.css';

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
        transition: { staggerChildren: 0.1, delayChildren: 0.15 },
    },
};

const Contact: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSent, setIsSent] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsSubmitting(false);
        setIsSent(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setIsSent(false), 5000);
    };

    const infoCards = [
        {
            icon: MapPin,
            title: 'Location',
            lines: [
                'Limbdi - Ahmedabad National Highway',
                'At. Tokrala, Ta. Limbdi',
                'Dist. Surendranagar',
            ],
        },
        {
            icon: Clock,
            title: 'Open Hours',
            lines: ['Monday–Sunday:', '07:30 AM – 11:30 PM'],
        },
        {
            icon: Mail,
            title: 'Email',
            lines: ['contact@snhighwayfoodmall.in'],
        },
        {
            icon: Phone,
            title: 'Call',
            lines: ['+91 91049 51111'],
        },
    ];

    return (
        <div className="contact-page">
            {/* ─── HERO BREADCRUMB ───────────────────────────────────────── */}
            <section className="contact-hero">
                <div className="contact-hero-inner">
                    <h1 className="contact-hero-title">Find Map Location & Contact Us</h1>
                    <nav className="contact-breadcrumb">
                        <Link to="/" className="breadcrumb-link">
                            <Home size={14} />
                            Home
                        </Link>
                        <ChevronRight size={14} className="breadcrumb-sep" />
                        <span className="breadcrumb-current">Reach Us</span>
                    </nav>
                </div>
            </section>

            {/* ─── MAP SECTION ───────────────────────────────────────────── */}
            <section className="contact-map-section">
                <div className="contact-map-frame">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3684.151101641014!2d71.93148835509697!3d22.57345127713396!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395933aea02c6369%3A0xb59ba7211a997c5c!2sSN%20HIGHWAY%20FOOD%20MALL!5e0!3m2!1sen!2sin!4v1603286249016!5m2!1sen!2sin"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="SN Highway Food Mall Location"
                    />
                </div>
            </section>

            {/* ─── INFO CARDS ────────────────────────────────────────────── */}
            <section className="contact-info-section">
                <div className="contact-info-inner">
                    <motion.div
                        className="contact-info-grid"
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: '-60px' }}
                    >
                        {infoCards.map((card, idx) => (
                            <motion.div
                                key={card.title}
                                className="contact-info-card"
                                variants={fadeUp(idx * 0.08)}
                            >
                                <div className="contact-info-icon">
                                    <card.icon size={24} strokeWidth={1.8} />
                                </div>
                                <h3 className="contact-info-title">{card.title}</h3>
                                <div className="contact-info-lines">
                                    {card.lines.map((line, i) => (
                                        <p key={i} className="contact-info-line">
                                            {line}
                                        </p>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ─── CONTACT FORM SECTION ────────────────────────────────── */}
            <section className="contact-form-section">
                <div className="contact-form-inner">
                    <motion.div
                        className="contact-form-header"
                        variants={fadeUp(0)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        <h2 className="contact-form-title">
                            Reach to <span className="gold-text">Us</span>
                        </h2>
                        <div className="contact-form-line" />
                    </motion.div>

                    <motion.form
                        className="contact-form"
                        onSubmit={handleSubmit}
                        variants={fadeUp(0.15)}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="name" className="form-label">
                                    Your Name
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    className="form-input"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    minLength={3}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email" className="form-label">
                                    Your Email
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className="form-input"
                                    placeholder="john@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="subject" className="form-label">
                                Subject
                            </label>
                            <input
                                type="text"
                                id="subject"
                                name="subject"
                                className="form-input"
                                placeholder="How can we help?"
                                value={formData.subject}
                                onChange={handleChange}
                                required
                                minLength={4}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="message" className="form-label">
                                Message
                            </label>
                            <textarea
                                id="message"
                                name="message"
                                className="form-textarea"
                                placeholder="Write your message here..."
                                rows={5}
                                value={formData.message}
                                onChange={handleChange}
                                required
                                minLength={10}
                            />
                        </div>

                        {isSent && (
                            <motion.div
                                className="form-success"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                            >
                                <CheckCircle size={20} />
                                <span>Your message has been sent. Thank you!</span>
                            </motion.div>
                        )}

                        <div className="form-submit-wrap">
                            <button
                                type="submit"
                                className="form-submit-btn"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 size={18} className="spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Send Message
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.form>
                </div>
            </section>
        </div>
    );
};

export default Contact;
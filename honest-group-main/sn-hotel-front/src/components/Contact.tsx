import { motion } from "framer-motion";
import type { Variants } from "framer-motion"; // ✅ 1
import { MapPin, Clock, Phone, Mail } from "lucide-react";
import AnimatedSection from "./Animatedsection";

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number]; // ✅ 2

// ─── Variants (previously imported from Animations) ────────────────────
const fadeUp: Variants = { // ✅ 3
    hidden: { opacity: 0, y: 30 },
    visible: (custom: number) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease, delay: custom * 0.15 },
    }),
};

const stagger: Variants = { // ✅ 3
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.15 },
    },
};

const CONTACT_CARDS = [
    {
        icon: MapPin,
        title: "Location",
        lines: ["SN Highway Food Mall", "Rajkot–Ahmedabad NH, Tokrala", "Ta. Limbdi, Surendranagar – 363423"],
    },
    {
        icon: Clock,
        title: "Open Hours",
        lines: ["Mon–Sat: 08:00 AM – 11:30 PM", "Sunday: 08:00 AM – 12:00 PM"],
    },
    {
        icon: Phone,
        title: "Call Us",
        lines: ["+91 91049 51111", "+91 91046 71111"],
    },
    {
        icon: Mail,
        title: "Email",
        lines: ["contact@snhighwayfoodmall.in"],
    },
];

export default function Contact() {
    return (
        <section className="contact">
            <div className="contact-inner">
                <AnimatedSection className="contact-info">
                    <motion.span className="section-tag" variants={fadeUp} custom={0}>Find Us</motion.span>
                    <motion.h2 className="section-title" variants={fadeUp} custom={1}>Come Visit Us</motion.h2>
                    <motion.p className="section-body" variants={fadeUp} custom={2}>
                        We'd love to have you dine with us. Find us conveniently located on the NH-48 highway.
                    </motion.p>
                    <motion.div className="contact-cards" variants={stagger}>
                        {CONTACT_CARDS.map(c => (
                            <motion.div className="contact-card" key={c.title} variants={fadeUp}>
                                <div className="contact-card-icon"><c.icon size={18} /></div>
                                <div>
                                    <strong>{c.title}</strong>
                                    {c.lines.map(l => <p key={l}>{l}</p>)}
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                </AnimatedSection>

                <div className="contact-map">
                    <iframe
                        title="SN Highway Food Mall"
                        src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3684.151101641014!2d71.93148835509697!3d22.57345127713396!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395933aea02c6369%3A0xb59ba7211a997c5c!2sSN%20HIGHWAY%20FOOD%20MALL!5e0!3m2!1sen!2sin!4v1603286249016!5m2!1sen!2sin"
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                </div>
            </div>
        </section>
    );
}
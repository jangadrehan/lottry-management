import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { FaTrophy, FaUtensils, FaParking, FaClock, FaMapMarkerAlt, FaStar } from "react-icons/fa";
import img1 from '../assets/img/gallery/1.jpg'
import img2 from '../assets/img/gallery/2.jpg'
import img3 from '../assets/img/gallery/3.jpg'

// ── Scroll sections data ────────────────────────────────────────────────────
const SECTIONS = [
    {
        tag: "Who We Are",
        title: "One Destination,\nEvery Craving Satisfied",
        body: "Nestled on the Rajkot–Ahmedabad National Highway at Tokrala, SN Highway Food Mall is Gujarat's grandest food destination. We bring together leading restaurant brands and diverse cuisines under one magnificent roof — making every journey a delicious adventure.",
        image: img1,
        pillars: [
            { icon: FaTrophy, title: "Gujarat's Largest", sub: "Food destination on NH-48" },
            { icon: FaUtensils, title: "12+ Brands", sub: "All cuisines under one roof" },
            { icon: FaParking, title: "Free Parking", sub: "Ample space for all vehicles" },
        ],
    },
    {
        tag: "Our Location",
        title: "Perfectly Placed\nOn NH-48",
        body: "Located at Tokrala on the Rajkot–Ahmedabad National Highway, SN Highway Food Mall is the ideal stop for travellers, families, and food lovers. Easy access, ample parking, and a world of flavours await you right off the highway.",
        image: img2,
        pillars: [
            { icon: FaMapMarkerAlt, title: "Tokrala, Rajkot", sub: "On NH-48 highway" },
            { icon: FaClock, title: "Open Daily", sub: "07:30 AM – 11:30 PM" },
            { icon: FaStar, title: "5★ Experience", sub: "Rated by thousands of guests" },
        ],
    },
    {
        tag: "Our Story",
        title: "Built for\nEvery Appetite",
        body: "From quick highway bites to elaborate family feasts, SN Highway Food Mall was designed to serve every craving. Our multi-brand food court hosts some of the most beloved restaurant names in Gujarat, all under a single grand roof that feels like a destination in itself.",
        image: img3,
        pillars: [
            { icon: FaUtensils, title: "Multi-Cuisine", sub: "Indian, Chinese, Fast Food & more" },
            { icon: FaTrophy, title: "Award Winning", sub: "Best highway food destination" },
            { icon: FaStar, title: "Family Friendly", sub: "Safe, clean & welcoming space" },
        ],
    },
];

// ── Single scroll panel (right side) ────────────────────────────────────────
function ScrollPanel({
    section,
    onEnter,
    index,
}: {
    section: (typeof SECTIONS)[0];
    onEnter: (i: number) => void;
    index: number;
}) {
    const ref = useRef<HTMLDivElement>(null);

    // Boss, yaha margin adjust kiya hai aur amount: 0.1 add kiya hai
    // Taaki scroll pe reliably trigger ho sake
    const inView = useInView(ref, {
        margin: "-15% 0px -15% 0px",
        amount: 0.1
    });

    useEffect(() => {
        if (inView) onEnter(index);
    }, [inView, index, onEnter]);

    const ease = [0.22, 1, 0.36, 1] as const;

    return (
        <div ref={ref} className="about-scroll-panel">

            {/* ── Mobile-only image — hidden on desktop via CSS ── */}
            <motion.div
                className="about-panel-img-wrap"
                initial={{ opacity: 0, y: 16 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                transition={{ duration: 0.65, ease }}
                style={{
                    position: "relative",
                    width: "100%",
                    backgroundColor: "transparent",
                    padding: "15px 0",
                    textAlign: "center",
                    minHeight: "300px" // 👈 Boss, ye min-height add karna zaroori hai!
                }}
            >
                <img
                    src={section.image}
                    alt={section.tag}
                    className="about-panel-img"
                    // Add loading="eager" taaki images jaldi load ho jayen
                    loading="eager"
                    style={{
                        maxWidth: "100%",
                        maxHeight: "350px",
                        objectFit: "contain",
                        filter: "drop-shadow(0px 8px 20px rgba(0,0,0,0.12))",
                        display: "block",
                        margin: "0 auto"
                    }}
                />
                <div className="about-panel-img-label">{section.tag}</div>
            </motion.div>

            <motion.span
                className="section-tag"
                initial={{ opacity: 0, y: 14 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.55, ease }}
            >
                {section.tag}
            </motion.span>

            <motion.h2
                className="section-title"
                initial={{ opacity: 0, y: 22 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
                transition={{ duration: 0.65, delay: 0.08, ease }}
                style={{ whiteSpace: "pre-line" }}
            >
                {section.title}
            </motion.h2>

            <motion.p
                className="section-body"
                initial={{ opacity: 0, y: 18 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{ duration: 0.65, delay: 0.16, ease }}
            >
                {section.body}
            </motion.p>

            <motion.div
                className="about-pillars"
                initial={{ opacity: 0, y: 18 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{ duration: 0.65, delay: 0.24, ease }}
            >
                {section.pillars.map((p) => (
                    <div className="pillar" key={p.title}>
                        <span className="pillar-icon">
                            <p.icon />
                        </span>
                        <div>
                            <strong>{p.title}</strong>
                            <span>{p.sub}</span>
                        </div>
                    </div>
                ))}
            </motion.div>
        </div>
    );
}

// ── Main About component ─────────────────────────────────────────────────────
export default function About() {
    const [activeIndex, setActiveIndex] = useState(0);
    const activeSection = SECTIONS[activeIndex];

    return (
        <section className="about about--scrolly">
            <div className="about-scrolly-inner">

                {/* LEFT — sticky image (desktop only) */}
                <div className="about-sticky-col">
                    <div className="about-img-frame" style={{ backgroundColor: "transparent" }}>

                        {/* Images stacked, smooth crossfade 900ms */}
                        {SECTIONS.map((s, i) => (
                            <motion.div
                                key={s.image}
                                initial={{ opacity: 0, scale: 1.03 }}
                                animate={
                                    i === activeIndex
                                        ? { opacity: 1, scale: 1 }
                                        : { opacity: 0, scale: 1.03 }
                                }
                                transition={{
                                    duration: 0.9,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    width: "100%",
                                    height: "100%",
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    backgroundColor: "transparent"
                                }}
                            >
                                <img
                                    src={s.image}
                                    alt={s.tag}
                                    className="about-sticky-img"
                                    style={{
                                        width: "100%",
                                        height: "90%",
                                        objectFit: "contain",
                                        filter: "drop-shadow(0px 12px 30px rgba(0,0,0,0.15))",
                                        display: "block"
                                    }}
                                />
                            </motion.div>
                        ))}

                        {/* Bottom chip */}
                        <div className="about-img-chip">
                            <FaClock style={{ color: "var(--gold)" }} />
                            <span>Open Daily · 07:30 AM – 11:30 PM</span>
                        </div>

                        {/* Active section label */}
                        <motion.div
                            className="about-img-label"
                            key={activeIndex}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        >
                            {activeSection.tag}
                        </motion.div>
                    </div>
                </div>

                {/* RIGHT — scrolling panels */}
                <div className="about-scroll-col">
                    {SECTIONS.map((section, i) => (
                        <ScrollPanel
                            key={i}
                            section={section}
                            index={i}
                            onEnter={setActiveIndex}
                        />
                    ))}

                    {/* CTA at end */}
                    <div className="about-scroll-panel about-scroll-panel--cta">
                        <a href="#" className="btn btn-primary">
                            Explore SN Highway Food Mall
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
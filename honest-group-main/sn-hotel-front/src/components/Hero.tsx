import { motion } from "framer-motion";
import type { Variants } from "framer-motion";  // ✅ 1
import { ChevronDown } from "lucide-react";
import hero from '../assets/Images/IMG-20260517-WA0065.jpg'

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number]; // ✅ 2

// SVG text animation variants — Lun Dev style stroke-dashoffset
const svgLineVariants: Variants = {  // ✅ 3
    hidden: {
        strokeDashoffset: 600,
        fillOpacity: 0,
    },
    visible: (custom: number) => ({
        strokeDashoffset: 0,
        fillOpacity: 1,
        transition: {
            strokeDashoffset: {
                duration: 2.2,
                ease: "easeInOut",      // ✅ keep string (as instructed)
                delay: custom * 0.35,
            },
            fillOpacity: {
                duration: 0.8,
                ease: "easeIn",
                delay: custom * 0.35 + 1.6,
            },
        },
    }),
};

// Eyebrow + sub animations
const fadeUp = (delay: number): Variants => ({  // ✅ 3
    hidden: { opacity: 0, y: 16 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease, delay },  // ✅ uses ease constant
    },
});

export default function Hero() {
    return (
        <section className="hero">
            <div
                className="hero-bg"
                style={{ backgroundImage: `url(${hero})` }}
            />
            <div className="hero-overlay" />

            <div className="hero-content">
                {/* Eyebrow */}
                <motion.span
                    className="hero-eyebrow"
                    variants={fadeUp(0.2)}
                    initial="hidden"
                    animate="visible"
                >
                    Gujarat's Largest Food Destination
                </motion.span>

                {/* ── SVG TITLE — Lun Dev stroke animation ── */}
                <motion.div
                    className="hero-svg-title"
                    initial="hidden"
                    animate="visible"
                    aria-label="SN Highway Food Mall"
                >
                    {/* LINE 1 — "SN Highway" */}
                    <svg
                        viewBox="0 0 520 90"
                        xmlns="http://www.w3.org/2000/svg"
                        className="hero-svg-line"
                        overflow="visible"
                    >
                        <motion.text
                            x="50%"
                            y="72"
                            textAnchor="middle"
                            className="hero-svg-text hero-svg-text--white"
                            custom={0}
                            variants={svgLineVariants}
                            style={{
                                strokeDasharray: 600,
                            }}
                        >
                            SN Highway
                        </motion.text>
                    </svg>

                    {/* LINE 2 — "Food Mall" (italic gold) */}
                    <svg
                        viewBox="0 0 520 90"
                        xmlns="http://www.w3.org/2000/svg"
                        className="hero-svg-line"
                        overflow="visible"
                    >
                        <motion.text
                            x="50%"
                            y="72"
                            textAnchor="middle"
                            className="hero-svg-text hero-svg-text--gold"
                            custom={1}
                            variants={svgLineVariants}
                            style={{
                                strokeDasharray: 600,
                            }}
                        >
                            Food Mall
                        </motion.text>
                    </svg>
                </motion.div>

                {/* Sub */}
                <motion.p
                    className="hero-sub"
                    variants={fadeUp(1.6)}
                    initial="hidden"
                    animate="visible"
                >
                    All cuisines, all flavours — one extraordinary place on NH-48,
                    Rajkot–Ahmedabad Highway.
                </motion.p>

                {/* CTAs */}
                <motion.div
                    className="hero-actions"
                    variants={fadeUp(1.85)}
                    initial="hidden"
                    animate="visible"
                >
                    <a href="#" className="btn btn-primary">Explore Menu</a>
                    <a href="#" className="btn btn-outline-white">Get Directions</a>
                </motion.div>
            </div>

            {/* Scroll indicator */}
            <motion.div
                className="hero-scroll"
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
            >
                <ChevronDown size={24} />
            </motion.div>
        </section>
    );
}
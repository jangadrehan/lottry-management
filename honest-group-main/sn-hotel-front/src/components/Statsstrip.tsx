import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import type { Variants } from "framer-motion"; // ✅ 1
import { Star, Users, Coffee, Utensils } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number]; // ✅ 2

// ─── fadeUp variant (previously imported) ──────────────────────────────
const fadeUp: Variants = { // ✅ 3
    hidden: { opacity: 0, y: 30 },
    visible: (custom: number) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease, delay: custom * 0.15 },
    }),
};

const STATS = [
    { icon: Utensils, value: 12, label: "Restaurant Brands", suffix: "+" },
    { icon: Users, value: 600, label: "Seating Capacity", suffix: "+" },
    { icon: Coffee, value: 50, label: "Menu Items", suffix: "+" },
    { icon: Star, value: 4.8, label: "Average Rating", suffix: "" },
];

// ✅ Counter with type annotation
const Counter = ({ target, duration = 2500, decimals = 0 }: {
    target: number;
    duration?: number;
    decimals?: number;
}) => {
    const [count, setCount] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });

    useEffect(() => {
        if (!inView) return;

        let start = 0;
        const stepTime = Math.abs(Math.floor(duration / target));
        const timer = setInterval(() => {
            start += 1;
            setCount(start);
            if (start >= target) {
                clearInterval(timer);
                setCount(target);
            }
        }, stepTime);

        return () => clearInterval(timer);
    }, [inView, target, duration]);

    return <span ref={ref}>{count.toFixed(decimals)}</span>;
};

export default function StatsStrip() {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });

    return (
        <section className="stats-strip" ref={ref}>
            <div className="stats-inner">
                {STATS.map((s, i) => (
                    <motion.div
                        key={s.label}
                        className="stat-item"
                        variants={fadeUp}
                        initial="hidden"
                        animate={inView ? "visible" : "hidden"}
                        custom={i}
                    >
                        <s.icon size={28} className="stat-icon" />
                        <span className="stat-value">
                            <Counter target={s.value} decimals={s.value % 1 === 0 ? 0 : 1} />
                            {s.suffix}
                        </span>
                        <span className="stat-label">{s.label}</span>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
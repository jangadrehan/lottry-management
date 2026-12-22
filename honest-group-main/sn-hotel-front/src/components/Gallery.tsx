import { useState, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import logo_6 from "../assets/Images/IMG-20260516-WA0003.jpg";
import logo_1 from "../assets/img/gallery/1.jpg";
import logo_2 from "../assets/img/gallery/2.jpg";
import logo_3 from "../assets/img/gallery/3.jpg";
import logo_5 from "../assets/img/gallery/5.jpg";

const CELEBRITY_VISITS = [
    {
        src: logo_2,
        name: "Kapil Jaweri", // Fixed name based on your screenshot
        role: "Hindi Movie Actor",
        date: "20 Feb 2022",
        span: "large",
    },
    {
        src: logo_1,
        name: "Cheteshwar Pujara & Puja Pabari",
        role: "Indian Cricketer",
        date: "28 March 2022",
        span: "medium",
    },
    {
        src: logo_3,
        name: "Jaydev & Rinny Unadkat",
        role: "Indian Cricketer",
        date: "20 Feb 2022",
        span: "medium",
    },
    {
        src: logo_5,
        name: "Khao Jee Bharke — Unlimited Buffet",
        role: "150+ Delicious Items · Lunch & Dinner",
        date: "Only @ ₹449* + Taxes",
        span: "medium",
    },
    {
        src: logo_6,
        name: "Yukti Randeria / Mayur Chauhan",
        role: "Radio 2Pi R · RJ Harsh Bhatariya",
        date: "07 Aug 2022 · Friendship Day",
        span: "medium",
    },
];

export default function Gallery() {
    const [active, setActive] = useState<number | null>(null);
    const ref = useRef(null);

    // 👈 Fix 1: Thoda margin adjust kiya aur amount: 0.1 dala taaki scroll pe humesha aaye
    const inView = useInView(ref, { once: true, margin: "-10% 0px -10% 0px", amount: 0.1 });

    const prev = () => setActive((p) => (p! > 0 ? p! - 1 : CELEBRITY_VISITS.length - 1));
    const next = () => setActive((p) => (p! < CELEBRITY_VISITS.length - 1 ? p! + 1 : 0));

    return (
        <section className="gallery" ref={ref}>
            <div className="section-header">
                <span className="gallery-tag">⭐ Celebrity Visits</span>
                <h2 className="section-title center">Stars Who've Dined With Us</h2>
                <p className="section-body center">
                    From cricket legends to Bollywood icons — SN Highway Food Mall has been
                    honoured by some of India's finest.
                </p>
            </div>

            <div className="gallery-grid-celebrity">
                {CELEBRITY_VISITS.map((item, i) => (
                    <motion.div
                        key={i}
                        className={`gallery-card-cel ${item.span === "large" ? "cel-large" : ""}`}
                        initial={{ opacity: 0, y: 32 }}
                        animate={inView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: i * 0.1, duration: 0.5, ease: [0.22, 0.68, 0, 1.2] }}
                        onClick={() => setActive(i)}
                        whileHover="hover"
                        style={{
                            overflow: "hidden",
                            position: "relative",
                            width: "100%",
                            height: "100%",
                            minHeight: "250px", // 👈 Fix 1: Minimum height taaki load hone se pehle element space le
                            backgroundColor: "#1a1a1a",
                            borderRadius: "12px", // Thoda premium look
                            cursor: "pointer"
                        }}
                    >
                        {/* 🌟 PREMIUM BLUR BACKGROUND TRICK 🌟 */}
                        <div
                            style={{
                                position: "absolute",
                                top: "-10%", left: "-10%", right: "-10%", bottom: "-10%",
                                backgroundImage: `url(${item.src})`,
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                                filter: "blur(25px)",
                                opacity: 0.6,
                                zIndex: 0
                            }}
                        />

                        {/* ORIGINAL IMAGE */}
                        <motion.img
                            src={item.src}
                            alt={item.name}
                            loading="eager" // 👈 Jaldi load karne ke liye
                            variants={{ hover: { scale: 1.05 } }}
                            transition={{ duration: 0.5, ease: [0.22, 0.68, 0, 1.2] }}
                            style={{
                                position: "relative",
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                                zIndex: 1,
                                display: "block"
                            }}
                        />

                        {/* 👈 Fix 2: Bottom fixed text with gradient background */}
                        <div className="cel-label" style={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            width: "100%",
                            padding: "30px 15px 15px", // Top padding zyada di hai gradient ke liye
                            background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)", // Black fade effect
                            zIndex: 2,
                            color: "#fff",
                            textAlign: "left"
                        }}>
                            <p className="cel-role" style={{ margin: 0, color: "#EF9F27", fontSize: "0.8rem", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "1px" }}>
                                {item.role}
                            </p>
                            <p className="cel-name" style={{ margin: "4px 0", fontSize: "1.15rem", fontWeight: "600", textShadow: "0px 2px 4px rgba(0,0,0,0.5)" }}>
                                {item.name}
                            </p>
                            <p className="cel-date" style={{ margin: 0, fontSize: "0.85rem", opacity: 0.8 }}>
                                {item.date}
                            </p>
                        </div>

                        {/* Hover overlay */}
                        <motion.div
                            className="cel-hover-overlay"
                            variants={{ hover: { opacity: 1 } }}
                            initial={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            style={{
                                position: "absolute",
                                top: 0, left: 0, width: "100%", height: "100%",
                                backgroundColor: "rgba(0,0,0,0.4)",
                                display: "flex", justifyContent: "center", alignItems: "center",
                                zIndex: 3
                            }}
                        >
                            <span style={{ color: "#fff", border: "1px solid #fff", padding: "8px 16px", borderRadius: "20px", fontWeight: "500" }}>
                                View Photo
                            </span>
                        </motion.div>
                    </motion.div>
                ))}
            </div>

            {/* Lightbox */}
            <AnimatePresence>
                {active !== null && (
                    <motion.div
                        className="lightbox"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActive(null)}
                        style={{
                            position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
                            backgroundColor: "rgba(0,0,0,0.9)", zIndex: 9999,
                            display: "flex", justifyContent: "center", alignItems: "center"
                        }}
                    >
                        <motion.div
                            className="lightbox-inner"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", width: "90%", maxWidth: "800px" }}
                        >
                            <img
                                src={CELEBRITY_VISITS[active].src}
                                alt={CELEBRITY_VISITS[active].name}
                                style={{
                                    maxWidth: "100%",
                                    maxHeight: "75vh",
                                    objectFit: "contain",
                                    borderRadius: "8px"
                                }}
                            />
                            <div className="lightbox-meta" style={{ textAlign: "center", marginTop: "15px", color: "#fff" }}>
                                <span className="cel-role" style={{ color: "#EF9F27", fontSize: "0.9rem", fontWeight: "bold", textTransform: "uppercase" }}>
                                    {CELEBRITY_VISITS[active].role}
                                </span>
                                <p style={{ margin: "4px 0 2px", fontWeight: 600, fontSize: "1.3rem" }}>
                                    {CELEBRITY_VISITS[active].name}
                                </p>
                                <p style={{ margin: 0, opacity: 0.6, fontSize: "0.9rem" }}>
                                    {CELEBRITY_VISITS[active].date}
                                </p>
                            </div>

                            {/* Controls */}
                            <button className="lightbox-prev" onClick={prev} style={{ position: "absolute", left: "-40px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#fff", cursor: "pointer" }}><ChevronLeft size={36} /></button>
                            <button className="lightbox-next" onClick={next} style={{ position: "absolute", right: "-40px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#fff", cursor: "pointer" }}><ChevronRight size={36} /></button>
                            <button className="lightbox-close" onClick={() => setActive(null)} style={{ position: "absolute", top: "-40px", right: "0", background: "none", border: "none", color: "#fff", cursor: "pointer" }}><X size={28} /></button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
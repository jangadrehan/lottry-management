import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Local images ko assets folder se import kar rahe hain
import img1 from "../assets/Brands/1.jpg";
import img2 from "../assets/Brands/2.jpg";
import img3 from "../assets/Brands/3.jpg";
import img4 from "../assets/Brands/4.jpg";
import img5 from "../assets/Brands/5.jpg";
import img6 from "../assets/Brands/6.jpg";
import img7 from "../assets/Brands/7.jpg";
import img8 from "../assets/Brands/8.jpg";
import img9 from "../assets/Brands/9.jpg";
import img10 from "../assets/Brands/10.jpg";
import img11 from "../assets/Brands/11.jpg";
import img12 from "../assets/Brands/12.jpg";

// Imported images ko array mein map kar diya
const BRAND_IMAGES = [
    { src: img1, alt: "Brand 1" },
    { src: img2, alt: "Brand 2" },
    { src: img3, alt: "Brand 3" },
    { src: img4, alt: "Brand 4" },
    { src: img5, alt: "Brand 5" },
    { src: img6, alt: "Brand 6" },
    { src: img7, alt: "Brand 7" },
    { src: img8, alt: "Brand 8" },
    { src: img9, alt: "Brand 9" },
    { src: img10, alt: "Brand 10" },
    { src: img11, alt: "Brand 11" },
    { src: img12, alt: "Brand 12" },
];

export default function Brands() {
    const [idx, setIdx] = useState(0);
    const [perPage, setPerPage] = useState(4);
    const [isHovered, setIsHovered] = useState(false);

    // Responsive Per Page Setup
    useEffect(() => {
        const updatePerPage = () => {
            if (window.innerWidth < 480) setPerPage(1); // Small mobile
            else if (window.innerWidth < 768) setPerPage(2); // Mobile
            else if (window.innerWidth < 1024) setPerPage(3); // Tablet
            else setPerPage(4); // Desktop
        };
        updatePerPage();
        window.addEventListener("resize", updatePerPage);
        return () => window.removeEventListener("resize", updatePerPage);
    }, []);

    const total = BRAND_IMAGES.length;

    // UseCallback for auto-slide dependency
    const next = useCallback(() => {
        setIdx((p) => (p + perPage) % total);
    }, [perPage, total]);

    const prev = () => {
        setIdx((p) => (p - perPage + total) % total);
    };

    // Auto-Slide Logic
    useEffect(() => {
        if (!isHovered) {
            const timer = setInterval(next, 3000); // 3 seconds per slide
            return () => clearInterval(timer);
        }
    }, [next, isHovered]);

    const visible = Array.from({ length: perPage }, (_, i) => BRAND_IMAGES[(idx + i) % total]);

    return (
        <section className="brands">
            <div className="brands-inner">
                <div className="section-header">
                    <span className="section-tag center">Our Partners</span>
                    <h2 className="section-title center">All Cuisines at One Place</h2>
                    <p className="section-body center">
                        Leading brands & restaurant chains with a multitude of cuisines and culinary experiences.
                    </p>
                </div>

                {/* Carousel Wrapper with Hover Pause */}
                <div
                    className="brands-carousel-wrapper"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <button className="carousel-btn prev-btn" onClick={prev} aria-label="Previous">
                        <ChevronLeft size={20} />
                    </button>

                    <div className="brands-track-container">
                        <AnimatePresence mode="wait">
                            <motion.div
                                className="brands-track"
                                key={idx}
                                initial={{ opacity: 0, x: 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -30 }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                                style={{ gridTemplateColumns: `repeat(${perPage}, 1fr)` }}
                            >
                                {visible.map((b, i) => (
                                    <div key={`${b.src}-${idx}-${i}`} className="brand-card">
                                        <img src={b.src} alt={b.alt} loading="lazy" />
                                    </div>
                                ))}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <button className="carousel-btn next-btn" onClick={next} aria-label="Next">
                        <ChevronRight size={20} />
                    </button>
                </div>

                <div className="dots">
                    {Array.from({ length: Math.ceil(total / perPage) }).map((_, i) => (
                        <button
                            key={i}
                            className={`dot ${Math.floor(idx / perPage) === i ? "dot--active" : ""}`}
                            onClick={() => setIdx(i * perPage)}
                            aria-label={`Go to page ${i + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
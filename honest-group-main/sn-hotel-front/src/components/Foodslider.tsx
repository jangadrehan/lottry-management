import { useEffect, useState, useRef, useCallback } from "react";

import img1 from "../assets/food slider/1.png";
import img2 from "../assets/food slider/2.png";
import img3 from "../assets/food slider/3.png";
import img4 from "../assets/food slider/4.png";
import img6 from "../assets/food slider/5.png";
import img7 from "../assets/food slider/6.png";
import img8 from "../assets/food slider/7.png";
import img9 from "../assets/food slider/8.png";
import img10 from "../assets/food slider/9.png";
import img11 from "../assets/food slider/10.png";
import img12 from "../assets/food slider/11.png";
import img13 from "../assets/food slider/12.png";

const slides = [
    img1, img2, img3, img4, img6, img7,
    img8, img9, img10, img11, img12, img13,
];

const AUTO_DELAY = 6000;

export default function FoodSlider() {
    const [active, setActive] = useState(0);
    const [visible, setVisible] = useState(false);
    const [animating, setAnimating] = useState(false);

    const sectionRef = useRef<HTMLElement>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    /* Entrance observer */
    useEffect(() => {
        const obs = new IntersectionObserver(
            ([e]) => { if (e.isIntersecting) setVisible(true); },
            { threshold: 0.08 }
        );
        if (sectionRef.current) obs.observe(sectionRef.current);
        return () => obs.disconnect();
    }, []);

    /* Go to specific slide (SMOOTH FIX) */
    const goTo = useCallback((idx: number) => {
        if (animating) return;
        setAnimating(true);
        
        // Wait 300ms until the image is faded out, THEN swap the image
        setTimeout(() => {
            setActive(((idx % slides.length) + slides.length) % slides.length);
        }, 300);

        // Animation finishes at 600ms
        setTimeout(() => setAnimating(false), 600);
    }, [animating]);

    /* Auto timer */
    const startTimer = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(
            () => goTo(active + 1), // Use goTo instead of direct setActive for smoothness
            AUTO_DELAY
        );
    }, [active, goTo]);

    useEffect(() => {
        startTimer();
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [startTimer]);

    /* Handle thumbnail clicks */
    const handleThumbClick = (idx: number) => {
        goTo(idx);
        startTimer();
    };

    // Calculate next 3 slides for the orbit thumbnails
    const next1 = (active + 1) % slides.length;
    const next2 = (active + 2) % slides.length;
    const next3 = (active + 3) % slides.length;

    return (
        <section
            ref={sectionRef}
            className={`fls-section ${visible ? "fls-visible" : ""}`}
        >
            <div className="fls-container">
                {/* LEFT — Text block */}
                <div className="fls-left-side">
                    <span className="fls-tag">Our Cuisine</span>

                    <h2 className="fls-title" style={{ fontFamily: "'Baloo 2', cursive" }}>
                        Tasty&nbsp;<span className="fls-heart" aria-hidden>♥</span>
                        <br />
                        Dishes
                    </h2>

                    <p className="fls-desc">
                        A journey through flavours —<br />
                        plated with love, served with pride.
                    </p>

                    <button className="btn btn-primary fls-btn">View Menu</button>
                </div>

                {/* RIGHT — Big Circular Slider */}
                <div className="fls-right-side">
                    <div className="fls-circle-bg">
                        {/* Decorative Rings */}
                        <div className="fls-ring fls-ring--outer" aria-hidden />
                        <div className="fls-ring fls-ring--inner" aria-hidden />

                        {/* Center Big Plate */}
                        <div className={`fls-main-plate ${animating ? "fls-plate--swap" : ""}`}>
                            <img
                                src={slides[active]}
                                alt={`Dish ${active + 1}`}
                                draggable={false}
                            />
                            <div className="fls-plate-shine" aria-hidden />
                        </div>

                        {/* Orbiting Thumbnails */}
                        <div 
                            className={`fls-orbit-thumb fls-thumb-1 ${animating ? "fls-thumb--swap" : ""}`} 
                            onClick={() => handleThumbClick(next1)}
                            aria-label="Next dish 1"
                        >
                            <img src={slides[next1]} alt="" draggable={false} />
                        </div>
                        <div 
                            className={`fls-orbit-thumb fls-thumb-2 ${animating ? "fls-thumb--swap" : ""}`} 
                            onClick={() => handleThumbClick(next2)}
                            aria-label="Next dish 2"
                        >
                            <img src={slides[next2]} alt="" draggable={false} />
                        </div>
                        <div 
                            className={`fls-orbit-thumb fls-thumb-3 ${animating ? "fls-thumb--swap" : ""}`} 
                            onClick={() => handleThumbClick(next3)}
                            aria-label="Next dish 3"
                        >
                            <img src={slides[next3]} alt="" draggable={false} />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
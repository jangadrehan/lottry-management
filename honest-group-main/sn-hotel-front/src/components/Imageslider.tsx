import React, { useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";

/* ─── Import all images from assets/Images ───────────────────────────────── */
import img0 from "../assets/Images/IMG-20260516-WA0000.jpg";
import img1 from "../assets/Images/IMG-20260516-WA0001.jpg";
import img2 from "../assets/Images/IMG-20260516-WA0002.jpg";
import img3 from "../assets/Images/IMG-20260516-WA0003.jpg";
import img4 from "../assets/Images/IMG-20260516-WA0004.jpg";
import img5 from "../assets/Images/IMG-20260516-WA0005.jpg";
import img6 from "../assets/Images/IMG-20260516-WA0006.jpg";
import img7 from "../assets/Images/IMG-20260516-WA0007.jpg";
import img8 from "../assets/Images/IMG-20260516-WA0008.jpg";
import img9 from "../assets/Images/IMG-20260516-WA0009.jpg";
import img10 from "../assets/Images/IMG-20260516-WA0010.jpg";
import img11 from "../assets/Images/IMG-20260516-WA0011.jpg";
import img12 from "../assets/Images/IMG-20260516-WA0012.jpg";
import img13 from "../assets/Images/IMG-20260516-WA0013.jpg";
import img14 from "../assets/Images/IMG-20260516-WA0014.jpg";
import img15 from "../assets/Images/IMG-20260516-WA0015.jpg";
import img16 from "../assets/Images/IMG-20260516-WA0016.jpg";
import img17 from "../assets/Images/IMG-20260516-WA0017.jpg";
import img18 from "../assets/Images/IMG-20260516-WA0018.jpg";
import img19 from "../assets/Images/IMG-20260516-WA0019.jpg";
import img20 from "../assets/Images/IMG-20260516-WA0020.jpg";
import img21 from "../assets/Images/IMG-20260516-WA0021.jpg";
import img22 from "../assets/Images/IMG-20260516-WA0022.jpg";
import img23 from "../assets/Images/IMG-20260516-WA0023.jpg";
import img24 from "../assets/Images/IMG-20260516-WA0024.jpg";
import img25 from "../assets/Images/IMG-20260516-WA0025.jpg";
import img26 from "../assets/Images/IMG-20260516-WA0026.jpg";
import img27 from "../assets/Images/IMG-20260516-WA0027.jpg";
import img28 from "../assets/Images/IMG-20260516-WA0028.jpg";
import img29 from "../assets/Images/IMG-20260516-WA0029.jpg";
import img30 from "../assets/Images/IMG-20260516-WA0030.jpg";
import img31 from "../assets/Images/IMG-20260516-WA0031.jpg";
import img32 from "../assets/Images/IMG-20260516-WA0032.jpg";
import img33 from "../assets/Images/IMG-20260516-WA0033.jpg";

const MAX_SLIDER_IMAGES = 12;

/* ─── Static image array using imported modules ──────────────────────────── */
const STATIC_IMAGES: string[] = [
    img0, img1, img2, img3, img4, img5, img6, img7,
    img8, img9, img10, img11, img12, img13, img14, img15,
    img16, img17, img18, img19, img20, img21, img22, img23,
    img24, img25, img26, img27, img28, img29, img30, img31,
    img32, img33,
];

/* ─── Image Fallback ─────────────────────────────────────────────────────── */
const ImageFallback: React.FC = () => (
    <div className="img-slider-image-fallback">
        <div className="img-slider-fallback-inner">
            <div className="img-slider-fallback-icon">🖼️</div>
            <div className="img-slider-fallback-title">Gallery Image</div>
            <div className="img-slider-fallback-text">Preview not available</div>
        </div>
    </div>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const shuffleArray = (arr: string[]): string[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

const buildTrackItems = (items: string[]): string[] => {
    if (items.length === 0) return [];
    const minItems = 8;
    let result = [...items];
    while (result.length < minItems) {
        result = [...result, ...items];
    }
    return [...result, ...result];
};

/* ─── Slide Image ────────────────────────────────────────────────────────── */
const SlideImage: React.FC<{ src: string; alt: string }> = React.memo(
    ({ src, alt }) => {
        const [hasError, setHasError] = useState(false);
        if (!src || hasError) return <ImageFallback />;
        return (
            <img
                src={src}
                alt={alt}
                loading="lazy"
                decoding="async"
                onError={() => setHasError(true)}
            />
        );
    }
);
SlideImage.displayName = "SlideImage";

/* ─── Main Component ─────────────────────────────────────────────────────── */
const ImageSlider: React.FC = () => {
    // const navigate = useNavigate();

    const images = useMemo(() => {
        const uniqueImages = Array.from(new Set(STATIC_IMAGES)) as string[];
        return shuffleArray(uniqueImages).slice(0, MAX_SLIDER_IMAGES);
    }, []);

    const { topRow, bottomRow } = useMemo(() => {
        const firstRow = images.filter((_, i) => i % 2 === 0);
        const secondRow = images.filter((_, i) => i % 2 !== 0);
        return {
            topRow: buildTrackItems(firstRow),
            bottomRow: buildTrackItems(secondRow.length ? secondRow : firstRow),
        };
    }, [images]);

    const topStatic = topRow.length <= 2;
    const bottomStatic = bottomRow.length <= 2;

    if (images.length === 0) {
        return (
            <section className="img-slider-section">
                <div className="section-header">
                    <span className="section-tag">Gallery</span>
                    <h2 className="section-title">A Visual Journey</h2>
                    <p className="section-body">
                        Explore our finest moments, from exquisite cuisine to star-studded evenings.
                    </p>
                </div>
            </section>
        );
    }

    return (
        <section className="img-slider-section">
            <div className="section-header">
                <span className="section-tag">Gallery</span>
                <h2 className="section-title">A Visual Journey</h2>
            </div>

            <div className="img-slider-wrapper">
                {/* Top row — scrolls left */}
                <div
                    className={[
                        "img-slider-track",
                        "img-slider-track-left",
                        topStatic ? "img-slider-track-static" : "",
                    ]
                        .filter(Boolean)
                        .join(" ")}
                >
                    {topRow.map((img, i) => (
                        <div className="img-slider-slide" key={`top-${img}-${i}`}>
                            <SlideImage src={img} alt={`SN Highway gallery ${i + 1}`} />
                            <div className="img-slider-preview">
                                <span>Preview</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom row — scrolls right */}
                <div
                    className={[
                        "img-slider-track",
                        "img-slider-track-right",
                        bottomStatic ? "img-slider-track-static" : "",
                    ]
                        .filter(Boolean)
                        .join(" ")}
                >
                    {bottomRow.map((img, i) => (
                        <div className="img-slider-slide" key={`bottom-${img}-${i}`}>
                            <SlideImage src={img} alt={`SN Highway gallery ${i + 1}`} />
                            <div className="img-slider-preview">
                                <span>Preview</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* <button
                className="btn btn-primary img-slider-view-more"
                onClick={() => navigate("/gallery")}
                type="button"
            >
                VIEW MORE
            </button> */}
        </section>
    );
};

export default ImageSlider;
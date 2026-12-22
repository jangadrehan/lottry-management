import { useRef, useEffect, useState } from "react";
import TopBar from "../components/Topbar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

interface MainLayoutProps {
    children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    const footerRef = useRef<HTMLElement>(null); // ✅ correct type
    const [footerHeight, setFooterHeight] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const updateLayout = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            if (!mobile && footerRef.current) {
                setFooterHeight(footerRef.current.offsetHeight);
            } else {
                setFooterHeight(0);
            }
        };

        updateLayout();
        setTimeout(updateLayout, 500);
        window.addEventListener("resize", updateLayout);
        return () => window.removeEventListener("resize", updateLayout);
    }, []);

    return (
        <div className="app-wrapper">
            <div
                className="content-layer"
                style={{ marginBottom: isMobile ? "0px" : `${footerHeight}px` }}
            >
                <TopBar />
                <Navbar />
                <main>{children}</main>
            </div>
            <Footer setRef={footerRef} /> {/* ✅ passes correct ref */}
        </div>
    );
}
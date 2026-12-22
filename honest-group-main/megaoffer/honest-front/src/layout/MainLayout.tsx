import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

interface MainLayoutProps {
    children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    return (
        <div className="app-wrapper">
            <div className="content-layer">
                <Navbar />
                <main>{children}</main>
            </div>
            <Footer />
        </div>
    );
}
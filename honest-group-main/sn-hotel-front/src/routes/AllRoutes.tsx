import { Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/Mainlayout";
import HomePage from "../pages/HomePage";
import AboutPage from "../pages/AboutUs/About"; // ✅ Your new About page here
import FacilitiesPage from "../pages/Facilities/Facilities"; // ✅ Your new Facilities page here
import ContactPage from "../pages/Contact/Contact"; // ✅ Your new Contact page here
import MenuPage from "../pages/Menus/Menu"; // ✅ Your new Menu page here
// ─── Theme-matching placeholder pages ───────────────────────────────────────
const PlaceholderPage = ({ title }: { title: string }) => (
    <div
        style={{
            minHeight: "60vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "4rem 2rem",
            background: "#faf9f7",
            color: "#1a1a2e",
            textAlign: "center",
        }}
    >
        <h1
            style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: "2.5rem",
                fontWeight: 700,
                marginBottom: "1rem",
                color: "#1a1a2e",
            }}
        >
            {title}
        </h1>
        <div
            style={{
                width: "60px",
                height: "3px",
                background: "#c5a059",
                borderRadius: "2px",
                marginBottom: "1.5rem",
            }}
        />
        <p style={{ fontSize: "1.1rem", color: "#6b6560", maxWidth: "500px", lineHeight: 1.7 }}>
            We are working hard to bring you something amazing. Stay tuned!
        </p>
    </div>
);

// const MenuPage = () => <PlaceholderPage title="Our Menu" />;
// const FacilitiesPage = () => <PlaceholderPage title="Facilities" />;
// const ContactPage = () => <PlaceholderPage title="Contact Us" />;
const LoginPage = () => <PlaceholderPage title="Login" />;
const OrderPage = () => <PlaceholderPage title="Order Now" />;
const NotFoundPage = () => <PlaceholderPage title="404 — Page Not Found" />;
// ────────────────────────────────────────────────────────────────────────────

export default function AllRoutes() {
    return (
        <Routes>
            <Route
                path="/"
                element={
                    <MainLayout>
                        <HomePage />
                    </MainLayout>
                }
            />
            <Route
                path="/about"
                element={
                    <MainLayout>
                        <AboutPage />
                    </MainLayout>
                }
            />
            <Route
                path="/menu"
                element={
                    <MainLayout>
                        <MenuPage />
                    </MainLayout>
                }
            />
            <Route
                path="/facilities"
                element={
                    <MainLayout>
                        <FacilitiesPage />
                    </MainLayout>
                }
            />
            <Route
                path="/contact"
                element={
                    <MainLayout>
                        <ContactPage />
                    </MainLayout>
                }
            />
            <Route
                path="/login"
                element={
                    <MainLayout>
                        <LoginPage />
                    </MainLayout>
                }
            />
            <Route
                path="/order"
                element={
                    <MainLayout>
                        <OrderPage />
                    </MainLayout>
                }
            />
            <Route
                path="*"
                element={
                    <MainLayout>
                        <NotFoundPage />
                    </MainLayout>
                }
            />
        </Routes>
    );
}
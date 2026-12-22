import React, { useEffect, useState } from "react";

const MaintenancePage: React.FC = () => {
    const [dots, setDots] = useState(".");

    useEffect(() => {
        const interval = setInterval(() => {
            setDots((prev) => (prev.length >= 3 ? "." : prev + "."));
        }, 600);
        return () => clearInterval(interval);
    }, []);

    return (
        <div style={styles.wrapper}>
            <style>{`
        @keyframes spin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulse-ring {
          0%   { transform: scale(0.8); opacity: 0.6; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .maint-card { animation: fadeUp 0.6s ease both; }
        .maint-card:nth-child(2) { animation-delay: 0.1s; }
        .maint-card:nth-child(3) { animation-delay: 0.2s; }
      `}</style>

            {/* Background grid pattern */}
            <div style={styles.gridBg} />

            <div style={styles.container}>
                {/* Gear icon with pulse */}
                <div style={styles.iconWrapper} className="maint-card">
                    <div style={styles.pulseRing} />
                    <div style={styles.iconCircle}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" opacity="0.15" fill="#334155" />
                            <path d="M12 8v4l3 3" />
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6V4M12 20v-2M6 12H4M20 12h-2M7.05 7.05 5.636 5.636M18.364 18.364l-1.414-1.414M7.05 16.95l-1.414 1.414M18.364 5.636l-1.414 1.414" />
                        </svg>
                    </div>
                </div>

                {/* Main text */}
                <div style={styles.textBlock} className="maint-card">
                    <h1 style={styles.heading}>Under Maintenance</h1>
                    <p style={styles.subheading}>
                        We're making improvements to serve you better{dots}
                    </p>
                </div>

                {/* Info cards */}
                <div style={styles.cardsRow} className="maint-card">
                    <div style={styles.infoCard}>
                        <div style={styles.infoIcon}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                        </div>
                        <div>
                            <p style={styles.infoLabel}>Status</p>
                            <p style={styles.infoValue}>Scheduled maintenance</p>
                        </div>
                    </div>

                    <div style={styles.infoCard}>
                        <div style={styles.infoIcon}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                        </div>
                        <div>
                            <p style={styles.infoLabel}>Expected</p>
                            <p style={styles.infoValue}>Back shortly</p>
                        </div>
                    </div>
                </div>

                {/* Progress bar */}
                <div style={styles.progressWrapper} className="maint-card">
                    <div style={styles.progressBar}>
                        <div style={styles.progressFill} />
                    </div>
                    <p style={styles.progressText}>System update in progress</p>
                </div>

                {/* Footer */}
                <p style={styles.footer} className="maint-card">
                    We apologize for the inconvenience. Please check back soon.
                </p>
            </div>
        </div>
    );
};

const styles: Record<string, React.CSSProperties> = {
    wrapper: {
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #f0ede8 0%, #e8e3db 50%, #f7f5f0 100%)",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        position: "relative",
        overflow: "hidden",
    },
    gridBg: {
        position: "absolute",
        inset: 0,
        backgroundImage:
            "linear-gradient(rgba(71,85,105,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(71,85,105,0.06) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        pointerEvents: "none",
    },
    container: {
        position: "relative",
        zIndex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "28px",
        padding: "48px 24px",
        maxWidth: "480px",
        width: "100%",
        textAlign: "center",
    },
    iconWrapper: {
        position: "relative",
        width: "96px",
        height: "96px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    pulseRing: {
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        border: "2px solid rgba(71,85,105,0.3)",
        animation: "pulse-ring 2s ease-out infinite",
    },
    iconCircle: {
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        background: "#ffffff",
        border: "1.5px solid #e2ddd6",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 20px rgba(51,65,85,0.1)",
    },
    textBlock: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    },
    heading: {
        fontSize: "36px",
        fontWeight: 700,
        color: "#1e293b",
        margin: 0,
        letterSpacing: "-0.5px",
        lineHeight: 1.1,
    },
    subheading: {
        fontSize: "16px",
        color: "#64748b",
        margin: 0,
        lineHeight: 1.6,
        minWidth: "280px",
    },
    cardsRow: {
        display: "flex",
        gap: "14px",
        flexWrap: "wrap",
        justifyContent: "center",
        width: "100%",
    },
    infoCard: {
        flex: "1 1 160px",
        background: "#ffffff",
        border: "1px solid #e8e3db",
        borderRadius: "12px",
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        textAlign: "left",
        boxShadow: "0 1px 6px rgba(51,65,85,0.06)",
    },
    infoIcon: {
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        background: "#f7f5f0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    infoLabel: {
        fontSize: "11px",
        fontWeight: 600,
        textTransform: "uppercase" as const,
        letterSpacing: "0.06em",
        color: "#94a3b8",
        margin: "0 0 2px",
    },
    infoValue: {
        fontSize: "13px",
        fontWeight: 500,
        color: "#334155",
        margin: 0,
    },
    progressWrapper: {
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        alignItems: "center",
    },
    progressBar: {
        width: "100%",
        height: "4px",
        background: "#e2ddd6",
        borderRadius: "4px",
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        width: "65%",
        background: "linear-gradient(90deg, #475569, #94a3b8)",
        borderRadius: "4px",
        animation: "none",
    },
    progressText: {
        fontSize: "12px",
        color: "#94a3b8",
        margin: 0,
    },
    footer: {
        fontSize: "13px",
        color: "#94a3b8",
        margin: 0,
        lineHeight: 1.6,
    },
};

export default MaintenancePage;
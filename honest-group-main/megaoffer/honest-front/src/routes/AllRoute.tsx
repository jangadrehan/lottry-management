import { Routes, Route, useNavigate } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import SchemesPage from '../pages/SchemesPage';
import ResultsPage from '../pages/ResultsPage';
// import LoginPage from '../pages/LoginPage';
import ContactPage from '../pages/ContactPage';
import WinnersPage from '../pages/WinnersPage';
import MemberDetailsPage from '../pages/MemberDetailsPage';
import AgentPage from '../pages/AgentPage'; // <-- Added AgentPage Import Boss

export default function AppRoutes() {
    const navigate = useNavigate();

    const handleNavigate = (page: string, params?: Record<string, unknown>) => {
        if (params) {
            const query = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
                query.append(key, String(value));
            });
            navigate(`${page}?${query.toString()}`);
        } else {
            navigate(page);
        }
    };

    return (
        <Routes>
            <Route path="/" element={<HomePage onNavigate={handleNavigate} />} />
            <Route path="/schemes" element={<SchemesPage onNavigate={handleNavigate} />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/winners" element={<WinnersPage />} />
            <Route path="/member-info" element={<ResultsPage />} />
            <Route path="/member-details" element={<MemberDetailsPage />} />
            {/* <Route path="/login" element={<LoginPage />} /> */}
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/agent" element={<AgentPage />} /> {/* <-- Added Agent Route */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

// ─── Full Donut 404 Page ──────────────────────────────────────────────────────
function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="not-found-page">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap');

                .not-found-page {
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    background: #ffffff;
                    font-family: 'Nunito', system-ui, sans-serif;
                    padding: 2rem;
                    text-align: center;
                    box-sizing: border-box;
                }

                .error-row {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.25rem;
                    margin-bottom: 2.5rem;
                    position: relative;
                }

                .big-4 {
                    font-size: 14rem;
                    font-weight: 800;
                    color: #a8e6cf;
                    line-height: 0.85;
                    letter-spacing: -0.04em;
                    text-shadow:
                        1px 1px 0 #8dd7b5,
                        2px 2px 0 #8dd7b5,
                        3px 3px 0 #8dd7b5,
                        4px 4px 0 #8dd7b5,
                        5px 5px 0 #8dd7b5,
                        6px 6px 0 #7bc8a4;
                    user-select: none;
                    position: relative;
                    z-index: 1;
                }

                .donut-wrapper {
                    position: relative;
                    width: 200px;
                    height: 200px;
                    flex-shrink: 0;
                    z-index: 2;
                    margin: 0 -10px;
                }

                .donut-body {
                    position: absolute;
                    inset: 0;
                    border-radius: 50%;
                    background: #f8c3c3;
                    box-shadow: inset 0 -6px 15px rgba(0,0,0,0.06);
                    overflow: visible;
                }

                .icing-layer {
                    position: absolute;
                    top: 5px;
                    left: 5px;
                    right: 5px;
                    height: 72%;
                    border-radius: 50% 50% 45% 45% / 60% 60% 40% 40%;
                    background: #5d4037;
                    z-index: 2;
                }

                .icing-drip {
                    position: absolute;
                    background: #5d4037;
                    border-radius: 0 0 12px 12px;
                    z-index: 2;
                }

                .drip-1 { 
                    top: 65%; 
                    left: 18%; 
                    width: 18px; 
                    height: 35px; 
                    border-radius: 0 0 50% 50%;
                }
                .drip-2 { 
                    top: 68%; 
                    left: 38%; 
                    width: 14px; 
                    height: 28px; 
                    border-radius: 0 0 50% 50%;
                }
                .drip-3 { 
                    top: 66%; 
                    left: 55%; 
                    width: 16px; 
                    height: 32px; 
                    border-radius: 0 0 50% 50%;
                }
                .drip-4 { 
                    top: 64%; 
                    right: 15%; 
                    width: 20px; 
                    height: 38px; 
                    border-radius: 0 0 50% 50%;
                }

                .hole {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -45%);
                    width: 65px;
                    height: 65px;
                    border-radius: 50%;
                    background: #ffffff;
                    z-index: 3;
                    box-shadow: inset 0 2px 4px rgba(0,0,0,0.04);
                }

                .bite {
                    position: absolute;
                    top: -8px;
                    right: -6px;
                    width: 70px;
                    height: 70px;
                    border-radius: 50%;
                    background: #ffffff;
                    z-index: 5;
                }

                .bite::before {
                    content: '';
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: #ffffff;
                }

                .bite::after {
                    content: '';
                    position: absolute;
                    top: 45px;
                    right: 8px;
                    width: 35px;
                    height: 35px;
                    border-radius: 50%;
                    background: #ffffff;
                }

                .crumb {
                    position: absolute;
                    border-radius: 50%;
                    z-index: 6;
                }

                .crumb-1 { top: -5px; right: -35px; width: 7px; height: 7px; background: #5d4037; }
                .crumb-2 { top: 10px; right: -45px; width: 5px; height: 5px; background: #f8c3c3; }
                .crumb-3 { top: -15px; right: -20px; width: 6px; height: 6px; background: #ffffff; }
                .crumb-4 { top: 25px; right: -40px; width: 4px; height: 4px; background: #5d4037; }
                .crumb-5 { top: 0px; right: -55px; width: 5px; height: 5px; background: #f8c3c3; }

                .sprinkle {
                    position: absolute;
                    width: 12px;
                    height: 5px;
                    border-radius: 3px;
                    z-index: 4;
                }

                .sp-1 { top: 20%; left: 25%; background: #b2dfdb; transform: rotate(35deg); }
                .sp-2 { top: 15%; left: 50%; background: #ffffff; transform: rotate(-10deg); }
                .sp-3 { top: 22%; right: 25%; background: #f8bbd0; transform: rotate(45deg); }
                .sp-4 { top: 35%; left: 18%; background: #ffffff; transform: rotate(5deg); }
                .sp-5 { top: 32%; left: 45%; background: #f8bbd0; transform: rotate(-30deg); }
                .sp-6 { top: 38%; right: 22%; background: #b2dfdb; transform: rotate(60deg); }
                .sp-7 { top: 28%; left: 70%; background: #ffffff; transform: rotate(20deg); }
                .sp-8 { top: 45%; left: 30%; background: #f8bbd0; transform: rotate(-45deg); }

                .face {
                    position: absolute;
                    bottom: 22%;
                    left: 50%;
                    transform: translateX(-50%);
                    z-index: 4;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 5px;
                }

                .eyes {
                    display: flex;
                    gap: 20px;
                }

                .eye {
                    width: 8px;
                    height: 8px;
                    background: #2d2d2d;
                    border-radius: 50%;
                }

                .mouth {
                    width: 12px;
                    height: 4px;
                    border-bottom: 2.5px solid #2d2d2d;
                    border-radius: 0 0 50% 50%;
                }

                .cheeks {
                    position: absolute;
                    bottom: 18%;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 90px;
                    display: flex;
                    justify-content: space-between;
                    z-index: 4;
                }

                .cheek {
                    width: 12px;
                    height: 8px;
                    background: rgba(255, 130, 130, 0.3);
                    border-radius: 50%;
                }

                .title {
                    font-size: 2.4rem;
                    font-weight: 700;
                    color: #2d2d2d;
                    margin: 0 0 0.8rem 0;
                }

                .subtitle {
                    font-size: 1.1rem;
                    color: #a8a8a8;
                    max-width: 500px;
                    line-height: 1.6;
                    margin: 0 0 2.5rem 0;
                }

                .btn-home {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    padding: 18px 40px;
                    border-radius: 50px;
                    border: none;
                    background: #ffccbc;
                    color: #ffffff;
                    font-size: 1.15rem;
                    font-weight: 700;
                    cursor: pointer;
                    font-family: inherit;
                    box-shadow:
                        0 5px 0 #e6b8a8,
                        0 8px 25px rgba(255, 204, 188, 0.35);
                    transition: all 0.15s ease;
                }

                .btn-home:hover {
                    transform: translateY(-2px);
                    box-shadow:
                        0 7px 0 #e6b8a8,
                        0 12px 30px rgba(255, 204, 188, 0.45);
                }

                .btn-home:active {
                    transform: translateY(5px);
                    box-shadow:
                        0 0 0 #e6b8a8,
                        0 3px 10px rgba(255, 204, 188, 0.25);
                }

                @media (max-width: 640px) {
                    .big-4 { font-size: 8rem; }
                    .donut-wrapper { width: 130px; height: 130px; margin: 0 -5px; }
                    .hole { width: 42px; height: 42px; }
                    .bite { width: 45px; height: 45px; top: -5px; right: -3px; }
                    .bite::before { width: 32px; height: 32px; top: 12px; right: 12px; }
                    .bite::after { width: 22px; height: 22px; top: 28px; right: 5px; }
                    .icing-drip { height: 20px !important; }
                    .title { font-size: 1.7rem; }
                    .subtitle { font-size: 0.95rem; }
                    .btn-home { padding: 15px 30px; font-size: 1rem; }
                }
            `}</style>

            <div className="error-row">
                <span className="big-4">4</span>

                <div className="donut-wrapper">
                    <div className="donut-body">
                        <div className="icing-layer">
                            <div className="icing-drip drip-1" />
                            <div className="icing-drip drip-2" />
                            <div className="icing-drip drip-3" />
                            <div className="icing-drip drip-4" />

                            <div className="sprinkle sp-1" />
                            <div className="sprinkle sp-2" />
                            <div className="sprinkle sp-3" />
                            <div className="sprinkle sp-4" />
                            <div className="sprinkle sp-5" />
                            <div className="sprinkle sp-6" />
                            <div className="sprinkle sp-7" />
                            <div className="sprinkle sp-8" />
                        </div>

                        <div className="hole" />
                        <div className="bite" />

                        <div className="crumb crumb-1" />
                        <div className="crumb crumb-2" />
                        <div className="crumb crumb-3" />
                        <div className="crumb crumb-4" />
                        <div className="crumb crumb-5" />

                        <div className="cheeks">
                            <div className="cheek" />
                            <div className="cheek" />
                        </div>

                        <div className="face">
                            <div className="eyes">
                                <div className="eye" />
                                <div className="eye" />
                            </div>
                            <div className="mouth" />
                        </div>
                    </div>
                </div>

                <span className="big-4">4</span>
            </div>

            <h1 className="title">Oopsie! Something's missing...</h1>
            <p className="subtitle">
                It seems like we donut find what you searched. The page you were looking
                for doesn't exist, isn't available or was loading incorrectly.
            </p>

            <button className="btn-home" onClick={() => navigate('/')}>
                Back To Home <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>›</span>
            </button>
        </div>
    );
}
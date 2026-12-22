import { useState } from 'react';
import { useLang } from '../hooks/useLang';
// Fix 1: Import the default 'api' instance directly from your api_helper
import api from '../service/api_helper'; 

const Icon = {
    send: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
    ),
    success: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    ),
    alert: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    info: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
    ),
};

export default function AgentPage() {
    const { t, lang } = useLang();
    const [name, setName] = useState('');
    const [gam, setGam] = useState('');
    const [taluka, setTaluka] = useState('');
    const [district, setDistrict] = useState('');
    const [mobile, setMobile] = useState('');

    const [message, setMessage] = useState('');
    const [msgType, setMsgType] = useState<'info' | 'error' | 'success'>('info');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!name.trim()) {
            setMessage(lang === 'gu' ? 'નામ જરૂરી છે' : 'Name is required');
            setMsgType('error');
            return;
        }
        if (!mobile || mobile.length < 10) {
            setMessage(lang === 'gu' ? 'સાચો મોબાઇલ નંબર દાખલ કરો' : 'Invalid mobile number');
            setMsgType('error');
            return;
        }
        if (!gam.trim() || !taluka.trim() || !district.trim()) {
            setMessage(lang === 'gu' ? 'બધી વિગતો ભરો' : 'Please fill all location details');
            setMsgType('error');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const payload = { name, mobile, gam, taluka, district };
            
            // Fix 2: Removed the extra /api from the URL
            await api.post('/agent-requests', payload);

            setMsgType('success');
            setMessage(lang === 'gu' ? 'તમારી અરજી સફળતાપૂર્વક મોકલાઈ ગઈ છે!' : 'Your application has been sent successfully!');
            
            // Clear the form fields after successful submission
            setName('');
            setGam('');
            setTaluka('');
            setDistrict('');
            setMobile('');
        } catch (err: any) {
            setMsgType('error');
            setMessage(err.response?.data?.message || err?.message || (lang === 'gu' ? 'કોઈ ભૂલ થઈ છે' : 'Something went wrong'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="agent-page">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700&family=Playfair+Display:ital,wght@1,600&display=swap');

        .agent-page {
          min-height: 100vh;
          padding: clamp(80px, 12vh, 120px) 0 clamp(40px, 8vh, 80px);
          background: var(--bg-page);
          color: var(--text-primary);
          font-family: var(--ff-body);
          transition: background-color 0.3s ease, color 0.3s ease;
        }

        .agent-page .container {
          max-width: 760px;
          margin: 0 auto;
          padding: 0 clamp(16px, 4vw, 32px);
        }

        .agent-page .card-wrapper {
          position: relative;
          background: var(--card-bg);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1.5px solid var(--border-gold);
          border-radius: var(--radius-lg);
          padding: clamp(28px, 5vw, 44px);
          box-shadow: var(--shadow-sm), inset 0 0 0 1px var(--glass-border);
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          overflow: visible;
        }

        .agent-page .card-wrapper:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl), inset 0 0 0 1px var(--glass-border);
          border-color: rgba(var(--gold-rgb), 0.5);
        }

        .agent-page .card-wrapper .glow-layer {
          position: absolute;
          inset: 0;
          border-radius: var(--radius-lg);
          pointer-events: none;
          z-index: 0;
          background: radial-gradient(130px circle at var(--mx, 50%) var(--my, 50%), rgba(var(--gold-rgb), 0.12) 0%, transparent 70%);
          opacity: var(--glow-opacity, 0);
          transition: opacity 0.3s ease;
        }

        .agent-page .card-wrapper > *:not(.glow-layer) {
          position: relative;
          z-index: 1;
        }

        .agent-page .header {
          text-align: center;
          margin-bottom: clamp(24px, 4vw, 32px);
        }

        .agent-page .header .tag-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 16px;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-gold);
          border-radius: var(--radius-pill);
          font-size: 11px;
          font-weight: 700;
          color: var(--gold);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 14px;
          box-shadow: var(--shadow-sm);
        }

        .agent-page .header .tag-badge .pulse {
          width: 7px;
          height: 7px;
          background: var(--green);
          border-radius: 50%;
          flex-shrink: 0;
          animation: pulseAnim 2s ease-in-out infinite;
        }

        @keyframes pulseAnim {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .agent-page .header .divider {
          width: 40px;
          height: 3px;
          background: var(--gold);
          border-radius: 2px;
          margin: 0 auto 16px;
        }

        .agent-page .header h1 {
          font-family: var(--ff-display);
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 6px;
          line-height: 1.2;
        }

        .agent-page .form-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }

        .agent-page .form-content .field-full { grid-column: 1 / -1; }
        .agent-page .form-content .btn-row   { grid-column: 1 / -1; }

        .agent-page .field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .agent-page .field label {
          font-size: clamp(0.75rem, 1.8vw, 0.85rem);
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 2px;
        }

        .agent-page input {
          width: 100%;
          padding: clamp(12px, 2.5vw, 14px) clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          background: var(--input-bg);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          border: 1px solid var(--border-gold);
          color: var(--text-primary);
          font-size: clamp(0.9rem, 2vw, 1rem);
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
          appearance: none;
          -webkit-appearance: none;
        }

        .agent-page input:focus {
          border-color: var(--gold);
          background: var(--bg-surface);
          box-shadow: 0 0 0 3px rgba(var(--gold-rgb), 0.08);
        }

        .agent-page input::placeholder { color: var(--text-muted); }

        .agent-page .btn-primary {
          width: 100%;
          padding: clamp(14px, 3vw, 16px);
          border-radius: var(--radius-md);
          border: none;
          background: linear-gradient(135deg, var(--gold), #8a6a2a);
          color: #fff;
          font-size: clamp(0.95rem, 2.2vw, 1.05rem);
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 20px rgba(var(--gold-rgb), 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
        }

        .agent-page .btn-primary svg { width: 18px; height: 18px; }

        .agent-page .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(var(--gold-rgb), 0.35);
        }

        .agent-page .btn-primary:active:not(:disabled) { transform: translateY(0); }
        .agent-page .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

        .agent-page .btn-primary .spinner {
          width: 18px; height: 18px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .agent-page .msg-box {
          margin-top: clamp(16px, 3vw, 20px);
          padding: clamp(14px, 3vw, 16px) clamp(16px, 3vw, 20px);
          border-radius: var(--radius-md);
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: clamp(0.85rem, 2vw, 0.95rem);
          line-height: 1.5;
          animation: msgIn 0.3s ease;
        }

        @keyframes msgIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .agent-page .msg-box svg { width: 20px; height: 20px; flex-shrink: 0; margin-top: 1px; }
        .agent-page .msg-box.error   { background: rgba(255,71,87,0.08); border: 1px solid rgba(255,71,87,0.2); color: #e74c3c; }
        .agent-page .msg-box.success { background: rgba(46,213,115,0.08); border: 1px solid rgba(46,213,115,0.2); color: var(--green); }
        .agent-page .msg-box.info    { background: var(--gold-pale); border: 1px solid var(--border-gold); color: var(--gold); }

        @media (max-width: 600px) {
          .agent-page .form-content { grid-template-columns: 1fr; }
        }
      `}</style>

            <div className="container">
                <div
                    className="card-wrapper"
                    onMouseMove={(e) => {
                        const card = e.currentTarget;
                        const rect = card.getBoundingClientRect();
                        card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
                        card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
                        card.style.setProperty('--glow-opacity', '1');
                    }}
                    onMouseLeave={(e) => e.currentTarget.style.setProperty('--glow-opacity', '0')}
                >
                    <div className="glow-layer" />

                    <div className="header">
                        <div className="tag-badge">
                            <span className="pulse" />
                            {lang === 'gu' ? 'નવા એજન્ટ' : 'New Agent'}
                        </div>
                        <div className="divider" />
                        <h1>{lang === 'gu' ? 'એજન્ટ તરીકે જોડાઓ' : 'Become an Agent'}</h1>
                    </div>

                    <div className="form-content">
                        <div className="field field-full">
                            <label>{lang === 'gu' ? 'નામ' : 'Name'}</label>
                            <input
                                type="text"
                                placeholder={lang === 'gu' ? 'તમારું પૂરું નામ' : 'Enter your full name'}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>

                        <div className="field">
                            <label>{lang === 'gu' ? 'મોબાઇલ નંબર' : 'Mobile Number'}</label>
                            <input
                                type="tel"
                                inputMode="numeric"
                                placeholder="10 digit mobile"
                                value={mobile}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, '');
                                    if (val.length <= 10) setMobile(val);
                                }}
                                maxLength={10}
                            />
                        </div>

                        <div className="field">
                            <label>{lang === 'gu' ? 'ગામ' : 'Village'}</label>
                            <input
                                type="text"
                                placeholder={lang === 'gu' ? 'ગામનું નામ' : 'Enter village name'}
                                value={gam}
                                onChange={(e) => setGam(e.target.value)}
                            />
                        </div>

                        <div className="field">
                            <label>{lang === 'gu' ? 'તાલુકો' : 'Taluka'}</label>
                            <input
                                type="text"
                                placeholder={lang === 'gu' ? 'તાલુકો' : 'Enter taluka'}
                                value={taluka}
                                onChange={(e) => setTaluka(e.target.value)}
                            />
                        </div>

                        <div className="field">
                            <label>{lang === 'gu' ? 'જિલ્લો' : 'District'}</label>
                            <input
                                type="text"
                                placeholder={lang === 'gu' ? 'જિલ્લો' : 'Enter district'}
                                value={district}
                                onChange={(e) => setDistrict(e.target.value)}
                            />
                        </div>

                        <div className="btn-row">
                            <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="spinner" />
                                        {lang === 'gu' ? 'મોકલાઈ રહ્યું છે...' : 'Sending...'}
                                    </>
                                ) : (
                                    <>
                                        {Icon.send}
                                        {lang === 'gu' ? 'અરજી કરો' : 'Apply Now'}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {message && (
                        <div className={`msg-box ${msgType}`}>
                            {msgType === 'error' && Icon.alert}
                            {msgType === 'success' && Icon.success}
                            {msgType === 'info' && Icon.info}
                            <span>{message}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
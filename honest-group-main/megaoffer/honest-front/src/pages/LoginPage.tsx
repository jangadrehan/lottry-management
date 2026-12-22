import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../hooks/useLang';
import { useAuth } from '../context/AuthContext';
import api from '../service/api_helper';
import '../scss/Pages.scss';

type Mode = 'login' | 'register';

export default function LoginPage() {
  const { t, lang } = useLang();
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('login');

  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [loginStep, setLoginStep] = useState<1 | 2>(1);

  // Register states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regOtp, setRegOtp] = useState('');
  const [regStep, setRegStep] = useState<1 | 2>(1);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState<'success' | 'error'>('error');

  const showMsg = (text: string, type: 'success' | 'error' = 'error') => {
    setMessage(text);
    setMsgType(type);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setMessage('');
    setLoginStep(1);
    setRegStep(1);
  };

  // ── LOGIN: Step 1 — OTP bhejo ──
  const handleLoginSendOtp = async () => {
    if (!loginEmail) { showMsg('Please enter your email'); return; }
    setLoading(true); setMessage('');
    try {
      const check = await api.post('/check-email', { email: loginEmail });
      if (check.data.is_new_user) {
        showMsg('No account found. Please register first.');
        return;
      }
      const res = await api.post('/send-otp', { email: loginEmail });
      showMsg(res.data.message, 'success');
      setLoginStep(2);
    } catch (e: any) {
      showMsg(e.response?.data?.message || 'Error sending OTP');
    } finally { setLoading(false); }
  };

  // ── LOGIN: Step 2 — OTP verify ──
  const handleLoginVerify = async () => {
    if (!loginOtp) { showMsg('Please enter OTP'); return; }
    setLoading(true); setMessage('');
    try {
      await api.post('/verify-otp', { email: loginEmail, otp: loginOtp });
      const meRes = await api.get('/me');
      setUser(meRes.data.user);
      showMsg('Logged in successfully!', 'success');
      setTimeout(() => navigate('/'), 800);
    } catch (e: any) {
      showMsg(e.response?.data?.message || 'Invalid or expired OTP');
    } finally { setLoading(false); }
  };

  // ── REGISTER: Step 1 — Info save + OTP bhejo ──
  const handleRegisterSubmit = async () => {
    if (!regName.trim()) { showMsg('Please enter your full name'); return; }
    if (!regEmail) { showMsg('Please enter your email'); return; }
    if (!regPassword || regPassword.length < 6) { showMsg('Password must be at least 6 characters'); return; }
    setLoading(true); setMessage('');
    try {
      const check = await api.post('/check-email', { email: regEmail });
      if (!check.data.is_new_user) {
        showMsg('Account already exists. Please login.');
        return;
      }
      await api.post('/register-info', { email: regEmail, name: regName, password: regPassword });
      const res = await api.post('/send-otp', { email: regEmail, name: regName });
      showMsg(res.data.message, 'success');
      setRegStep(2);
    } catch (e: any) {
      showMsg(e.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  // ── REGISTER: Step 2 — OTP verify ──
  const handleRegisterVerify = async () => {
    if (!regOtp) { showMsg('Please enter OTP'); return; }
    setLoading(true); setMessage('');
    try {
      await api.post('/verify-otp', { email: regEmail, otp: regOtp });
      const meRes = await api.get('/me');
      setUser(meRes.data.user);
      showMsg('Account created successfully!', 'success');
      setTimeout(() => navigate('/'), 800);
    } catch (e: any) {
      showMsg(e.response?.data?.message || 'Invalid or expired OTP');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Logo */}
        <div className="login-logo">
          <div className="logo-circle">ઓ</div>
        </div>

        {/* ── Tabs: Login | Register ── */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            {t('loginTitle')}
          </button>
          <button
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Register
          </button>
        </div>

        {/* Message */}
        {message && (
          <p style={{
            color: msgType === 'success' ? '#4caf50' : '#ff4d4d',
            textAlign: 'center',
            marginBottom: '10px',
            fontSize: '14px'
          }}>
            {message}
          </p>
        )}

        {/* ══ LOGIN MODE ══ */}
        {mode === 'login' && (
          <>
            {loginStep === 1 && (
              <>
                <div className="form-group">
                  <label>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleLoginSendOtp()}
                    autoFocus
                  />
                </div>
                <button className="login-btn" onClick={handleLoginSendOtp} disabled={loading}>
                  {loading ? 'Sending...' : 'Get OTP'}
                </button>
                <p style={{ textAlign: 'center', marginTop: '14px', color: '#aaa', fontSize: '13px' }}>
                  No account?{' '}
                  <span
                    style={{ color: '#f5a623', cursor: 'pointer', fontWeight: 600 }}
                    onClick={() => switchMode('register')}
                  >
                    Register here
                  </span>
                </p>
              </>
            )}

            {loginStep === 2 && (
              <>
                <p style={{ textAlign: 'center', color: '#aaa', fontSize: '13px', marginBottom: '16px' }}>
                  OTP sent to <strong style={{ color: '#f5a623' }}>{loginEmail}</strong>
                </p>
                <div className="form-group">
                  <label>ENTER OTP</label>
                  <input
                    type="text"
                    placeholder="6-digit OTP"
                    value={loginOtp}
                    onChange={e => setLoginOtp(e.target.value.replace(/\D/g, ''))}
                    maxLength={6}
                    onKeyDown={e => e.key === 'Enter' && handleLoginVerify()}
                    autoFocus
                    style={{ letterSpacing: '6px', fontSize: '20px', textAlign: 'center' }}
                  />
                </div>
                <button className="login-btn" onClick={handleLoginVerify} disabled={loading}>
                  {loading ? 'Verifying...' : 'Login Securely'}
                </button>
                <p
                  style={{ textAlign: 'center', marginTop: '12px', color: '#f5a623', cursor: 'pointer', fontSize: '14px' }}
                  onClick={() => { setLoginStep(1); setMessage(''); setLoginOtp(''); }}
                >
                  ← Change Email
                </p>
              </>
            )}
          </>
        )}

        {/* ══ REGISTER MODE ══ */}
        {mode === 'register' && (
          <>
            {regStep === 1 && (
              <>
                <div className="form-group">
                  <label>FULL NAME</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>PASSWORD</label>
                  <input
                    type="password"
                    placeholder="Create a password (min 6 chars)"
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleRegisterSubmit()}
                  />
                </div>
                <button className="login-btn" onClick={handleRegisterSubmit} disabled={loading}>
                  {loading ? 'Please wait...' : 'Register & Get OTP'}
                </button>
                <p style={{ textAlign: 'center', marginTop: '14px', color: '#aaa', fontSize: '13px' }}>
                  Already have account?{' '}
                  <span
                    style={{ color: '#f5a623', cursor: 'pointer', fontWeight: 600 }}
                    onClick={() => switchMode('login')}
                  >
                    Login here
                  </span>
                </p>
              </>
            )}

            {regStep === 2 && (
              <>
                <p style={{ textAlign: 'center', color: '#aaa', fontSize: '13px', marginBottom: '16px' }}>
                  OTP sent to <strong style={{ color: '#f5a623' }}>{regEmail}</strong>
                </p>
                <div className="form-group">
                  <label>ENTER OTP</label>
                  <input
                    type="text"
                    placeholder="6-digit OTP"
                    value={regOtp}
                    onChange={e => setRegOtp(e.target.value.replace(/\D/g, ''))}
                    maxLength={6}
                    onKeyDown={e => e.key === 'Enter' && handleRegisterVerify()}
                    autoFocus
                    style={{ letterSpacing: '6px', fontSize: '20px', textAlign: 'center' }}
                  />
                </div>
                <button className="login-btn" onClick={handleRegisterVerify} disabled={loading}>
                  {loading ? 'Verifying...' : 'Create Account'}
                </button>
                <p
                  style={{ textAlign: 'center', marginTop: '12px', color: '#f5a623', cursor: 'pointer', fontSize: '14px' }}
                  onClick={() => { setRegStep(1); setMessage(''); setRegOtp(''); }}
                >
                  ← Back
                </p>
              </>
            )}
          </>
        )}

      </div>
    </div>
  );
}
// import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import API from '../api';

// export default function Login() {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);
//     try {
//       const { data } = await API.post('/auth/login', { email, password });
//       localStorage.setItem('token', data.token);
//       localStorage.setItem('user', JSON.stringify(data.user));

//       // Role ke hisaab se dashboard par bhejein
//       if (data.user.role === 'superadmin') navigate('/super-admin');
//       else if (data.user.role === 'admin') navigate('/admin');
//       else if (data.user.role === 'voter') navigate('/voter');
//     } catch (err) {
//       setError(err.response?.data?.message || 'Login failed!');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="login-wrapper">
//       <div className="login-card">
//         <h2 style={{ textAlign: 'center', marginBottom: '8px', color: '#1e3a8a' }}>
//           🗳️ College Digital Election
//         </h2>
//         <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '22px', fontSize: '0.9rem' }}>
//           Authorized Voter, Admin & Super Admin Portal
//         </p>

//         {error && <div className="alert alert-error">{error}</div>}

//         <form onSubmit={handleLogin}>
//           <div className="form-group">
//             <label>Registered Email ID</label>
//             <input
//               type="email"
//               placeholder="Enter your registered email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           <div className="form-group">
//             <label>Password</label>
//             <input
//               type="password"
//               placeholder="Enter password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//           </div>

//           <button type="submit" className="btn" disabled={loading}>
//             {loading ? 'Logging in...' : 'Secure Login'}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }


import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'superadmin') navigate('/super-admin');
      else if (data.user.role === 'admin') navigate('/admin');
      else navigate('/voter');
    } catch (err) {
      setError(err.response?.data?.message || 'Login fail ho gaya!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split-wrapper">
      {/* LEFT SIDE: ON-GROUND ELECTION PHOTO & CIVIC BRANDING */}
      <div className="login-visual-side">
        <div>
          <span
            style={{
              background: 'rgba(249, 115, 22, 0.2)',
              color: '#fdba74',
              border: '1px solid rgba(249, 115, 22, 0.4)',
              padding: '6px 14px',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: '700',
              letterSpacing: '0.6px'
            }}
          >
            🇮🇳 DIGITAL CAMPUS DEMOCRACY • 2026
          </span>

          <h1 style={{ fontSize: '2.4rem', fontWeight: '800', marginTop: '20px', lineHeight: '1.2' }}>
            Transparent, Secure &amp; Paperless College Elections
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', marginTop: '14px', lineHeight: '1.65', maxWidth: '500px' }}>
            Empowering every student voice with Gmail OTP authentication, Face authentication, encrypted ballot locking, and real-time election analytics.
          </p>
        </div>

        {/* Highlight Feature Pills */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', maxWidth: '520px' }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.12)' }}>
            <h4 style={{ color: '#38bdf8', fontSize: '0.95rem', marginBottom: '4px' }}>🔐 2-Step Security Authentication</h4>
            <p style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>Every ballot is verified via registered student email before lock.</p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(8px)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.12)' }}>
            <h4 style={{ color: '#6ee7b7', fontSize: '0.95rem', marginBottom: '4px' }}>🕵️ 100% Ballot Secrecy</h4>
            <p style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>Zero linkage between voter identity and chosen candidate.</p>
          </div>
        </div>

        <p style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
          🏛️ Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV) • Official Election Cell
        </p>
      </div>

      {/* RIGHT SIDE: CLEAN LOGIN CARD */}
      <div className="login-form-side">
        <div className="login-card">
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                background: 'linear-gradient(135deg, #f97316, #1d4ed8)',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                color: 'white',
                margin: '0 auto 12px',
                boxShadow: '0 8px 20px rgba(29, 78, 216, 0.3)'
              }}
            >
              🗳️
            </div>
            <h2 style={{ color: '#0f172a', fontSize: '1.45rem', fontWeight: '800' }}>College Digital Election</h2>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginTop: '4px' }}>
              Authorized Voter, Admin &amp; Super Admin Portal
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Registered Email ID</label>
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Authenticating...' : 'Secure Login →'}
            </button>
          </form>

          <div
            style={{
              marginTop: '20px',
              paddingTop: '14px',
              borderTop: '1px solid #e2e8f0',
              textAlign: 'center',
              fontSize: '0.78rem',
              color: '#64748b'
            }}
          >
            Protected by Digital Election Commission &amp; Role-Based Access Control
          </div>
        </div>
      </div>
    </div>
  );
}
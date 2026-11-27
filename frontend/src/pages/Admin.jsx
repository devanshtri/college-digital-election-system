// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { io } from 'socket.io-client';
// import API from '../api';
// import FaceScanner from '../components/FaceScanner';

// export default function Admin() {
//   const [isFaceVerified, setIsFaceVerified] = useState(false);
//   const [formData, setFormData] = useState({ name: '', email: '', mobile: '', password: '', faceDescriptor: [] });
//   const [showPassword, setShowPassword] = useState(false);
//   const [otpModalOpen, setOtpModalOpen] = useState(false);
//   const [otp, setOtp] = useState('');
//   const [msg, setMsg] = useState({ type: '', text: '' });
//   const [lastCreatedVoter, setLastCreatedVoter] = useState(null);
//   const [myVoters, setMyVoters] = useState([]);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [copied, setCopied] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const user = JSON.parse(localStorage.getItem('user') || '{}');

//   const fetchMyVoters = async () => {
//     try {
//       const { data } = await API.get('/admin/my-voters');
//       setMyVoters(data);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   useEffect(() => {
//     if (user.role !== 'admin') {
//       navigate('/');
//       return;
//     }
//     fetchMyVoters();

//     const socket = io('http://localhost:5000');
//     socket.on('voteUpdated', () => {
//       fetchMyVoters();
//     });

//     return () => socket.disconnect();
//   }, []);

//   // Admin Login Face Verification Gate
//   const handleVerifyAdminFace = async (liveDescriptor) => {
//     setMsg({ type: '', text: '' });
//     try {
//       const { data } = await API.post('/auth/verify-face', {
//         userId: user.id || user._id,
//         liveDescriptor
//       });
//       if (data.verified) {
//         setIsFaceVerified(true);
//         setMsg({ type: 'success', text: data.message });
//       }
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'Admin face verification failed!' });
//     }
//   };

//   const handleMobileChange = (value) => {
//     const onlyDigits = value.replace(/\D/g, '').slice(0, 10);
//     setFormData((prev) => ({ ...prev, mobile: onlyDigits }));
//   };

//   const generatePassword = () => {
//     const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#';
//     let pass = 'Vote@';
//     for (let i = 0; i < 6; i++) {
//       pass += chars.charAt(Math.floor(Math.random() * chars.length));
//     }
//     setFormData((prev) => ({ ...prev, password: pass }));
//     setShowPassword(true);
//   };

//   const getPasswordStrength = (pwd) => {
//     if (!pwd) return { label: '', color: '#e2e8f0', width: '0%' };
//     if (pwd.length < 6) return { label: 'Weak (Min 6 chars)', color: '#ef4444', width: '33%' };
//     if (pwd.length < 9 || !/[0-9]/.test(pwd)) return { label: 'Medium', color: '#f59e0b', width: '66%' };
//     return { label: 'Strong & Secure', color: '#10b981', width: '100%' };
//   };

//   // Step 1 of Voter Registration: Send OTP to Admin's Gmail
//   const handleInitiateVoterRegister = async (e) => {
//     e.preventDefault();
//     setMsg({ type: '', text: '' });

//     if (formData.faceDescriptor.length === 0) {
//       setMsg({ type: 'error', text: '⚠️ Pehle webcam se voter ka Face Scan capture karein!' });
//       return;
//     }

//     setLoading(true);
//     try {
//       const { data } = await API.post('/admin/send-registration-otp', {
//         ...formData,
//         targetRole: 'voter'
//       });
//       setOtpModalOpen(true);
//       setMsg({ type: 'success', text: data.message });
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'OTP bhejne mein error aaya!' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Step 2 of Voter Registration: Verify OTP & Save Voter
//   const handleConfirmVoterWithOtp = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const { data } = await API.post('/admin/register-voter', {
//         ...formData,
//         otp
//       });
//       setMsg({ type: 'success', text: data.message });

//       setLastCreatedVoter({
//         name: formData.name,
//         email: formData.email,
//         mobile: formData.mobile,
//         password: formData.password
//       });

//       setCopied(false);
//       setOtpModalOpen(false);
//       setOtp('');
//       setFormData({ name: '', email: '', mobile: '', password: '', faceDescriptor: [] });
//       fetchMyVoters();
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'OTP verification failed!' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCopyCredentials = () => {
//     if (!lastCreatedVoter) return;
//     const text = `🗳️ College Digital Election Login Details:\nName: ${lastCreatedVoter.name}\nEmail: ${lastCreatedVoter.email}\nPassword: ${lastCreatedVoter.password}\nPortal: http://localhost:5173`;
//     navigator.clipboard.writeText(text);
//     setCopied(true);
//     setTimeout(() => setCopied(false), 2500);
//   };

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate('/');
//   };

//   const strength = getPasswordStrength(formData.password);
//   const filteredVoters = myVoters.filter(
//     (v) =>
//       v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       v.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       v.mobile.includes(searchQuery)
//   );

//   return (
//     <div>
//       <div className="navbar">
//         <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
//           <h2>🛡️ Election Officer Desk</h2>
//           <span
//             style={{
//               background: 'rgba(56, 189, 248, 0.15)',
//               color: '#38bdf8',
//               border: '1px solid rgba(56, 189, 248, 0.3)',
//               padding: '4px 10px',
//               borderRadius: '999px',
//               fontSize: '0.75rem',
//               fontWeight: '700'
//             }}
//           >
//             AUTHORIZED ADMIN
//           </span>
//         </div>
//         <button className="logout-btn" onClick={handleLogout}>Logout</button>
//       </div>

//       <div className="container">
//         {msg.text && (
//           <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
//             {msg.text}
//           </div>
//         )}

//         {/* MANDATORY ADMIN FACE BIOMETRIC GATE BEFORE ACCESSING OFFICER DESK */}
//         {!isFaceVerified ? (
//           <div className="card" style={{ maxWidth: '520px', margin: '30px auto', textAlign: 'center', borderTop: '4px solid #f97316' }}>
//             <div
//               style={{
//                 width: '56px',
//                 height: '56px',
//                 background: '#eff6ff',
//                 color: '#1d4ed8',
//                 borderRadius: '14px',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 fontSize: '1.6rem',
//                 margin: '0 auto 12px',
//                 border: '1.5px solid #bfdbfe'
//               }}
//             >
//               🧬
//             </div>
//             <h2 style={{ color: '#0f172a', marginBottom: '6px' }}>Admin Biometric Authentication</h2>
//             <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
//               Hello Officer <strong>{user.name}</strong>! Please verify your live face scan to open the Election Officer Desk.
//             </p>
//             <FaceScanner buttonLabel="🔍 Verify Officer Face & Enter" onCapture={handleVerifyAdminFace} />
//           </div>
//         ) : (
//           <>
//             <div
//               className="card"
//               style={{
//                 background: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
//                 color: 'white',
//                 border: 'none',
//                 display: 'flex',
//                 justifyContent: 'space-between',
//                 alignItems: 'center',
//                 flexWrap: 'wrap',
//                 gap: '16px'
//               }}
//             >
//               <div>
//                 <p style={{ color: '#38bdf8', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
//                   BIOMETRIC VERIFIED • VOTER ENROLLMENT PORTAL
//                 </p>
//                 <h2 style={{ fontSize: '1.45rem', marginTop: '4px' }}>Welcome, {user.name}</h2>
//                 <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: '4px' }}>
//                   Capture student face biometric and authorize enrollment via your Gmail OTP.
//                 </p>
//               </div>

//               <div style={{ display: 'flex', gap: '12px' }}>
//                 <div
//                   style={{
//                     background: 'rgba(255, 255, 255, 0.08)',
//                     padding: '14px 20px',
//                     borderRadius: '12px',
//                     border: '1px solid rgba(255, 255, 255, 0.12)',
//                     textAlign: 'center'
//                   }}
//                 >
//                   <h3 style={{ fontSize: '1.8rem', color: '#38bdf8', marginBottom: '2px' }}>{myVoters.length}</h3>
//                   <p style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Total Enrolled By You</p>
//                 </div>

//                 <div
//                   style={{
//                     background: 'rgba(16, 185, 129, 0.14)',
//                     padding: '14px 20px',
//                     borderRadius: '12px',
//                     border: '1px solid rgba(16, 185, 129, 0.3)',
//                     textAlign: 'center'
//                   }}
//                 >
//                   <h3 style={{ fontSize: '1.8rem', color: '#6ee7b7', marginBottom: '2px' }}>
//                     {myVoters.filter((v) => v.hasVoted).length}
//                   </h3>
//                   <p style={{ fontSize: '0.78rem', color: '#a7f3d0' }}>Votes Completed</p>
//                 </div>
//               </div>
//             </div>

//             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '24px', alignItems: 'start', marginBottom: '24px' }}>
//               <div className="card" style={{ marginBottom: 0 }}>
//                 <h3 style={{ marginBottom: '6px', color: '#0f172a' }}>🧑‍🎓 Enroll New Voter (Face + Admin OTP)</h3>
//                 <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '20px' }}>
//                   Upon submitting, a verification OTP will be sent to your Gmail (<strong>{user.email}</strong>) .
//                 </p>

//                 <form autoComplete="off" onSubmit={handleInitiateVoterRegister}>
//                   <div className="form-group">
//                     <label>Student Full Name</label>
//                     <input
//                       type="text"
//                       name="adm_voter_name"
//                       placeholder="e.g., Ananya Sharma"
//                       required
//                       value={formData.name}
//                       onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                     />
//                   </div>

//                   <div className="form-group">
//                     <label>Official Email ID (For Login &amp; Gmail OTP)</label>
//                     <input
//                       type="email"
//                       name="adm_voter_email"
//                       autoComplete="off"
//                       placeholder="student@gmail.com"
//                       required
//                       value={formData.email}
//                       onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                     />
//                   </div>

//                   <div className="form-group">
//                     <label>Mobile Number</label>
//                     <input
//                       type="text"
//                       name="adm_voter_mobile"
//                       placeholder="10-digit mobile number"
//                       required
//                       value={formData.mobile}
//                       onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
//                     />
//                   </div>

//                   <div className="form-group">
//                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
//                       <label style={{ marginBottom: 0 }}>Temporary Login Password</label>
//                       <button
//                         type="button"
//                         onClick={generatePassword}
//                         style={{
//                           background: '#eff6ff',
//                           color: '#1d4ed8',
//                           border: '1px solid #bfdbfe',
//                           padding: '4px 10px',
//                           borderRadius: '6px',
//                           fontSize: '0.78rem',
//                           fontWeight: '700',
//                           cursor: 'pointer'
//                         }}
//                       >
//                         🎲 Auto-Generate
//                       </button>
//                     </div>

//                     <div style={{ position: 'relative' }}>
//                       <input
//                         type={showPassword ? 'text' : 'password'}
//                         name="adm_voter_pass"
//                         autoComplete="new-password"
//                         placeholder="Create strong password"
//                         required
//                         value={formData.password}
//                         onChange={(e) => setFormData({ ...formData, password: e.target.value })}
//                         style={{ paddingRight: '65px' }}
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         style={{
//                           position: 'absolute',
//                           right: '10px',
//                           top: '50%',
//                           transform: 'translateY(-50%)',
//                           background: 'transparent',
//                           border: 'none',
//                           color: '#64748b',
//                           fontSize: '0.8rem',
//                           fontWeight: '600',
//                           cursor: 'pointer'
//                         }}
//                       >
//                         {showPassword ? 'Hide' : 'Show'}
//                       </button>
//                     </div>

//                     {formData.password && (
//                       <div style={{ marginTop: '8px' }}>
//                         <div style={{ height: '5px', width: '100%', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
//                           <div style={{ height: '100%', width: strength.width, background: strength.color, transition: 'all 0.3s' }}></div>
//                         </div>
//                         <span style={{ fontSize: '0.75rem', fontWeight: '600', color: strength.color }}>
//                           {strength.label}
//                         </span>
//                       </div>
//                     )}
//                   </div>

//                   <div className="form-group">
//                     <label>Voter Biometric Face Capture (Mandatory)</label>
//                     <FaceScanner
//                       buttonLabel="📸 Capture Voter Face"
//                       onCapture={(descriptor) => setFormData((prev) => ({ ...prev, faceDescriptor: descriptor }))}
//                     />
//                     {formData.faceDescriptor.length > 0 && (
//                       <p style={{ color: '#047857', fontSize: '0.82rem', fontWeight: '700', marginTop: '6px' }}>
//                         ✔ 128-Point Biometric Face Data Ready!
//                       </p>
//                     )}
//                   </div>

//                   <button type="submit" className="btn" disabled={loading}>
//                     {loading ? 'Sending Approval OTP...' : '📧 Send OTP & Verify Registration'}
//                   </button>
//                 </form>
//               </div>

//               <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
//                 {lastCreatedVoter && (
//                   <div
//                     className="card"
//                     style={{
//                       marginBottom: 0,
//                       border: '2px solid #10b981',
//                       background: 'linear-gradient(180deg, #ecfdf5 0%, #ffffff 100%)'
//                     }}
//                   >
//                     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
//                       <span style={{ background: '#10b981', color: 'white', padding: '3px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '700' }}>
//                         🎟️ NEW VOTER PASS GENERATED
//                       </span>
//                       <button
//                         type="button"
//                         onClick={handleCopyCredentials}
//                         style={{
//                           background: copied ? '#047857' : '#0f172a',
//                           color: 'white',
//                           border: 'none',
//                           padding: '6px 12px',
//                           borderRadius: '8px',
//                           fontSize: '0.8rem',
//                           fontWeight: '600',
//                           cursor: 'pointer'
//                         }}
//                       >
//                         {copied ? '✔ Copied!' : '📋 Copy Credentials'}
//                       </button>
//                     </div>

//                     <div style={{ background: 'white', padding: '14px', borderRadius: '10px', border: '1px solid #a7f3d0', fontSize: '0.88rem', lineHeight: '1.7' }}>
//                       <p><strong>Student:</strong> {lastCreatedVoter.name}</p>
//                       <p><strong>Login Email:</strong> {lastCreatedVoter.email}</p>
//                       <p><strong>Password:</strong> <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{lastCreatedVoter.password}</code></p>
//                       <p style={{ color: '#047857', fontWeight: '600' }}>✔ Face Biometric + Officer OTP Verified</p>
//                     </div>
//                   </div>
//                 )}

//                 <div className="card" style={{ marginBottom: 0 }}>
//                   <h4 style={{ color: '#1e3a8a', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
//                     🔐 Multi-Layer Security Protocol
//                   </h4>
//                   <ul style={{ listStyle: 'none', fontSize: '0.87rem', color: '#475569', lineHeight: '1.85' }}>
//                     <li>🧬 <strong>Officer Biometric Lock:</strong> Admin login ke baad live chehra match hona zaroori hai.</li>
//                     <li>📧 <strong>Officer OTP Authorization:</strong> Har naye voter registration se pehle aapke Gmail par OTP verification hota hai.</li>
//                     <li>🔒 <strong>Confidentiality:</strong> Live vote tally &amp; election controls sirf <strong>Super Admin</strong> ke paas hain.</li>
//                   </ul>
//                 </div>
//               </div>
//             </div>

//             <div className="card">
//               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
//                 <div>
//                   <h3>📋 Voters Registered By Your Admin ID ({myVoters.length})</h3>
//                   <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
//                     Sirf wahi students dikh rahe hain jinhe aapne (<strong>{user.email}</strong>) verify karke register kiya hai.
//                   </p>
//                 </div>
//                 <input
//                   type="text"
//                   placeholder="🔍 Search by name, email, mobile..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   style={{ padding: '10px 14px', borderRadius: '8px', border: '1.5px solid #cbd5e1', minWidth: '250px' }}
//                 />
//               </div>

//               <div style={{ overflowX: 'auto' }}>
//                 <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem' }}>
//                   <thead>
//                     <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
//                       <th style={{ padding: '12px' }}>#</th>
//                       <th style={{ padding: '12px' }}>Student Name</th>
//                       <th style={{ padding: '12px' }}>Email ID</th>
//                       <th style={{ padding: '12px' }}>Mobile</th>
//                       <th style={{ padding: '12px' }}>Password</th>
//                       <th style={{ padding: '12px' }}>Voting Status</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {filteredVoters.length === 0 ? (
//                       <tr>
//                         <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
//                           Aapki Admin ID se abhi tak koi voter register nahi hua hai.
//                         </td>
//                       </tr>
//                     ) : (
//                       filteredVoters.map((v, idx) => (
//                         <tr key={v._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
//                           <td style={{ padding: '12px', color: '#64748b' }}>{idx + 1}</td>
//                           <td style={{ padding: '12px', fontWeight: '600', color: '#0f172a' }}>{v.name}</td>
//                           <td style={{ padding: '12px' }}>{v.email}</td>
//                           <td style={{ padding: '12px' }}>{v.mobile}</td>
//                           <td style={{ padding: '12px' }}>
//                             <code style={{ background: '#f1f5f9', color: '#1e3a8a', padding: '4px 8px', borderRadius: '6px', fontWeight: '700', fontSize: '0.84rem' }}>
//                               {v.plainPassword || '••••••••'}
//                             </code>
//                           </td>
//                           <td style={{ padding: '12px' }}>
//                             {v.hasVoted ? (
//                               <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '700' }}>
//                                 🔒 Voted
//                               </span>
//                             ) : (
//                               <span style={{ background: '#fef9c3', color: '#a16207', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '700' }}>
//                                 ⏳ Pending
//                               </span>
//                             )}
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </div>
//           </>
//         )}

//         {/* OTP CONFIRMATION MODAL FOR VOTER ENROLLMENT */}
//         {otpModalOpen && (
//           <div className="modal-overlay">
//             <div className="modal-box">
//               <h3 style={{ marginBottom: '10px' }}>📧 Admin Registration Approval OTP</h3>
//               <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '14px' }}>
//                 Voter <strong>{formData.name}</strong> ({formData.email}) ka final registration confirm karne ke liye apne Gmail par aaya 6-digit OTP enter karein.
//               </p>

//               <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', borderLeft: '4px solid #2563eb', color: '#1e3a8a' }}>
//                 📩 OTP aapke Admin Gmail (<strong>{user.email}</strong>) par bheja gaya hai.
//               </div>

//               <form onSubmit={handleConfirmVoterWithOtp}>
//                 <div className="form-group">
//                   <label>Enter 6-Digit Approval OTP</label>
//                   <input
//                     type="text"
//                     maxLength="6"
//                     placeholder="Enter 6-digit OTP"
//                     value={otp}
//                     onChange={(e) => setOtp(e.target.value)}
//                     required
//                   />
//                 </div>
//                 <div style={{ display: 'flex', gap: '10px' }}>
//                   <button type="submit" className="btn btn-success" disabled={loading}>
//                     {loading ? 'Verifying...' : 'Confirm & Register Voter'}
//                   </button>
//                   <button
//                     type="button"
//                     className="btn"
//                     style={{ background: '#64748b' }}
//                     onClick={() => { setOtpModalOpen(false); setOtp(''); }}
//                   >
//                     Cancel
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import API from '../api';
import FaceScanner from '../components/FaceScanner';

export default function Admin() {
  const [isFaceVerified, setIsFaceVerified] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', mobile: '', password: '', faceDescriptor: [] });
  const [showPassword, setShowPassword] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otp, setOtp] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [lastCreatedVoter, setLastCreatedVoter] = useState(null);
  const [myVoters, setMyVoters] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchMyVoters = async () => {
    try {
      const { data } = await API.get('/admin/my-voters');
      setMyVoters(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchMyVoters();

    // const socket = io('http://localhost:5000');
    const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
    const socket = io(SOCKET_URL);
    socket.on('voteUpdated', () => {
      fetchMyVoters();
    });

    return () => socket.disconnect();
  }, []);

  // Admin Login Face Verification Gate
  const handleVerifyAdminFace = async (liveDescriptor) => {
    setMsg({ type: '', text: '' });
    try {
      const { data } = await API.post('/auth/verify-face', {
        userId: user.id || user._id,
        liveDescriptor
      });
      if (data.verified) {
        setIsFaceVerified(true);
        setMsg({ type: 'success', text: data.message });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Admin face verification fail ho gayi!' });
    }
  };

  // Strict 10-digit numeric handler
  const handleMobileChange = (value) => {
    const onlyDigits = value.replace(/\D/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, mobile: onlyDigits }));
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#';
    let pass = 'Vote@';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData((prev) => ({ ...prev, password: pass }));
    setShowPassword(true);
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: '', color: '#e2e8f0', width: '0%' };
    if (pwd.length < 6) return { label: 'Weak (Min 6 chars)', color: '#ef4444', width: '33%' };
    if (pwd.length < 9 || !/[0-9]/.test(pwd)) return { label: 'Medium', color: '#f59e0b', width: '66%' };
    return { label: 'Strong & Secure', color: '#10b981', width: '100%' };
  };

  // Step 1 of Voter Registration: Send OTP to Admin's Gmail
  const handleInitiateVoterRegister = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (formData.mobile.length !== 10) {
      setMsg({ type: 'error', text: '⚠️ Mobile number exactly 10 digits ka hona zaroori hai!' });
      return;
    }

    if (formData.faceDescriptor.length === 0) {
      setMsg({ type: 'error', text: '⚠️ Pehle webcam se voter ka Face Scan capture karein!' });
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/admin/send-registration-otp', {
        ...formData,
        targetRole: 'voter'
      });
      setOtpModalOpen(true);
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'OTP bhejne mein error aaya!' });
    } finally {
      setLoading(false);
    }
  };

  // Step 2 of Voter Registration: Verify OTP & Save Voter
  const handleConfirmVoterWithOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/admin/register-voter', {
        ...formData,
        otp
      });
      setMsg({ type: 'success', text: data.message });

      setLastCreatedVoter({
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        password: formData.password
      });

      setCopied(false);
      setOtpModalOpen(false);
      setOtp('');
      setFormData({ name: '', email: '', mobile: '', password: '', faceDescriptor: [] });
      fetchMyVoters();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'OTP verification failed!' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!lastCreatedVoter) return;
    const text = `🗳️ College Digital Election Login Details:\nName: ${lastCreatedVoter.name}\nEmail: ${lastCreatedVoter.email}\nPassword: ${lastCreatedVoter.password}\nPortal: http://localhost:5173`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const strength = getPasswordStrength(formData.password);
  const filteredVoters = myVoters.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.mobile.includes(searchQuery)
  );

  return (
    <div>
      <div className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h2>🛡️ Election Officer Desk</h2>
          <span
            style={{
              background: 'rgba(99, 102, 241, 0.14)',
              color: '#4f46e5',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              padding: '4px 10px',
              borderRadius: '999px',
              fontSize: '0.75rem',
              fontWeight: '700'
            }}
          >
            AUTHORIZED ADMIN
          </span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      <div className="container">
        {msg.text && (
          <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {msg.text}
          </div>
        )}

        {/* MANDATORY ADMIN FACE BIOMETRIC GATE BEFORE ACCESSING OFFICER DESK */}
        {!isFaceVerified ? (
          <div className="card" style={{ maxWidth: '520px', margin: '30px auto', textAlign: 'center' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                background: 'linear-gradient(135deg, #e0e7ff, #fae8ff)',
                color: '#4f46e5',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                margin: '0 auto 12px',
                border: '1.5px solid #ddd6fe'
              }}
            >
              🧬
            </div>
            <h2 style={{ color: '#0f172a', marginBottom: '6px' }}>Admin Biometric Authentication</h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
              Namaste Officer <strong>{user.name}</strong>! Election Officer Desk open karne ke liye apna live face scan verify karein.
            </p>
            <FaceScanner buttonLabel="🔍 Verify Officer Face & Enter" onCapture={handleVerifyAdminFace} />
          </div>
        ) : (
          <>
            <div
              className="card"
              style={{
                background: 'linear-gradient(135deg, #1e1b4b, #3730a3)',
                color: 'white',
                border: 'none',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px'
              }}
            >
              <div>
                <p style={{ color: '#a5b4fc', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                  BIOMETRIC VERIFIED • VOTER ENROLLMENT PORTAL
                </p>
                <h2 style={{ fontSize: '1.45rem', marginTop: '4px' }}>Welcome, {user.name}</h2>
                <p style={{ color: '#e0e7ff', fontSize: '0.9rem', marginTop: '4px' }}>
                  Capture student face biometric and authorize enrollment via your Gmail OTP.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <div
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    padding: '14px 20px',
                    borderRadius: '14px',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    textAlign: 'center'
                  }}
                >
                  <h3 style={{ fontSize: '1.8rem', color: '#38bdf8', marginBottom: '2px' }}>{myVoters.length}</h3>
                  <p style={{ fontSize: '0.78rem', color: '#e0e7ff' }}>Total Enrolled By You</p>
                </div>

                <div
                  style={{
                    background: 'rgba(16, 185, 129, 0.18)',
                    padding: '14px 20px',
                    borderRadius: '14px',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    textAlign: 'center'
                  }}
                >
                  <h3 style={{ fontSize: '1.8rem', color: '#6ee7b7', marginBottom: '2px' }}>
                    {myVoters.filter((v) => v.hasVoted).length}
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: '#a7f3d0' }}>Votes Completed</p>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: '24px', alignItems: 'start', marginBottom: '24px' }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <h3 style={{ marginBottom: '6px', color: '#0f172a' }}>🧑‍🎓 Enroll New Voter (Face + Admin OTP)</h3>
                <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '20px' }}>
                  Submit karne par aapke Gmail (<strong>{user.email}</strong>) par verification OTP jayega.
                </p>

                <form autoComplete="off" onSubmit={handleInitiateVoterRegister}>
                  <div className="form-group">
                    <label>Student Full Name</label>
                    <input
                      type="text"
                      name="adm_voter_name"
                      placeholder="e.g., Ananya Sharma"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Official Email ID (For Login &amp; Gmail OTP)</label>
                    <input
                      type="email"
                      name="adm_voter_email"
                      autoComplete="off"
                      placeholder="student@gmail.com"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Mobile Number (10 Digits Only)</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength="10"
                      pattern="\d{10}"
                      name="adm_voter_mobile"
                      placeholder="Enter 10-digit mobile number"
                      required
                      value={formData.mobile}
                      onChange={(e) => handleMobileChange(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
                      <label style={{ marginBottom: 0 }}>Temporary Login Password</label>
                      <button
                        type="button"
                        onClick={generatePassword}
                        style={{
                          background: '#eef2ff',
                          color: '#4f46e5',
                          border: '1px solid #c7d2fe',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        🎲 Auto-Generate
                      </button>
                    </div>

                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="adm_voter_pass"
                        autoComplete="new-password"
                        placeholder="Create strong password"
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        style={{ paddingRight: '65px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'transparent',
                          border: 'none',
                          color: '#64748b',
                          fontSize: '0.8rem',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>

                    {formData.password && (
                      <div style={{ marginTop: '8px' }}>
                        <div style={{ height: '5px', width: '100%', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: strength.width, background: strength.color, transition: 'all 0.3s' }}></div>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '600', color: strength.color }}>
                          {strength.label}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Voter Biometric Face Capture (Mandatory)</label>
                    <FaceScanner
                      buttonLabel="📸 Capture Voter Face"
                      onCapture={(descriptor) => setFormData((prev) => ({ ...prev, faceDescriptor: descriptor }))}
                    />
                    {formData.faceDescriptor.length > 0 && (
                      <p style={{ color: '#047857', fontSize: '0.82rem', fontWeight: '700', marginTop: '6px' }}>
                        ✔ 128-Point Biometric Face Data Ready!
                      </p>
                    )}
                  </div>

                  <button type="submit" className="btn" disabled={loading}>
                    {loading ? 'Sending Approval OTP...' : '📧 Send OTP & Verify Registration'}
                  </button>
                </form>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {lastCreatedVoter && (
                  <div
                    className="card"
                    style={{
                      marginBottom: 0,
                      border: '2px solid #10b981',
                      background: 'linear-gradient(180deg, #ecfdf5 0%, #ffffff 100%)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ background: '#10b981', color: 'white', padding: '3px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '700' }}>
                        🎟️ NEW VOTER PASS GENERATED
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCredentials}
                        style={{
                          background: copied ? '#047857' : '#0f172a',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        {copied ? '✔ Copied!' : '📋 Copy Credentials'}
                      </button>
                    </div>

                    <div style={{ background: 'white', padding: '14px', borderRadius: '10px', border: '1px solid #a7f3d0', fontSize: '0.88rem', lineHeight: '1.7' }}>
                      <p><strong>Student:</strong> {lastCreatedVoter.name}</p>
                      <p><strong>Login Email:</strong> {lastCreatedVoter.email}</p>
                      <p><strong>Password:</strong> <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{lastCreatedVoter.password}</code></p>
                      <p style={{ color: '#047857', fontWeight: '600' }}>✔ Face Biometric + Officer OTP Verified</p>
                    </div>
                  </div>
                )}

                <div className="card" style={{ marginBottom: 0 }}>
                  <h4 style={{ color: '#4f46e5', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    🔐 Multi-Layer Security Protocol
                  </h4>
                  <ul style={{ listStyle: 'none', fontSize: '0.87rem', color: '#475569', lineHeight: '1.85' }}>
                    <li>🧬 <strong>Officer Biometric Lock:</strong> Admin login ke baad live chehra match hona zaroori hai.</li>
                    <li>📧 <strong>Officer OTP Authorization:</strong> Har naye voter registration se pehle aapke Gmail par OTP verification hota hai.</li>
                    <li>🔒 <strong>Confidentiality:</strong> Live vote tally &amp; election controls sirf <strong>Super Admin</strong> ke paas hain.</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                <div>
                  <h3>📋 Voters Registered By Your Admin ID ({myVoters.length})</h3>
                  <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
                    Sirf wahi students dikh rahe hain jinhe aapne (<strong>{user.email}</strong>) verify karke register kiya hai.
                  </p>
                </div>
                <input
                  type="text"
                  placeholder="🔍 Search by name, email, mobile..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #cbd5e1', minWidth: '250px' }}
                />
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
                      <th style={{ padding: '12px' }}>#</th>
                      <th style={{ padding: '12px' }}>Student Name</th>
                      <th style={{ padding: '12px' }}>Email ID</th>
                      <th style={{ padding: '12px' }}>Mobile</th>
                      <th style={{ padding: '12px' }}>Password</th>
                      <th style={{ padding: '12px' }}>Voting Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVoters.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                          Aapki Admin ID se abhi tak koi voter register nahi hua hai.
                        </td>
                      </tr>
                    ) : (
                      filteredVoters.map((v, idx) => (
                        <tr key={v._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          <td style={{ padding: '12px', color: '#64748b' }}>{idx + 1}</td>
                          <td style={{ padding: '12px', fontWeight: '600', color: '#0f172a' }}>{v.name}</td>
                          <td style={{ padding: '12px' }}>{v.email}</td>
                          <td style={{ padding: '12px' }}>{v.mobile}</td>
                          <td style={{ padding: '12px' }}>
                            <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '4px 8px', borderRadius: '6px', fontWeight: '700', fontSize: '0.84rem' }}>
                              {v.plainPassword || '••••••••'}
                            </code>
                          </td>
                          <td style={{ padding: '12px' }}>
                            {v.hasVoted ? (
                              <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '700' }}>
                                🔒 Voted
                              </span>
                            ) : (
                              <span style={{ background: '#fef9c3', color: '#a16207', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '700' }}>
                                ⏳ Pending
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* OTP CONFIRMATION MODAL FOR VOTER ENROLLMENT */}
        {otpModalOpen && (
          <div className="modal-overlay">
            <div className="modal-box">
              <h3 style={{ marginBottom: '10px' }}>📧 Admin Registration Approval OTP</h3>
              <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '14px' }}>
                Voter <strong>{formData.name}</strong> ({formData.email}) ka final registration confirm karne ke liye apne Gmail par aaya 6-digit OTP enter karein.
              </p>

              <div style={{ background: '#eef2ff', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px', borderLeft: '4px solid #6366f1', color: '#3730a3' }}>
                📩 OTP aapke Admin Gmail (<strong>{user.email}</strong>) par bheja gaya hai.
              </div>

              <form onSubmit={handleConfirmVoterWithOtp}>
                <div className="form-group">
                  <label>Enter 6-Digit Approval OTP</label>
                  <input
                    type="text"
                    maxLength="6"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="submit" className="btn btn-success" disabled={loading}>
                    {loading ? 'Verifying...' : 'Confirm & Register Voter'}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#64748b' }}
                    onClick={() => { setOtpModalOpen(false); setOtp(''); }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
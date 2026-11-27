// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { io } from 'socket.io-client';
// import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
// import API from '../api';
// import FaceScanner from '../components/FaceScanner';

// export default function SuperAdmin() {
//   const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
//   const [isFaceVerified, setIsFaceVerified] = useState(false);
//   const [hasFaceRegistered, setHasFaceRegistered] = useState(Boolean(storedUser.hasFaceRegistered));
//   const [activeTab, setActiveTab] = useState('results');
//   const [results, setResults] = useState([]);
//   const [votersList, setVotersList] = useState([]);
//   const [adminsOverview, setAdminsOverview] = useState([]);
//   const [superAdminAddedUsers, setSuperAdminAddedUsers] = useState([]);
//   const [expandedAdminId, setExpandedAdminId] = useState(null);
//   const [searchVoter, setSearchVoter] = useState('');
//   const [isElectionActive, setIsElectionActive] = useState(true);
//   const [stats, setStats] = useState({ totalVoters: 0, votedCount: 0, pendingVotes: 0 });
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     mobile: '',
//     password: '',
//     partyOrPosition: '',
//     department: '',
//     photo: '',
//     manifesto: '',
//     faceDescriptor: []
//   });
//   const [otpModal, setOtpModal] = useState({ open: false, endpoint: '', targetLabel: '' });
//   const [otp, setOtp] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [msg, setMsg] = useState({ type: '', text: '' });
//   const navigate = useNavigate();

//   const user = storedUser;

//   const fetchResults = async () => {
//     try {
//       const { data } = await API.get('/vote/results');
//       setResults(data.candidates);
//       setStats(data.stats);
//       if (typeof data.isElectionActive === 'boolean') {
//         setIsElectionActive(data.isElectionActive);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const fetchVoters = async () => {
//     try {
//       const { data } = await API.get('/admin/voters');
//       setVotersList(data);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const fetchAuditOverview = async () => {
//     try {
//       const { data } = await API.get('/admin/admins-overview');
//       setAdminsOverview(data.admins);
//       setSuperAdminAddedUsers(data.superAdminUsers);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   useEffect(() => {
//     if (user.role !== 'superadmin') {
//       navigate('/');
//       return;
//     }
//     fetchResults();
//     fetchVoters();
//     fetchAuditOverview();

//     const socket = io('http://localhost:5000');
//     socket.on('voteUpdated', () => {
//       fetchResults();
//       fetchVoters();
//       fetchAuditOverview();
//     });
//     socket.on('candidateAdded', () => {
//       fetchResults();
//     });
//     socket.on('electionStatusChanged', (data) => {
//       setIsElectionActive(data.isActive);
//     });

//     return () => socket.disconnect();
//   }, []);

//   // First-time Super Admin Face Registration Handler
//   const handleEnrollSuperAdminFace = async (descriptor) => {
//     setMsg({ type: '', text: '' });
//     try {
//       const { data } = await API.post('/auth/register-superadmin-face', {
//         faceDescriptor: descriptor
//       });
//       if (data.verified) {
//         setHasFaceRegistered(true);
//         setIsFaceVerified(true);
//         const updatedUser = { ...user, hasFaceRegistered: true };
//         localStorage.setItem('user', JSON.stringify(updatedUser));
//         setMsg({ type: 'success', text: data.message });
//       }
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'Super Admin face registration fail ho gayi!' });
//     }
//   };

//   // Super Admin Login Face Verification Gate Handler
//   const handleVerifySuperAdminFace = async (liveDescriptor) => {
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
//       if (err.response?.data?.needsRegistration) {
//         setHasFaceRegistered(false);
//       }
//       setMsg({ type: 'error', text: err.response?.data?.message || 'Super Admin face verification fail ho gayi!' });
//     }
//   };

//   const handlePhotoUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     if (file.size > 2 * 1024 * 1024) {
//       setMsg({ type: 'error', text: 'Photo size 2MB se kam rakhein!' });
//       return;
//     }
//     const reader = new FileReader();
//     reader.onloadend = () => {
//       setFormData((prev) => ({ ...prev, photo: reader.result }));
//     };
//     reader.readAsDataURL(file);
//   };

//   // Candidate Register (Direct) OR Admin/Voter Register (Step 1: Send OTP to Super Admin Gmail)
//   const handleRegister = async (e, endpoint) => {
//     e.preventDefault();
//     setMsg({ type: '', text: '' });

//     if (endpoint === 'register-candidate') {
//       setLoading(true);
//       try {
//         const { data } = await API.post('/admin/register-candidate', formData);
//         setMsg({ type: 'success', text: data.message });
//         setFormData({
//           name: '',
//           email: '',
//           mobile: '',
//           password: '',
//           partyOrPosition: '',
//           department: '',
//           photo: '',
//           manifesto: '',
//           faceDescriptor: []
//         });
//         fetchResults();
//       } catch (err) {
//         setMsg({ type: 'error', text: err.response?.data?.message || 'Registration failed!' });
//       } finally {
//         setLoading(false);
//       }
//       return;
//     }

//     const targetRole = endpoint === 'register-admin' ? 'admin' : 'voter';
//     if (formData.faceDescriptor.length === 0) {
//       setMsg({
//         type: 'error',
//         text: `⚠️ Pehle webcam se ${targetRole === 'admin' ? 'Admin' : 'Voter'} ka Face Scan capture karein!`
//       });
//       return;
//     }

//     setLoading(true);
//     try {
//       const { data } = await API.post('/admin/send-registration-otp', {
//         ...formData,
//         targetRole
//       });
//       setOtpModal({
//         open: true,
//         endpoint,
//         targetLabel: targetRole === 'admin' ? 'Election Admin' : 'Student Voter'
//       });
//       setMsg({ type: 'success', text: data.message });
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'OTP bhejne mein error aaya!' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Step 2: Verify Super Admin Gmail OTP & Finalize Admin / Voter Registration
//   const handleConfirmRegistrationWithOtp = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const { data } = await API.post(`/admin/${otpModal.endpoint}`, {
//         ...formData,
//         otp
//       });
//       setMsg({ type: 'success', text: data.message });
//       setOtpModal({ open: false, endpoint: '', targetLabel: '' });
//       setOtp('');
//       setFormData({
//         name: '',
//         email: '',
//         mobile: '',
//         password: '',
//         partyOrPosition: '',
//         department: '',
//         photo: '',
//         manifesto: '',
//         faceDescriptor: []
//       });
//       fetchResults();
//       fetchVoters();
//       fetchAuditOverview();
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'OTP verification failed!' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleToggleElection = async () => {
//     try {
//       const { data } = await API.post('/admin/toggle-election');
//       setIsElectionActive(data.isActive);
//       setMsg({ type: 'success', text: data.message });
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'Action failed!' });
//     }
//   };

//   const handleResetElection = async () => {
//     const confirmReset = window.confirm(
//       '⚠️ Kya aap sach mein poore election ke votes reset karna chahte hain? Sabhi candidates ke votes 0 ho jayenge aur voters dobara vote de sakenge.'
//     );
//     if (!confirmReset) return;

//     try {
//       const { data } = await API.post('/admin/reset-election');
//       setMsg({ type: 'success', text: data.message });
//       fetchResults();
//       fetchVoters();
//       fetchAuditOverview();
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'Reset failed!' });
//     }
//   };

//   const handleExportCSV = () => {
//     const totalVotes = results.reduce((sum, c) => sum + c.voteCount, 0);
//     const headers = ['Rank,Candidate Name,Position,Department,Total Votes,Vote Share (%)'];
//     const rows = results.map((c, idx) => {
//       const percent = totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(2) : '0.00';
//       return `${idx + 1},"${c.name}","${c.partyOrPosition}","${c.department || 'Student'}",${c.voteCount},${percent}%`;
//     });

//     const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
//     const encodedUri = encodeURI(csvContent);
//     const link = document.createElement('a');
//     link.setAttribute('href', encodedUri);
//     link.setAttribute('download', `College_Election_Results_${new Date().toISOString().slice(0, 10)}.csv`);
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate('/');
//   };

//   const totalVotesCast = results.reduce((sum, c) => sum + c.voteCount, 0);
//   const filteredVoters = votersList.filter(
//     (v) =>
//       v.name.toLowerCase().includes(searchVoter.toLowerCase()) ||
//       v.email.toLowerCase().includes(searchVoter.toLowerCase()) ||
//       v.mobile.includes(searchVoter)
//   );

//   return (
//     <div>
//       <div className="navbar">
//         <h2>👑 Super Admin Panel — {user.name}</h2>
//         <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
//           <span
//             style={{
//               padding: '5px 12px',
//               borderRadius: '999px',
//               fontSize: '0.78rem',
//               fontWeight: '700',
//               background: isElectionActive ? 'rgba(16, 185, 129, 0.18)' : 'rgba(239, 68, 68, 0.18)',
//               color: isElectionActive ? '#047857' : '#b91c1c',
//               border: `1px solid ${isElectionActive ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`
//             }}
//           >
//             {isElectionActive ? '● VOTING LIVE' : '■ VOTING CLOSED'}
//           </span>
//           <button className="logout-btn" onClick={handleLogout}>Logout</button>
//         </div>
//       </div>

//       <div className="container">
//         {msg.text && (
//           <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
//             {msg.text}
//           </div>
//         )}

//         {/* MANDATORY SUPER ADMIN BIOMETRIC GATE BEFORE ACCESSING COMMAND CENTER */}
//         {!isFaceVerified ? (
//           <div className="card" style={{ maxWidth: '520px', margin: '30px auto', textAlign: 'center' }}>
//             <div
//               style={{
//                 width: '58px',
//                 height: '58px',
//                 background: 'linear-gradient(135deg, #e0e7ff, #fae8ff)',
//                 color: '#4f46e5',
//                 borderRadius: '16px',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 fontSize: '1.7rem',
//                 margin: '0 auto 12px',
//                 border: '1.5px solid #ddd6fe'
//               }}
//             >
//               👑
//             </div>

//             {!hasFaceRegistered ? (
//               <>
//                 <h2 style={{ color: '#0f172a', marginBottom: '6px' }}>Setup Super Admin Biometric</h2>
//                 <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '20px' }}>
//                   Namaste <strong>{user.name}</strong>! Pehli baar login par apna Face Biometric register karein taaki aage se har login par face verification ho sake.
//                 </p>
//                 <FaceScanner buttonLabel="📸 Register Super Admin Face" onCapture={handleEnrollSuperAdminFace} />
//               </>
//             ) : (
//               <>
//                 <h2 style={{ color: '#0f172a', marginBottom: '6px' }}>Super Admin Biometric Authentication</h2>
//                 <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '20px' }}>
//                   Namaste <strong>{user.name}</strong>! Command Center open karne ke liye apna live face scan verify karein.
//                 </p>
//                 <FaceScanner buttonLabel="🔍 Verify Super Admin Face & Enter" onCapture={handleVerifySuperAdminFace} />
//               </>
//             )}
//           </div>
//         ) : (
//           <>
//             <div className="tabs">
//               <button className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`} onClick={() => { setActiveTab('results'); setMsg({}); }}>
//                 📊 Live Results &amp; Controls
//               </button>
//               <button className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => { setActiveTab('audit'); setMsg({}); fetchAuditOverview(); }}>
//                 🛡️ Admins &amp; Audit ({adminsOverview.length})
//               </button>
//               <button className={`tab-btn ${activeTab === 'votersList' ? 'active' : ''}`} onClick={() => { setActiveTab('votersList'); setMsg({}); fetchVoters(); }}>
//                 📋 All Voters ({votersList.length})
//               </button>
//               <button className={`tab-btn ${activeTab === 'voter' ? 'active' : ''}`} onClick={() => { setActiveTab('voter'); setMsg({}); setFormData((p) => ({ ...p, faceDescriptor: [] })); }}>
//                 🧑‍🎓 Register Voter
//               </button>
//               <button className={`tab-btn ${activeTab === 'candidate' ? 'active' : ''}`} onClick={() => { setActiveTab('candidate'); setMsg({}); }}>
//                 🏅 Register Candidate
//               </button>
//               <button className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => { setActiveTab('admin'); setMsg({}); setFormData((p) => ({ ...p, faceDescriptor: [] })); }}>
//                 ➕ Register Admin
//               </button>
//             </div>

//             {/* TAB 1: LIVE RESULTS & ELECTION CONTROLS */}
//             {activeTab === 'results' && (
//               <div className="card">
//                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
//                   <h3 style={{ display: 'flex', alignItems: 'center' }}>
//                     <span className="live-dot" style={{ background: isElectionActive ? '#10b981' : '#ef4444' }}></span>
//                     Real-Time Election Command Center
//                   </h3>

//                   <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
//                     <button
//                       onClick={handleToggleElection}
//                       style={{
//                         padding: '9px 16px',
//                         borderRadius: '10px',
//                         border: 'none',
//                         fontWeight: '600',
//                         cursor: 'pointer',
//                         color: 'white',
//                         background: isElectionActive ? '#dc2626' : '#10b981'
//                       }}
//                     >
//                       {isElectionActive ? '⏸ Stop Voting' : '▶ Start Voting'}
//                     </button>

//                     <button
//                       onClick={handleExportCSV}
//                       disabled={results.length === 0}
//                       style={{
//                         padding: '9px 16px',
//                         borderRadius: '10px',
//                         border: '1px solid #cbd5e1',
//                         fontWeight: '600',
//                         cursor: 'pointer',
//                         background: '#ffffff',
//                         color: '#0f172a'
//                       }}
//                     >
//                       📥 Export CSV Report
//                     </button>

//                     <button
//                       onClick={handleResetElection}
//                       style={{
//                         padding: '9px 16px',
//                         borderRadius: '10px',
//                         border: '1px solid #fecaca',
//                         fontWeight: '600',
//                         cursor: 'pointer',
//                         background: '#fef2f2',
//                         color: '#b91c1c'
//                       }}
//                     >
//                       🔄 Reset Votes
//                     </button>
//                   </div>
//                 </div>

//                 <div className="stats-grid">
//                   <div className="stat-box">
//                     <h3>{stats.totalVoters}</h3>
//                     <p>Total Registered Voters</p>
//                   </div>
//                   <div className="stat-box">
//                     <h3 style={{ color: '#047857' }}>{stats.votedCount}</h3>
//                     <p>Votes Cast (Locked)</p>
//                   </div>
//                   <div className="stat-box">
//                     <h3 style={{ color: '#a16207' }}>{stats.pendingVotes}</h3>
//                     <p>Pending Voters</p>
//                   </div>
//                 </div>

//                 {results.length > 0 && (
//                   <div style={{ background: 'rgba(255,255,255,0.65)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.9)', marginBottom: '24px' }}>
//                     <h4 style={{ marginBottom: '15px', color: '#334155', fontSize: '0.95rem' }}>
//                       📈 Live Vote Distribution Graph
//                     </h4>
//                     <div style={{ width: '100%', height: 240 }}>
//                       <ResponsiveContainer>
//                         <BarChart data={results}>
//                           <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
//                           <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
//                           <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
//                           <Bar dataKey="voteCount" name="Votes" radius={[8, 8, 0, 0]}>
//                             {results.map((entry, index) => (
//                               <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#6366f1'} />
//                             ))}
//                           </Bar>
//                         </BarChart>
//                       </ResponsiveContainer>
//                     </div>
//                   </div>
//                 )}

//                 {results.length === 0 ? (
//                   <p style={{ color: '#64748b' }}>Abhi tak koi candidate register nahi hua hai.</p>
//                 ) : (
//                   results.map((c, index) => {
//                     const percent = totalVotesCast > 0 ? Math.round((c.voteCount / totalVotesCast) * 100) : 0;
//                     return (
//                       <div
//                         key={c._id}
//                         style={{
//                           marginBottom: '16px',
//                           padding: '16px',
//                           border: '1px solid rgba(255,255,255,0.9)',
//                           borderRadius: '14px',
//                           background: 'rgba(255,255,255,0.85)'
//                         }}
//                       >
//                         <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '700' }}>
//                           <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
//                             {c.photo ? (
//                               <img
//                                 src={c.photo}
//                                 alt={c.name}
//                                 style={{ width: '42px', height: '42px', borderRadius: '10px', objectFit: 'cover' }}
//                               />
//                             ) : (
//                               <div
//                                 style={{
//                                   width: '42px',
//                                   height: '42px',
//                                   borderRadius: '10px',
//                                   background: '#e0e7ff',
//                                   color: '#4f46e5',
//                                   display: 'flex',
//                                   alignItems: 'center',
//                                   justifyContent: 'center',
//                                   fontWeight: '800'
//                                 }}
//                               >
//                                 {c.name.charAt(0).toUpperCase()}
//                               </div>
//                             )}
//                             <span>
//                               #{index + 1} {c.name}{' '}
//                               <small style={{ color: '#64748b', fontWeight: '500' }}>
//                                 ({c.partyOrPosition} • {c.department || 'Student'})
//                               </small>
//                             </span>
//                           </div>
//                           <span style={{ color: '#4f46e5' }}>{c.voteCount} Votes ({percent}%)</span>
//                         </div>
//                         <div className="progress-bar-bg">
//                           <div className="progress-bar-fill" style={{ width: `${percent}%` }}></div>
//                         </div>
//                       </div>
//                     );
//                   })
//                 )}
//               </div>
//             )}

//             {/* TAB 2: ADMINS & SUPER ADMIN AUDIT LOGS */}
//             {activeTab === 'audit' && (
//               <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
//                 <div className="card" style={{ marginBottom: 0 }}>
//                   <h3 style={{ marginBottom: '6px' }}>🛡️ Registered Election Admins &amp; Their Enrolled Voters</h3>
//                   <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '20px' }}>
//                     Sabhi registered Admins ke credentials aur unke dwara add kiye gaye voters ki complete list.
//                   </p>

//                   {adminsOverview.length === 0 ? (
//                     <p style={{ color: '#64748b', padding: '16px', background: 'rgba(255,255,255,0.7)', borderRadius: '12px' }}>
//                       Abhi tak koi Admin register nahi kiya gaya hai.
//                     </p>
//                   ) : (
//                     <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
//                       {adminsOverview.map((adm) => {
//                         const isExpanded = expandedAdminId === adm._id;
//                         return (
//                           <div
//                             key={adm._id}
//                             style={{
//                               border: isExpanded ? '1.5px solid #6366f1' : '1px solid rgba(255,255,255,0.9)',
//                               borderRadius: '16px',
//                               padding: '18px',
//                               background: 'rgba(255,255,255,0.88)',
//                               transition: 'all 0.2s'
//                             }}
//                           >
//                             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
//                               <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
//                                 <div
//                                   style={{
//                                     width: '46px',
//                                     height: '46px',
//                                     borderRadius: '14px',
//                                     background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
//                                     color: 'white',
//                                     fontWeight: '800',
//                                     fontSize: '1.1rem',
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     justifyContent: 'center'
//                                   }}
//                                 >
//                                   {adm.name.charAt(0).toUpperCase()}
//                                 </div>
//                                 <div>
//                                   <h4 style={{ color: '#0f172a', fontSize: '1rem' }}>{adm.name}</h4>
//                                   <p style={{ color: '#64748b', fontSize: '0.84rem', marginTop: '2px' }}>
//                                     📧 {adm.email} • 📱 {adm.mobile} • 🔑{' '}
//                                     <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '2px 7px', borderRadius: '5px', fontWeight: '700' }}>
//                                       {adm.plainPassword || '••••••••'}
//                                     </code>
//                                   </p>
//                                 </div>
//                               </div>

//                               <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
//                                 <span
//                                   style={{
//                                     background: '#eef2ff',
//                                     color: '#4f46e5',
//                                     border: '1px solid #c7d2fe',
//                                     padding: '6px 12px',
//                                     borderRadius: '999px',
//                                     fontSize: '0.82rem',
//                                     fontWeight: '700'
//                                   }}
//                                 >
//                                   🧑‍🎓 {adm.votersCount} Voters Added
//                                 </span>

//                                 <button
//                                   type="button"
//                                   onClick={() => setExpandedAdminId(isExpanded ? null : adm._id)}
//                                   style={{
//                                     background: isExpanded ? '#0f172a' : '#6366f1',
//                                     color: 'white',
//                                     border: 'none',
//                                     padding: '8px 14px',
//                                     borderRadius: '10px',
//                                     fontSize: '0.84rem',
//                                     fontWeight: '600',
//                                     cursor: 'pointer'
//                                   }}
//                                 >
//                                   {isExpanded ? '▲ Hide Voters' : '👁️ View Voters'}
//                                 </button>
//                               </div>
//                             </div>

//                             {isExpanded && (
//                               <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed #cbd5e1', overflowX: 'auto' }}>
//                                 {adm.voters.length === 0 ? (
//                                   <p style={{ color: '#64748b', fontSize: '0.86rem' }}>
//                                     Is Admin ne abhi tak koi voter add nahi kiya hai.
//                                   </p>
//                                 ) : (
//                                   <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
//                                     <thead>
//                                       <tr style={{ background: '#f8fafc', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>
//                                         <th style={{ padding: '10px' }}>#</th>
//                                         <th style={{ padding: '10px' }}>Voter Name</th>
//                                         <th style={{ padding: '10px' }}>Email</th>
//                                         <th style={{ padding: '10px' }}>Mobile</th>
//                                         <th style={{ padding: '10px' }}>Password</th>
//                                         <th style={{ padding: '10px' }}>Status</th>
//                                       </tr>
//                                     </thead>
//                                     <tbody>
//                                       {adm.voters.map((v, i) => (
//                                         <tr key={v._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
//                                           <td style={{ padding: '10px', color: '#64748b' }}>{i + 1}</td>
//                                           <td style={{ padding: '10px', fontWeight: '600' }}>{v.name}</td>
//                                           <td style={{ padding: '10px' }}>{v.email}</td>
//                                           <td style={{ padding: '10px' }}>{v.mobile}</td>
//                                           <td style={{ padding: '10px' }}>
//                                             <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '3px 7px', borderRadius: '5px', fontWeight: '700' }}>
//                                               {v.plainPassword || '••••••••'}
//                                             </code>
//                                           </td>
//                                           <td style={{ padding: '10px' }}>
//                                             {v.hasVoted ? (
//                                               <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: '700' }}>
//                                                 🔒 Voted
//                                               </span>
//                                             ) : (
//                                               <span style={{ background: '#fef9c3', color: '#a16207', padding: '3px 8px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: '700' }}>
//                                                 ⏳ Pending
//                                               </span>
//                                             )}
//                                           </td>
//                                         </tr>
//                                       ))}
//                                     </tbody>
//                                   </table>
//                                 )}
//                               </div>
//                             )}
//                           </div>
//                         );
//                       })}
//                     </div>
//                   )}
//                 </div>

//                 <div className="card" style={{ marginBottom: 0 }}>
//                   <h3 style={{ marginBottom: '6px' }}>👑 Users Directly Added By Super Admin ({superAdminAddedUsers.length})</h3>
//                   <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '18px' }}>
//                     Aapki khud ki Super Admin ID (<strong>{user.email}</strong>) se register kiye gaye sabhi Admins aur Voters.
//                   </p>

//                   <div style={{ overflowX: 'auto' }}>
//                     <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
//                       <thead>
//                         <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
//                           <th style={{ padding: '12px' }}>#</th>
//                           <th style={{ padding: '12px' }}>User Name</th>
//                           <th style={{ padding: '12px' }}>Email ID</th>
//                           <th style={{ padding: '12px' }}>Mobile</th>
//                           <th style={{ padding: '12px' }}>Password</th>
//                           <th style={{ padding: '12px' }}>Role</th>
//                           <th style={{ padding: '12px' }}>Status</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {superAdminAddedUsers.length === 0 ? (
//                           <tr>
//                             <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
//                               Aapne abhi tak direct koi Admin ya Voter register nahi kiya hai.
//                             </td>
//                           </tr>
//                         ) : (
//                           superAdminAddedUsers.map((u, idx) => (
//                             <tr key={u._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
//                               <td style={{ padding: '12px', color: '#64748b' }}>{idx + 1}</td>
//                               <td style={{ padding: '12px', fontWeight: '600' }}>{u.name}</td>
//                               <td style={{ padding: '12px' }}>{u.email}</td>
//                               <td style={{ padding: '12px' }}>{u.mobile}</td>
//                               <td style={{ padding: '12px' }}>
//                                 <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '4px 8px', borderRadius: '6px', fontWeight: '700', fontSize: '0.84rem' }}>
//                                   {u.plainPassword || '••••••••'}
//                                 </code>
//                               </td>
//                               <td style={{ padding: '12px' }}>
//                                 {u.role === 'admin' ? (
//                                   <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
//                                     🛡️ Admin
//                                   </span>
//                                 ) : (
//                                   <span style={{ background: '#f0fdf4', color: '#166534', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
//                                     🧑‍🎓 Voter
//                                   </span>
//                                 )}
//                               </td>
//                               <td style={{ padding: '12px' }}>
//                                 {u.role === 'admin' ? (
//                                   <span style={{ color: '#4f46e5', fontWeight: '600', fontSize: '0.82rem' }}>Active Officer</span>
//                                 ) : u.hasVoted ? (
//                                   <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
//                                     🔒 Voted
//                                   </span>
//                                 ) : (
//                                   <span style={{ background: '#fef9c3', color: '#a16207', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
//                                     ⏳ Pending
//                                   </span>
//                                 )}
//                               </td>
//                             </tr>
//                           ))
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* TAB 3: ALL REGISTERED VOTERS DIRECTORY */}
//             {activeTab === 'votersList' && (
//               <div className="card">
//                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
//                   <div>
//                     <h3>All Registered Voters Directory</h3>
//                     <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
//                       Ballot Secrecy Active: Sabhi voters ke credentials aur status yahan dikhte hain.
//                     </p>
//                   </div>
//                   <input
//                     type="text"
//                     placeholder="🔍 Search name, email, or mobile..."
//                     value={searchVoter}
//                     onChange={(e) => setSearchVoter(e.target.value)}
//                     style={{ padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #cbd5e1', minWidth: '250px' }}
//                   />
//                 </div>

//                 <div style={{ overflowX: 'auto' }}>
//                   <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem' }}>
//                     <thead>
//                       <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
//                         <th style={{ padding: '12px' }}>#</th>
//                         <th style={{ padding: '12px' }}>Voter Name</th>
//                         <th style={{ padding: '12px' }}>Email ID</th>
//                         <th style={{ padding: '12px' }}>Mobile</th>
//                         <th style={{ padding: '12px' }}>Password</th>
//                         <th style={{ padding: '12px' }}>Registered By</th>
//                         <th style={{ padding: '12px' }}>Voting Status</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {filteredVoters.length === 0 ? (
//                         <tr>
//                           <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
//                             Koi voter record nahi mila.
//                           </td>
//                         </tr>
//                       ) : (
//                         filteredVoters.map((v, idx) => (
//                           <tr key={v._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
//                             <td style={{ padding: '12px', color: '#64748b' }}>{idx + 1}</td>
//                             <td style={{ padding: '12px', fontWeight: '600' }}>{v.name}</td>
//                             <td style={{ padding: '12px' }}>{v.email}</td>
//                             <td style={{ padding: '12px' }}>{v.mobile}</td>
//                             <td style={{ padding: '12px' }}>
//                               <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '4px 8px', borderRadius: '6px', fontWeight: '700', fontSize: '0.84rem' }}>
//                                 {v.plainPassword || '••••••••'}
//                               </code>
//                             </td>
//                             <td style={{ padding: '12px', fontSize: '0.84rem', color: '#475569' }}>
//                               {v.registeredBy ? `${v.registeredBy.name} (${v.registeredBy.role})` : 'System'}
//                             </td>
//                             <td style={{ padding: '12px' }}>
//                               {v.hasVoted ? (
//                                 <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '700' }}>
//                                   🔒 Voted
//                                 </span>
//                               ) : (
//                                 <span style={{ background: '#fef9c3', color: '#a16207', padding: '4px 10px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: '700' }}>
//                                   ⏳ Pending
//                                 </span>
//                               )}
//                             </td>
//                           </tr>
//                         ))
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             )}

//             {/* TAB 4: REGISTER VOTER (FACE SCAN + SUPER ADMIN GMAIL OTP) */}
//             {activeTab === 'voter' && (
//               <div className="card">
//                 <h3 style={{ marginBottom: '6px' }}>🧑‍🎓 Register Voter (Face Biometric + Super Admin OTP)</h3>
//                 <p style={{ color: '#64748b', fontSize: '0.86rem', marginBottom: '16px' }}>
//                   Final registration se pehle aapke Gmail (<strong>{user.email}</strong>) par approval OTP bheja jayega.
//                 </p>
//                 <form autoComplete="off" onSubmit={(e) => handleRegister(e, 'register-voter')}>
//                   <div className="form-group">
//                     <label>Voter Name</label>
//                     <input type="text" name="v_name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
//                   </div>
//                   <div className="form-group">
//                     <label>Unique Email ID (For Login &amp; OTP)</label>
//                     <input type="email" name="v_email" autoComplete="off" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
//                   </div>
//                   <div className="form-group">
//                     <label>Unique Mobile Number</label>
//                     <input type="text" name="v_mobile" required value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} />
//                   </div>
//                   <div className="form-group">
//                     <label>Login Password</label>
//                     <input type="password" name="v_pass" autoComplete="new-password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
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
//                     {loading ? 'Sending OTP...' : '📧 Send OTP & Register Voter'}
//                   </button>
//                 </form>
//               </div>
//             )}

//             {/* TAB 5: REGISTER CANDIDATE (WITH PHOTO & MANIFESTO) */}
//             {activeTab === 'candidate' && (
//               <div className="card">
//                 <h3 style={{ marginBottom: '15px' }}>🏅 Register Election Candidate (With Photo &amp; Manifesto)</h3>
//                 <form autoComplete="off" onSubmit={(e) => handleRegister(e, 'register-candidate')}>
//                   <div className="form-group">
//                     <label>Candidate Full Name</label>
//                     <input type="text" name="cand_name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
//                   </div>

//                   <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
//                     <div className="form-group">
//                       <label>Unique Email ID</label>
//                       <input type="email" name="cand_email" autoComplete="off" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
//                     </div>
//                     <div className="form-group">
//                       <label>Unique Mobile Number</label>
//                       <input type="text" name="cand_mobile" required value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} />
//                     </div>
//                   </div>

//                   <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
//                     <div className="form-group">
//                       <label>Post / Position</label>
//                       <input type="text" placeholder="e.g., Student President" value={formData.partyOrPosition} onChange={(e) => setFormData({ ...formData, partyOrPosition: e.target.value })} />
//                     </div>
//                     <div className="form-group">
//                       <label>Department &amp; Year</label>
//                       <input type="text" placeholder="e.g., B.Tech CSE (4th Year)" value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
//                     </div>
//                   </div>

//                   <div className="form-group">
//                     <label>Candidate Photo (JPG/PNG - Max 2MB)</label>
//                     <input type="file" accept="image/*" onChange={handlePhotoUpload} />
//                     {formData.photo && (
//                       <img
//                         src={formData.photo}
//                         alt="Preview"
//                         style={{
//                           width: '72px',
//                           height: '72px',
//                           objectFit: 'cover',
//                           borderRadius: '12px',
//                           marginTop: '10px',
//                           border: '2px solid #6366f1'
//                         }}
//                       />
//                     )}
//                   </div>

//                   <div className="form-group">
//                     <label>Election Manifesto / Promises</label>
//                     <textarea
//                       rows="4"
//                       placeholder="Write candidate's key agendas, campus improvements, and promises..."
//                       value={formData.manifesto}
//                       onChange={(e) => setFormData({ ...formData, manifesto: e.target.value })}
//                       style={{
//                         width: '100%',
//                         padding: '12px',
//                         borderRadius: '12px',
//                         border: '1.5px solid #e2e8f0',
//                         background: 'rgba(255,255,255,0.9)',
//                         fontSize: '0.95rem'
//                       }}
//                       required
//                     />
//                   </div>

//                   <button type="submit" className="btn" disabled={loading}>Add Candidate to Ballot</button>
//                 </form>
//               </div>
//             )}

//             {/* TAB 6: REGISTER ADMIN (FACE SCAN + SUPER ADMIN GMAIL OTP) */}
//             {activeTab === 'admin' && (
//               <div className="card">
//                 <h3 style={{ marginBottom: '6px' }}>🛡️ Register New Admin (Face Biometric + Super Admin OTP)</h3>
//                 <p style={{ color: '#64748b', fontSize: '0.86rem', marginBottom: '16px' }}>
//                   Admin ka face biometric capture karne ke baad aapke Gmail (<strong>{user.email}</strong>) par confirmation OTP jayega.
//                 </p>
//                 <form autoComplete="off" onSubmit={(e) => handleRegister(e, 'register-admin')}>
//                   <div className="form-group">
//                     <label>Full Name</label>
//                     <input type="text" name="adm_name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
//                   </div>
//                   <div className="form-group">
//                     <label>Unique Email ID</label>
//                     <input type="email" name="adm_email" autoComplete="off" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
//                   </div>
//                   <div className="form-group">
//                     <label>Unique Mobile Number</label>
//                     <input type="text" name="adm_mobile" required value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} />
//                   </div>
//                   <div className="form-group">
//                     <label>Login Password</label>
//                     <input type="password" name="adm_pass" autoComplete="new-password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
//                   </div>
//                   <div className="form-group">
//                     <label>Admin Officer Biometric Face Capture (Mandatory)</label>
//                     <FaceScanner
//                       buttonLabel="📸 Capture Admin Face"
//                       onCapture={(descriptor) => setFormData((prev) => ({ ...prev, faceDescriptor: descriptor }))}
//                     />
//                     {formData.faceDescriptor.length > 0 && (
//                       <p style={{ color: '#047857', fontSize: '0.82rem', fontWeight: '700', marginTop: '6px' }}>
//                         ✔ 128-Point Officer Biometric Face Data Ready!
//                       </p>
//                     )}
//                   </div>
//                   <button type="submit" className="btn" disabled={loading}>
//                     {loading ? 'Sending OTP...' : '📧 Send OTP & Create Admin Account'}
//                   </button>
//                 </form>
//               </div>
//             )}

//             {/* SUPER ADMIN OTP CONFIRMATION MODAL (FOR ADMIN & VOTER REGISTRATION) */}
//             {otpModal.open && (
//               <div className="modal-overlay">
//                 <div className="modal-box">
//                   <h3 style={{ marginBottom: '10px' }}>📧 Super Admin Approval OTP</h3>
//                   <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '14px' }}>
//                     <strong>{otpModal.targetLabel}</strong> (<strong>{formData.name}</strong> — {formData.email}) ka registration final karne ke liye apne Gmail par aaya 6-digit OTP enter karein.
//                   </p>

//                   <div style={{ background: '#eef2ff', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px', borderLeft: '4px solid #6366f1', color: '#3730a3' }}>
//                     📩 OTP aapke Super Admin Gmail (<strong>{user.email}</strong>) par bheja gaya hai.
//                   </div>

//                   <form onSubmit={handleConfirmRegistrationWithOtp}>
//                     <div className="form-group">
//                       <label>Enter 6-Digit Approval OTP</label>
//                       <input
//                         type="text"
//                         maxLength="6"
//                         placeholder="Enter 6-digit OTP"
//                         value={otp}
//                         onChange={(e) => setOtp(e.target.value)}
//                         required
//                       />
//                     </div>
//                     <div style={{ display: 'flex', gap: '10px' }}>
//                       <button type="submit" className="btn btn-success" disabled={loading}>
//                         {loading ? 'Verifying...' : `Confirm & Register ${otpModal.targetLabel}`}
//                       </button>
//                       <button
//                         type="button"
//                         className="btn"
//                         style={{ background: '#64748b' }}
//                         onClick={() => { setOtpModal({ open: false, endpoint: '', targetLabel: '' }); setOtp(''); }}
//                       >
//                         Cancel
//                       </button>
//                     </div>
//                   </form>
//                 </div>
//               </div>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }





import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import API from '../api';
import FaceScanner from '../components/FaceScanner';

export default function SuperAdmin() {
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const [isFaceVerified, setIsFaceVerified] = useState(false);
  const [hasFaceRegistered, setHasFaceRegistered] = useState(Boolean(storedUser.hasFaceRegistered));
  const [activeTab, setActiveTab] = useState('results');
  const [results, setResults] = useState([]);
  const [votersList, setVotersList] = useState([]);
  const [adminsOverview, setAdminsOverview] = useState([]);
  const [superAdminAddedUsers, setSuperAdminAddedUsers] = useState([]);
  const [expandedAdminId, setExpandedAdminId] = useState(null);
  const [searchVoter, setSearchVoter] = useState('');
  const [isElectionActive, setIsElectionActive] = useState(true);
  const [stats, setStats] = useState({ totalVoters: 0, votedCount: 0, pendingVotes: 0 });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    partyOrPosition: '',
    department: '',
    photo: '',
    manifesto: '',
    faceDescriptor: []
  });
  const [otpModal, setOtpModal] = useState({ open: false, endpoint: '', targetLabel: '' });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  const user = storedUser;

  const fetchResults = async () => {
    try {
      const { data } = await API.get('/vote/results');
      setResults(data.candidates);
      setStats(data.stats);
      if (typeof data.isElectionActive === 'boolean') {
        setIsElectionActive(data.isElectionActive);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVoters = async () => {
    try {
      const { data } = await API.get('/admin/voters');
      setVotersList(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAuditOverview = async () => {
    try {
      const { data } = await API.get('/admin/admins-overview');
      setAdminsOverview(data.admins);
      setSuperAdminAddedUsers(data.superAdminUsers);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user.role !== 'superadmin') {
      navigate('/');
      return;
    }
    fetchResults();
    fetchVoters();
    fetchAuditOverview();

    // const socket = io('http://localhost:5000');
    const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
    const socket = io(SOCKET_URL);
    socket.on('voteUpdated', () => {
      fetchResults();
      fetchVoters();
      fetchAuditOverview();
    });
    socket.on('candidateAdded', () => {
      fetchResults();
    });
    socket.on('electionStatusChanged', (data) => {
      setIsElectionActive(data.isActive);
    });

    return () => socket.disconnect();
  }, []);

  // First-time Super Admin Face Registration Handler
  const handleEnrollSuperAdminFace = async (descriptor) => {
    setMsg({ type: '', text: '' });
    try {
      const { data } = await API.post('/auth/register-superadmin-face', {
        faceDescriptor: descriptor
      });
      if (data.verified) {
        setHasFaceRegistered(true);
        setIsFaceVerified(true);
        const updatedUser = { ...user, hasFaceRegistered: true };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setMsg({ type: 'success', text: data.message });
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Super Admin face registration fail ho gayi!' });
    }
  };

  // Super Admin Login Face Verification Gate Handler
  const handleVerifySuperAdminFace = async (liveDescriptor) => {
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
      if (err.response?.data?.needsRegistration) {
        setHasFaceRegistered(false);
      }
      setMsg({ type: 'error', text: err.response?.data?.message || 'Super Admin face verification fail ho gayi!' });
    }
  };

  // Strict 10-digit numeric handler
  const handleMobileChange = (value) => {
    const onlyDigits = value.replace(/\D/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, mobile: onlyDigits }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setMsg({ type: 'error', text: 'Photo size 2MB se kam rakhein!' });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // Candidate Register (Direct) OR Admin/Voter Register (Step 1: Send OTP to Super Admin Gmail)
  const handleRegister = async (e, endpoint) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (formData.mobile.length !== 10) {
      setMsg({ type: 'error', text: '⚠️ Mobile number exactly 10 digits ka hona zaroori hai!' });
      return;
    }

    if (endpoint === 'register-candidate') {
      setLoading(true);
      try {
        const { data } = await API.post('/admin/register-candidate', formData);
        setMsg({ type: 'success', text: data.message });
        setFormData({
          name: '',
          email: '',
          mobile: '',
          password: '',
          partyOrPosition: '',
          department: '',
          photo: '',
          manifesto: '',
          faceDescriptor: []
        });
        fetchResults();
      } catch (err) {
        setMsg({ type: 'error', text: err.response?.data?.message || 'Registration failed!' });
      } finally {
        setLoading(false);
      }
      return;
    }

    const targetRole = endpoint === 'register-admin' ? 'admin' : 'voter';
    if (formData.faceDescriptor.length === 0) {
      setMsg({
        type: 'error',
        text: `⚠️ Pehle webcam se ${targetRole === 'admin' ? 'Admin' : 'Voter'} ka Face Scan capture karein!`
      });
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post('/admin/send-registration-otp', {
        ...formData,
        targetRole
      });
      setOtpModal({
        open: true,
        endpoint,
        targetLabel: targetRole === 'admin' ? 'Election Admin' : 'Student Voter'
      });
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'OTP bhejne mein error aaya!' });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify Super Admin Gmail OTP & Finalize Admin / Voter Registration
  const handleConfirmRegistrationWithOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post(`/admin/${otpModal.endpoint}`, {
        ...formData,
        otp
      });
      setMsg({ type: 'success', text: data.message });
      setOtpModal({ open: false, endpoint: '', targetLabel: '' });
      setOtp('');
      setFormData({
        name: '',
        email: '',
        mobile: '',
        password: '',
        partyOrPosition: '',
        department: '',
        photo: '',
        manifesto: '',
        faceDescriptor: []
      });
      fetchResults();
      fetchVoters();
      fetchAuditOverview();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'OTP verification failed!' });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleElection = async () => {
    try {
      const { data } = await API.post('/admin/toggle-election');
      setIsElectionActive(data.isActive);
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Action failed!' });
    }
  };

  const handleResetElection = async () => {
    const confirmReset = window.confirm(
      '⚠️ Kya aap sach mein poore election ke votes reset karna chahte hain? Sabhi candidates ke votes 0 ho jayenge aur voters dobara vote de sakenge.'
    );
    if (!confirmReset) return;

    try {
      const { data } = await API.post('/admin/reset-election');
      setMsg({ type: 'success', text: data.message });
      fetchResults();
      fetchVoters();
      fetchAuditOverview();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Reset failed!' });
    }
  };

  const handleExportCSV = () => {
    const totalVotes = results.reduce((sum, c) => sum + c.voteCount, 0);
    const headers = ['Rank,Candidate Name,Position,Department,Total Votes,Vote Share (%)'];
    const rows = results.map((c, idx) => {
      const percent = totalVotes > 0 ? ((c.voteCount / totalVotes) * 100).toFixed(2) : '0.00';
      return `${idx + 1},"${c.name}","${c.partyOrPosition}","${c.department || 'Student'}",${c.voteCount},${percent}%`;
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `College_Election_Results_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const totalVotesCast = results.reduce((sum, c) => sum + c.voteCount, 0);
  const filteredVoters = votersList.filter(
    (v) =>
      v.name.toLowerCase().includes(searchVoter.toLowerCase()) ||
      v.email.toLowerCase().includes(searchVoter.toLowerCase()) ||
      v.mobile.includes(searchVoter)
  );

  return (
    <div>
      <div className="navbar">
        <h2>👑 Super Admin Panel — {user.name}</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              padding: '5px 12px',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: '700',
              background: isElectionActive ? 'rgba(16, 185, 129, 0.18)' : 'rgba(239, 68, 68, 0.18)',
              color: isElectionActive ? '#047857' : '#b91c1c',
              border: `1px solid ${isElectionActive ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`
            }}
          >
            {isElectionActive ? '● VOTING LIVE' : '■ VOTING CLOSED'}
          </span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="container">
        {msg.text && (
          <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {msg.text}
          </div>
        )}

        {/* MANDATORY SUPER ADMIN BIOMETRIC GATE BEFORE ACCESSING COMMAND CENTER */}
        {!isFaceVerified ? (
          <div className="card" style={{ maxWidth: '520px', margin: '30px auto', textAlign: 'center' }}>
            <div
              style={{
                width: '58px',
                height: '58px',
                background: 'linear-gradient(135deg, #e0e7ff, #fae8ff)',
                color: '#4f46e5',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.7rem',
                margin: '0 auto 12px',
                border: '1.5px solid #ddd6fe'
              }}
            >
              👑
            </div>

            {!hasFaceRegistered ? (
              <>
                <h2 style={{ color: '#0f172a', marginBottom: '6px' }}>Setup Super Admin Biometric</h2>
                <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Namaste <strong>{user.name}</strong>! Pehli baar login par apna Face Biometric register karein taaki aage se har login par face verification ho sake.
                </p>
                <FaceScanner buttonLabel="📸 Register Super Admin Face" onCapture={handleEnrollSuperAdminFace} />
              </>
            ) : (
              <>
                <h2 style={{ color: '#0f172a', marginBottom: '6px' }}>Super Admin Biometric Authentication</h2>
                <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Namaste <strong>{user.name}</strong>! Command Center open karne ke liye apna live face scan verify karein.
                </p>
                <FaceScanner buttonLabel="🔍 Verify Super Admin Face & Enter" onCapture={handleVerifySuperAdminFace} />
              </>
            )}
          </div>
        ) : (
          <>
            <div className="tabs">
              <button className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`} onClick={() => { setActiveTab('results'); setMsg({}); }}>
                📊 Live Results &amp; Controls
              </button>
              <button className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => { setActiveTab('audit'); setMsg({}); fetchAuditOverview(); }}>
                🛡️ Admins &amp; Audit ({adminsOverview.length})
              </button>
              <button className={`tab-btn ${activeTab === 'votersList' ? 'active' : ''}`} onClick={() => { setActiveTab('votersList'); setMsg({}); fetchVoters(); }}>
                📋 All Voters ({votersList.length})
              </button>
              <button className={`tab-btn ${activeTab === 'voter' ? 'active' : ''}`} onClick={() => { setActiveTab('voter'); setMsg({}); setFormData((p) => ({ ...p, faceDescriptor: [] })); }}>
                🧑‍🎓 Register Voter
              </button>
              <button className={`tab-btn ${activeTab === 'candidate' ? 'active' : ''}`} onClick={() => { setActiveTab('candidate'); setMsg({}); }}>
                🏅 Register Candidate
              </button>
              <button className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => { setActiveTab('admin'); setMsg({}); setFormData((p) => ({ ...p, faceDescriptor: [] })); }}>
                ➕ Register Admin
              </button>
            </div>

            {/* TAB 1: LIVE RESULTS & ELECTION CONTROLS */}
            {activeTab === 'results' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                  <h3 style={{ display: 'flex', alignItems: 'center' }}>
                    <span className="live-dot" style={{ background: isElectionActive ? '#10b981' : '#ef4444' }}></span>
                    Real-Time Election Command Center
                  </h3>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      onClick={handleToggleElection}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '10px',
                        border: 'none',
                        fontWeight: '600',
                        cursor: 'pointer',
                        color: 'white',
                        background: isElectionActive ? '#dc2626' : '#10b981'
                      }}
                    >
                      {isElectionActive ? '⏸ Stop Voting' : '▶ Start Voting'}
                    </button>

                    <button
                      onClick={handleExportCSV}
                      disabled={results.length === 0}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        fontWeight: '600',
                        cursor: 'pointer',
                        background: '#ffffff',
                        color: '#0f172a'
                      }}
                    >
                      📥 Export CSV Report
                    </button>

                    <button
                      onClick={handleResetElection}
                      style={{
                        padding: '9px 16px',
                        borderRadius: '10px',
                        border: '1px solid #fecaca',
                        fontWeight: '600',
                        cursor: 'pointer',
                        background: '#fef2f2',
                        color: '#b91c1c'
                      }}
                    >
                      🔄 Reset Votes
                    </button>
                  </div>
                </div>

                <div className="stats-grid">
                  <div className="stat-box">
                    <h3>{stats.totalVoters}</h3>
                    <p>Total Registered Voters</p>
                  </div>
                  <div className="stat-box">
                    <h3 style={{ color: '#047857' }}>{stats.votedCount}</h3>
                    <p>Votes Cast (Locked)</p>
                  </div>
                  <div className="stat-box">
                    <h3 style={{ color: '#a16207' }}>{stats.pendingVotes}</h3>
                    <p>Pending Voters</p>
                  </div>
                </div>

                {results.length > 0 && (
                  <div style={{ background: 'rgba(255,255,255,0.65)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.9)', marginBottom: '24px' }}>
                    <h4 style={{ marginBottom: '15px', color: '#334155', fontSize: '0.95rem' }}>
                      📈 Live Vote Distribution Graph
                    </h4>
                    <div style={{ width: '100%', height: 240 }}>
                      <ResponsiveContainer>
                        <BarChart data={results}>
                          <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                          <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
                          <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }} />
                          <Bar dataKey="voteCount" name="Votes" radius={[8, 8, 0, 0]}>
                            {results.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#6366f1'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {results.length === 0 ? (
                  <p style={{ color: '#64748b' }}>Abhi tak koi candidate register nahi hua hai.</p>
                ) : (
                  results.map((c, index) => {
                    const percent = totalVotesCast > 0 ? Math.round((c.voteCount / totalVotesCast) * 100) : 0;
                    return (
                      <div
                        key={c._id}
                        style={{
                          marginBottom: '16px',
                          padding: '16px',
                          border: '1px solid rgba(255,255,255,0.9)',
                          borderRadius: '14px',
                          background: 'rgba(255,255,255,0.85)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '700' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {c.photo ? (
                              <img
                                src={c.photo}
                                alt={c.name}
                                style={{ width: '42px', height: '42px', borderRadius: '10px', objectFit: 'cover' }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '42px',
                                  height: '42px',
                                  borderRadius: '10px',
                                  background: '#e0e7ff',
                                  color: '#4f46e5',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: '800'
                                }}
                              >
                                {c.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <span>
                              #{index + 1} {c.name}{' '}
                              <small style={{ color: '#64748b', fontWeight: '500' }}>
                                ({c.partyOrPosition} • {c.department || 'Student'})
                              </small>
                            </span>
                          </div>
                          <span style={{ color: '#4f46e5' }}>{c.voteCount} Votes ({percent}%)</span>
                        </div>
                        <div className="progress-bar-bg">
                          <div className="progress-bar-fill" style={{ width: `${percent}%` }}></div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 2: ADMINS & SUPER ADMIN AUDIT LOGS */}
            {activeTab === 'audit' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div className="card" style={{ marginBottom: 0 }}>
                  <h3 style={{ marginBottom: '6px' }}>🛡️ Registered Election Admins &amp; Their Enrolled Voters</h3>
                  <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '20px' }}>
                    Sabhi registered Admins ke credentials aur unke dwara add kiye gaye voters ki complete list.
                  </p>

                  {adminsOverview.length === 0 ? (
                    <p style={{ color: '#64748b', padding: '16px', background: 'rgba(255,255,255,0.7)', borderRadius: '12px' }}>
                      Abhi tak koi Admin register nahi kiya gaya hai.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {adminsOverview.map((adm) => {
                        const isExpanded = expandedAdminId === adm._id;
                        return (
                          <div
                            key={adm._id}
                            style={{
                              border: isExpanded ? '1.5px solid #6366f1' : '1px solid rgba(255,255,255,0.9)',
                              borderRadius: '16px',
                              padding: '18px',
                              background: 'rgba(255,255,255,0.88)',
                              transition: 'all 0.2s'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                <div
                                  style={{
                                    width: '46px',
                                    height: '46px',
                                    borderRadius: '14px',
                                    background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
                                    color: 'white',
                                    fontWeight: '800',
                                    fontSize: '1.1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                >
                                  {adm.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <h4 style={{ color: '#0f172a', fontSize: '1rem' }}>{adm.name}</h4>
                                  <p style={{ color: '#64748b', fontSize: '0.84rem', marginTop: '2px' }}>
                                    📧 {adm.email} • 📱 {adm.mobile} • 🔑{' '}
                                    <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '2px 7px', borderRadius: '5px', fontWeight: '700' }}>
                                      {adm.plainPassword || '••••••••'}
                                    </code>
                                  </p>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span
                                  style={{
                                    background: '#eef2ff',
                                    color: '#4f46e5',
                                    border: '1px solid #c7d2fe',
                                    padding: '6px 12px',
                                    borderRadius: '999px',
                                    fontSize: '0.82rem',
                                    fontWeight: '700'
                                  }}
                                >
                                  🧑‍🎓 {adm.votersCount} Voters Added
                                </span>

                                <button
                                  type="button"
                                  onClick={() => setExpandedAdminId(isExpanded ? null : adm._id)}
                                  style={{
                                    background: isExpanded ? '#0f172a' : '#6366f1',
                                    color: 'white',
                                    border: 'none',
                                    padding: '8px 14px',
                                    borderRadius: '10px',
                                    fontSize: '0.84rem',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                  }}
                                >
                                  {isExpanded ? '▲ Hide Voters' : '👁️ View Voters'}
                                </button>
                              </div>
                            </div>

                            {isExpanded && (
                              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed #cbd5e1', overflowX: 'auto' }}>
                                {adm.voters.length === 0 ? (
                                  <p style={{ color: '#64748b', fontSize: '0.86rem' }}>
                                    Is Admin ne abhi tak koi voter add nahi kiya hai.
                                  </p>
                                ) : (
                                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
                                    <thead>
                                      <tr style={{ background: '#f8fafc', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>
                                        <th style={{ padding: '10px' }}>#</th>
                                        <th style={{ padding: '10px' }}>Voter Name</th>
                                        <th style={{ padding: '10px' }}>Email</th>
                                        <th style={{ padding: '10px' }}>Mobile</th>
                                        <th style={{ padding: '10px' }}>Password</th>
                                        <th style={{ padding: '10px' }}>Status</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {adm.voters.map((v, i) => (
                                        <tr key={v._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                          <td style={{ padding: '10px', color: '#64748b' }}>{i + 1}</td>
                                          <td style={{ padding: '10px', fontWeight: '600' }}>{v.name}</td>
                                          <td style={{ padding: '10px' }}>{v.email}</td>
                                          <td style={{ padding: '10px' }}>{v.mobile}</td>
                                          <td style={{ padding: '10px' }}>
                                            <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '3px 7px', borderRadius: '5px', fontWeight: '700' }}>
                                              {v.plainPassword || '••••••••'}
                                            </code>
                                          </td>
                                          <td style={{ padding: '10px' }}>
                                            {v.hasVoted ? (
                                              <span style={{ background: '#dcfce7', color: '#15803d', padding: '3px 8px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: '700' }}>
                                                🔒 Voted
                                              </span>
                                            ) : (
                                              <span style={{ background: '#fef9c3', color: '#a16207', padding: '3px 8px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: '700' }}>
                                                ⏳ Pending
                                              </span>
                                            )}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="card" style={{ marginBottom: 0 }}>
                  <h3 style={{ marginBottom: '6px' }}>👑 Users Directly Added By Super Admin ({superAdminAddedUsers.length})</h3>
                  <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '18px' }}>
                    Aapki khud ki Super Admin ID (<strong>{user.email}</strong>) se register kiye gaye sabhi Admins aur Voters.
                  </p>

                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
                          <th style={{ padding: '12px' }}>#</th>
                          <th style={{ padding: '12px' }}>User Name</th>
                          <th style={{ padding: '12px' }}>Email ID</th>
                          <th style={{ padding: '12px' }}>Mobile</th>
                          <th style={{ padding: '12px' }}>Password</th>
                          <th style={{ padding: '12px' }}>Role</th>
                          <th style={{ padding: '12px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {superAdminAddedUsers.length === 0 ? (
                          <tr>
                            <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                              Aapne abhi tak direct koi Admin ya Voter register nahi kiya hai.
                            </td>
                          </tr>
                        ) : (
                          superAdminAddedUsers.map((u, idx) => (
                            <tr key={u._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                              <td style={{ padding: '12px', color: '#64748b' }}>{idx + 1}</td>
                              <td style={{ padding: '12px', fontWeight: '600' }}>{u.name}</td>
                              <td style={{ padding: '12px' }}>{u.email}</td>
                              <td style={{ padding: '12px' }}>{u.mobile}</td>
                              <td style={{ padding: '12px' }}>
                                <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '4px 8px', borderRadius: '6px', fontWeight: '700', fontSize: '0.84rem' }}>
                                  {u.plainPassword || '••••••••'}
                                </code>
                              </td>
                              <td style={{ padding: '12px' }}>
                                {u.role === 'admin' ? (
                                  <span style={{ background: '#e0e7ff', color: '#3730a3', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
                                    🛡️ Admin
                                  </span>
                                ) : (
                                  <span style={{ background: '#f0fdf4', color: '#166534', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
                                    🧑‍🎓 Voter
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: '12px' }}>
                                {u.role === 'admin' ? (
                                  <span style={{ color: '#4f46e5', fontWeight: '600', fontSize: '0.82rem' }}>Active Officer</span>
                                ) : u.hasVoted ? (
                                  <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
                                    🔒 Voted
                                  </span>
                                ) : (
                                  <span style={{ background: '#fef9c3', color: '#a16207', padding: '4px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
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
              </div>
            )}

            {/* TAB 3: ALL REGISTERED VOTERS DIRECTORY */}
            {activeTab === 'votersList' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                  <div>
                    <h3>All Registered Voters Directory</h3>
                    <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
                      Ballot Secrecy Active: Sabhi voters ke credentials aur status yahan dikhte hain.
                    </p>
                  </div>
                  <input
                    type="text"
                    placeholder="🔍 Search name, email, or mobile..."
                    value={searchVoter}
                    onChange={(e) => setSearchVoter(e.target.value)}
                    style={{ padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #cbd5e1', minWidth: '250px' }}
                  />
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.92rem' }}>
                    <thead>
                      <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0', color: '#334155' }}>
                        <th style={{ padding: '12px' }}>#</th>
                        <th style={{ padding: '12px' }}>Voter Name</th>
                        <th style={{ padding: '12px' }}>Email ID</th>
                        <th style={{ padding: '12px' }}>Mobile</th>
                        <th style={{ padding: '12px' }}>Password</th>
                        <th style={{ padding: '12px' }}>Registered By</th>
                        <th style={{ padding: '12px' }}>Voting Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredVoters.length === 0 ? (
                        <tr>
                          <td colSpan="7" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                            Koi voter record nahi mila.
                          </td>
                        </tr>
                      ) : (
                        filteredVoters.map((v, idx) => (
                          <tr key={v._id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                            <td style={{ padding: '12px', color: '#64748b' }}>{idx + 1}</td>
                            <td style={{ padding: '12px', fontWeight: '600' }}>{v.name}</td>
                            <td style={{ padding: '12px' }}>{v.email}</td>
                            <td style={{ padding: '12px' }}>{v.mobile}</td>
                            <td style={{ padding: '12px' }}>
                              <code style={{ background: '#eef2ff', color: '#4f46e5', padding: '4px 8px', borderRadius: '6px', fontWeight: '700', fontSize: '0.84rem' }}>
                                {v.plainPassword || '••••••••'}
                              </code>
                            </td>
                            <td style={{ padding: '12px', fontSize: '0.84rem', color: '#475569' }}>
                              {v.registeredBy ? `${v.registeredBy.name} (${v.registeredBy.role})` : 'System'}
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
            )}

            {/* TAB 4: REGISTER VOTER (FACE SCAN + SUPER ADMIN GMAIL OTP) */}
            {activeTab === 'voter' && (
              <div className="card">
                <h3 style={{ marginBottom: '6px' }}>🧑‍🎓 Register Voter (Face Biometric + Super Admin OTP)</h3>
                <p style={{ color: '#64748b', fontSize: '0.86rem', marginBottom: '16px' }}>
                  Final registration se pehle aapke Gmail (<strong>{user.email}</strong>) par approval OTP bheja jayega.
                </p>
                <form autoComplete="off" onSubmit={(e) => handleRegister(e, 'register-voter')}>
                  <div className="form-group">
                    <label>Voter Name</label>
                    <input type="text" name="v_name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Unique Email ID (For Login &amp; OTP)</label>
                    <input type="email" name="v_email" autoComplete="off" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Unique Mobile Number (10 Digits Only)</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength="10"
                      pattern="\d{10}"
                      name="v_mobile"
                      placeholder="Enter 10-digit mobile number"
                      required
                      value={formData.mobile}
                      onChange={(e) => handleMobileChange(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Login Password</label>
                    <input type="password" name="v_pass" autoComplete="new-password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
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
                    {loading ? 'Sending OTP...' : '📧 Send OTP & Register Voter'}
                  </button>
                </form>
              </div>
            )}

            {/* TAB 5: REGISTER CANDIDATE (WITH PHOTO & MANIFESTO) */}
            {activeTab === 'candidate' && (
              <div className="card">
                <h3 style={{ marginBottom: '15px' }}>🏅 Register Election Candidate (With Photo &amp; Manifesto)</h3>
                <form autoComplete="off" onSubmit={(e) => handleRegister(e, 'register-candidate')}>
                  <div className="form-group">
                    <label>Candidate Full Name</label>
                    <input type="text" name="cand_name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label>Unique Email ID</label>
                      <input type="email" name="cand_email" autoComplete="off" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Unique Mobile Number (10 Digits Only)</label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength="10"
                        pattern="\d{10}"
                        name="cand_mobile"
                        placeholder="Enter 10-digit mobile number"
                        required
                        value={formData.mobile}
                        onChange={(e) => handleMobileChange(e.target.value)}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label>Post / Position</label>
                      <input type="text" placeholder="e.g., Student President" value={formData.partyOrPosition} onChange={(e) => setFormData({ ...formData, partyOrPosition: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Department &amp; Year</label>
                      <input type="text" placeholder="e.g., B.Tech CSE (4th Year)" value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Candidate Photo (JPG/PNG - Max 2MB)</label>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                    {formData.photo && (
                      <img
                        src={formData.photo}
                        alt="Preview"
                        style={{
                          width: '72px',
                          height: '72px',
                          objectFit: 'cover',
                          borderRadius: '12px',
                          marginTop: '10px',
                          border: '2px solid #6366f1'
                        }}
                      />
                    )}
                  </div>

                  <div className="form-group">
                    <label>Election Manifesto / Promises</label>
                    <textarea
                      rows="4"
                      placeholder="Write candidate's key agendas, campus improvements, and promises..."
                      value={formData.manifesto}
                      onChange={(e) => setFormData({ ...formData, manifesto: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '12px',
                        border: '1.5px solid #e2e8f0',
                        background: 'rgba(255,255,255,0.9)',
                        fontSize: '0.95rem'
                      }}
                      required
                    />
                  </div>

                  <button type="submit" className="btn" disabled={loading}>Add Candidate to Ballot</button>
                </form>
              </div>
            )}

            {/* TAB 6: REGISTER ADMIN (FACE SCAN + SUPER ADMIN GMAIL OTP) */}
            {activeTab === 'admin' && (
              <div className="card">
                <h3 style={{ marginBottom: '6px' }}>🛡️ Register New Admin (Face Biometric + Super Admin OTP)</h3>
                <p style={{ color: '#64748b', fontSize: '0.86rem', marginBottom: '16px' }}>
                  Admin ka face biometric capture karne ke baad aapke Gmail (<strong>{user.email}</strong>) par confirmation OTP jayega.
                </p>
                <form autoComplete="off" onSubmit={(e) => handleRegister(e, 'register-admin')}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" name="adm_name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Unique Email ID</label>
                    <input type="email" name="adm_email" autoComplete="off" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Unique Mobile Number (10 Digits Only)</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength="10"
                      pattern="\d{10}"
                      name="adm_mobile"
                      placeholder="Enter 10-digit mobile number"
                      required
                      value={formData.mobile}
                      onChange={(e) => handleMobileChange(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Login Password</label>
                    <input type="password" name="adm_pass" autoComplete="new-password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Admin Officer Biometric Face Capture (Mandatory)</label>
                    <FaceScanner
                      buttonLabel="📸 Capture Admin Face"
                      onCapture={(descriptor) => setFormData((prev) => ({ ...prev, faceDescriptor: descriptor }))}
                    />
                    {formData.faceDescriptor.length > 0 && (
                      <p style={{ color: '#047857', fontSize: '0.82rem', fontWeight: '700', marginTop: '6px' }}>
                        ✔ 128-Point Officer Biometric Face Data Ready!
                      </p>
                    )}
                  </div>
                  <button type="submit" className="btn" disabled={loading}>
                    {loading ? 'Sending OTP...' : '📧 Send OTP & Create Admin Account'}
                  </button>
                </form>
              </div>
            )}

            {/* SUPER ADMIN OTP CONFIRMATION MODAL (FOR ADMIN & VOTER REGISTRATION) */}
            {otpModal.open && (
              <div className="modal-overlay">
                <div className="modal-box">
                  <h3 style={{ marginBottom: '10px' }}>📧 Super Admin Approval OTP</h3>
                  <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '14px' }}>
                    <strong>{otpModal.targetLabel}</strong> (<strong>{formData.name}</strong> — {formData.email}) ka registration final karne ke liye apne Gmail par aaya 6-digit OTP enter karein.
                  </p>

                  <div style={{ background: '#eef2ff', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px', borderLeft: '4px solid #6366f1', color: '#3730a3' }}>
                    📩 OTP aapke Super Admin Gmail (<strong>{user.email}</strong>) par bheja gaya hai.
                  </div>

                  <form onSubmit={handleConfirmRegistrationWithOtp}>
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
                        {loading ? 'Verifying...' : `Confirm & Register ${otpModal.targetLabel}`}
                      </button>
                      <button
                        type="button"
                        className="btn"
                        style={{ background: '#64748b' }}
                        onClick={() => { setOtpModal({ open: false, endpoint: '', targetLabel: '' }); setOtp(''); }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
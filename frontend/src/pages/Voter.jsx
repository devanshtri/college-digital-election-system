// import { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import API from '../api';

// export default function Voter() {
//   const [candidates, setCandidates] = useState([]);
//   const [hasVoted, setHasVoted] = useState(false);
//   const [selectedCandidate, setSelectedCandidate] = useState(null);
//   const [manifestoCandidate, setManifestoCandidate] = useState(null); // Manifesto modal ke liye
//   const [otp, setOtp] = useState('');
//   const [msg, setMsg] = useState({ type: '', text: '' });
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const user = JSON.parse(localStorage.getItem('user') || '{}');

//   const loadBallot = async () => {
//     try {
//       const { data } = await API.get('/vote/candidates');
//       setCandidates(data.candidates);
//       setHasVoted(data.hasVoted);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   useEffect(() => {
//     if (user.role !== 'voter') {
//       navigate('/');
//       return;
//     }
//     loadBallot();
//   }, []);

//   const initiateVote = async (candidate) => {
//     setMsg({ type: '', text: '' });
//     setLoading(true);
//     try {
//       const { data } = await API.post('/vote/send-otp');
//       setSelectedCandidate(candidate);
//       setMsg({ type: 'success', text: data.message });
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'OTP send failed!' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const confirmVoteWithOtp = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const { data } = await API.post('/vote/cast-vote', {
//         candidateId: selectedCandidate._id,
//         otp
//       });
//       setHasVoted(true);
//       setSelectedCandidate(null);
//       setOtp('');
//       setMsg({ type: 'success', text: data.message });

//       const updatedUser = { ...user, hasVoted: true };
//       localStorage.setItem('user', JSON.stringify(updatedUser));
//     } catch (err) {
//       setMsg({ type: 'error', text: err.response?.data?.message || 'Invalid OTP!' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleLogout = () => {
//     localStorage.clear();
//     navigate('/');
//   };

//   return (
//     <div>
//       <div className="navbar">
//         <h2>🗳️ Voter Portal — {user.name}</h2>
//         <button className="logout-btn" onClick={handleLogout}>Logout</button>
//       </div>

//       <div className="container">
//         {/* UNIVERSITY / COLLEGE INFORMATION BANNER */}
//         <div
//           className="card"
//           style={{
//             // background: 'linear-gradient(135deg, #1e3a8a, #0f172a)',
//             // color: 'white',
//             // border: 'none',
//             // position: 'relative',
//             // overflow: 'hidden'
//             background:
//               "linear-gradient(135deg, rgba(15, 23, 42, 0.90), rgba(30, 58, 138, 0.85)), url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=80') center/cover no-repeat",
//             color: 'white',
//             border: 'none',
//             borderTop: '4px solid #f97316',
//             position: 'relative',
//             overflow: 'hidden'
//           }}
//         >
//           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
//             <div>
//               <span style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
//                 🏛️ OFFICIAL CAMPUS ELECTION COMMISSION
//               </span>
//               <h2 style={{ fontSize: '1.5rem', marginTop: '10px', marginBottom: '6px' }}>
//                 Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal
//               </h2>
//               <p style={{ color: '#cbd5e1', fontSize: '0.92rem', maxWidth: '720px', lineHeight: '1.5' }}>
//                 Welcome to the Annual Student Council Digital Election 2026. Every registered student holds <strong>1 encrypted ballot</strong>. Please review each candidate&apos;s profile and manifesto carefully before casting your vote.
//               </p>
//             </div>
//             <div style={{ background: 'rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: '10px', fontSize: '0.84rem', minWidth: '210px' }}>
//               <p style={{ color: '#94a3b8', marginBottom: '4px' }}>Voter Guidelines:</p>
//               <p>✅ One-Time OTP Verified Vote</p>
//               <p>🔒 100% Anonymous Ballot</p>
//               <p>⛔ No Changes After Lock</p>
//             </div>
//           </div>
//         </div>

//         {msg.text && (
//           <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
//             {msg.text}
//           </div>
//         )}

//         {hasVoted ? (
//           <div className="card" style={{ textAlign: 'center', padding: '55px 25px', border: '2px solid #10b981' }}>
//             <h1 style={{ fontSize: '3.2rem', marginBottom: '12px' }}>🔒✅</h1>
//             <h2 style={{ color: '#047857', marginBottom: '10px' }}>Aapka Vote Safaltapoorvak Darj Ho Chuka Hai!</h2>
//             <p style={{ color: '#475569', maxWidth: '520px', margin: '0 auto 20px', lineHeight: '1.6' }}>
//               Suraksha niyamon ke anusaar aapka voting data permanently lock kar diya gaya hai. Ab aap dobara kisi bhi candidate ko vote nahi de sakte.
//             </p>
//             <div style={{ display: 'inline-block', background: '#f1f5f9', padding: '10px 18px', borderRadius: '8px', fontSize: '0.85rem', color: '#334155', fontWeight: '600' }}>
//               Voter ID: {user.email} • Status: VERIFIED & LOCKED
//             </div>
//           </div>
//         ) : (
//           <div className="card">
//             <h3 style={{ marginBottom: '6px' }}>Official Candidate Ballot</h3>
//             <p style={{ color: '#64748b', marginBottom: '22px', fontSize: '0.9rem' }}>
//               Candidate ka manifesto padhne ke liye <strong>&quot;View Manifesto&quot;</strong> par click karein, aur vote dene ke liye <strong>&quot;Cast Vote&quot;</strong> chunein.
//             </p>

//             {candidates.length === 0 ? (
//               <p style={{ color: '#64748b' }}>Abhi tak koi candidate register nahi hua hai.</p>
//             ) : (
//               <div className="grid-cards">
//                 {candidates.map((c) => (
//                   <div key={c._id} className="candidate-card">
//                     <div>
//                       {/* Candidate Photo ya Initials Avatar */}
//                       {c.photo ? (
//                         <img
//                           src={c.photo}
//                           alt={c.name}
//                           style={{
//                             width: '72px',
//                             height: '72px',
//                             borderRadius: '14px',
//                             objectFit: 'cover',
//                             marginBottom: '14px',
//                             border: '2px solid #bfdbfe'
//                           }}
//                         />
//                       ) : (
//                         <div className="avatar-circle" style={{ width: '72px', height: '72px', fontSize: '1.6rem' }}>
//                           {c.name.charAt(0).toUpperCase()}
//                         </div>
//                       )}

//                       <h3 style={{ color: '#1e3a8a', marginBottom: '3px' }}>{c.name}</h3>
//                       <p style={{ color: '#2563eb', fontWeight: '600', fontSize: '0.85rem', marginBottom: '2px' }}>
//                         {c.partyOrPosition}
//                       </p>
//                       <p style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: '12px' }}>
//                         🎓 {c.department || 'B.Tech CSE'}
//                       </p>

//                       {/* Short Manifesto Preview */}
//                       <p
//                         style={{
//                           fontSize: '0.86rem',
//                           color: '#475569',
//                           background: '#f8fafc',
//                           padding: '10px',
//                           borderRadius: '8px',
//                           marginBottom: '16px',
//                           border: '1px solid #e2e8f0',
//                           display: '-webkit-box',
//                           WebkitLineClamp: 2,
//                           WebkitBoxOrient: 'vertical',
//                           overflow: 'hidden'
//                         }}
//                       >
//                         &ldquo;{c.manifesto}&rdquo;
//                       </p>
//                     </div>

//                     <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
//                       <button
//                         type="button"
//                         onClick={() => setManifestoCandidate(c)}
//                         style={{
//                           padding: '9px 14px',
//                           borderRadius: '8px',
//                           border: '1.5px solid #cbd5e1',
//                           background: '#ffffff',
//                           color: '#1e3a8a',
//                           fontWeight: '600',
//                           fontSize: '0.88rem',
//                           cursor: 'pointer'
//                         }}
//                       >
//                         📜 View Full Manifesto
//                       </button>

//                       <button
//                         className="btn btn-success"
//                         disabled={loading}
//                         onClick={() => initiateVote(c)}
//                       >
//                         ✅ Cast Vote for {c.name.split(' ')[0]}
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}

//         {/* MODAL 1: CANDIDATE FULL MANIFESTO & PROFILE */}
//         {manifestoCandidate && (
//           <div className="modal-overlay" onClick={() => setManifestoCandidate(null)}>
//             <div className="modal-box" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
//               <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
//                 {manifestoCandidate.photo ? (
//                   <img
//                     src={manifestoCandidate.photo}
//                     alt={manifestoCandidate.name}
//                     style={{ width: '80px', height: '80px', borderRadius: '14px', objectFit: 'cover', border: '2px solid #2563eb' }}
//                   />
//                 ) : (
//                   <div className="avatar-circle" style={{ width: '80px', height: '80px', fontSize: '1.8rem', marginBottom: 0 }}>
//                     {manifestoCandidate.name.charAt(0).toUpperCase()}
//                   </div>
//                 )}
//                 <div>
//                   <h3 style={{ color: '#0f172a', marginBottom: '4px' }}>{manifestoCandidate.name}</h3>
//                   <p style={{ color: '#2563eb', fontWeight: '600', fontSize: '0.9rem' }}>{manifestoCandidate.partyOrPosition}</p>
//                   <p style={{ color: '#64748b', fontSize: '0.84rem' }}>🎓 {manifestoCandidate.department}</p>
//                 </div>
//               </div>

//               <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
//                 <h4 style={{ fontSize: '0.9rem', color: '#1e3a8a', marginBottom: '8px' }}>📜 Official Election Manifesto & Vision</h4>
//                 <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
//                   {manifestoCandidate.manifesto}
//                 </p>
//               </div>

//               <div style={{ display: 'flex', gap: '10px' }}>
//                 <button
//                   className="btn btn-success"
//                   onClick={() => {
//                     const cand = manifestoCandidate;
//                     setManifestoCandidate(null);
//                     initiateVote(cand);
//                   }}
//                 >
//                   Vote for {manifestoCandidate.name}
//                 </button>
//                 <button
//                   type="button"
//                   className="btn"
//                   style={{ background: '#64748b' }}
//                   onClick={() => setManifestoCandidate(null)}
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* MODAL 2: OTP CONFIRMATION */}
//         {selectedCandidate && (
//           <div className="modal-overlay">
//             <div className="modal-box">
//               <h3 style={{ marginBottom: '10px' }}>📧 Email OTP Verification</h3>
//               <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '14px' }}>
//                 Kya aap confirm <strong>{selectedCandidate.name}</strong> ko vote dena chahte hain? Ek baar vote karne ke baad aapka account lock ho jayega.
//               </p>

//               <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', borderLeft: '4px solid #2563eb', color: '#1e3a8a' }}>
//                 📩 <strong>{user.email}</strong> par bheja gaya 6-digit OTP enter karein (Inbox ya Spam folder check karein).
//               </div>

//               <form onSubmit={confirmVoteWithOtp}>
//                 <div className="form-group">
//                   <label>Enter 6-Digit OTP</label>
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
//                     {loading ? 'Verifying...' : 'Confirm & Lock Vote'}
//                   </button>
//                   <button
//                     type="button"
//                     className="btn"
//                     style={{ background: '#64748b' }}
//                     onClick={() => { setSelectedCandidate(null); setOtp(''); }}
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

export default function Voter() {
  const [isFaceVerified, setIsFaceVerified] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [isElectionActive, setIsElectionActive] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [manifestoCandidate, setManifestoCandidate] = useState(null);
  const [otp, setOtp] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const loadBallot = async () => {
    try {
      const { data } = await API.get('/vote/candidates');
      setCandidates(data.candidates);
      setHasVoted(data.hasVoted);
      if (typeof data.isElectionActive === 'boolean') {
        setIsElectionActive(data.isElectionActive);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user.role !== 'voter') {
      navigate('/');
      return;
    }
    loadBallot();

    // const socket = io('http://localhost:5000');
    const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
    const socket = io(SOCKET_URL);
    socket.on('electionStatusChanged', (data) => {
      setIsElectionActive(data.isActive);
      if (!data.isActive) setSelectedCandidate(null);
    });

    return () => socket.disconnect();
  }, []);

  // Face Verification Gate Handler
  const handleVerifyFace = async (liveDescriptor) => {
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
      setMsg({ type: 'error', text: err.response?.data?.message || 'Face verification fail ho gayi!' });
    }
  };

  const initiateVote = async (candidate) => {
    setMsg({ type: '', text: '' });
    setLoading(true);
    try {
      const { data } = await API.post('/vote/send-otp');
      setSelectedCandidate(candidate);
      setMsg({ type: 'success', text: data.message });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'OTP send failed!' });
    } finally {
      setLoading(false);
    }
  };

  const confirmVoteWithOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post('/vote/cast-vote', {
        candidateId: selectedCandidate._id,
        otp
      });
      setHasVoted(true);
      setSelectedCandidate(null);
      setOtp('');
      setMsg({ type: 'success', text: data.message });

      const updatedUser = { ...user, hasVoted: true };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Invalid OTP!' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div>
      <div className="navbar">
        <h2>🗳️ Voter Portal — {user.name}</h2>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>

      <div className="container">
        {msg.text && (
          <div className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            {msg.text}
          </div>
        )}

        {/* STEP 1: MANDATORY FACE BIOMETRIC GATE BEFORE ENTERING BALLOT */}
        {!isFaceVerified ? (
          <div className="card" style={{ maxWidth: '520px', margin: '30px auto', textAlign: 'center', borderTop: '4px solid #f97316' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                background: '#eff6ff',
                color: '#1d4ed8',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                margin: '0 auto 12px',
                border: '1.5px solid #bfdbfe'
              }}
            >
              🧬
            </div>
            <h2 style={{ color: '#0f172a', marginBottom: '6px' }}>Biometric Face Authentication</h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
              Namaste <strong>{user.name}</strong>! Voter Portal mein enter karne ke liye apna live face scan verify karein.
            </p>
            <FaceScanner buttonLabel="🔍 Verify My Face & Enter" onCapture={handleVerifyFace} />
          </div>
        ) : (
          <>
            {/* UNIVERSITY / COLLEGE INFORMATION BANNER WITH ON-GROUND PHOTO */}
            <div
              className="card"
              style={{
                background:
                  "linear-gradient(135deg, rgba(15, 23, 42, 0.90), rgba(30, 58, 138, 0.85)), url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=80') center/cover no-repeat",
                color: 'white',
                border: 'none',
                borderTop: '4px solid #f97316',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <span style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '4px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
                    🏛️ OFFICIAL CAMPUS ELECTION COMMISSION
                  </span>
                  <h2 style={{ fontSize: '1.5rem', marginTop: '10px', marginBottom: '6px' }}>
                    Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal
                  </h2>
                  <p style={{ color: '#cbd5e1', fontSize: '0.92rem', maxWidth: '720px', lineHeight: '1.5' }}>
                    Welcome to the Annual Student Council Digital Election 2026. Every registered student holds <strong>1 encrypted ballot</strong>. Please review each candidate&apos;s profile and manifesto carefully before casting your vote.
                  </p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: '10px', fontSize: '0.84rem', minWidth: '215px' }}>
                  <p style={{ color: '#94a3b8', marginBottom: '4px' }}>Security Status:</p>
                  <p>🧬 Biometric Face Verified</p>
                  <p>✅ One-Time Gmail OTP Vote</p>
                  <p>🔒 100% Anonymous Ballot</p>
                </div>
              </div>
            </div>

            {hasVoted ? (
              <div className="card" style={{ textAlign: 'center', padding: '55px 25px', border: '2px solid #10b981' }}>
                <h1 style={{ fontSize: '3.2rem', marginBottom: '12px' }}>🔒✅</h1>
                <h2 style={{ color: '#047857', marginBottom: '10px' }}>Aapka Vote Safaltapoorvak Darj Ho Chuka Hai!</h2>
                <p style={{ color: '#475569', maxWidth: '520px', margin: '0 auto 20px', lineHeight: '1.6' }}>
                  Suraksha niyamon ke anusaar aapka voting data permanently lock kar diya gaya hai. Ab aap dobara kisi bhi candidate ko vote nahi de sakte.
                </p>
                <div style={{ display: 'inline-block', background: '#f1f5f9', padding: '10px 18px', borderRadius: '8px', fontSize: '0.85rem', color: '#334155', fontWeight: '600' }}>
                  Voter ID: {user.email} • Status: VERIFIED &amp; LOCKED
                </div>
              </div>
            ) : !isElectionActive ? (
              <div className="card" style={{ textAlign: 'center', padding: '55px 25px', border: '2px solid #ef4444' }}>
                <h1 style={{ fontSize: '3.2rem', marginBottom: '12px' }}>⛔🕒</h1>
                <h2 style={{ color: '#b91c1c', marginBottom: '10px' }}>Voting Abhi Band (Closed) Hai!</h2>
                <p style={{ color: '#475569', maxWidth: '500px', margin: '0 auto' }}>
                  Super Admin dwara election ko abhi pause ya close kar diya gaya hai. Jab voting dobara start hogi toh ballot automatically khul jayega.
                </p>
              </div>
            ) : (
              <div className="card">
                <h3 style={{ marginBottom: '6px' }}>Official Candidate Ballot</h3>
                <p style={{ color: '#64748b', marginBottom: '22px', fontSize: '0.9rem' }}>
                  Candidate ka manifesto padhne ke liye <strong>&quot;View Full Manifesto&quot;</strong> par click karein, aur vote dene ke liye <strong>&quot;Cast Vote&quot;</strong> chunein.
                </p>

                {candidates.length === 0 ? (
                  <p style={{ color: '#64748b' }}>Abhi tak koi candidate register nahi hua hai.</p>
                ) : (
                  <div className="grid-cards">
                    {candidates.map((c) => (
                      <div key={c._id} className="candidate-card">
                        <div>
                          {c.photo ? (
                            <img
                              src={c.photo}
                              alt={c.name}
                              style={{
                                width: '72px',
                                height: '72px',
                                borderRadius: '14px',
                                objectFit: 'cover',
                                marginBottom: '14px',
                                border: '2px solid #bfdbfe'
                              }}
                            />
                          ) : (
                            <div className="avatar-circle" style={{ width: '72px', height: '72px', fontSize: '1.6rem' }}>
                              {c.name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <h3 style={{ color: '#1e3a8a', marginBottom: '3px' }}>{c.name}</h3>
                          <p style={{ color: '#2563eb', fontWeight: '600', fontSize: '0.85rem', marginBottom: '2px' }}>
                            {c.partyOrPosition}
                          </p>
                          <p style={{ color: '#64748b', fontSize: '0.82rem', marginBottom: '12px' }}>
                            🎓 {c.department || 'B.Tech CSE'}
                          </p>

                          <p
                            style={{
                              fontSize: '0.86rem',
                              color: '#475569',
                              background: '#f8fafc',
                              padding: '10px',
                              borderRadius: '8px',
                              marginBottom: '16px',
                              border: '1px solid #e2e8f0',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}
                          >
                            &ldquo;{c.manifesto}&rdquo;
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => setManifestoCandidate(c)}
                            style={{
                              padding: '9px 14px',
                              borderRadius: '8px',
                              border: '1.5px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#1e3a8a',
                              fontWeight: '600',
                              fontSize: '0.88rem',
                              cursor: 'pointer'
                            }}
                          >
                            📜 View Full Manifesto
                          </button>

                          <button
                            className="btn btn-success"
                            disabled={loading}
                            onClick={() => initiateVote(c)}
                          >
                            ✅ Cast Vote for {c.name.split(' ')[0]}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MODAL 1: CANDIDATE FULL MANIFESTO & PROFILE */}
            {manifestoCandidate && (
              <div className="modal-overlay" onClick={() => setManifestoCandidate(null)}>
                <div className="modal-box" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    {manifestoCandidate.photo ? (
                      <img
                        src={manifestoCandidate.photo}
                        alt={manifestoCandidate.name}
                        style={{ width: '80px', height: '80px', borderRadius: '14px', objectFit: 'cover', border: '2px solid #2563eb' }}
                      />
                    ) : (
                      <div className="avatar-circle" style={{ width: '80px', height: '80px', fontSize: '1.8rem', marginBottom: 0 }}>
                        {manifestoCandidate.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 style={{ color: '#0f172a', marginBottom: '4px' }}>{manifestoCandidate.name}</h3>
                      <p style={{ color: '#2563eb', fontWeight: '600', fontSize: '0.9rem' }}>{manifestoCandidate.partyOrPosition}</p>
                      <p style={{ color: '#64748b', fontSize: '0.84rem' }}>🎓 {manifestoCandidate.department}</p>
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '18px' }}>
                    <h4 style={{ fontSize: '0.9rem', color: '#1e3a8a', marginBottom: '8px' }}>📜 Official Election Manifesto &amp; Vision</h4>
                    <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                      {manifestoCandidate.manifesto}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      className="btn btn-success"
                      onClick={() => {
                        const cand = manifestoCandidate;
                        setManifestoCandidate(null);
                        initiateVote(cand);
                      }}
                    >
                      Vote for {manifestoCandidate.name}
                    </button>
                    <button
                      type="button"
                      className="btn"
                      style={{ background: '#64748b' }}
                      onClick={() => setManifestoCandidate(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* MODAL 2: OTP CONFIRMATION */}
            {selectedCandidate && (
              <div className="modal-overlay">
                <div className="modal-box">
                  <h3 style={{ marginBottom: '10px' }}>📧 Email OTP Verification</h3>
                  <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '14px' }}>
                    Kya aap confirm <strong>{selectedCandidate.name}</strong> ko vote dena chahte hain? Ek baar vote karne ke baad aapka account lock ho jayega.
                  </p>

                  <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '16px', borderLeft: '4px solid #2563eb', color: '#1e3a8a' }}>
                    📩 <strong>{user.email}</strong> par bheja gaya 6-digit OTP enter karein (Inbox ya Spam folder check karein).
                  </div>

                  <form onSubmit={confirmVoteWithOtp}>
                    <div className="form-group">
                      <label>Enter 6-Digit OTP</label>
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
                        {loading ? 'Verifying...' : 'Confirm & Lock Vote'}
                      </button>
                      <button
                        type="button"
                        className="btn"
                        style={{ background: '#64748b' }}
                        onClick={() => { setSelectedCandidate(null); setOtp(''); }}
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
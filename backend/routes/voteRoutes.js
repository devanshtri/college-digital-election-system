// const express = require('express');
// const nodemailer = require('nodemailer');
// const User = require('../models/User');
// const Candidate = require('../models/Candidate');
// const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// const router = express.Router();

// // Gmail Transporter Setup (100% Free Real Email OTP)
// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS
//   }
// });

// // 1. Voter ke liye Candidates ki list (BINA voteCount ke!)
// router.get('/candidates', protect, authorizeRoles('voter'), async (req, res) => {
//   try {
//     const candidates = await Candidate.find().select('-voteCount');
//     res.json({
//       candidates,
//       hasVoted: req.user.hasVoted
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error: ' + error.message });
//   }
// });

// // 2. Vote Confirmation ke liye REAL Gmail OTP Bhejna
// router.post('/send-otp', protect, authorizeRoles('voter'), async (req, res) => {
//   try {
//     const voter = await User.findById(req.user._id);

//     if (voter.hasVoted) {
//       return res.status(400).json({ message: 'Aap pehle hi apna vote daal chuke hain! Aapka account lock hai.' });
//     }

//     // 6-digit random OTP generate karein
//     const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
//     voter.otp = generatedOtp;
//     voter.otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minute valid
//     await voter.save();

//     // Voter ke registered Gmail par real OTP bhejna
//     await transporter.sendMail({
//       from: `"College Digital Election" <${process.env.EMAIL_USER}>`,
//       to: voter.email,
//       subject: '🗳️ Vote Confirmation OTP - College Digital Election',
//       html: `
//         <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px; max-width: 480px;">
//           <h2 style="color: #1e3a8a;">College Digital Election</h2>
//           <p>Namaste <strong>${voter.name}</strong>,</p>
//           <p>Aap apna vote confirm karne ja rahe hain. Kripya neeche diya gaya 6-digit OTP enter karein:</p>
//           <div style="background: #eff6ff; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
//             <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8;">${generatedOtp}</span>
//           </div>
//           <p style="color: #dc2626; font-size: 13px;"><strong>Note:</strong> Ek baar vote confirm hone ke baad aapka account permanently lock ho jayega. Ye OTP 5 minute tak valid hai.</p>
//         </div>
//       `
//     });

//     console.log(`✅ Real Gmail OTP sent to ${voter.email}`);

//     res.json({
//       message: `Confirmation OTP aapke registered Gmail (${voter.email}) par bhej diya gaya hai! Kripya apna inbox check karein.`
//     });
//   } catch (error) {
//     console.error('Email OTP Error:', error.message);
//     res.status(500).json({ message: 'Email OTP bhejne mein error aaya. Kripya .env mein EMAIL_USER aur EMAIL_PASS check karein.' });
//   }
// });

// // 3. OTP Verify karke Final Vote Cast karna + Voter Lock
// router.post('/cast-vote', protect, authorizeRoles('voter'), async (req, res) => {
//   try {
//     const { candidateId, otp } = req.body;
//     const voter = await User.findById(req.user._id);

//     if (voter.hasVoted) {
//       return res.status(400).json({ message: 'Aap pehle hi vote kar chuke hain! Dobara vote allowed nahi hai.' });
//     }

//     if (!voter.otp || voter.otp !== otp || voter.otpExpires < Date.now()) {
//       return res.status(400).json({ message: 'Galat ya Expired OTP! Kripya sahi OTP dalein.' });
//     }

//     const candidate = await Candidate.findById(candidateId);
//     if (!candidate) {
//       return res.status(404).json({ message: 'Candidate nahi mila!' });
//     }

//     candidate.voteCount += 1;
//     await candidate.save();

//     voter.hasVoted = true;
//     voter.otp = null;
//     voter.otpExpires = null;
//     await voter.save();

//     const updatedResults = await Candidate.find();
//     req.io.emit('voteUpdated', updatedResults);

//     res.json({
//       message: 'Aapka vote safaltapoorvak darj ho gaya hai! Ab aapka voting panel lock ho chuka hai.',
//       hasVoted: true
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Vote darj karne mein error: ' + error.message });
//   }
// });

// // 4. Live Election Results (SIRF Super Admin ke liye!)
// router.get('/results', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const candidates = await Candidate.find().sort({ voteCount: -1 });
//     const totalVoters = await User.countDocuments({ role: 'voter' });
//     const votedCount = await User.countDocuments({ role: 'voter', hasVoted: true });

//     res.json({
//       candidates,
//       stats: {
//         totalVoters,
//         votedCount,
//         pendingVotes: totalVoters - votedCount
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Results fetch error: ' + error.message });
//   }
// });

// module.exports = router;


const express = require('express');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const ElectionConfig = require('../models/ElectionConfig');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Helper: Get current election status
const getElectionStatus = async () => {
  let config = await ElectionConfig.findOne();
  if (!config) {
    config = await ElectionConfig.create({ isActive: true });
  }
  return config.isActive;
};

// 1. Voter ke liye Candidates + Election Active Status
router.get('/candidates', protect, authorizeRoles('voter'), async (req, res) => {
  try {
    const candidates = await Candidate.find().select('-voteCount');
    const isElectionActive = await getElectionStatus();
    res.json({
      candidates,
      hasVoted: req.user.hasVoted,
      isElectionActive
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// 2. Vote Confirmation ke liye REAL Gmail OTP Bhejna
router.post('/send-otp', protect, authorizeRoles('voter'), async (req, res) => {
  try {
    const isElectionActive = await getElectionStatus();
    if (!isElectionActive) {
      return res.status(403).json({ message: '⛔ Voting abhi band (closed) hai! Super Admin ne election pause/stop kar rakha hai.' });
    }

    const voter = await User.findById(req.user._id);
    if (voter.hasVoted) {
      return res.status(400).json({ message: 'Aap pehle hi apna vote daal chuke hain! Aapka account lock hai.' });
    }

    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    voter.otp = generatedOtp;
    voter.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await voter.save();

    await transporter.sendMail({
      from: `"College Digital Election" <${process.env.EMAIL_USER}>`,
      to: voter.email,
      subject: '🗳️ Vote Confirmation OTP - College Digital Election',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px; max-width: 480px;">
          <h2 style="color: #1e3a8a;">College Digital Election</h2>
          <p>Namaste <strong>${voter.name}</strong>,</p>
          <p>Aap apna vote confirm karne ja rahe hain. Kripya neeche diya gaya 6-digit OTP enter karein:</p>
          <div style="background: #eff6ff; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8;">${generatedOtp}</span>
          </div>
          <p style="color: #dc2626; font-size: 13px;"><strong>Note:</strong> Ek baar vote confirm hone ke baad aapka account permanently lock ho jayega. Ye OTP 5 minute tak valid hai.</p>
        </div>
      `
    });

    res.json({
      message: `Confirmation OTP aapke registered Gmail (${voter.email}) par bhej diya gaya hai!`
    });
  } catch (error) {
    console.error('Email OTP Error:', error.message);
    res.status(500).json({ message: 'Email OTP bhejne mein error aaya.' });
  }
});

// 3. OTP Verify karke Final Vote Cast karna + Voter Lock
router.post('/cast-vote', protect, authorizeRoles('voter'), async (req, res) => {
  try {
    const isElectionActive = await getElectionStatus();
    if (!isElectionActive) {
      return res.status(403).json({ message: '⛔ Voting samapt ho chuki hai! Ab vote darj nahi kiya ja sakta.' });
    }

    const { candidateId, otp } = req.body;
    const voter = await User.findById(req.user._id);

    if (voter.hasVoted) {
      return res.status(400).json({ message: 'Aap pehle hi vote kar chuke hain! Dobara vote allowed nahi hai.' });
    }

    if (!voter.otp || voter.otp !== otp || voter.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'Galat ya Expired OTP! Kripya sahi OTP dalein.' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate nahi mila!' });
    }

    candidate.voteCount += 1;
    await candidate.save();

    voter.hasVoted = true;
    voter.otp = null;
    voter.otpExpires = null;
    await voter.save();

    const updatedResults = await Candidate.find();
    req.io.emit('voteUpdated', updatedResults);

    res.json({
      message: 'Aapka vote safaltapoorvak darj ho gaya hai! Ab aapka voting panel lock ho chuka hai.',
      hasVoted: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Vote darj karne mein error: ' + error.message });
  }
});

// 4. Live Election Results + Election Status (SIRF Super Admin ke liye!)
router.get('/results', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ voteCount: -1 });
    const totalVoters = await User.countDocuments({ role: 'voter' });
    const votedCount = await User.countDocuments({ role: 'voter', hasVoted: true });
    const isElectionActive = await getElectionStatus();

    res.json({
      candidates,
      isElectionActive,
      stats: {
        totalVoters,
        votedCount,
        pendingVotes: totalVoters - votedCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Results fetch error: ' + error.message });
  }
});

module.exports = router;
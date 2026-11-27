// const express = require('express');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// const router = express.Router();

// // POST /api/auth/login (Voter, Admin, Super Admin teeno ke liye)
// router.post('/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // Check karein ki user registered hai ya nahi
//     const user = await User.findOne({ email: email.toLowerCase().trim() });
//     if (!user) {
//       return res.status(401).json({
//         message: 'Aap registered nahi hain! Kripya Admin ya Super Admin se sampark karein.'
//       });
//     }

//     // Password match karein
//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Galat Email ya Password!' });
//     }

//     // JWT Token generate karein
//     const token = jwt.sign(
//       { id: user._id, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: '1d' }
//     );

//     res.json({
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         mobile: user.mobile,
//         role: user.role,
//         hasVoted: user.hasVoted
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error: ' + error.message });
//   }
// });

// module.exports = router;




// const express = require('express');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// const router = express.Router();

// // Helper: Euclidean Distance calculate karne ke liye (0.50 se kam = Same Person)
// const getEuclideanDistance = (arr1, arr2) => {
//   if (!arr1 || !arr2 || arr1.length !== arr2.length) return 1.0;
//   let sum = 0;
//   for (let i = 0; i < arr1.length; i++) {
//     sum += (arr1[i] - arr2[i]) ** 2;
//   }
//   return Math.sqrt(sum);
// };

// // POST /api/auth/login (Super Admin, Admin & Voter Login)
// router.post('/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({ email: email.toLowerCase().trim() });

//     if (!user) {
//       return res.status(401).json({ message: 'Invalid Email ID ya Password!' });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Invalid Email ID ya Password!' });
//     }

//     const token = jwt.sign(
//       { id: user._id, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: '1d' }
//     );

//     res.json({
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         hasVoted: user.hasVoted,
//         hasFaceRegistered: user.faceDescriptor && user.faceDescriptor.length > 0
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error: ' + error.message });
//   }
// });

// // POST /api/auth/verify-face (Voter login ke baad live webcam face match karne ke liye)
// router.post('/verify-face', async (req, res) => {
//   try {
//     const { userId, liveDescriptor } = req.body;
//     const user = await User.findById(userId);

//     if (!user || user.role !== 'voter') {
//       return res.status(404).json({ message: 'Voter record nahi mila!' });
//     }

//     if (!user.faceDescriptor || user.faceDescriptor.length === 0) {
//       return res.status(400).json({
//         message: 'Is voter ka face biometric registered nahi hai! Admin se dobara register karwayein.'
//       });
//     }

//     const distance = getEuclideanDistance(user.faceDescriptor, liveDescriptor);
//     const isMatch = distance < 0.50;

//     if (!isMatch) {
//       return res.status(401).json({
//         verified: false,
//         message: '❌ Face Match Failed! Aapka chehra registered voter se match nahi kar raha hai.'
//       });
//     }

//     res.json({
//       verified: true,
//       message: '✅ Biometric Face Verified! Voter Portal unlock ho gaya hai.'
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Face verification error: ' + error.message });
//   }
// });

// module.exports = router;





// const express = require('express');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// const router = express.Router();

// // Helper: Euclidean Distance calculate karne ke liye (0.50 se kam = Same Person)
// const getEuclideanDistance = (arr1, arr2) => {
//   if (!arr1 || !arr2 || arr1.length !== arr2.length) return 1.0;
//   let sum = 0;
//   for (let i = 0; i < arr1.length; i++) {
//     sum += (arr1[i] - arr2[i]) ** 2;
//   }
//   return Math.sqrt(sum);
// };

// // POST /api/auth/login (Super Admin, Admin & Voter Login)
// router.post('/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({ email: email.toLowerCase().trim() });

//     if (!user) {
//       return res.status(401).json({ message: 'Invalid Email ID ya Password!' });
//     }

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       return res.status(401).json({ message: 'Invalid Email ID ya Password!' });
//     }

//     const token = jwt.sign(
//       { id: user._id, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: '1d' }
//     );

//     res.json({
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         hasVoted: user.hasVoted,
//         hasFaceRegistered: user.faceDescriptor && user.faceDescriptor.length > 0
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error: ' + error.message });
//   }
// });

// // POST /api/auth/verify-face (Admin aur Voter dono ke login ke baad live face match karne ke liye)
// router.post('/verify-face', async (req, res) => {
//   try {
//     const { userId, liveDescriptor } = req.body;
//     const user = await User.findById(userId);

//     if (!user || !['voter', 'admin'].includes(user.role)) {
//       return res.status(404).json({ message: 'User record nahi mila!' });
//     }

//     if (!user.faceDescriptor || user.faceDescriptor.length === 0) {
//       return res.status(400).json({
//         message: 'Is account ka face biometric registered nahi hai! Super Admin se dobara register karwayein.'
//       });
//     }

//     const distance = getEuclideanDistance(user.faceDescriptor, liveDescriptor);
//     const isMatch = distance < 0.50;

//     if (!isMatch) {
//       return res.status(401).json({
//         verified: false,
//         message: '❌ Face Match Failed! Aapka chehra registered record se match nahi kar raha hai.'
//       });
//     }

//     res.json({
//       verified: true,
//       message:
//         user.role === 'admin'
//           ? '✅ Admin Biometric Verified! Election Officer Desk unlock ho gaya hai.'
//           : '✅ Biometric Face Verified! Voter Portal unlock ho gaya hai.'
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Face verification error: ' + error.message });
//   }
// });

// module.exports = router;


const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Helper: Euclidean Distance calculate karne ke liye (0.50 se kam = Same Person)
const getEuclideanDistance = (arr1, arr2) => {
  if (!arr1 || !arr2 || arr1.length !== arr2.length) return 1.0;
  let sum = 0;
  for (let i = 0; i < arr1.length; i++) {
    sum += (arr1[i] - arr2[i]) ** 2;
  }
  return Math.sqrt(sum);
};

// POST /api/auth/login (Super Admin, Admin & Voter Login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(401).json({ message: 'Invalid Email ID ya Password!' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid Email ID ya Password!' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hasVoted: user.hasVoted,
        hasFaceRegistered: user.faceDescriptor && user.faceDescriptor.length > 0
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// POST /api/auth/register-superadmin-face (Super Admin ke pehli baar face biometric enroll karne ke liye)
router.post('/register-superadmin-face', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const { faceDescriptor } = req.body;
    if (!faceDescriptor || faceDescriptor.length === 0) {
      return res.status(400).json({ message: '⚠️ Face scan capture karna zaroori hai!' });
    }

    const superAdmin = await User.findById(req.user._id);
    if (!superAdmin) {
      return res.status(404).json({ message: 'Super Admin account nahi mila!' });
    }

    superAdmin.faceDescriptor = faceDescriptor;
    await superAdmin.save();

    res.json({
      verified: true,
      hasFaceRegistered: true,
      message: '✅ Super Admin Face Biometric successfully save aur verify ho gaya!'
    });
  } catch (error) {
    res.status(500).json({ message: 'Super Admin face save error: ' + error.message });
  }
});

// POST /api/auth/verify-face (Super Admin, Admin aur Voter teeno ke login ke baad live face match karne ke liye)
router.post('/verify-face', async (req, res) => {
  try {
    const { userId, liveDescriptor } = req.body;
    const user = await User.findById(userId);

    if (!user || !['voter', 'admin', 'superadmin'].includes(user.role)) {
      return res.status(404).json({ message: 'User record nahi mila!' });
    }

    if (!user.faceDescriptor || user.faceDescriptor.length === 0) {
      return res.status(400).json({
        needsRegistration: user.role === 'superadmin',
        message:
          user.role === 'superadmin'
            ? 'Super Admin ka face biometric abhi registered nahi hai. Pehle apna face register karein.'
            : 'Is account ka face biometric registered nahi hai! Super Admin se dobara register karwayein.'
      });
    }

    const distance = getEuclideanDistance(user.faceDescriptor, liveDescriptor);
    const isMatch = distance < 0.50;

    if (!isMatch) {
      return res.status(401).json({
        verified: false,
        message: '❌ Face Match Failed! Aapka chehra registered record se match nahi kar raha hai.'
      });
    }

    let successMsg = '✅ Biometric Face Verified! Voter Portal unlock ho gaya hai.';
    if (user.role === 'admin') {
      successMsg = '✅ Admin Biometric Verified! Election Officer Desk unlock ho gaya hai.';
    } else if (user.role === 'superadmin') {
      successMsg = '✅ Super Admin Biometric Verified! Command Center unlock ho gaya hai.';
    }

    res.json({
      verified: true,
      message: successMsg
    });
  } catch (error) {
    res.status(500).json({ message: 'Face verification error: ' + error.message });
  }
});

module.exports = router;
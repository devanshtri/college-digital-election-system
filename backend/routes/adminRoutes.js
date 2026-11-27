// const express = require('express');
// const bcrypt = require('bcryptjs');
// const User = require('../models/User');
// const Candidate = require('../models/Candidate');
// const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// const router = express.Router();

// // Helper function: Check karein ki Email ya Mobile pehle se kisi ko allot toh nahi
// const checkUniqueCredentials = async (email, mobile) => {
//   const cleanEmail = email.toLowerCase().trim();
//   const cleanMobile = mobile.trim();

//   const existingUser = await User.findOne({
//     $or: [{ email: cleanEmail }, { mobile: cleanMobile }]
//   });
//   if (existingUser) {
//     return existingUser.email === cleanEmail
//       ? 'Ye Email ID pehle se registered hai!'
//       : 'Ye Mobile Number pehle se registered hai!';
//   }

//   const existingCandidate = await Candidate.findOne({
//     $or: [{ email: cleanEmail }, { mobile: cleanMobile }]
//   });
//   if (existingCandidate) {
//     return existingCandidate.email === cleanEmail
//       ? 'Ye Email ID pehle se ek Candidate ko allotted hai!'
//       : 'Ye Mobile Number pehle se ek Candidate ko allotted hai!';
//   }

//   return null;
// };

// // 1. Register Voter (Admin aur Super Admin dono kar sakte hain)
// router.post('/register-voter', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password } = req.body;

//     if (!name || !email || !mobile || !password) {
//       return res.status(400).json({ message: 'Saari fields bharna zaroori hai!' });
//     }

//     const duplicateError = await checkUniqueCredentials(email, mobile);
//     if (duplicateError) {
//       return res.status(400).json({ message: duplicateError });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);
//     const voter = await User.create({
//       name,
//       email: email.toLowerCase().trim(),
//       mobile: mobile.trim(),
//       password: hashedPassword,
//       role: 'voter'
//     });

//     res.status(201).json({
//       message: `Voter "${voter.name}" successfully register ho gaye!`,
//       voter: { id: voter._id, name: voter.name, email: voter.email, mobile: voter.mobile }
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error: ' + error.message });
//   }
// });

// // 2. Register Admin (Sirf Super Admin kar sakta hai)
// router.post('/register-admin', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password } = req.body;

//     if (!name || !email || !mobile || !password) {
//       return res.status(400).json({ message: 'Saari fields bharna zaroori hai!' });
//     }

//     const duplicateError = await checkUniqueCredentials(email, mobile);
//     if (duplicateError) {
//       return res.status(400).json({ message: duplicateError });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);
//     const admin = await User.create({
//       name,
//       email: email.toLowerCase().trim(),
//       mobile: mobile.trim(),
//       password: hashedPassword,
//       role: 'admin'
//     });

//     res.status(201).json({
//       message: `Admin "${admin.name}" successfully register ho gaye!`,
//       admin: { id: admin._id, name: admin.name, email: admin.email, mobile: admin.mobile }
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error: ' + error.message });
//   }
// });

// // 3. Register Candidate (Sirf Super Admin kar sakta hai)
// router.post('/register-candidate', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, partyOrPosition } = req.body;

//     if (!name || !email || !mobile) {
//       return res.status(400).json({ message: 'Name, Email aur Mobile zaroori hai!' });
//     }

//     const duplicateError = await checkUniqueCredentials(email, mobile);
//     if (duplicateError) {
//       return res.status(400).json({ message: duplicateError });
//     }

//     const candidate = await Candidate.create({
//       name,
//       email: email.toLowerCase().trim(),
//       mobile: mobile.trim(),
//       partyOrPosition: partyOrPosition || 'Student Representative'
//     });

//     // Real-time update bhejein
//     req.io.emit('candidateAdded', candidate);

//     res.status(201).json({
//       message: `Candidate "${candidate.name}" successfully register ho gaye!`,
//       candidate
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error: ' + error.message });
//   }
// });

// module.exports = router;


// const express = require('express');
// const bcrypt = require('bcryptjs');
// const User = require('../models/User');
// const Candidate = require('../models/Candidate');
// const ElectionConfig = require('../models/ElectionConfig');
// const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// const router = express.Router();

// // Helper: Check duplicate email or mobile
// const checkDuplicates = async (email, mobile) => {
//   const existingUser = await User.findOne({ $or: [{ email }, { mobile }] });
//   const existingCandidate = await Candidate.findOne({ $or: [{ email }, { mobile }] });
//   return existingUser || existingCandidate;
// };

// // 1. Register Admin (Sirf Super Admin)
// router.post('/register-admin', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       role: 'admin',
//       registeredBy: req.user._id
//     });
//     res.status(201).json({ message: 'Admin successfully register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 2. Register Candidate with Photo & Manifesto (Sirf Super Admin)
// router.post('/register-candidate', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, partyOrPosition, department, photo, manifesto } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const candidate = await Candidate.create({
//       name,
//       email,
//       mobile,
//       partyOrPosition: partyOrPosition || 'Student Representative',
//       department: department || 'Computer Science & Engineering',
//       photo: photo || '',
//       manifesto: manifesto || 'Working towards better campus facilities, technical fests, and student representation.'
//     });
//     req.io.emit('candidateAdded', candidate);
//     res.status(201).json({ message: 'Candidate photo aur manifesto ke saath register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 3. Register Voter (Admin aur Super Admin dono — registeredBy track hota hai)
// router.post('/register-voter', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       role: 'voter',
//       registeredBy: req.user._id
//     });
//     res.status(201).json({ message: 'Voter successfully register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 4. Current Admin / Super Admin ke dwara register kiye gaye voters ki list
// router.get('/my-voters', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const myVoters = await User.find({ role: 'voter', registeredBy: req.user._id })
//       .select('name email mobile hasVoted createdAt')
//       .sort({ createdAt: -1 });
//     res.json(myVoters);
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching enrolled voters: ' + error.message });
//   }
// });

// // 5. Super Admin Audit Overview: Sabhi Admins + Unke Voters + Super Admin ke khud ke Users
// router.get('/admins-overview', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const admins = await User.find({ role: 'admin' })
//       .select('name email mobile createdAt')
//       .sort({ createdAt: -1 })
//       .lean();

//     // Har Admin ke dwara add kiye gaye voters attach karein
//     const adminsWithVoters = await Promise.all(
//       admins.map(async (admin) => {
//         const voters = await User.find({ role: 'voter', registeredBy: admin._id })
//           .select('name email mobile hasVoted createdAt')
//           .sort({ createdAt: -1 });
//         return {
//           ...admin,
//           votersCount: voters.length,
//           voters
//         };
//       })
//     );

//     // Super Admin ke dwara khud add kiye gaye sabhi users (Admins + Voters)
//     const superAdminAddedUsers = await User.find({
//       registeredBy: req.user._id,
//       role: { $in: ['admin', 'voter'] }
//     })
//       .select('name email mobile role hasVoted createdAt')
//       .sort({ createdAt: -1 });

//     res.json({
//       admins: adminsWithVoters,
//       superAdminUsers: superAdminAddedUsers
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Audit overview error: ' + error.message });
//   }
// });

// // 6. All Registered Voters List (Sirf Super Admin)
// router.get('/voters', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const voters = await User.find({ role: 'voter' })
//       .populate('registeredBy', 'name email role')
//       .select('name email mobile hasVoted registeredBy createdAt')
//       .sort({ createdAt: -1 });
//     res.json(voters);
//   } catch (error) {
//     res.status(500).json({ message: 'Voters list fetch error: ' + error.message });
//   }
// });

// // 7. Election Start / Stop Toggle (Sirf Super Admin)
// router.post('/toggle-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     let config = await ElectionConfig.findOne();
//     if (!config) {
//       config = await ElectionConfig.create({ isActive: true });
//     }
//     config.isActive = !config.isActive;
//     config.updatedAt = Date.now();
//     await config.save();

//     req.io.emit('electionStatusChanged', { isActive: config.isActive });

//     res.json({
//       message: config.isActive
//         ? '🟢 Election LIVE kar diya gaya hai! Ab voters vote daal sakte hain.'
//         : '🔴 Election STOP (Close) kar diya gaya hai! Ab koi vote nahi daal sakega.',
//       isActive: config.isActive
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Election toggle error: ' + error.message });
//   }
// });

// // 8. Reset Election Votes (Sirf Super Admin)
// router.post('/reset-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     await Candidate.updateMany({}, { $set: { voteCount: 0 } });
//     await User.updateMany({ role: 'voter' }, { $set: { hasVoted: false, otp: null, otpExpires: null } });

//     const updatedResults = await Candidate.find();
//     req.io.emit('voteUpdated', updatedResults);

//     res.json({ message: '🔄 Election successfully reset ho gaya! Sabhi votes 0 aur voters unlock kar diye gaye hain.' });
//   } catch (error) {
//     res.status(500).json({ message: 'Reset error: ' + error.message });
//   }
// });

// module.exports = router;


// const express = require('express');
// const bcrypt = require('bcryptjs');
// const User = require('../models/User');
// const Candidate = require('../models/Candidate');
// const ElectionConfig = require('../models/ElectionConfig');
// const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// const router = express.Router();

// // Helper: Check duplicate email or mobile
// const checkDuplicates = async (email, mobile) => {
//   const existingUser = await User.findOne({ $or: [{ email }, { mobile }] });
//   const existingCandidate = await Candidate.findOne({ $or: [{ email }, { mobile }] });
//   return existingUser || existingCandidate;
// };

// // 1. Register Admin (Sirf Super Admin)
// router.post('/register-admin', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       plainPassword: password,
//       role: 'admin',
//       registeredBy: req.user._id
//     });
//     res.status(201).json({ message: 'Admin successfully register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 2. Register Candidate with Photo & Manifesto (Sirf Super Admin)
// router.post('/register-candidate', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, partyOrPosition, department, photo, manifesto } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const candidate = await Candidate.create({
//       name,
//       email,
//       mobile,
//       partyOrPosition: partyOrPosition || 'Student Representative',
//       department: department || 'Computer Science & Engineering',
//       photo: photo || '',
//       manifesto: manifesto || 'Working towards better campus facilities, technical fests, and student representation.'
//     });
//     req.io.emit('candidateAdded', candidate);
//     res.status(201).json({ message: 'Candidate photo aur manifesto ke saath register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 3. Register Voter (Admin aur Super Admin dono)
// router.post('/register-voter', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       plainPassword: password,
//       role: 'voter',
//       registeredBy: req.user._id
//     });
//     res.status(201).json({ message: 'Voter successfully register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 4. Current Admin / Super Admin ke dwara register kiye gaye voters ki list (With Password)
// router.get('/my-voters', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const myVoters = await User.find({ role: 'voter', registeredBy: req.user._id })
//       .select('name email mobile plainPassword hasVoted createdAt')
//       .sort({ createdAt: -1 });
//     res.json(myVoters);
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching enrolled voters: ' + error.message });
//   }
// });

// // 5. Super Admin Audit Overview: Sabhi Admins + Unke Voters + Super Admin ke khud ke Users (With Passwords)
// router.get('/admins-overview', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const admins = await User.find({ role: 'admin' })
//       .select('name email mobile plainPassword createdAt')
//       .sort({ createdAt: -1 })
//       .lean();

//     const adminsWithVoters = await Promise.all(
//       admins.map(async (admin) => {
//         const voters = await User.find({ role: 'voter', registeredBy: admin._id })
//           .select('name email mobile plainPassword hasVoted createdAt')
//           .sort({ createdAt: -1 });
//         return {
//           ...admin,
//           votersCount: voters.length,
//           voters
//         };
//       })
//     );

//     const superAdminAddedUsers = await User.find({
//       registeredBy: req.user._id,
//       role: { $in: ['admin', 'voter'] }
//     })
//       .select('name email mobile plainPassword role hasVoted createdAt')
//       .sort({ createdAt: -1 });

//     res.json({
//       admins: adminsWithVoters,
//       superAdminUsers: superAdminAddedUsers
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Audit overview error: ' + error.message });
//   }
// });

// // 6. All Registered Voters List (Sirf Super Admin — With Password)
// router.get('/voters', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const voters = await User.find({ role: 'voter' })
//       .populate('registeredBy', 'name email role')
//       .select('name email mobile plainPassword hasVoted registeredBy createdAt')
//       .sort({ createdAt: -1 });
//     res.json(voters);
//   } catch (error) {
//     res.status(500).json({ message: 'Voters list fetch error: ' + error.message });
//   }
// });

// // 7. Election Start / Stop Toggle
// router.post('/toggle-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     let config = await ElectionConfig.findOne();
//     if (!config) {
//       config = await ElectionConfig.create({ isActive: true });
//     }
//     config.isActive = !config.isActive;
//     config.updatedAt = Date.now();
//     await config.save();

//     req.io.emit('electionStatusChanged', { isActive: config.isActive });

//     res.json({
//       message: config.isActive
//         ? '🟢 Election LIVE kar diya gaya hai! Ab voters vote daal sakte hain.'
//         : '🔴 Election STOP (Close) kar diya gaya hai! Ab koi vote nahi daal sakega.',
//       isActive: config.isActive
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Election toggle error: ' + error.message });
//   }
// });

// // 8. Reset Election Votes
// router.post('/reset-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     await Candidate.updateMany({}, { $set: { voteCount: 0 } });
//     await User.updateMany({ role: 'voter' }, { $set: { hasVoted: false, otp: null, otpExpires: null } });

//     const updatedResults = await Candidate.find();
//     req.io.emit('voteUpdated', updatedResults);

//     res.json({ message: '🔄 Election successfully reset ho gaya! Sabhi votes 0 aur voters unlock kar diye gaye hain.' });
//   } catch (error) {
//     res.status(500).json({ message: 'Reset error: ' + error.message });
//   }
// });

// module.exports = router;




// const express = require('express');
// const bcrypt = require('bcryptjs');
// const User = require('../models/User');
// const Candidate = require('../models/Candidate');
// const ElectionConfig = require('../models/ElectionConfig');
// const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// const router = express.Router();

// // Helper: Check duplicate email or mobile
// const checkDuplicates = async (email, mobile) => {
//   const existingUser = await User.findOne({ $or: [{ email }, { mobile }] });
//   const existingCandidate = await Candidate.findOne({ $or: [{ email }, { mobile }] });
//   return existingUser || existingCandidate;
// };

// // 1. Register Admin (Sirf Super Admin)
// router.post('/register-admin', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       plainPassword: password,
//       role: 'admin',
//       registeredBy: req.user._id
//     });
//     res.status(201).json({ message: 'Admin successfully register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 2. Register Candidate with Photo & Manifesto (Sirf Super Admin)
// router.post('/register-candidate', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, partyOrPosition, department, photo, manifesto } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const candidate = await Candidate.create({
//       name,
//       email,
//       mobile,
//       partyOrPosition: partyOrPosition || 'Student Representative',
//       department: department || 'Computer Science & Engineering',
//       photo: photo || '',
//       manifesto: manifesto || 'Working towards better campus facilities, technical fests, and student representation.'
//     });
//     req.io.emit('candidateAdded', candidate);
//     res.status(201).json({ message: 'Candidate photo aur manifesto ke saath register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 3. Register Voter with Face Biometric (Admin aur Super Admin dono)
// router.post('/register-voter', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password, faceDescriptor } = req.body;
//     if (!faceDescriptor || faceDescriptor.length === 0) {
//       return res.status(400).json({ message: '⚠️ Voter ka Face Scan capture karna zaroori hai!' });
//     }
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       plainPassword: password,
//       role: 'voter',
//       faceDescriptor,
//       registeredBy: req.user._id
//     });
//     res.status(201).json({ message: 'Voter Face Biometric ke saath successfully register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 4. Current Admin / Super Admin ke dwara register kiye gaye voters ki list
// router.get('/my-voters', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const myVoters = await User.find({ role: 'voter', registeredBy: req.user._id })
//       .select('name email mobile plainPassword hasVoted createdAt')
//       .sort({ createdAt: -1 });
//     res.json(myVoters);
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching enrolled voters: ' + error.message });
//   }
// });

// // 5. Super Admin Audit Overview: Sabhi Admins + Unke Voters + Super Admin ke khud ke Users
// router.get('/admins-overview', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const admins = await User.find({ role: 'admin' })
//       .select('name email mobile plainPassword createdAt')
//       .sort({ createdAt: -1 })
//       .lean();

//     const adminsWithVoters = await Promise.all(
//       admins.map(async (admin) => {
//         const voters = await User.find({ role: 'voter', registeredBy: admin._id })
//           .select('name email mobile plainPassword hasVoted createdAt')
//           .sort({ createdAt: -1 });
//         return {
//           ...admin,
//           votersCount: voters.length,
//           voters
//         };
//       })
//     );

//     const superAdminAddedUsers = await User.find({
//       registeredBy: req.user._id,
//       role: { $in: ['admin', 'voter'] }
//     })
//       .select('name email mobile plainPassword role hasVoted createdAt')
//       .sort({ createdAt: -1 });

//     res.json({
//       admins: adminsWithVoters,
//       superAdminUsers: superAdminAddedUsers
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Audit overview error: ' + error.message });
//   }
// });

// // 6. All Registered Voters List (Sirf Super Admin)
// router.get('/voters', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const voters = await User.find({ role: 'voter' })
//       .populate('registeredBy', 'name email role')
//       .select('name email mobile plainPassword hasVoted registeredBy createdAt')
//       .sort({ createdAt: -1 });
//     res.json(voters);
//   } catch (error) {
//     res.status(500).json({ message: 'Voters list fetch error: ' + error.message });
//   }
// });

// // 7. Election Start / Stop Toggle
// router.post('/toggle-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     let config = await ElectionConfig.findOne();
//     if (!config) {
//       config = await ElectionConfig.create({ isActive: true });
//     }
//     config.isActive = !config.isActive;
//     config.updatedAt = Date.now();
//     await config.save();

//     req.io.emit('electionStatusChanged', { isActive: config.isActive });

//     res.json({
//       message: config.isActive
//         ? '🟢 Election LIVE kar diya gaya hai! Ab voters vote daal sakte hain.'
//         : '🔴 Election STOP (Close) kar diya gaya hai! Ab koi vote nahi daal sakega.',
//       isActive: config.isActive
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Election toggle error: ' + error.message });
//   }
// });

// // 8. Reset Election Votes
// router.post('/reset-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     await Candidate.updateMany({}, { $set: { voteCount: 0 } });
//     await User.updateMany({ role: 'voter' }, { $set: { hasVoted: false, otp: null, otpExpires: null } });

//     const updatedResults = await Candidate.find();
//     req.io.emit('voteUpdated', updatedResults);

//     res.json({ message: '🔄 Election successfully reset ho gaya! Sabhi votes 0 aur voters unlock kar diye gaye hain.' });
//   } catch (error) {
//     res.status(500).json({ message: 'Reset error: ' + error.message });
//   }
// });

// module.exports = router;




// const express = require('express');
// const bcrypt = require('bcryptjs');
// const nodemailer = require('nodemailer');
// const User = require('../models/User');
// const Candidate = require('../models/Candidate');
// const ElectionConfig = require('../models/ElectionConfig');
// const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// const router = express.Router();

// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS
//   }
// });


// const isValidMobile = (mobile) => {
//   return /^\d{10}\$/.test(String(mobile || '').trim());
// };


// // Helper: Check duplicate email or mobile
// const checkDuplicates = async (email, mobile) => {
//   const existingUser = await User.findOne({ $or: [{ email: email.toLowerCase().trim() }, { mobile: mobile.trim() }] });
//   const existingCandidate = await Candidate.findOne({ $or: [{ email: email.toLowerCase().trim() }, { mobile: mobile.trim() }] });
//   return existingUser || existingCandidate;
// };

// // 0. Send Registration Confirmation OTP to Logged-In Officer's (Admin / Super Admin) Gmail
// router.post('/send-registration-otp', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, faceDescriptor, targetRole } = req.body;

//     if (!faceDescriptor || faceDescriptor.length === 0) {
//       return res.status(400).json({
//         message: `⚠️ ${targetRole === 'admin' ? 'Admin' : 'Voter'} ka Face Scan capture karna zaroori hai!`
//       });
//     }

//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }

//     const officer = await User.findById(req.user._id);
//     const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
//     officer.otp = generatedOtp;
//     officer.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
//     await officer.save();

//     const roleLabel = targetRole === 'admin' ? 'New Election Admin' : 'New Student Voter';

//     await transporter.sendMail({
//       from: `"College Digital Election Security" <${process.env.EMAIL_USER}>`,
//       to: officer.email,
//       subject: `🔐 Registration Approval OTP (${roleLabel}) - College Election`,
//       html: `
//         <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px; max-width: 480px;">
//           <h2 style="color: #1e3a8a;">Registration Authorization OTP</h2>
//           <p>Namaste <strong>${officer.name}</strong> (${officer.role.toUpperCase()}),</p>
//           <p>Aap <strong>${roleLabel}</strong> (<strong>${name}</strong> — ${email}) ko register karne ja rahe hain.</p>
//           <p>Final confirmation ke liye neeche diya gaya 6-digit OTP enter karein:</p>
//           <div style="background: #eff6ff; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
//             <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8;">${generatedOtp}</span>
//           </div>
//           <p style="color: #64748b; font-size: 13px;">Yeh OTP 5 minute tak valid hai. Agar aapne yeh request nahi ki hai toh ignore karein.</p>
//         </div>
//       `
//     });

//     res.json({
//       message: `📧 Confirmation OTP aapke registered Gmail (${officer.email}) par bhej diya gaya hai!`
//     });
//   } catch (error) {
//     console.error('Registration OTP Error:', error.message);
//     res.status(500).json({ message: 'OTP bhejne mein error aaya: ' + error.message });
//   }
// });

// // 1. Register Admin with Face Biometric + Super Admin OTP Verification (Sirf Super Admin)
// router.post('/register-admin', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password, faceDescriptor, otp } = req.body;

//     if (!faceDescriptor || faceDescriptor.length === 0) {
//       return res.status(400).json({ message: '⚠️ Admin ka Face Scan capture karna zaroori hai!' });
//     }

//     const superAdmin = await User.findById(req.user._id);
//     if (!otp || !superAdmin.otp || superAdmin.otp !== otp || superAdmin.otpExpires < Date.now()) {
//       return res.status(400).json({ message: '❌ Galat ya Expired OTP! Apne Gmail par aaya sahi OTP dalein.' });
//     }

//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       plainPassword: password,
//       role: 'admin',
//       faceDescriptor,
//       registeredBy: req.user._id
//     });

//     superAdmin.otp = null;
//     superAdmin.otpExpires = null;
//     await superAdmin.save();

//     res.status(201).json({ message: '✅ Admin Face Biometric aur OTP verification ke saath register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 2. Register Candidate with Photo & Manifesto (Sirf Super Admin)
// router.post('/register-candidate', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, partyOrPosition, department, photo, manifesto } = req.body;
//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }
//     const candidate = await Candidate.create({
//       name,
//       email,
//       mobile,
//       partyOrPosition: partyOrPosition || 'Student Representative',
//       department: department || 'Computer Science & Engineering',
//       photo: photo || '',
//       manifesto: manifesto || 'Working towards better campus facilities, technical fests, and student representation.'
//     });
//     req.io.emit('candidateAdded', candidate);
//     res.status(201).json({ message: 'Candidate photo aur manifesto ke saath register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 3. Register Voter with Face Biometric + Officer OTP Verification (Admin aur Super Admin dono)
// router.post('/register-voter', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const { name, email, mobile, password, faceDescriptor, otp } = req.body;

//     if (!faceDescriptor || faceDescriptor.length === 0) {
//       return res.status(400).json({ message: '⚠️ Voter ka Face Scan capture karna zaroori hai!' });
//     }

//     const officer = await User.findById(req.user._id);
//     if (!otp || !officer.otp || officer.otp !== otp || officer.otpExpires < Date.now()) {
//       return res.status(400).json({ message: '❌ Galat ya Expired OTP! Apne Gmail par aaya sahi OTP dalein.' });
//     }

//     if (await checkDuplicates(email, mobile)) {
//       return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
//     }

//     const hashedPassword = await bcrypt.hash(password, 10);
//     await User.create({
//       name,
//       email,
//       mobile,
//       password: hashedPassword,
//       plainPassword: password,
//       role: 'voter',
//       faceDescriptor,
//       registeredBy: req.user._id
//     });

//     officer.otp = null;
//     officer.otpExpires = null;
//     await officer.save();

//     res.status(201).json({ message: '✅ Voter Face Biometric aur OTP verification ke saath register ho gaya!' });
//   } catch (error) {
//     res.status(500).json({ message: 'Error: ' + error.message });
//   }
// });

// // 4. Current Admin / Super Admin ke dwara register kiye gaye voters ki list
// router.get('/my-voters', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
//   try {
//     const myVoters = await User.find({ role: 'voter', registeredBy: req.user._id })
//       .select('name email mobile plainPassword hasVoted createdAt')
//       .sort({ createdAt: -1 });
//     res.json(myVoters);
//   } catch (error) {
//     res.status(500).json({ message: 'Error fetching enrolled voters: ' + error.message });
//   }
// });

// // 5. Super Admin Audit Overview: Sabhi Admins + Unke Voters + Super Admin ke khud ke Users
// router.get('/admins-overview', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const admins = await User.find({ role: 'admin' })
//       .select('name email mobile plainPassword createdAt')
//       .sort({ createdAt: -1 })
//       .lean();

//     const adminsWithVoters = await Promise.all(
//       admins.map(async (admin) => {
//         const voters = await User.find({ role: 'voter', registeredBy: admin._id })
//           .select('name email mobile plainPassword hasVoted createdAt')
//           .sort({ createdAt: -1 });
//         return {
//           ...admin,
//           votersCount: voters.length,
//           voters
//         };
//       })
//     );

//     const superAdminAddedUsers = await User.find({
//       registeredBy: req.user._id,
//       role: { $in: ['admin', 'voter'] }
//     })
//       .select('name email mobile plainPassword role hasVoted createdAt')
//       .sort({ createdAt: -1 });

//     res.json({
//       admins: adminsWithVoters,
//       superAdminUsers: superAdminAddedUsers
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Audit overview error: ' + error.message });
//   }
// });

// // 6. All Registered Voters List (Sirf Super Admin)
// router.get('/voters', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     const voters = await User.find({ role: 'voter' })
//       .populate('registeredBy', 'name email role')
//       .select('name email mobile plainPassword hasVoted registeredBy createdAt')
//       .sort({ createdAt: -1 });
//     res.json(voters);
//   } catch (error) {
//     res.status(500).json({ message: 'Voters list fetch error: ' + error.message });
//   }
// });

// // 7. Election Start / Stop Toggle
// router.post('/toggle-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     let config = await ElectionConfig.findOne();
//     if (!config) {
//       config = await ElectionConfig.create({ isActive: true });
//     }
//     config.isActive = !config.isActive;
//     config.updatedAt = Date.now();
//     await config.save();

//     req.io.emit('electionStatusChanged', { isActive: config.isActive });

//     res.json({
//       message: config.isActive
//         ? '🟢 Election LIVE kar diya gaya hai! Ab voters vote daal sakte hain.'
//         : '🔴 Election STOP (Close) kar diya gaya hai! Ab koi vote nahi daal sakega.',
//       isActive: config.isActive
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Election toggle error: ' + error.message });
//   }
// });

// // 8. Reset Election Votes
// router.post('/reset-election', protect, authorizeRoles('superadmin'), async (req, res) => {
//   try {
//     await Candidate.updateMany({}, { $set: { voteCount: 0 } });
//     await User.updateMany({ role: 'voter' }, { $set: { hasVoted: false, otp: null, otpExpires: null } });

//     const updatedResults = await Candidate.find();
//     req.io.emit('voteUpdated', updatedResults);

//     res.json({ message: '🔄 Election successfully reset ho gaya! Sabhi votes 0 aur voters unlock kar diye gaye hain.' });
//   } catch (error) {
//     res.status(500).json({ message: 'Reset error: ' + error.message });
//   }
// });

// module.exports = router;




const express = require('express');
const bcrypt = require('bcryptjs');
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

// Helper: Strict 10-digit mobile number check
const isValidMobile = (mobile) => {
  return /^\d{10}$/.test(String(mobile || '').trim());
};

// Helper: Check duplicate email or mobile
const checkDuplicates = async (email, mobile) => {
  const existingUser = await User.findOne({ $or: [{ email: email.toLowerCase().trim() }, { mobile: mobile.trim() }] });
  const existingCandidate = await Candidate.findOne({ $or: [{ email: email.toLowerCase().trim() }, { mobile: mobile.trim() }] });
  return existingUser || existingCandidate;
};

// 0. Send Registration Confirmation OTP to Logged-In Officer's (Admin / Super Admin) Gmail
router.post('/send-registration-otp', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { name, email, mobile, faceDescriptor, targetRole } = req.body;

    if (!isValidMobile(mobile)) {
      return res.status(400).json({ message: '⚠️ Mobile number exactly 10 digits ka hona zaroori hai!' });
    }

    if (!faceDescriptor || faceDescriptor.length === 0) {
      return res.status(400).json({
        message: `⚠️ ${targetRole === 'admin' ? 'Admin' : 'Voter'} ka Face Scan capture karna zaroori hai!`
      });
    }

    if (await checkDuplicates(email, mobile)) {
      return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
    }

    const officer = await User.findById(req.user._id);
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    officer.otp = generatedOtp;
    officer.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    await officer.save();

    const roleLabel = targetRole === 'admin' ? 'New Election Admin' : 'New Student Voter';

    await transporter.sendMail({
      from: `"College Digital Election Security" <${process.env.EMAIL_USER}>`,
      to: officer.email,
      subject: `🔐 Registration Approval OTP (${roleLabel}) - College Election`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px; max-width: 480px;">
          <h2 style="color: #1e3a8a;">Registration Authorization OTP</h2>
          <p>Namaste <strong>${officer.name}</strong> (${officer.role.toUpperCase()}),</p>
          <p>Aap <strong>${roleLabel}</strong> (<strong>${name}</strong> — ${email}) ko register karne ja rahe hain.</p>
          <p>Final confirmation ke liye neeche diya gaya 6-digit OTP enter karein:</p>
          <div style="background: #eff6ff; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #1d4ed8;">${generatedOtp}</span>
          </div>
          <p style="color: #64748b; font-size: 13px;">Yeh OTP 5 minute tak valid hai. Agar aapne yeh request nahi ki hai toh ignore karein.</p>
        </div>
      `
    });

    res.json({
      message: `📧 Confirmation OTP aapke registered Gmail (${officer.email}) par bhej diya gaya hai!`
    });
  } catch (error) {
    console.error('Registration OTP Error:', error.message);
    res.status(500).json({ message: 'OTP bhejne mein error aaya: ' + error.message });
  }
});

// 1. Register Admin with Face Biometric + Super Admin OTP Verification (Sirf Super Admin)
router.post('/register-admin', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const { name, email, mobile, password, faceDescriptor, otp } = req.body;

    if (!isValidMobile(mobile)) {
      return res.status(400).json({ message: '⚠️ Mobile number exactly 10 digits ka hona zaroori hai!' });
    }

    if (!faceDescriptor || faceDescriptor.length === 0) {
      return res.status(400).json({ message: '⚠️ Admin ka Face Scan capture karna zaroori hai!' });
    }

    const superAdmin = await User.findById(req.user._id);
    if (!otp || !superAdmin.otp || superAdmin.otp !== otp || superAdmin.otpExpires < Date.now()) {
      return res.status(400).json({ message: '❌ Galat ya Expired OTP! Apne Gmail par aaya sahi OTP dalein.' });
    }

    if (await checkDuplicates(email, mobile)) {
      return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name,
      email,
      mobile: mobile.trim(),
      password: hashedPassword,
      plainPassword: password,
      role: 'admin',
      faceDescriptor,
      registeredBy: req.user._id
    });

    superAdmin.otp = null;
    superAdmin.otpExpires = null;
    await superAdmin.save();

    res.status(201).json({ message: '✅ Admin Face Biometric aur OTP verification ke saath register ho gaya!' });
  } catch (error) {
    res.status(500).json({ message: 'Error: ' + error.message });
  }
});

// 2. Register Candidate with Photo & Manifesto (Sirf Super Admin)
router.post('/register-candidate', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const { name, email, mobile, partyOrPosition, department, photo, manifesto } = req.body;

    if (!isValidMobile(mobile)) {
      return res.status(400).json({ message: '⚠️ Mobile number exactly 10 digits ka hona zaroori hai!' });
    }

    if (await checkDuplicates(email, mobile)) {
      return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
    }
    const candidate = await Candidate.create({
      name,
      email,
      mobile: mobile.trim(),
      partyOrPosition: partyOrPosition || 'Student Representative',
      department: department || 'Computer Science & Engineering',
      photo: photo || '',
      manifesto: manifesto || 'Working towards better campus facilities, technical fests, and student representation.'
    });
    req.io.emit('candidateAdded', candidate);
    res.status(201).json({ message: 'Candidate photo aur manifesto ke saath register ho gaya!' });
  } catch (error) {
    res.status(500).json({ message: 'Error: ' + error.message });
  }
});

// 3. Register Voter with Face Biometric + Officer OTP Verification (Admin aur Super Admin dono)
router.post('/register-voter', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const { name, email, mobile, password, faceDescriptor, otp } = req.body;

    if (!isValidMobile(mobile)) {
      return res.status(400).json({ message: '⚠️ Mobile number exactly 10 digits ka hona zaroori hai!' });
    }

    if (!faceDescriptor || faceDescriptor.length === 0) {
      return res.status(400).json({ message: '⚠️ Voter ka Face Scan capture karna zaroori hai!' });
    }

    const officer = await User.findById(req.user._id);
    if (!otp || !officer.otp || officer.otp !== otp || officer.otpExpires < Date.now()) {
      return res.status(400).json({ message: '❌ Galat ya Expired OTP! Apne Gmail par aaya sahi OTP dalein.' });
    }

    if (await checkDuplicates(email, mobile)) {
      return res.status(400).json({ message: 'Yeh Email ID ya Mobile Number pehle se registered hai!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name,
      email,
      mobile: mobile.trim(),
      password: hashedPassword,
      plainPassword: password,
      role: 'voter',
      faceDescriptor,
      registeredBy: req.user._id
    });

    officer.otp = null;
    officer.otpExpires = null;
    await officer.save();

    res.status(201).json({ message: '✅ Voter Face Biometric aur OTP verification ke saath register ho gaya!' });
  } catch (error) {
    res.status(500).json({ message: 'Error: ' + error.message });
  }
});

// 4. Current Admin / Super Admin ke dwara register kiye gaye voters ki list
router.get('/my-voters', protect, authorizeRoles('admin', 'superadmin'), async (req, res) => {
  try {
    const myVoters = await User.find({ role: 'voter', registeredBy: req.user._id })
      .select('name email mobile plainPassword hasVoted createdAt')
      .sort({ createdAt: -1 });
    res.json(myVoters);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching enrolled voters: ' + error.message });
  }
});

// 5. Super Admin Audit Overview: Sabhi Admins + Unke Voters + Super Admin ke khud ke Users
router.get('/admins-overview', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' })
      .select('name email mobile plainPassword createdAt')
      .sort({ createdAt: -1 })
      .lean();

    const adminsWithVoters = await Promise.all(
      admins.map(async (admin) => {
        const voters = await User.find({ role: 'voter', registeredBy: admin._id })
          .select('name email mobile plainPassword hasVoted createdAt')
          .sort({ createdAt: -1 });
        return {
          ...admin,
          votersCount: voters.length,
          voters
        };
      })
    );

    const superAdminAddedUsers = await User.find({
      registeredBy: req.user._id,
      role: { $in: ['admin', 'voter'] }
    })
      .select('name email mobile plainPassword role hasVoted createdAt')
      .sort({ createdAt: -1 });

    res.json({
      admins: adminsWithVoters,
      superAdminUsers: superAdminAddedUsers
    });
  } catch (error) {
    res.status(500).json({ message: 'Audit overview error: ' + error.message });
  }
});

// 6. All Registered Voters List (Sirf Super Admin)
router.get('/voters', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const voters = await User.find({ role: 'voter' })
      .populate('registeredBy', 'name email role')
      .select('name email mobile plainPassword hasVoted registeredBy createdAt')
      .sort({ createdAt: -1 });
    res.json(voters);
  } catch (error) {
    res.status(500).json({ message: 'Voters list fetch error: ' + error.message });
  }
});

// 7. Election Start / Stop Toggle
router.post('/toggle-election', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    let config = await ElectionConfig.findOne();
    if (!config) {
      config = await ElectionConfig.create({ isActive: true });
    }
    config.isActive = !config.isActive;
    config.updatedAt = Date.now();
    await config.save();

    req.io.emit('electionStatusChanged', { isActive: config.isActive });

    res.json({
      message: config.isActive
        ? '🟢 Election LIVE kar diya gaya hai! Ab voters vote daal sakte hain.'
        : '🔴 Election STOP (Close) kar diya gaya hai! Ab koi vote nahi daal sakega.',
      isActive: config.isActive
    });
  } catch (error) {
    res.status(500).json({ message: 'Election toggle error: ' + error.message });
  }
});

// 8. Reset Election Votes
router.post('/reset-election', protect, authorizeRoles('superadmin'), async (req, res) => {
  try {
    await Candidate.updateMany({}, { $set: { voteCount: 0 } });
    await User.updateMany({ role: 'voter' }, { $set: { hasVoted: false, otp: null, otpExpires: null } });

    const updatedResults = await Candidate.find();
    req.io.emit('voteUpdated', updatedResults);

    res.json({ message: '🔄 Election successfully reset ho gaya! Sabhi votes 0 aur voters unlock kar diye gaye hain.' });
  } catch (error) {
    res.status(500).json({ message: 'Reset error: ' + error.message });
  }
});

module.exports = router;
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const User = require('./models/User');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const voteRoutes = require('./routes/voteRoutes');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
// app.use(express.json());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// Socket.io ko har route mein available karwana
app.use((req, res, next) => {
  req.io = io;
  next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vote', voteRoutes);

// Default Super Admin Setup
// const createDefaultSuperAdmin = async () => {
//   try {
//     const existingSuperAdmin = await User.findOne({ role: 'superadmin' });
//     if (!existingSuperAdmin) {
//       const hashedPassword = await bcrypt.hash('dev@123', 10);
//       await User.create({
//         name: 'College Super Admin',
//         email: 'devanshtripathi307@gmail.com',
//         mobile: '9999999999',
//         password: hashedPassword,
//         role: 'superadmin'
//       });
//       console.log('✅ Default Super Admin created: superadmin@college.edu / SuperAdmin@123');
//     }
//   } catch (err) {
//     console.error('Error creating default superadmin:', err.message);
//   }
// };
const createDefaultSuperAdmin = async () => {
  try {
    const existingSuperAdmin = await User.findOne({ role: 'superadmin' });
    if (!existingSuperAdmin) {
      const hashedPassword = await bcrypt.hash('dev@123', 10); // <-- Yahan naya password likhein
      await User.create({
        name: 'Devansh Tripathi',                        // <-- Yahan apna naam likhein
        email: 'devanshtripathi307@gmail.com',             // <-- Yahan naya email likhein
        mobile: '9876543210',                     // <-- Yahan naya mobile likhein
        password: hashedPassword,
        role: 'superadmin'
      });
      console.log('✅ New Super Admin created!');
    }
  } catch (err) {
    console.error('Error creating default superadmin:', err.message);
  }
};

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Compass se successfully connect ho gaya!');
    createDefaultSuperAdmin();
  })
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

app.get('/', (req, res) => {
  res.send('College Digital Election API is Running...');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
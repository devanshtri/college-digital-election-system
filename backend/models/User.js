// const mongoose = require('mongoose');

// const userSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: true,
//     trim: true
//   },
//   email: {
//     type: String,
//     required: true,
//     unique: true, // Email hamesha unique rahega
//     lowercase: true,
//     trim: true
//   },
//   mobile: {
//     type: String,
//     required: true,
//     unique: true, // Mobile number bhi hamesha unique rahega
//     trim: true
//   },
//   password: {
//     type: String,
//     required: true
//   },
//   role: {
//     type: String,
//     enum: ['superadmin', 'admin', 'voter'],
//     required: true
//   },
//   hasVoted: {
//     type: Boolean,
//     default: false // Vote karne ke baad ye true ho jayega aur account lock
//   },
//   otp: {
//     type: String,
//     default: null // Voting confirmation ke waqt temporary OTP store hoga
//   },
//   otpExpires: {
//     type: Date,
//     default: null
//   }
// }, { timestamps: true });

// module.exports = mongoose.model('User', userSchema);


// const mongoose = require('mongoose');

// const userSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: true,
//     trim: true
//   },
//   email: {
//     type: String,
//     required: true,
//     unique: true,
//     lowercase: true,
//     trim: true
//   },
//   mobile: {
//     type: String,
//     required: true,
//     unique: true,
//     trim: true
//   },
//   password: {
//     type: String,
//     required: true
//   },
//   role: {
//     type: String,
//     enum: ['superadmin', 'admin', 'voter'],
//     default: 'voter'
//   },
//   hasVoted: {
//     type: Boolean,
//     default: false
//   },
//   otp: {
//     type: String,
//     default: null
//   },
//   otpExpires: {
//     type: Date,
//     default: null
//   },
//   // Kis Admin ya Super Admin ne is user ko register kiya hai
//   registeredBy: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     default: null
//   }
// }, { timestamps: true });

// module.exports = mongoose.model('User', userSchema);



// const mongoose = require('mongoose');

// const userSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: true,
//     trim: true
//   },
//   email: {
//     type: String,
//     required: true,
//     unique: true,
//     lowercase: true,
//     trim: true
//   },
//   mobile: {
//     type: String,
//     required: true,
//     unique: true,
//     trim: true
//   },
//   password: {
//     type: String,
//     required: true
//   },
//   plainPassword: {
//     type: String,
//     default: ''
//   },
//   role: {
//     type: String,
//     enum: ['superadmin', 'admin', 'voter'],
//     default: 'voter'
//   },
//   hasVoted: {
//     type: Boolean,
//     default: false
//   },
//   otp: {
//     type: String,
//     default: null
//   },
//   otpExpires: {
//     type: Date,
//     default: null
//   },
//   registeredBy: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     default: null
//   }
// }, { timestamps: true });

// module.exports = mongoose.model('User', userSchema);




const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  mobile: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  plainPassword: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['superadmin', 'admin', 'voter'],
    default: 'voter'
  },
  hasVoted: {
    type: Boolean,
    default: false
  },
  otp: {
    type: String,
    default: null
  },
  otpExpires: {
    type: Date,
    default: null
  },
  registeredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  faceDescriptor: {
    type: [Number],
    default: []
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
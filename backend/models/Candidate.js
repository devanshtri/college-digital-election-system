// const mongoose = require('mongoose');

// const candidateSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: true,
//     trim: true
//   },
//   email: {
//     type: String,
//     required: true,
//     unique: true, // Candidate ka email bhi unique rahega
//     lowercase: true,
//     trim: true
//   },
//   mobile: {
//     type: String,
//     required: true,
//     unique: true, // Candidate ka mobile bhi unique rahega
//     trim: true
//   },
//   partyOrPosition: {
//     type: String,
//     default: 'Student Representative' // Jaise President, Secretary, ya Party Name
//   },
//   voteCount: {
//     type: Number,
//     default: 0 // Sirf Super Admin hi isko dekh payega
//   }
// }, { timestamps: true });

// module.exports = mongoose.model('Candidate', candidateSchema);


const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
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
  partyOrPosition: {
    type: String,
    default: 'Student Representative'
  },
  department: {
    type: String,
    default: 'B.Tech CSE'
  },
  photo: {
    type: String, // Image Base64 ya URL save karega
    default: ''
  },
  manifesto: {
    type: String,
    default: 'Committed to student welfare, transparent governance, and campus innovation.'
  },
  voteCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Candidate', candidateSchema);
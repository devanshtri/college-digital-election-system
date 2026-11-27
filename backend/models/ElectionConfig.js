const mongoose = require('mongoose');

const electionConfigSchema = new mongoose.Schema({
  isActive: {
    type: Boolean,
    default: true // By default election active rahega
  },
  title: {
    type: String,
    default: 'College Student Council Election 2026'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ElectionConfig', electionConfigSchema);
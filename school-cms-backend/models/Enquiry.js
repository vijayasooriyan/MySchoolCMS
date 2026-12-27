const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema({
  guardianName: { type: String, required: true, trim: true },
  contact: { type: String, required: true, trim: true },
  grade: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: ['new', 'reviewed', 'closed'], default: 'new', index: true }
}, { timestamps: true });

module.exports = mongoose.model('Enquiry', enquirySchema);
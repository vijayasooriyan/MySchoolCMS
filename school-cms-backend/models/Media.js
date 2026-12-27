const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  storageId: { type: String, required: true },
  url: { type: String, required: true },
  mimeType: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  altText: { en: { type: String, default: '' }, ta: { type: String, default: '' }, si: { type: String, default: '' } }
}, { timestamps: true });

module.exports = mongoose.model('Media', mediaSchema);
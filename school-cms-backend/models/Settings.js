const mongoose = require('mongoose');

const localized = { en: { type: String, default: '' }, ta: { type: String, default: '' }, si: { type: String, default: '' } };
const settingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'school-main' },
  schoolName: localized,
  logoMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Media', default: null },
  primaryColor: { type: String, default: '#173B6C' },
  secondaryColor: { type: String, default: '#F3B61F' },
  address: localized,
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  mapUrl: { type: String, default: '' }
});

module.exports = mongoose.model('Settings', settingsSchema);
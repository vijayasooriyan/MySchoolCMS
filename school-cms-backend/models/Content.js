const mongoose = require('mongoose');

const localized = (required = false) => ({
  en: { type: String, required, default: '' },
  ta: { type: String, default: '' },
  si: { type: String, default: '' }
});

const contentSchema = new mongoose.Schema({
  type: { type: String, enum: ['page', 'news', 'announcement', 'event', 'achievement', 'staff', 'gallery', 'document'], required: true, index: true },
  slug: { type: String, required: true, trim: true, lowercase: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  title: localized(true),
  body: localized(false),
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  mediaIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Media' }],
  eventStartAt: { type: Date, default: null },
  staffRole: localized(false),
  videoUrl: { type: String, default: '' },
  publishedAt: { type: Date, default: null }
}, { timestamps: true });

contentSchema.index({ type: 1, slug: 1 }, { unique: true });
module.exports = mongoose.model('Content', contentSchema);
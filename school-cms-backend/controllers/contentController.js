const xss = require('xss');
const Content = require('../models/Content');
const mongoose = require('mongoose');

const clean = (value) => typeof value === 'string' ? xss(value, { whiteList: { p: [], br: [], strong: [], b: [], em: [], i: [], u: [], ul: [], ol: [], li: [], a: ['href','target','rel'], h2: [], h3: [], h4: [], blockquote: [] } }) : '';
const cleanLocalized = (value = {}) => ({ en: clean(value.en), ta: clean(value.ta), si: clean(value.si) });
const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validIds = (ids) => Array.isArray(ids) && ids.every((id) => mongoose.Types.ObjectId.isValid(id));
const validVideoUrl = (url) => {
  if (!url) return true;
  try { const parsed = new URL(url); return ['http:','https:'].includes(parsed.protocol); } catch { return false; }
};

exports.getPublicContent = async (req, res, next) => {
  try {
    const lang = ['en','ta','si'].includes(req.query.lang) ? req.query.lang : 'en';
    const filter = { status: 'published' };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.type && !['page','news','announcement','event','achievement','staff','gallery','document'].includes(req.query.type)) return res.status(400).json({success:false,message:'Invalid content type'});
    const sort = req.query.type === 'event'
      ? { eventStartAt: 1, updatedAt: -1 }
      : { publishedAt: -1, updatedAt: -1 };
    const items = await Content.find(filter).sort(sort).populate('mediaIds');
    const localized = items.map((item) => ({
      id: item._id, type: item.type, slug: item.slug, title: item.title[lang] || item.title.en,
      body: item.body[lang] || item.body.en, status: item.status, media: item.mediaIds,
      eventStartAt: item.eventStartAt, staffRole: item.staffRole[lang] || item.staffRole.en,
      videoUrl: item.videoUrl, publishedAt: item.publishedAt, updatedAt: item.updatedAt
    }));
    res.json({ success: true, data: localized });
  } catch (error) { next(error); }
};

exports.getPublicContentBySlug = async (req, res, next) => {
  try {
    const lang = ['en','ta','si'].includes(req.query.lang) ? req.query.lang : 'en';
    const item = await Content.findOne({ type: req.params.type, slug: req.params.slug, status: 'published' }).populate('mediaIds');
    if (!item) return res.status(404).json({ success: false, message: 'Published content not found' });
    res.json({ success: true, data: {
      id: item._id, type: item.type, slug: item.slug, title: item.title[lang] || item.title.en,
      body: item.body[lang] || item.body.en, media: item.mediaIds, eventStartAt: item.eventStartAt,
      staffRole: item.staffRole[lang] || item.staffRole.en, videoUrl: item.videoUrl, publishedAt: item.publishedAt
    } });
  } catch (error) { next(error); }
};

exports.adminList = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) { const search = escapeRegex(req.query.search); filter.$or = [
      { 'title.en': { $regex: search, $options: 'i' } },
      { slug: { $regex: search, $options: 'i' } }
    ]; }
    const items = await Content.find(filter).sort({ updatedAt: -1 }).populate('mediaIds');
    res.json({ success: true, data: items });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    if (!req.body.type || !req.body.title?.en) return res.status(400).json({ success: false, message: 'Content type and English title are required' });
    if (!validIds(req.body.mediaIds || []) || !validVideoUrl(req.body.videoUrl)) return res.status(400).json({ success: false, message: 'Invalid media selection or video URL' });
    const item = await Content.create({
      type: req.body.type,
      slug: slugify(req.body.slug || req.body.title.en),
      title: cleanLocalized(req.body.title),
      body: cleanLocalized(req.body.body),
      status: req.body.status === 'published' ? 'published' : 'draft',
      mediaIds: req.body.mediaIds || [],
      eventStartAt: req.body.eventStartAt || null,
      staffRole: cleanLocalized(req.body.staffRole),
      videoUrl: req.body.videoUrl || '',
      publishedAt: req.body.status === 'published' ? new Date() : null
    });
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'A content item with this type and slug already exists' });
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Content.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Content not found' });
    if (!req.body.title?.en) return res.status(400).json({ success: false, message: 'English title is required' });
    if ((req.body.mediaIds !== undefined && !validIds(req.body.mediaIds)) || !validVideoUrl(req.body.videoUrl)) return res.status(400).json({ success: false, message: 'Invalid media selection or video URL' });
    item.type = req.body.type || item.type;
    item.slug = slugify(req.body.slug || req.body.title.en);
    item.title = cleanLocalized(req.body.title);
    item.body = cleanLocalized(req.body.body);
    if (req.body.mediaIds !== undefined) item.mediaIds = req.body.mediaIds;
    item.eventStartAt = req.body.eventStartAt || null;
    item.staffRole = cleanLocalized(req.body.staffRole);
    item.videoUrl = req.body.videoUrl || '';
    await item.save();
    res.json({ success: true, data: item });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'A content item with this type and slug already exists' });
    next(error);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!['draft','published'].includes(status)) return res.status(400).json({ success: false, message: 'Status must be draft or published' });
    const item = await Content.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Content not found' });
    item.status = status;
    item.publishedAt = status === 'published' ? (item.publishedAt || new Date()) : null;
    await item.save();
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Content.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Content not found' });
    res.json({ success: true, message: 'Content deleted' });
  } catch (error) { next(error); }
};
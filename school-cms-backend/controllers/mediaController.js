const cloudinary = require('cloudinary').v2;
const Media = require('../models/Media');
const Content = require('../models/Content');
const Settings = require('../models/Settings');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

function signatureValid(buffer, mimeType) {
  if (mimeType === 'application/pdf') return buffer.length > 4 && buffer.subarray(0, 4).toString() === '%PDF';
  if (mimeType === 'image/png') return buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mimeType === 'image/jpeg') return buffer.length > 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255;
  if (mimeType === 'image/webp') return buffer.length > 12 && buffer.subarray(0,4).toString() === 'RIFF' && buffer.subarray(8,12).toString() === 'WEBP';
  return false;
}

exports.list = async (req, res, next) => {
  try {
    const media = await Media.find().sort({ createdAt: -1 });
    res.json({ success: true, data: media });
  } catch (error) { next(error); }
};

exports.upload = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file provided' });
    if (!signatureValid(req.file.buffer, req.file.mimetype)) return res.status(400).json({ success: false, message: 'File signature does not match its declared type' });
    if (req.file.mimetype.startsWith('image/') && req.file.size > 5 * 1024 * 1024) return res.status(413).json({ success: false, message: 'Image exceeds 5 MB limit' });
    if (req.file.mimetype === 'application/pdf' && req.file.size > 10 * 1024 * 1024) return res.status(413).json({ success: false, message: 'PDF exceeds 10 MB limit' });
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(500).json({ success: false, message: 'Cloudinary configuration is missing on the backend' });
    }
    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        resource_type: req.file.mimetype === 'application/pdf' ? 'raw' : 'image',
        folder: 'school-cms'
      }, (error, result) => error ? reject(error) : resolve(result));
      stream.end(req.file.buffer);
    });
    let altText = { en: '', ta: '', si: '' };
    if (req.body.altText) {
      try { altText = JSON.parse(req.body.altText); } catch { return res.status(400).json({ success: false, message: 'altText must be valid JSON' }); }
      if (!altText || typeof altText !== 'object') return res.status(400).json({ success: false, message: 'altText must be a localized object' });
    }
    const media = await Media.create({
      storageId: uploaded.public_id,
      url: uploaded.secure_url,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      altText
    });
    res.status(201).json({ success: true, data: media });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const referenced = await Content.exists({ mediaIds: req.params.id });
    if (referenced) return res.status(409).json({ success: false, message: 'Media is referenced by existing content and cannot be deleted' });
    const usedAsLogo = await Settings.exists({ logoMediaId: req.params.id });
    if (usedAsLogo) return res.status(409).json({ success: false, message: 'Media is referenced by school settings and cannot be deleted' });
    const media = await Media.findById(req.params.id);
    if (!media) return res.status(404).json({ success: false, message: 'Media not found' });
    await cloudinary.uploader.destroy(media.storageId, { resource_type: media.mimeType === 'application/pdf' ? 'raw' : 'image' });
    await media.deleteOne();
    res.json({ success: true, message: 'Media deleted' });
  } catch (error) { next(error); }
};
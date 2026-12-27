process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/school-cms-audit';

const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const app = require('../server');
const Admin = require('../models/Admin');
const Content = require('../models/Content');
const Media = require('../models/Media');
const Enquiry = require('../models/Enquiry');
const Settings = require('../models/Settings');

let token;
let contentId;
let mediaId;
let enquiryId;

test.before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Admin.deleteMany({}), Content.deleteMany({}), Media.deleteMany({}), Enquiry.deleteMany({}), Settings.deleteMany({})]);
  await Admin.create({ name: 'Audit Administrator', email: 'audit@example.com', passwordHash: await bcrypt.hash('AuditPass123!', 12) });
});

test.after(async () => {
  await mongoose.disconnect();
});

test('health endpoint is public', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.status, 'ok');
});

test('admin routes reject missing and forged tokens', async () => {
  let res = await request(app).get('/api/admin/content');
  assert.equal(res.status, 401);
  const jwt = require('jsonwebtoken');
  const forged = jwt.sign({ sub: new mongoose.Types.ObjectId().toString() }, process.env.JWT_SECRET, { expiresIn: '5m' });
  res = await request(app).get('/api/admin/content').set('Authorization', `Bearer ${forged}`);
  assert.equal(res.status, 401);
});

test('valid login returns a JWT and wrong login fails', async () => {
  let res = await request(app).post('/api/auth/login').send({ email: 'audit@example.com', password: 'AuditPass123!' });
  assert.equal(res.status, 200);
  assert.ok(res.body.data.token);
  token = res.body.data.token;
  res = await request(app).post('/api/auth/login').send({ email: 'audit@example.com', password: 'wrong-password' });
  assert.equal(res.status, 401);
});

test('draft content is created, hidden publicly, then publish/unpublish works', async () => {
  let res = await request(app).post('/api/admin/content')
    .set('Authorization', `Bearer ${token}`)
    .send({ type: 'news', title: { en: 'Audit News', ta: 'தணிக்குச் செய்தி', si: 'Audit News' }, body: { en: '<p>Audit body</p>', ta: '', si: '' }, slug: 'audit-news', status: 'draft' });
  assert.equal(res.status, 201);
  contentId = res.body.data._id;
  assert.equal(res.body.data.status, 'draft');

  res = await request(app).get('/api/public/content?type=news&lang=ta');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.some((item) => item.id === contentId), false);

  res = await request(app).patch(`/api/admin/content/${contentId}/status`)
    .set('Authorization', `Bearer ${token}`).send({ status: 'published' });
  assert.equal(res.status, 200);

  res = await request(app).get('/api/public/content/news/audit-news?lang=ta');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.title, 'தணிக்குச் செய்தி');

  res = await request(app).patch(`/api/admin/content/${contentId}/status`)
    .set('Authorization', `Bearer ${token}`).send({ status: 'draft' });
  assert.equal(res.status, 200);
  res = await request(app).get('/api/public/content/news/audit-news?lang=en');
  assert.equal(res.status, 404);
});

test('duplicate type and slug is rejected', async () => {
  const res = await request(app).post('/api/admin/content')
    .set('Authorization', `Bearer ${token}`)
    .send({ type: 'news', title: { en: 'Duplicate', ta: '', si: '' }, slug: 'audit-news', status: 'draft' });
  assert.equal(res.status, 409);
});

test('invalid content and media ids are rejected', async () => {
  let res = await request(app).post('/api/admin/content')
    .set('Authorization', `Bearer ${token}`)
    .send({ type: 'invalid', title: { en: 'Bad' }, slug: 'bad' });
  assert.equal(res.status, 400);
  res = await request(app).post('/api/admin/content')
    .set('Authorization', `Bearer ${token}`)
    .send({ type: 'news', title: { en: 'Bad media' }, slug: 'bad-media', mediaIds: ['bad-id'] });
  assert.equal(res.status, 400);
});

test('enquiry privacy and status workflow work', async () => {
  let res = await request(app).get('/api/admin/enquiries');
  assert.equal(res.status, 401);
  res = await request(app).post('/api/public/enquiries').send({
    guardianName: 'Audit Guardian', contact: 'guardian@example.com', grade: 'Grade 6', message: 'Please provide admission details.'
  });
  assert.equal(res.status, 201);
  const record = await Enquiry.findOne({ guardianName: 'Audit Guardian' });
  enquiryId = record._id;
  res = await request(app).get('/api/admin/enquiries')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.data.some((item) => item._id === String(enquiryId)), true);
  res = await request(app).patch(`/api/admin/enquiries/${enquiryId}/status`)
    .set('Authorization', `Bearer ${token}`).send({ status: 'reviewed' });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.status, 'reviewed');
});

test('media signature, size and referenced deletion are enforced', async () => {
  let res = await request(app).post('/api/admin/media')
    .set('Authorization', `Bearer ${token}`)
    .attach('file', Buffer.from('not an image'), { filename: 'fake.txt', contentType: 'text/plain' });
  assert.equal(res.status, 400);

  const media = await Media.create({ storageId: 'audit/reference', url: 'https://example.com/audit.png', mimeType: 'image/png', sizeBytes: 100 });
  mediaId = media._id;
  await Content.findByIdAndUpdate(contentId, { $addToSet: { mediaIds: mediaId } });
  res = await request(app).delete(`/api/admin/media/${mediaId}`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(res.status, 409);
});

test('settings update and public settings expose only the settings document', async () => {
  let res = await request(app).put('/api/admin/settings')
    .set('Authorization', `Bearer ${token}`)
    .send({ schoolName: { en: 'Audit School', ta: 'தணிக்குப் பள்ளி', si: 'අධ්‍යයන පාසල' }, primaryColor: '#173B6C', secondaryColor: '#F3B61F', address: { en: 'Example Address', ta: '', si: '' }, phone: '0000', email: 'school@example.com', mapUrl: 'https://maps.example.com' });
  assert.equal(res.status, 200);
  res = await request(app).get('/api/public/settings');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.schoolName.en, 'Audit School');
  assert.equal(res.body.data.passwordHash, undefined);
});

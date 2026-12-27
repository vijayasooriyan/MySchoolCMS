require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
const helmet = require('helmet');

if (process.env.NODE_ENV !== 'test') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('change-this') || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a cryptographically random value of at least 32 characters');
  }
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
}

const app = express();
app.disable('x-powered-by');
app.use(helmet());
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim());
app.use(cors({ origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error('Origin not allowed by CORS')), credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
app.use((req, res) => res.status(404).json({ success: false, message: 'API route not found' }));
app.use((error, req, res, next) => {
  if (error.message === 'Origin not allowed by CORS') return res.status(403).json({ success: false, message: 'Origin not allowed' });
  if (error instanceof multer.MulterError) {
    return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ success: false, message: 'File upload error' });
  }
  if (error.message === 'Invalid file type') return res.status(400).json({ success: false, message: 'Invalid file type' });
  console.error(error);
  res.status(error.status || 500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/school-cms');
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`School CMS API running on http://localhost:${port}`));
}

if (require.main === module) start().catch((error) => { console.error('Failed to start backend:', error.message); process.exit(1); });

module.exports = app;
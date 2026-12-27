require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

async function seed() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in the backend environment');
  }
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    await Admin.create({ name: 'School Administrator', email, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) });
    console.log(`Created administrator: ${email}`);
  }
  await mongoose.disconnect();
}

seed().catch(async (error) => { console.error(error.message); process.exit(1); });
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

module.exports = async function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub).select('_id name email');
    if (!admin) return res.status(401).json({ success: false, message: 'Administrator account no longer exists' });
    req.admin = { id: admin._id, name: admin.name, email: admin.email };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Session expired or invalid token' });
  }
};
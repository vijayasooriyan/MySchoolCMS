const Enquiry = require('../models/Enquiry');

exports.submit = async (req, res, next) => {
  try {
    const { guardianName, contact, grade, message } = req.body;
    if (!guardianName || !contact || !grade || !message) return res.status(400).json({ success: false, message: 'All enquiry fields are required' });
    await Enquiry.create({
      guardianName: String(guardianName).trim().slice(0,100),
      contact: String(contact).trim().slice(0,150),
      grade: String(grade).trim().slice(0,50),
      message: String(message).trim().slice(0,2000),
      status: 'new'
    });
    res.status(201).json({ success: true, message: 'Your enquiry was submitted successfully' });
  } catch (error) { next(error); }
};

exports.list = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const search = { $regex: escaped, $options: 'i' };
      filter.$or = [{ guardianName: search }, { contact: search }, { grade: search }];
    }
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: enquiries });
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    if (!['new','reviewed','closed'].includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid enquiry status' });
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { returnDocument: 'after' });
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });
    res.json({ success: true, data: enquiry });
  } catch (error) { next(error); }
};
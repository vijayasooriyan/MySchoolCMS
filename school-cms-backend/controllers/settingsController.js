const Settings = require('../models/Settings');
const Media = require('../models/Media');

exports.getPublic = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ key: 'school-main' }).populate('logoMediaId');
    if (!settings) settings = await Settings.create({ key: 'school-main', schoolName: { en: 'My School', ta: '', si: '' } });
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};

exports.getAdmin = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ key: 'school-main' }).populate('logoMediaId');
    if (!settings) settings = await Settings.create({ key: 'school-main' });
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const b = req.body;
    if (b.logoMediaId) {
      const exists = await Media.exists({ _id: b.logoMediaId });
      if (!exists) return res.status(400).json({ success: false, message: 'Selected logo media does not exist' });
    }
    const update = {
      schoolName: b.schoolName || { en: '', ta: '', si: '' },
      logoMediaId: b.logoMediaId || null,
      primaryColor: b.primaryColor,
      secondaryColor: b.secondaryColor,
      address: b.address || { en: '', ta: '', si: '' },
      phone: b.phone,
      email: b.email,
      mapUrl: b.mapUrl
    };
    const settings = await Settings.findOneAndUpdate({ key: 'school-main' }, update, { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }).populate('logoMediaId');
    res.json({ success: true, data: settings });
  } catch (error) { next(error); }
};
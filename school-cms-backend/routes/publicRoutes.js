const express = require('express');
const { rateLimit } = require('express-rate-limit');
const contentController = require('../controllers/contentController');
const settingsController = require('../controllers/settingsController');
const enquiryController = require('../controllers/enquiryController');
const { body, param, query, validationResult } = require('express-validator');

const router = express.Router();
router.get('/settings', settingsController.getPublic);
router.get('/content',
  query('type').optional().isIn(['page','news','announcement','event','achievement','staff','gallery','document']),
  query('lang').optional().isIn(['en','ta','si']),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid query parameters',errors:errors.array()}); },
  contentController.getPublicContent
);
router.get('/content/:type/:slug',
  param('type').isIn(['page','news','announcement','event','achievement','staff','gallery','document']),
  param('slug').matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  query('lang').optional().isIn(['en','ta','si']),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid request parameters',errors:errors.array()}); },
  contentController.getPublicContentBySlug
);
router.post('/enquiries',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }),
  body('guardianName').isString().trim().isLength({ min: 2, max: 100 }),
  body('contact').isString().trim().isLength({ min: 3, max: 150 }),
  body('grade').isString().trim().isLength({ min: 1, max: 50 }),
  body('message').isString().trim().isLength({ min: 3, max: 2000 }),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid enquiry',errors:errors.array()}); },
  enquiryController.submit
);

module.exports = router;
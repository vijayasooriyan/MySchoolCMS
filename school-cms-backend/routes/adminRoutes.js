const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const contentController = require('../controllers/contentController');
const settingsController = require('../controllers/settingsController');
const mediaController = require('../controllers/mediaController');
const enquiryController = require('../controllers/enquiryController');
const { body, param, query, validationResult } = require('express-validator');

const router = express.Router();
router.use(auth);

router.get('/content',
  query('type').optional().isIn(['page','news','announcement','event','achievement','staff','gallery','document']),
  query('status').optional().isIn(['draft','published']),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid filters',errors:errors.array()}); },
  contentController.adminList
);
router.post('/content',
  body('type').isIn(['page','news','announcement','event','achievement','staff','gallery','document']),
  body('title.en').isString().trim().isLength({ min:1, max:200 }),
  body('slug').optional().isString().isLength({ min: 1, max: 200 }),
  body('status').optional().isIn(['draft','published']),
  body('mediaIds').optional().isArray(),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid content',errors:errors.array()}); },
  contentController.create
);
router.put('/content/:id',
  param('id').isMongoId(),
  body('type').optional().isIn(['page','news','announcement','event','achievement','staff','gallery','document']),
  body('title.en').isString().trim().isLength({ min:1, max:200 }),
  body('slug').optional().isString().isLength({ min: 1, max: 200 }),
  body('mediaIds').optional().isArray(),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid content',errors:errors.array()}); },
  contentController.update
);
router.patch('/content/:id/status',
  param('id').isMongoId(),
  body('status').isIn(['draft','published']),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid status',errors:errors.array()}); },
  contentController.updateStatus
);
router.delete('/content/:id', param('id').isMongoId(), (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid content id',errors:errors.array()}); }, contentController.remove);

router.get('/settings', settingsController.getAdmin);
router.put('/settings',
  body('primaryColor').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  body('secondaryColor').optional().matches(/^#[0-9A-Fa-f]{6}$/),
  body('email').optional({values:'null'}).isEmail(),
  body('logoMediaId').optional({values:'null'}).isMongoId(),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid settings',errors:errors.array()}); },
  settingsController.update
);

router.get('/media', mediaController.list);
router.post('/media', upload.single('file'), mediaController.upload);
router.delete('/media/:id', param('id').isMongoId(), (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid media id',errors:errors.array()}); }, mediaController.remove);

router.get('/enquiries', enquiryController.list);
router.patch('/enquiries/:id/status',
  param('id').isMongoId(),
  body('status').isIn(['new','reviewed','closed']),
  (req,res,next) => { const errors=validationResult(req); return errors.isEmpty()?next():res.status(400).json({success:false,message:'Invalid enquiry status',errors:errors.array()}); },
  enquiryController.updateStatus
);

module.exports = router;
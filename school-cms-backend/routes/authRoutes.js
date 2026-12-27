const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/authController');

const router = express.Router();
router.post('/login',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false }),
  body('email').isEmail().normalizeEmail(),
  body('password').isString().isLength({ min: 6 }).isLength({ max: 128 }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: 'Invalid login request', errors: errors.array() });
    next();
  },
  authController.login
);

module.exports = router;
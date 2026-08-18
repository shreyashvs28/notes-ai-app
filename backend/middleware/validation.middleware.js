const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array()
    });
  }
  next();
};

const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 50 }).withMessage('Name too long'),
  body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validate
];

const loginValidation = [
  body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate
];

const noteValidation = [
  body('title').optional().trim().isLength({ max: 200 }).withMessage('Title too long'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  validate
];

const folderValidation = [
  body('name').trim().notEmpty().withMessage('Folder name is required').isLength({ max: 100 }).withMessage('Folder name too long'),
  validate
];

module.exports = { signupValidation, loginValidation, noteValidation, folderValidation, validate };

const express = require('express');
const router = express.Router();
const { signup, login, getMe, updatePreferences, updateProfile } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { signupValidation, loginValidation } = require('../middleware/validation.middleware');

router.post('/signup', signupValidation, signup);
router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);
router.put('/preferences', protect, updatePreferences);
router.put('/profile', protect, updateProfile);

module.exports = router;

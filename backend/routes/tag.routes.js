const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
// Tags are managed via notes — this file reserved for future standalone tag endpoints
module.exports = router;

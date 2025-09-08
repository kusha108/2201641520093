const express = require('express');
const router = express.Router();
const { createShort, redirect, stats } = require('../controllers/urlController');

// ✅ All routes must be functions
router.post('/shorturls', createShort);
router.get('/shorturls/:shortcode', stats);
router.get('/:shortcode', redirect);

module.exports = router; // must export router

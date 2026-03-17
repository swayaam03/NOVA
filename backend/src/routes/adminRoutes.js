const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/adminController');

// Define routes for admin settings
router.route('/settings')
    .get(getSettings)
    .post(updateSettings);

module.exports = router;

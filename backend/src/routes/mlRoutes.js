const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const mlController = require('../controllers/mlController');

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Configure multer for memory storage or disk storage
const upload = multer({ dest: 'uploads/' });

router.post('/analyze', upload.single('video'), mlController.analyzeVideo);
router.post('/analyze-violations', upload.single('video'), mlController.analyzeViolations);

module.exports = router;

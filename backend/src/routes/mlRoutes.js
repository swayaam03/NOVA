const express = require('express');
const router = express.Router();
const multer = require('multer');
const mlController = require('../controllers/mlController');

// Configure multer for memory storage or disk storage
const upload = multer({ dest: 'uploads/' });

router.post('/analyze', upload.single('video'), mlController.analyzeVideo);

module.exports = router;

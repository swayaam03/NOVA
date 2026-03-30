const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const laneController = require('../controllers/laneController');

if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('video'), laneController.uploadLaneVideo);

module.exports = router;

const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const simulationController = require('../controllers/simulationController');

if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

const upload = multer({ dest: 'uploads/' });

router.post('/', upload.array('videos', 4), simulationController.runSimulation);

module.exports = router;

const express = require('express');
const router = express.Router();
const challanController = require('../controllers/challanController');

// GET /api/challans/stats — Summary statistics (must be before /:id)
router.get('/stats', challanController.getChallanStats);

// GET /api/challans — List all challans (with optional ?status=PAID|UNPAID&search=MH12)
router.get('/', challanController.getAllChallans);

// GET /api/challans/:id — Single challan with full details
router.get('/:id', challanController.getChallanById);

// POST /api/challans — Create a single challan
router.post('/', challanController.createChallan);

// POST /api/challans/bulk — Create multiple challans from violations
router.post('/bulk', challanController.createBulkChallans);

// PATCH /api/challans/:id/pay — Mark challan as PAID
router.patch('/:id/pay', challanController.markAsPaid);

module.exports = router;

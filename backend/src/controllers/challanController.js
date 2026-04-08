const Challan = require('../models/Challan');

// GET /api/challans — List all challans with optional filters
const getAllChallans = async (req, res) => {
    try {
        const { status, search } = req.query;
        const filter = {};

        if (status && ['PAID', 'UNPAID'].includes(status.toUpperCase())) {
            filter.status = status.toUpperCase();
        }

        if (search) {
            filter.vehicleNumber = { $regex: search, $options: 'i' };
        }

        const challans = await Challan.find(filter)
            .sort({ createdAt: -1 })
            .select('-snapshot'); // Exclude snapshot from list for performance

        res.status(200).json({
            message: 'Challans retrieved successfully',
            data: challans
        });
    } catch (error) {
        console.error('Error fetching challans:', error);
        res.status(500).json({ message: 'Failed to fetch challans' });
    }
};

// GET /api/challans/:id — Get single challan with snapshot
const getChallanById = async (req, res) => {
    try {
        const challan = await Challan.findById(req.params.id);
        if (!challan) {
            return res.status(404).json({ message: 'Challan not found' });
        }
        res.status(200).json({ data: challan });
    } catch (error) {
        console.error('Error fetching challan:', error);
        res.status(500).json({ message: 'Failed to fetch challan' });
    }
};

// POST /api/challans — Create a new challan
const createChallan = async (req, res) => {
    try {
        const { vehicleNumber, vehicleType, violationType, fine, location, snapshot, videoTimestamp, confidence } = req.body;

        const challan = new Challan({
            vehicleNumber: vehicleNumber || 'UNKNOWN',
            vehicleType: vehicleType || 'Unknown',
            violationType: violationType || 'Red Light Violation',
            fine: fine || 500,
            location: location || 'Junction A — Main Signal',
            snapshot: snapshot || null,
            videoTimestamp: videoTimestamp || null,
            confidence: confidence || null
        });

        await challan.save();

        console.log(`[Challan] Created: ${challan.challanId} for ${challan.vehicleNumber}`);

        res.status(201).json({
            message: 'Challan created successfully',
            data: challan
        });
    } catch (error) {
        console.error('Error creating challan:', error);
        res.status(500).json({ message: 'Failed to create challan' });
    }
};

// POST /api/challans/bulk — Create multiple challans at once
const createBulkChallans = async (req, res) => {
    try {
        const { violations } = req.body;
        if (!violations || !Array.isArray(violations) || violations.length === 0) {
            return res.status(400).json({ message: 'No violations provided' });
        }

        const challans = await Promise.all(
            violations.map(async (v) => {
                const challan = new Challan({
                    vehicleNumber: v.vehicleNumber || 'UNKNOWN',
                    vehicleType: v.vehicleType || 'Unknown',
                    violationType: v.violationType || 'Red Light Violation',
                    fine: v.fine || 500,
                    location: v.location || 'Junction A — Main Signal',
                    snapshot: v.snapshot || null,
                    videoTimestamp: v.videoTimestamp || null,
                    confidence: v.confidence || null
                });
                await challan.save();
                return challan;
            })
        );

        console.log(`[Challan] Bulk created: ${challans.length} challans`);

        res.status(201).json({
            message: `${challans.length} challans created successfully`,
            data: challans
        });
    } catch (error) {
        console.error('Error creating bulk challans:', error.message || error);
        res.status(500).json({ message: 'Failed to create challans', error: error.message });
    }
};

// PATCH /api/challans/:id/pay — Mark a challan as PAID
const markAsPaid = async (req, res) => {
    try {
        const challan = await Challan.findById(req.params.id);
        if (!challan) {
            return res.status(404).json({ message: 'Challan not found' });
        }

        if (challan.status === 'PAID') {
            return res.status(400).json({ message: 'Challan is already paid' });
        }

        challan.status = 'PAID';
        await challan.save();

        console.log(`[Challan] Marked as PAID: ${challan.challanId}`);

        res.status(200).json({
            message: 'Challan marked as paid',
            data: challan
        });
    } catch (error) {
        console.error('Error updating challan:', error);
        res.status(500).json({ message: 'Failed to update challan' });
    }
};

// GET /api/challans/stats — Get summary statistics
const getChallanStats = async (req, res) => {
    try {
        const total = await Challan.countDocuments();
        const unpaid = await Challan.countDocuments({ status: 'UNPAID' });
        const paid = await Challan.countDocuments({ status: 'PAID' });

        const finesResult = await Challan.aggregate([
            { $match: { status: 'PAID' } },
            { $group: { _id: null, totalCollected: { $sum: '$fine' } } }
        ]);
        const totalCollected = finesResult.length > 0 ? finesResult[0].totalCollected : 0;

        const unpaidFinesResult = await Challan.aggregate([
            { $match: { status: 'UNPAID' } },
            { $group: { _id: null, totalPending: { $sum: '$fine' } } }
        ]);
        const totalPending = unpaidFinesResult.length > 0 ? unpaidFinesResult[0].totalPending : 0;

        // Today's violations
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const todayCount = await Challan.countDocuments({ createdAt: { $gte: startOfDay } });

        res.status(200).json({
            data: {
                total,
                unpaid,
                paid,
                totalCollected,
                totalPending,
                todayCount
            }
        });
    } catch (error) {
        console.error('Error fetching challan stats:', error);
        res.status(500).json({ message: 'Failed to fetch stats' });
    }
};

module.exports = {
    getAllChallans,
    getChallanById,
    createChallan,
    createBulkChallans,
    markAsPaid,
    getChallanStats
};

const AdminSettings = require('../models/AdminSettings');

// @desc    Get admin settings (create default if not exists)
// @route   GET /api/admin/settings
// @access  Public/Private
const getSettings = async (req, res) => {
    try {
        let settings = await AdminSettings.findOne();

        if (!settings) {
            settings = await AdminSettings.create({});
        }

        res.json(settings);
    } catch (error) {
        console.error('Error fetching admin settings:', error);
        res.status(500).json({ message: 'Server error fetching settings' });
    }
};

// @desc    Update admin settings
// @route   POST /api/admin/settings
// @access  Public/Private
const updateSettings = async (req, res) => {
    try {
        let settings = await AdminSettings.findOne();

        if (settings) {
            // Update existing settings
            Object.keys(req.body).forEach(key => {
                if (settings[key] !== undefined) {
                    settings[key] = req.body[key];
                }
            });
            const updatedSettings = await settings.save();
            res.json(updatedSettings);
        } else {
            // Create if missing
            const newSettings = await AdminSettings.create(req.body);
            res.json(newSettings);
        }
    } catch (error) {
        console.error('Error updating admin settings:', error);
        res.status(500).json({ message: 'Server error updating settings' });
    }
};

module.exports = {
    getSettings,
    updateSettings,
};

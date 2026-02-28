const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');

router.post('/register', register);
router.post('/login', login);

// Example protected route and role-restricted route
router.get('/me', protect, (req, res) => res.json(req.user));
router.get('/admin', protect, authorize('Admin'), (req, res) => res.json({ message: 'Admin Data' }));
router.get('/police', protect, authorize('Admin', 'Traffic Police'), (req, res) => res.json({ message: 'Police Data' }));

module.exports = router;

const express = require('express');
const { getStats, getTrends } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('analyst', 'admin'));

router.get('/stats', getStats);
router.get('/trends', getTrends);

module.exports = router;

const express = require('express');
const { processTransaction, getTransactions } = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // All transaction routes are protected

router.get('/', authorize('analyst', 'admin'), getTransactions);
router.post('/', processTransaction);

module.exports = router;

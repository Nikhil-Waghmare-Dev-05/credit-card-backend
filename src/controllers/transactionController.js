const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');
const { calculateRiskScore } = require('../fraud-engine/scoring');
const { emitNewTransaction, emitAlert } = require('../sockets/socketManager');

// @desc    Process new transaction
// @route   POST /api/v1/transactions
exports.processTransaction = async (req, res) => {
  try {
    const transactionData = req.body;
    
    // Get user history for velocity checks (last 10 transactions)
    const history = await Transaction.find({ userId: transactionData.userId })
      .sort({ timestamp: -1 })
      .limit(10);

    // Calculate Risk Score
    const { score, riskLevel, reasons } = calculateRiskScore(transactionData, history);

    // Create Transaction
    const transaction = await Transaction.create({
      ...transactionData,
      fraudScore: score,
      riskLevel
    });

    // Create Alert if risk is high
    if (riskLevel === 'high' || riskLevel === 'critical') {
      const alert = await Alert.create({
        transaction: transaction._id,
        severity: riskLevel,
        reason: reasons
      });
      emitAlert(alert);
    }

    // Emit live update
    emitNewTransaction(transaction);

    res.status(201).json({
      success: true,
      data: transaction
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Get all transactions
// @route   GET /api/v1/transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ timestamp: -1 }).limit(50);
    res.status(200).json({ success: true, count: transactions.length, data: transactions });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

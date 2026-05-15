const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');

// @desc    Get dashboard statistics
// @route   GET /api/v1/analytics/stats
exports.getStats = async (req, res) => {
  try {
    const totalTransactions = await Transaction.countDocuments();
    const totalRevenue = await Transaction.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const highRiskCount = await Transaction.countDocuments({ 
      riskLevel: { $in: ['high', 'critical'] } 
    });

    const activeAlerts = await Alert.countDocuments({ status: 'active' });

    res.status(200).json({
      success: true,
      data: {
        totalTransactions,
        totalRevenue: totalRevenue[0]?.total || 0,
        highRiskCount,
        activeAlerts
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Get transaction trends (last 24 hours)
// @route   GET /api/v1/analytics/trends
exports.getTrends = async (req, res) => {
  try {
    const trends = await Transaction.aggregate([
      {
        $match: {
          timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: { $hour: '$timestamp' },
          count: { $sum: 1 },
          fraudCount: {
            $sum: { $cond: [{ $in: ['$riskLevel', ['high', 'critical']] }, 1, 0] }
          }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.status(200).json({ success: true, data: trends });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

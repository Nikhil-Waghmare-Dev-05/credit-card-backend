/**
 * Fraud Scoring Logic
 * Returns a score between 0-100
 */
const calculateRiskScore = (transaction, history = []) => {
  let score = 0;
  const reasons = [];

  // 1. Rule: Large Transaction Amount
  if (transaction.amount > 10000) {
    score += 40;
    reasons.push('Extreme high amount');
  } else if (transaction.amount > 5000) {
    score += 30;
    reasons.push('High transaction amount');
  }

  // 2. Rule: Rapid Transactions (Velocity Check)
  // Assuming history contains transactions from the last 1 hour
  const recentTransactions = history.filter(t => 
    (new Date(transaction.timestamp) - new Date(t.timestamp)) < 3600000
  );
  if (recentTransactions.length > 5) {
    score += 25;
    reasons.push('High frequency of transactions (Velocity)');
  }

  // 3. Rule: Blacklisted Device / Suspicious Browser
  if (transaction.device.browser === 'Unknown' || transaction.device.os === 'Linux') {
    // Linux is common for scripts/bots in some contexts (generic rule)
    score += 15;
    reasons.push('Suspicious device configuration');
  }

  // 4. Rule: Geographic Anomaly (Simplified for now)
  if (transaction.location.country !== 'US' && transaction.location.country !== 'UK') {
    score += 20;
    reasons.push('International transaction');
  }

  // Cap score at 100
  const finalScore = Math.min(score, 100);

  let riskLevel = 'low';
  if (finalScore >= 80) riskLevel = 'critical';
  else if (finalScore >= 60) riskLevel = 'high';
  else if (finalScore >= 30) riskLevel = 'medium';

  return {
    score: finalScore,
    riskLevel,
    reasons
  };
};

module.exports = { calculateRiskScore };

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');
const { calculateRiskScore } = require('../fraud-engine/scoring');

dotenv.config({ path: './.env' });

const locations = [
  { city: 'New York', country: 'US', ip: '104.21.14.1' },
  { city: 'Los Angeles', country: 'US', ip: '192.168.1.10' },
  { city: 'London', country: 'UK', ip: '82.102.14.5' },
  { city: 'Tokyo', country: 'JP', ip: '210.45.32.1' },
  { city: 'Dubai', country: 'AE', ip: '91.74.12.45' },
  { city: 'Paris', country: 'FR', ip: '176.31.12.99' },
  { city: 'Sydney', country: 'AU', ip: '101.182.11.4' },
  { city: 'Berlin', country: 'DE', ip: '195.148.127.1' },
  { city: 'Singapore', country: 'SG', ip: '103.1.216.1' },
  { city: 'Toronto', country: 'CA', ip: '99.231.10.2' },
];

const devices = [
  { deviceId: 'DEV-001', deviceType: 'desktop', os: 'Windows', browser: 'Chrome' },
  { deviceId: 'DEV-002', deviceType: 'mobile',  os: 'iOS',     browser: 'Safari' },
  { deviceId: 'DEV-003', deviceType: 'desktop', os: 'macOS',   browser: 'Firefox' },
  { deviceId: 'DEV-004', deviceType: 'mobile',  os: 'Android', browser: 'Chrome' },
  { deviceId: 'DEV-005', deviceType: 'desktop', os: 'Linux',   browser: 'Unknown' },
];

const merchants = ['Amazon', 'Apple Store', 'Walmart', 'Steam', 'Uber', 'Netflix', 'Shell', 'Marriott'];
const statuses = ['completed', 'completed', 'completed', 'flagged', 'pending'];

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany();
    await Transaction.deleteMany();
    await Alert.deleteMany();
    console.log('🗑️  Cleared existing data');

    // Create Admin User
    await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });
    // Create Analyst User
    await User.create({
      name: 'Analyst User',
      email: 'analyst@example.com',
      password: 'password123',
      role: 'analyst'
    });
    console.log('👤 Created users: admin@example.com / password123');

    // Seed Transactions
    let alertCount = 0;
    for (let i = 0; i < 50; i++) {
      const amount = randInt(50, 12000);
      const loc = rand(locations);
      const dev = rand(devices);

      const transData = {
        transactionId: `TXN-${String(1000 + i).padStart(6, '0')}`,
        userId: `USER-${randInt(100, 999)}`,
        amount,
        currency: 'USD',
        location: loc,
        device: dev,
        timestamp: new Date(Date.now() - randInt(0, 7 * 86400000))
      };

      const { score, riskLevel, reasons } = calculateRiskScore(transData);
      const status = riskLevel === 'critical' ? 'flagged' : riskLevel === 'high' ? rand(['flagged', 'completed']) : rand(statuses);

      const trans = await Transaction.create({
        ...transData,
        fraudScore: score,
        riskLevel,
        status,
        cardDetails: {
          number: `****-****-****-${randInt(1000, 9999)}`,
          cardType: rand(['Visa', 'Mastercard', 'Amex']),
          expiry: `${randInt(1, 12).toString().padStart(2,'0')}/${randInt(25, 29)}`
        }
      });

      if (riskLevel === 'high' || riskLevel === 'critical') {
        await Alert.create({
          transaction: trans._id,
          severity: riskLevel,
          reason: reasons.join(', '),
          status: rand(['open', 'investigating', 'resolved'])
        });
        alertCount++;
      }
    }

    console.log(`💳 Created 50 transactions with ${alertCount} alerts`);
    console.log('\n🎉 Database seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Login: admin@example.com / password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed Error:', err.message);
    process.exit(1);
  }
};

seedData();

// src/routes/reports.js
const { Router } = require('express');
const Sale = require('../models/Sale.js');
const Medicine = require('../models/Medicine.js');
const { protect, adminOnly } = require('../middleware/auth.js');

const router = Router();

// GET sales report (monthly aggregation)
router.get('/sales', protect, adminOnly, async (req, res) => {
  const { months = 12 } = req.query;
  const from = new Date();
  from.setMonth(from.getMonth() - parseInt(months));

  const pipeline = [
    { $match: { createdAt: { $gte: from }, status: 'completed' } },
    { $group: {
      _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
      revenue: { $sum: '$total' },
      units:   { $sum: { $sum: '$items.qty' } },
      count:   { $sum: 1 },
    }},
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ];

  const data = await Sale.aggregate(pipeline);
  res.json(data);
});

// GET stock report
router.get('/stock', protect, async (_req, res) => {
  const meds = await Medicine.find({ active: true }).select('name category stock threshold expiryDate price');
  const stockValue = meds.reduce((s, m) => s + m.stock * m.price, 0);
  res.json({ medicines: meds, stockValue });
});

// GET dashboard KPIs
router.get('/kpis', protect, async (_req, res) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [todaySales, totalMeds, lowStock] = await Promise.all([
    Sale.find({ createdAt: { $gte: today }, status: 'completed' }),
    Medicine.countDocuments({ active: true }),
    Medicine.countDocuments({ active: true, $expr: { $lte: ['$stock', '$threshold'] } }),
  ]);
  const todayRevenue = todaySales.reduce((s, t) => s + t.total, 0);
  res.json({ todaySales: todaySales.length, todayRevenue, totalMeds, lowStock });
});

module.exports = router;


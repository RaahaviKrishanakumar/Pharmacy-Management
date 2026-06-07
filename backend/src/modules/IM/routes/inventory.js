// src/routes/inventory.js
const { Router } = require('express');
const Medicine = require('../models/Medicine.js');
const StockMovement = require('../models/StockMovement.js');
const { protect } = require('../middleware/auth.js');

const router = Router();

// GET inventory summary
router.get('/', protect, async (req, res) => {
  const { search } = req.query;
  const filter = { active: true };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } }
    ];
  }
  const meds = await Medicine.find(filter).select('name sku category stock threshold expiryDate batchNo supplier');
  const summary = {
    total:    meds.length,
    inStock:  meds.filter(m => m.stock > m.threshold).length,
    lowStock: meds.filter(m => m.stock > 0 && m.stock <= m.threshold).length,
    outStock: meds.filter(m => m.stock === 0).length,
    items:    meds,
  };
  res.json(summary);
});

// GET low-stock alerts
router.get('/alerts', protect, async (_req, res) => {
  // return items where stock is at or below their threshold
  const all = await Medicine.find({ active: true });
  const meds = all.filter(m => m.stock <= m.threshold);
  res.json(meds);
});

// GET stock movement history
router.get('/history', protect, async (_req, res) => {
  const logs = await StockMovement.find()
    .sort({ createdAt: -1 })
    .populate('medicine', 'name sku');
  res.json(logs);
});

module.exports = router;


// src/routes/sales.js
const { Router } = require('express');
const Sale = require('../models/Sale.js');
const Medicine = require('../models/Medicine.js');
const StockMovement = require('../models/StockMovement.js');
const { protect } = require('../middleware/auth.js');

const router = Router();

// GET all sales
router.get('/', protect, async (req, res) => {
  const { from, to, status } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to)   filter.createdAt.$lte = new Date(to);
  }
  const sales = await Sale.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json(sales);
});

// POST create sale (deducts stock)
router.post('/', protect, async (req, res) => {
  const session = await Sale.startSession();
  session.startTransaction();
  try {
    const sale = await Sale.create([{ ...req.body, servedBy: req.user._id }], { session });

    // Deduct stock for each item and log movement
    for (const item of req.body.items) {
      if (item.medicine) {
        // read original stock inside transaction
        const med = await Medicine.findById(item.medicine).session(session);
        const before = med.stock;
        med.stock = Math.max(0, med.stock - item.qty);
        await med.save({ session });

        // record movement
        await StockMovement.create([
          {
            medicine: med._id,
            type: 'sale',
            qty: -item.qty,
            before,
            after: med.stock,
          }
        ], { session });
      }
    }

    await session.commitTransaction();
    res.status(201).json(sale[0]);
  } catch (err) {
    await session.abortTransaction();
    res.status(400).json({ error: err.message });
  } finally {
    session.endSession();
  }
});

// PATCH refund
router.patch('/:id/refund', protect, async (req, res) => {
  const sale = await Sale.findByIdAndUpdate(
    req.params.id, { status: 'refunded' }, { new: true }
  );
  res.json(sale);
});

// GET reports/summary
router.get('/summary', protect, async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todaySales = await Sale.find({ createdAt: { $gte: today }, status: 'completed' });
  const revenue = todaySales.reduce((s, t) => s + t.total, 0);
  res.json({ count: todaySales.length, revenue });
});

module.exports = router;


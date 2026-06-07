// src/routes/suppliers.js
const { Router } = require('express');
const Supplier = require('../models/Supplier.js');
const { protect, adminOnly } = require('../middleware/auth.js');

const router = Router();

router.get('/', protect, async (_req, res) => {
  const suppliers = await Supplier.find().sort({ name: 1 });
  res.json(suppliers);
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const sup = await Supplier.create(req.body);
    res.status(201).json(sup);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id', protect, adminOnly, async (req, res) => {
  const sup = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!sup) return res.status(404).json({ error: 'Supplier not found' });
  res.json(sup);
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Supplier.findByIdAndDelete(req.params.id);
  res.json({ message: 'Supplier removed' });
});

module.exports = router;


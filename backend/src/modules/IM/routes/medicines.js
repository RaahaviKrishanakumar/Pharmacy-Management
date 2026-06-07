// src/routes/medicines.js
const { Router } = require('express');
const Medicine = require('../models/Medicine.js');
const StockMovement = require('../models/StockMovement.js');
const { protect, adminOnly } = require('../middleware/auth.js');

const router = Router();

// GET all medicines
router.get('/', async (req, res) => {
  const { q, category, status } = req.query;
  const filter = {};
  // The DB may not have an "active" field, so we just get all or filter conditionally
  
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { generic_name: { $regex: q, $options: 'i' } },
      { brand_name: { $regex: q, $options: 'i' } }
    ];
  }
  if (category) filter.category = category;
  
  const rawMeds = await Medicine.find(filter).sort({ _id: 1 }).lean();
  
  const meds = rawMeds.map(m => ({
    ...m,
    name: m.name || (m.brand_name ? `${m.brand_name} (${m.generic_name})` : m.generic_name) || "Unknown Medicine",
    category: m.category || "General",
    price: m.price !== undefined ? m.price : (m.unit_price_LKR || 0),
    stock: m.stock !== undefined ? m.stock : (m.quantity || 100),
    supplier: m.supplier || m.manufacturer || "Direct",
    sku: m.sku || "SKU-" + (m.medicine_id || "000")
  }));
  res.json(meds);
});

// GET single
router.get('/:id', async (req, res) => {
  const med = await Medicine.findById(req.params.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found' });
  res.json(med);
});

// POST create
router.post('/', async (req, res) => {
  try {
    const med = await Medicine.create(req.body);
    res.status(201).json(med);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH update
router.patch('/:id', async (req, res) => {
  try {
    const med = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!med) return res.status(404).json({ error: 'Medicine not found' });
    res.json(med);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH restock (add qty)
router.patch('/:id/restock', async (req, res) => {
  const { qty } = req.body;
  const med = await Medicine.findById(req.params.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found' });

  const before = med.stock;
  med.stock += qty;
  await med.save();

  // record movement log
  await StockMovement.create({
    medicine: med._id,
    type: 'restock',
    qty,
    before,
    after: med.stock,
  });

  res.json(med);
});

// DELETE (soft delete)
router.delete('/:id', async (req, res) => {
  await Medicine.findByIdAndUpdate(req.params.id, { active: false });
  res.json({ message: 'Medicine archived' });
});

module.exports = router;


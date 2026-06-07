// src/routes/stocks.js
const { Router } = require('express');
const Stock = require('../models/Stock.js');
const Medicine = require('../models/Medicine.js');
const StockMovement = require('../models/StockMovement.js');
const { protect } = require('../middleware/auth.js');

const router = Router();

// GET all stock entries (batches)
router.get('/', async (req, res) => {
    try {
        const { medicineId, status, expiringSoon } = req.query;
        const filter = { active: true };
        if (medicineId) filter.medicine = medicineId;
        if (status) filter.status = status;

        // Default filter for "expiring soon" (e.g., within 90 days)
        if (expiringSoon === 'true') {
            const ninetyDaysFromNow = new Date();
            ninetyDaysFromNow.setDate(ninetyDaysFromNow.getDate() + 90);
            filter.expiryDate = { $lte: ninetyDaysFromNow, $gt: new Date() };
        }

        const stocks = await Stock.find(filter)
            .populate('medicine', 'name sku unit category threshold')
            .sort({ expiryDate: 1 });
        res.json(stocks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create stock entry (Add Stock Entry)
router.post('/', async (req, res) => {
    try {
        const {
            medicineId,
            batchNo,
            quantity,
            expiryDate,
            purchaseDate,
            unitCost,
            supplier,
            notes
        } = req.body;

        // 1. Create the Stock record
        const stock = await Stock.create({
            medicine: medicineId,
            batchNo,
            quantity,
            initialQuantity: quantity,
            expiryDate: new Date(expiryDate),
            purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
            unitCost,
            supplier,
            notes,
            status: 'active'
        });

        // 2. Update Medicine's total stock
        const medicine = await Medicine.findById(medicineId);
        if (medicine) {
            const before = medicine.stock;
            medicine.stock += parseInt(quantity);
            // Optional: Update latest batch/expiry info on the master medicine record for legacy views
            medicine.batchNo = batchNo;
            medicine.expiryDate = new Date(expiryDate);
            await medicine.save();

            // 3. Log movement
            await StockMovement.create({
                medicine: medicineId,
                type: 'restock',
                qty: quantity,
                before,
                after: medicine.stock
            });
        }

        res.status(201).json(stock);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// PATCH update stock entry (Modify Stock)
router.patch('/:id', async (req, res) => {
    try {
        const { quantity, expiryDate, batchNo, notes, reason } = req.body;
        const stock = await Stock.findById(req.params.id);
        if (!stock) return res.status(404).json({ error: 'Stock record not found' });

        const medicine = await Medicine.findById(stock.medicine);
        const diff = (quantity !== undefined) ? (quantity - stock.quantity) : 0;

        // Update Stock record
        if (quantity !== undefined) stock.quantity = quantity;
        if (expiryDate) stock.expiryDate = new Date(expiryDate);
        if (batchNo) stock.batchNo = batchNo;
        if (notes) stock.notes = notes;
        if (reason) stock.notes = (stock.notes || '') + ` | Adjustment: ${reason}`;

        await stock.save();

        // Update Medicine total stock if quantity changed
        if (diff !== 0 && medicine) {
            const before = medicine.stock;
            medicine.stock += diff;
            await medicine.save();

            // Log movement for adjustment
            await StockMovement.create({
                medicine: medicine._id,
                type: 'adjustment',
                qty: diff,
                before,
                after: medicine.stock
            });
        }

        res.json(stock);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// DELETE stock entry (Remove Stock Record)
router.delete('/:id', async (req, res) => {
    try {
        const stock = await Stock.findById(req.params.id);
        if (!stock) return res.status(404).json({ error: 'Stock record not found' });

        const medicine = await Medicine.findById(stock.medicine);

        // Deduct this batch's current quantity from total medicine stock
        if (medicine && stock.active) {
            const before = medicine.stock;
            medicine.stock = Math.max(0, medicine.stock - stock.quantity);
            await medicine.save();

            // Log movement
            await StockMovement.create({
                medicine: medicine._id,
                type: 'adjustment',
                qty: -stock.quantity,
                before,
                after: medicine.stock
            });
        }

        // Soft delete / archive
        stock.active = false;
        stock.status = 'disposed';
        await stock.save();

        res.json({ message: 'Stock record removed' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;


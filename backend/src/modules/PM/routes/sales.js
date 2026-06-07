const express = require("express");
const router = express.Router();

const Sale = require("../models/Sale");
const Medicine = require("../models/Medicine");

// OPTIONAL auth (only if you have middleware/auth.js)
// If you DON'T have it, comment these 2 lines out.
let authMiddleware = null;
try {
  ({ authMiddleware } = require("../middleware/auth"));
} catch (e) {
  // no auth middleware; continue without auth
}

/*
Create Sale (Generate Bill)
POST /api/sales/create
*/
router.post("/create", ...(authMiddleware ? [authMiddleware] : []), async (req, res) => {
  try {
    const { billNumber, customerName, medicines, total, soldBy } = req.body;

    if (!customerName || !Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({ message: "Customer name and medicines are required" });
    }

    // Update stock (decrease)
    for (let item of medicines) {
      const med = await Medicine.findById(item.medicineId);
      if (!med) return res.status(404).json({ message: "Medicine not found" });

      if (med.stock < item.quantity) {
        return res.status(400).json({ message: `Not enough stock for ${med.name}` });
      }

      med.stock -= Number(item.quantity || 0);
      await med.save();
    }

    const today = new Date();

    const newSale = new Sale({
      billNumber: billNumber || `PHARM-${Date.now()}`,
      customerName,
      medicines: medicines.map((m) => ({
        medicineId: m.medicineId,
        name: m.name,
        price: m.price,
        quantity: m.quantity,
      })),
      total,
      soldBy: soldBy || (req.user?.email || "Staff"),
      month: today.getMonth() + 1,
      year: today.getFullYear(),
      date: today,
    });

    await newSale.save();

    res.json({ message: "Sale saved successfully", sale: newSale });
  } catch (error) {
    console.error("Create sale error:", error);
    res.status(500).json({ message: "Error saving sale" });
  }
});

/*
Get Sales History
GET /api/sales
*/
router.get("/", ...(authMiddleware ? [authMiddleware] : []), async (req, res) => {
  try {
    const { search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { billNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } }
      ];
    }
    const sales = await Sale.find(query).sort({ date: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: "Error loading sales" });
  }
});

/*
Get Single Invoice
GET /api/sales/:id
*/
router.get("/:id", ...(authMiddleware ? [authMiddleware] : []), async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: "Sale not found" });
    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: "Error loading invoice" });
  }
});

/*
UPDATE Transaction (edit customer + items)
PUT /api/sales/:id
- Adjusts stock based on difference between old & new quantities
*/
router.put("/:id", ...(authMiddleware ? [authMiddleware] : []), async (req, res) => {
  try {
    const { customerName, medicines } = req.body;

    if (!customerName || !Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({ message: "Customer name and medicines are required" });
    }

    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: "Sale not found" });

    // Build maps: oldQtyByMedId, newQtyByMedId
    const oldMap = new Map();
    for (const m of sale.medicines || []) {
      const id = String(m.medicineId?._id || m.medicineId);
      oldMap.set(id, (oldMap.get(id) || 0) + Number(m.quantity || 0));
    }

    const newMap = new Map();
    for (const m of medicines) {
      const id = String(m.medicineId);
      newMap.set(id, (newMap.get(id) || 0) + Number(m.quantity || 0));
    }

    // Adjust stock per medicineId: if qty increases => reduce stock, if decreases => restore stock
    const allIds = new Set([...oldMap.keys(), ...newMap.keys()]);

    for (const id of allIds) {
      const oldQty = oldMap.get(id) || 0;
      const newQty = newMap.get(id) || 0;
      const diff = newQty - oldQty; // + means need more stock, - means return stock

      if (diff === 0) continue;

      const med = await Medicine.findById(id);
      if (!med) return res.status(404).json({ message: `Medicine not found for id ${id}` });

      if (diff > 0) {
        // Need extra stock
        if (med.stock < diff) {
          return res.status(400).json({ message: `Not enough stock for ${med.name} (need +${diff})` });
        }
        med.stock -= diff;
      } else {
        // Return stock
        med.stock += Math.abs(diff);
      }
      await med.save();
    }

    // Recalculate total on server
    const newTotal = medicines.reduce((sum, m) => sum + Number(m.price || 0) * Number(m.quantity || 0), 0);

    sale.customerName = customerName;
    sale.medicines = medicines.map((m) => ({
      medicineId: m.medicineId,
      name: m.name,
      price: m.price,
      quantity: m.quantity,
    }));
    sale.total = newTotal;

    await sale.save();

    res.json({ message: "Transaction updated", sale });
  } catch (error) {
    console.error("Update sale error:", error);
    res.status(500).json({ message: "Error updating sale" });
  }
});

/*
DELETE Transaction
DELETE /api/sales/:id
- Restores stock of all items in that sale
*/
router.delete("/:id", ...(authMiddleware ? [authMiddleware] : []), async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ message: "Sale not found" });

    // Restore stock
    for (const item of sale.medicines || []) {
      const medId = item.medicineId?._id || item.medicineId;
      const med = await Medicine.findById(medId);
      if (med) {
        med.stock += Number(item.quantity || 0);
        await med.save();
      }
    }

    await Sale.deleteOne({ _id: req.params.id });

    res.json({ message: "Transaction deleted and stock restored" });
  } catch (error) {
    console.error("Delete sale error:", error);
    res.status(500).json({ message: "Error deleting sale" });
  }
});

module.exports = router;
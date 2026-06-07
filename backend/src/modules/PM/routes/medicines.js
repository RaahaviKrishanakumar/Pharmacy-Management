const express = require("express");
const router = express.Router();

const Medicine = require("../models/Medicine");
const { authMiddleware, authorize } = require("../middleware/auth");

/**
 * GET /api/medicines
 * (For Billing) - list medicines
 * Staff + Admin allowed
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const rawMeds = await Medicine.find().sort({ createdAt: -1 }).lean();
    const meds = rawMeds.map(m => ({
      ...m,
      name: m.name || (m.brand_name ? `${m.brand_name} (${m.generic_name})` : m.generic_name) || "Unknown Medicine",
      category: m.category || "General",
      price: m.price !== undefined ? m.price : (m.unit_price_LKR || 0),
      stock: m.stock !== undefined ? m.stock : (m.quantity || 100),
      supplier: m.supplier || m.manufacturer || "Direct"
    }));
    res.json(meds);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load medicines" });
  }
});

/**
 * POST /api/medicines
 * (Optional) create medicine - Admin only
 */
router.post("/", authMiddleware, authorize("admin"), async (req, res) => {
  try {
    const { name, category, supplier, price, stock, expiryDate } = req.body;

    if (!name || price == null || stock == null) {
      return res.status(400).json({ message: "name, price, stock are required" });
    }

    const med = await Medicine.create({
      name,
      category,
      supplier,
      price,
      stock,
      expiryDate
    });

    res.status(201).json(med);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create medicine" });
  }
});

module.exports = router;
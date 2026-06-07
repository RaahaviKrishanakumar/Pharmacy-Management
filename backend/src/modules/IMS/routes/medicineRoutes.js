const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');
const DEFAULT_SIMILARITY_THRESHOLD = 80;

function checkDuplicateMedicine(name, existingNames, threshold = 80) {
  return { isDuplicate: false, similarity: 0, matchedName: '' };
}

function normalizeAndTrimString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function normalizeMedicineId(value) {
  return normalizeAndTrimString(value).toUpperCase();
}

function parseFiniteNumber(value) {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseValidDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isExpired(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d < today;
}

/**
 * POST /api/ims/medicines - Add a new medicine
 */
router.post('/medicines', async (req, res) => {
  try {
    const {
      medicineId: incomingMedicineId,
      name,
      category,
      dosageStrength,
      manufacturer,
      supplier,
      quantity,
      price,
      expiryDate,
    } = req.body;

    const normalizedMedicineId = normalizeMedicineId(incomingMedicineId);

    if (!normalizedMedicineId) {
      return res.status(400).json({
        error: 'Medicine ID is required',
      });
    }

    if (
      !name ||
      !category ||
      !dosageStrength ||
      quantity === undefined ||
      price === undefined ||
      !expiryDate
    ) {
      return res.status(400).json({
        error:
          'Missing required fields: name, category, dosageStrength, quantity, price, expiryDate',
      });
    }

    const parsedQty = parseFiniteNumber(quantity);
    const parsedPrice = parseFiniteNumber(price);
    const parsedExpiry = parseValidDate(expiryDate);

    if (parsedQty === null || parsedQty < 0) {
      return res.status(400).json({ error: 'Quantity must be a valid number (>= 0)' });
    }
    if (parsedPrice === null || parsedPrice < 0) {
      return res.status(400).json({ error: 'Price must be a valid number (>= 0)' });
    }
    if (!parsedExpiry) {
      return res.status(400).json({ error: 'Expiry date must be a valid date' });
    }
    if (isExpired(parsedExpiry)) {
      return res.status(400).json({ error: 'Cannot add an expired medicine' });
    }

    const existing = await Medicine.findOne({ medicineId: normalizedMedicineId }).lean();
    if (existing) {
      return res.status(400).json({
        warning: 'Duplicate medicine ID detected',
        medicineId: normalizedMedicineId,
      });
    }

    const medicine = new Medicine({
      medicineId: normalizedMedicineId,
      name: normalizeAndTrimString(name),
      category: normalizeAndTrimString(category),
      dosageStrength: normalizeAndTrimString(dosageStrength),
      manufacturer: normalizeAndTrimString(manufacturer),
      supplier: normalizeAndTrimString(supplier),
      quantity: parsedQty,
      price: parsedPrice,
      expiryDate: parsedExpiry,
    });

    await medicine.save();
    res.status(201).json(medicine);
  } catch (err) {
    if (err?.code === 11000 && err?.keyPattern?.medicineId) {
      return res.status(400).json({
        warning: 'Duplicate medicine ID detected',
        medicineId: err?.keyValue?.medicineId,
      });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error while adding medicine' });
  }
});

/**
 * GET /api/ims/medicines - Get all medicines
 */
router.get('/medicines', async (req, res) => {
  try {
    const { search, q } = req.query;
    const searchTerm = search || q;
    const query = {};
    if (searchTerm) {
      query.$or = [
        { name: { $regex: searchTerm, $options: 'i' } },
        { brand_name: { $regex: searchTerm, $options: 'i' } },
        { generic_name: { $regex: searchTerm, $options: 'i' } },
        { category: { $regex: searchTerm, $options: 'i' } },
        { medicineId: { $regex: searchTerm, $options: 'i' } }
      ];
    }
    const rawMedicines = await Medicine.find(query).sort({ createdAt: -1 }).lean();
    
    const mappedMedicines = rawMedicines.map(m => ({
      ...m,
      name: m.name || (m.brand_name ? `${m.brand_name} (${m.generic_name})` : m.generic_name) || "Unknown Medicine",
      category: m.category || "General",
      price: m.price !== undefined ? m.price : (m.unit_price_LKR || 0),
      quantity: m.quantity !== undefined ? m.quantity : (m.stock !== undefined ? m.stock : 100),
      supplierId: m.supplier || m.manufacturer || "Direct",
      batchNumber: m.batchNumber || "B-" + (m.medicine_id || "000"),
      status: m.status || 'Active'
    }));

    res.json(mappedMedicines);
  } catch (err) {
    res.status(500).json({ error: 'Server error while fetching medicines' });
  }
});

/**
 * GET /api/ims/medicines/autocomplete - AI-powered medicine autocomplete
 */
router.get('/medicines/autocomplete', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json([]);

    const searchTerm = q.toLowerCase();
    
    // Fetch relevant medicines
    const medicines = await Medicine.find({
      $or: [
        { name: { $regex: searchTerm, $options: 'i' } },
        { brand_name: { $regex: searchTerm, $options: 'i' } },
        { generic_name: { $regex: searchTerm, $options: 'i' } }
      ]
    }, 'name brand_name generic_name').limit(20).lean();

    // Extract and deduplicate names
    const namesSet = new Set();
    medicines.forEach(m => {
      if (m.name) namesSet.add(m.name);
      if (m.brand_name) namesSet.add(m.brand_name);
      if (m.generic_name) namesSet.add(m.generic_name);
    });

    const suggestions = Array.from(namesSet);

    // Prioritize exact prefix matches
    suggestions.sort((a, b) => {
      const aLower = a.toLowerCase();
      const bLower = b.toLowerCase();
      const aStarts = aLower.startsWith(searchTerm);
      const bStarts = bLower.startsWith(searchTerm);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      return a.localeCompare(b);
    });

    res.json(suggestions.slice(0, 10));
  } catch (err) {
    res.status(500).json({ error: 'Server error during autocomplete' });
  }
});

/**
 * GET /api/ims/medicines/name-duplicate-check - NLP-based name similarity check
 */
router.get('/medicines/name-duplicate-check', async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) {
      return res.json({ isDuplicate: false });
    }

    const existingMedicines = await Medicine.find({}, 'name').lean();
    const existingNames = existingMedicines.map((m) => m.name);

    const result = checkDuplicateMedicine(name, existingNames, DEFAULT_SIMILARITY_THRESHOLD);
    if (result.isDuplicate) {
      return res.json({
        isDuplicate: true,
        similarity: result.similarity,
        matchedName: result.matchedName,
      });
    }

    return res.json({ isDuplicate: false });
  } catch (err) {
    res.status(500).json({ error: 'Server error while checking name duplicates' });
  }
});

/**
 * PUT /api/ims/medicines/:id - Update a medicine by ID
 */
router.put('/medicines/:id', async (req, res) => {
  try {
    const {
      medicineId: incomingMedicineId,
      name,
      category,
      dosageStrength,
      manufacturer,
      supplier,
      quantity,
      price,
      expiryDate,
    } = req.body;
    const updateFields = {};

    if (incomingMedicineId !== undefined) {
      return res.status(400).json({ error: 'Medicine ID cannot be changed' });
    }

    if (name !== undefined) updateFields.name = normalizeAndTrimString(name);
    if (category !== undefined) updateFields.category = normalizeAndTrimString(category);
    if (dosageStrength !== undefined) updateFields.dosageStrength = normalizeAndTrimString(dosageStrength);
    if (manufacturer !== undefined) updateFields.manufacturer = normalizeAndTrimString(manufacturer);
    if (supplier !== undefined) updateFields.supplier = normalizeAndTrimString(supplier);

    if (quantity !== undefined) {
      const parsedQty = parseFiniteNumber(quantity);
      if (parsedQty === null || parsedQty < 0) {
        return res.status(400).json({ error: 'Quantity must be a valid number (>= 0)' });
      }
      updateFields.quantity = parsedQty;
    }

    if (price !== undefined) {
      const parsedPrice = parseFiniteNumber(price);
      if (parsedPrice === null || parsedPrice < 0) {
        return res.status(400).json({ error: 'Price must be a valid number (>= 0)' });
      }
      updateFields.price = parsedPrice;
    }

    if (expiryDate !== undefined) {
      const parsedExpiry = parseValidDate(expiryDate);
      if (!parsedExpiry) {
        return res.status(400).json({ error: 'Expiry date must be a valid date' });
      }
      if (isExpired(parsedExpiry)) {
        return res.status(400).json({ error: 'Cannot set an expiry date in the past' });
      }
      updateFields.expiryDate = parsedExpiry;
    }

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    );

    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }

    res.json(medicine);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error while updating medicine' });
  }
});

/**
 * DELETE /api/ims/medicines/:id - Delete a medicine by ID
 */
router.delete('/medicines/:id', async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id);
    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }
    res.json({ message: 'Medicine deleted successfully', deleted: medicine });
  } catch (err) {
    res.status(500).json({ error: 'Server error while deleting medicine' });
  }
});

/**
 * GET /api/ims/medicines/expiry-alert
 */
router.get('/medicines/expiry-alert', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const in30Days = new Date(today);
    in30Days.setDate(in30Days.getDate() + 30);

    const in7Days = new Date(today);
    in7Days.setDate(in7Days.getDate() + 7);

    const allMedicines = await Medicine.find().lean();

    const expired = [];
    const expiringWithin30Days = [];

    for (const med of allMedicines) {
      const expiry = new Date(med.expiryDate);
      expiry.setHours(0, 0, 0, 0);

      if (expiry < today) {
        expired.push({ ...med, riskLevel: 'expired' });
      } else if (expiry <= in30Days) {
        const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
        const riskLevel = daysLeft <= 7 ? 'High Risk' : 'Medium Risk';
        expiringWithin30Days.push({
          ...med,
          daysUntilExpiry: daysLeft,
          riskLevel,
        });
      }
    }

    res.json({
      expired,
      expiringWithin30Days,
      summary: {
        expiredCount: expired.length,
        highRiskCount: expiringWithin30Days.filter((m) => m.riskLevel === 'High Risk').length,
        mediumRiskCount: expiringWithin30Days.filter((m) => m.riskLevel === 'Medium Risk').length,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error while fetching expiry alerts' });
  }
});

module.exports = router;

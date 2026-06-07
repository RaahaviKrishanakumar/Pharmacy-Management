const Report = require('../models/Report');
const Alert = require('../models/Alert');
const mongoose = require('mongoose');
const path = require('path');
const { spawn } = require('child_process');
const Sale = require('../../PM/models/Sale');

const runArimaScript = (payload) => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '..', 'services', 'arima_forecast.py');
    const pythonExecutable = process.env.PYTHON_EXECUTABLE || 'python';
    const child = spawn(pythonExecutable, [scriptPath], {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', (err) => {
      reject(new Error(`Failed to start Python process: ${err.message}`));
    });

    child.on('close', (code) => {
      if (!stdout.trim()) {
        return reject(new Error(stderr || `Python script returned no output (exit code ${code}).`));
      }

      let parsed;
      try {
        parsed = JSON.parse(stdout);
      } catch (err) {
        return reject(new Error(`Invalid JSON from Python script: ${stdout}`));
      }

      if (!parsed.success) {
        return reject(new Error(parsed.error || stderr || 'ARIMA script failed.'));
      }

      resolve(parsed.data);
    });

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
};

// ── DASHBOARD AGGREGATION ────────────────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  try {
    const { start, end } = req.query;
    const startDate = start ? new Date(start) : new Date(new Date().setDate(new Date().getDate() - 30));
    const endDate = end ? new Date(new Date(end).setHours(23, 59, 59, 999)) : new Date();

    // Reject future end dates
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);
    if (endDate > todayEnd) {
      return res.status(400).json({ success: false, error: 'Future dates are not allowed.' });
    }

    // Use raw collections — the actual data schema differs from Mongoose models
    const db = mongoose.connection.db;
    const medicineCol = db.collection('medicine');
    const salesCol = db.collection('sales');

    // ── Parse date strings (format "M/D/YYYY") and filter in-memory ─────────
    // Sales dates are stored as strings like "1/1/2025", not Date objects
    const allSales = await salesCol.find().toArray();
    const parseSaleDate = (d) => {
      if (!d) return null;
      if (d instanceof Date) return d;
      const parts = String(d).split('/');
      if (parts.length === 3) return new Date(parts[2], parts[0] - 1, parts[1]);
      return new Date(d);
    };

    const filteredSales = allSales.filter(s => {
      const d = parseSaleDate(s.date);
      return d && d >= startDate && d <= endDate;
    });

    // ── Total revenue ────────────────────────────────────────────────────────
    // Build medicine price lookup
    const allMeds = await medicineCol.find().toArray();
    const medPriceMap = {};
    allMeds.forEach(m => { medPriceMap[m.medicine_id] = m.unit_price_LKR || 0; });

    let totalRevenue = 0;
    filteredSales.forEach(s => {
      const price = medPriceMap[s.medicine_id] || 0;
      totalRevenue += (s.sales_qty || 0) * price;
    });

    // ── Sales by day ─────────────────────────────────────────────────────────
    const dailyMap = {};
    filteredSales.forEach(s => {
      const d = parseSaleDate(s.date);
      if (!d) return;
      const key = d.toISOString().split('T')[0];
      if (!dailyMap[key]) dailyMap[key] = { sales: 0, count: 0 };
      const price = medPriceMap[s.medicine_id] || 0;
      dailyMap[key].sales += (s.sales_qty || 0) * price;
      dailyMap[key].count += 1;
    });
    const salesByPeriod = Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, sales: Math.round(v.sales), count: v.count }));

    // ── Category breakdown ───────────────────────────────────────────────────
    const catMap = {};
    allMeds.forEach(m => {
      const cat = m.category || 'Uncategorized';
      if (!catMap[cat]) catMap[cat] = { count: 0, totalSales: 0 };
      catMap[cat].count += 1;
    });
    // Add sales volume per category
    filteredSales.forEach(s => {
      const med = allMeds.find(m => m.medicine_id === s.medicine_id);
      const cat = med?.category || 'Uncategorized';
      if (catMap[cat]) catMap[cat].totalSales += (s.sales_qty || 0);
    });
    const categoryBreakdown = Object.entries(catMap)
      .map(([name, v]) => ({ name, value: v.totalSales || v.count, count: v.count }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    // ── Medicine stats ───────────────────────────────────────────────────────
    const totalMedicines = allMeds.length;
    let lowStockCount = 0;

    // ── Inventory-based stock & expiry stats ───────────────────────────────
    const inventoryCol = db.collection('inventory');
    const allInv = await inventoryCol.find().toArray();

    // Aggregate stock per medicine
    const stockMap = {};
    allInv.forEach(inv => {
      const mid = inv.medicine_id;
      if (!stockMap[mid]) stockMap[mid] = 0;
      stockMap[mid] += inv.stock_qty || 0;
    });

    // Low stock: total stock < restock_threshold
    lowStockCount = 0;
    allMeds.forEach(m => {
      const totalStock = stockMap[m.medicine_id] || 0;
      const threshold = m.restock_threshold || 50;
      if (totalStock < threshold) lowStockCount++;
    });

    // Expiry: separate expired (past) vs expiring soon (within 30 days)
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thirtyDaysOut = new Date(today.getTime() + 30 * 86400000);
    const parseInvDate = (d) => {
      if (!d) return null;
      const parts = String(d).split('/');
      if (parts.length === 3) return new Date(parts[2], parts[0] - 1, parts[1]);
      return new Date(d);
    };
    let expiredCount = 0;
    let expiringCount = 0;
    allInv.forEach(inv => {
      const expDate = parseInvDate(inv.expiry_date);
      if (!expDate) return;
      if (expDate < today) expiredCount++;
      else if (expDate <= thirtyDaysOut) expiringCount++;
    });

    // ── Alerts summary ───────────────────────────────────────────────────────
    const alertCounts = await Alert.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const unresolvedAlerts = alertCounts.find(a => a._id === 'Unresolved')?.count || 0;
    const resolvedAlerts = alertCounts.find(a => a._id === 'Resolved')?.count || 0;

    // ── Reports count ────────────────────────────────────────────────────────
    const reportsCount = await Report.countDocuments();

    res.json({
      success: true,
      data: {
        totalRevenue: Math.round(totalRevenue),
        salesByPeriod,
        categoryBreakdown,
        totalMedicines,
        lowStockCount,
        expiredCount,
        expiringCount,
        unresolvedAlerts,
        resolvedAlerts,
        reportsCount,
        totalSalesRecords: filteredSales.length
      }
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getForecastMedicineOptions = async (_req, res) => {
  try {
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const names = new Set(collections.map((c) => c.name));
    const medicineCollectionNames = ['medicine', 'medicines'].filter((collectionName) => names.has(collectionName));

    const normalizeName = (value) => String(value || '').replace(/\s+/g, ' ').trim();
    const uniqueNames = new Set();

    for (const collectionName of medicineCollectionNames) {
      const medicineCol = db.collection(collectionName);
      const docs = await medicineCol.find({}, {
        projection: {
          name: 1,
          brand_name: 1,
          generic_name: 1
        }
      }).toArray();

      for (const doc of docs) {
        const candidates = [doc.name, doc.brand_name, doc.generic_name]
          .map(normalizeName)
          .filter(Boolean);
        for (const candidate of candidates) {
          uniqueNames.add(candidate);
        }
      }
    }

    // Fallback to modeled sales medicine names if raw medicine collection is empty.
    if (!uniqueNames.size) {
      const saleMedicineNames = await Sale.distinct('medicines.name');
      for (const name of saleMedicineNames) {
        const normalized = normalizeName(name);
        if (normalized) uniqueNames.add(normalized);
      }
    }

    // Final fallback: parse names from raw sales/sale collections used by real-data scripts.
    if (!uniqueNames.size) {
      const salesCollectionNames = ['sales', 'sale'].filter((collectionName) => names.has(collectionName));
      for (const collectionName of salesCollectionNames) {
        const salesCol = db.collection(collectionName);
        const rawRows = await salesCol.find({}, {
          projection: {
            name: 1,
            brand_name: 1,
            generic_name: 1,
            medicines: 1
          }
        }).limit(10000).toArray();

        for (const row of rawRows) {
          const topLevelCandidates = [row.name, row.brand_name, row.generic_name]
            .map(normalizeName)
            .filter(Boolean);
          for (const candidate of topLevelCandidates) {
            uniqueNames.add(candidate);
          }

          if (Array.isArray(row.medicines)) {
            for (const medRow of row.medicines) {
              const medName = normalizeName(medRow?.name);
              if (medName) uniqueNames.add(medName);
            }
          }
        }
      }
    }

    const options = Array.from(uniqueNames).sort((a, b) => a.localeCompare(b));
    return res.status(200).json({
      success: true,
      count: options.length,
      data: options
    });
  } catch (err) {
    console.error('Forecast medicine options error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

exports.getArimaForecast = async (req, res) => {
  try {
    const medicine = String(req.query.medicine || '').trim();
    const months = Math.min(Math.max(parseInt(req.query.months || '3', 10), 1), 24);
    const testMonths = Math.min(Math.max(parseInt(req.query.testMonths || '3', 10), 1), 12);

    if (!medicine) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter "medicine" is required.'
      });
    }

    const escapedName = medicine.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const aggregateMonthlySales = async (nameRegex) => Sale.aggregate([
      { $unwind: '$medicines' },
      {
        $match: {
          'medicines.name': { $regex: nameRegex, $options: 'i' },
          date: { $type: 'date' }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          sales_qty: { $sum: { $ifNull: ['$medicines.quantity', 0] } }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Try exact match first, then a looser contains match for user-entered variants.
    let salesByMonth = await aggregateMonthlySales(`^${escapedName}$`);
    if (!salesByMonth.length) {
      salesByMonth = await aggregateMonthlySales(escapedName);
    }

    // Fallback: use raw collections (medicine + sales) used by dashboard data.
    if (!salesByMonth.length) {
      const db = mongoose.connection.db;
      const collections = await db.listCollections().toArray();
      const names = new Set(collections.map((c) => c.name));
      const medicineCollectionName = names.has('medicine') ? 'medicine' : (names.has('medicines') ? 'medicines' : 'medicine');
      const salesCollectionName = names.has('sales') ? 'sales' : (names.has('sale') ? 'sale' : 'sales');

      const medicineCol = db.collection(medicineCollectionName);
      const salesCol = db.collection(salesCollectionName);

      const buildNameQuery = (regexPattern) => ({
        $or: [
          { brand_name: { $regex: regexPattern, $options: 'i' } },
          { generic_name: { $regex: regexPattern, $options: 'i' } },
          { name: { $regex: regexPattern, $options: 'i' } }
        ]
      });

      let medicineDocs = await medicineCol.find(buildNameQuery(`^${escapedName}$`)).toArray();
      if (!medicineDocs.length) {
        medicineDocs = await medicineCol.find(buildNameQuery(escapedName)).toArray();
      }

      const medicineIds = medicineDocs
        .flatMap((doc) => [doc.medicine_id, doc.medicineId])
        .map((id) => String(id || '').trim())
        .filter(Boolean);

      if (medicineIds.length) {
        const rawSales = await salesCol.find({
          $or: [
            { medicine_id: { $in: medicineIds } },
            { medicineId: { $in: medicineIds } }
          ]
        }).toArray();

        const parseRawDate = (dateValue) => {
          if (!dateValue) return null;
          if (dateValue instanceof Date) return dateValue;
          const dateText = String(dateValue);
          const parts = dateText.split('/');
          if (parts.length === 3) {
            return new Date(parts[2], Number(parts[0]) - 1, Number(parts[1]));
          }
          const parsed = new Date(dateText);
          return Number.isNaN(parsed.getTime()) ? null : parsed;
        };

        const monthlyMap = new Map();
        for (const saleRow of rawSales) {
          const parsedDate = parseRawDate(saleRow.date);
          if (!parsedDate) continue;
          const year = parsedDate.getFullYear();
          const month = parsedDate.getMonth() + 1;
          const key = `${year}-${String(month).padStart(2, '0')}`;
          const qty = Number(saleRow.sales_qty ?? saleRow.quantity ?? 0);
          monthlyMap.set(key, (monthlyMap.get(key) || 0) + qty);
        }

        salesByMonth = Array.from(monthlyMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([yearMonth, totalQty]) => {
            const [yearText, monthText] = yearMonth.split('-');
            return {
              _id: {
                year: Number(yearText),
                month: Number(monthText)
              },
              sales_qty: totalQty
            };
          });
      }
    }

    if (!salesByMonth.length) {
      return res.status(404).json({
        success: false,
        error: `No sales history found for medicine: ${medicine}`
      });
    }

    const records = salesByMonth.map((row) => ({
      date: `${row._id.year}-${String(row._id.month).padStart(2, '0')}-01`,
      sales_qty: Number(row.sales_qty || 0)
    }));

    const forecastResult = await runArimaScript({
      records,
      months,
      test_months: testMonths,
      use_auto_arima: true
    });

    return res.status(200).json({
      success: true,
      medicine,
      data: forecastResult
    });
  } catch (err) {
    console.error('ARIMA forecast error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Failed to generate ARIMA forecast.'
    });
  }
};

exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: reports.length, data: reports });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

exports.getReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
    res.status(200).json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

exports.createReport = async (req, res) => {
  try {
    const report = await Report.create(req.body);
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.updateReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
    res.status(200).json({ success: true, data: report });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.deleteReport = async (req, res) => {
  try {
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ success: false, error: 'Report not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// ── SCAN: check medicines for low-stock using actual collection schema ───────
exports.scanAlerts = async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const medicineCol = db.collection('medicine');
    const inventoryCol = db.collection('inventory');

    const allMeds = await medicineCol.find().toArray();
    const newAlerts = [];

    // Build a map of latest inventory quantity per medicine_id
    const invDocs = await inventoryCol.find().toArray();
    const invMap = {};
    invDocs.forEach(inv => {
      const mid = inv.medicine_id;
      if (!invMap[mid]) invMap[mid] = 0;
      invMap[mid] += inv.stock_qty || inv.quantity || 0;
    });

    for (const med of allMeds) {
      const medName = med.brand_name || med.generic_name || `Medicine #${med.medicine_id}`;
      const threshold = med.restock_threshold || 50;
      const currentStock = invMap[med.medicine_id];

      // Low stock check (only if we have inventory data)
      if (currentStock != null && currentStock < threshold) {
        const exists = await Alert.findOne({
          type: 'Low Stock',
          medicineRef: String(med.medicine_id),
          status: 'Unresolved'
        });
        if (!exists) {
          const alert = await Alert.create({
            type: 'Low Stock',
            message: `${medName} has only ${currentStock} units (threshold: ${threshold})`,
            status: 'Unresolved',
            medicineRef: String(med.medicine_id)
          });
          newAlerts.push(alert);
        }
      }
    }

    res.status(200).json({
      success: true,
      scanned: allMeds.length,
      newAlerts: newAlerts.length,
      data: newAlerts
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// ── ALERTS CRUD ──────────────────────────────────────────────────────────────
exports.getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

exports.createAlert = async (req, res) => {
  try {
    const alert = await Alert.create(req.body);
    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.updateAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!alert) return res.status(404).json({ success: false, error: 'Alert not found' });
    res.status(200).json({ success: true, data: alert });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);
    if (!alert) return res.status(404).json({ success: false, error: 'Alert not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

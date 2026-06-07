
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ============================================
// MOUNT SM MODULE ROUTES
// ============================================
try {
  app.use('/api/sm/suppliers', require('./src/modules/SM/routes/supplierRoutes'));
  app.use('/api/sm/purchases', require('./src/modules/SM/routes/purchaseRoutes'));
  console.log('✅ Mounted SM routes');
} catch (error) {
  console.error('❌ Failed to mount SM routes:', error.message);
}

// ============================================
// MOUNT UM MODULE ROUTES
// ============================================
try {
  app.use('/api/um/auth', require('./src/modules/UM/routes/auth'));
  app.use('/api/um/admin', require('./src/modules/UM/routes/admin'));
  console.log('✅ Mounted UM routes');
} catch (error) {
  console.error('❌ Failed to mount UM routes:', error.message);
}

// ============================================
// MOUNT IMS MODULE ROUTES
// ============================================
try {
  app.use('/api/ims', require('./src/modules/IMS/routes/medicineRoutes'));
  console.log('✅ Mounted IMS routes');
} catch (error) {
  console.error('❌ Failed to mount IMS routes:', error.message);
}

// ============================================
// MOUNT PM MODULE ROUTES
// ============================================
try {
  app.use('/api/pm/auth', require('./src/modules/PM/routes/auth'));
  app.use('/api/pm/admin', require('./src/modules/PM/routes/admin'));
  app.use('/api/pm/sales', require('./src/modules/PM/routes/sales'));
  app.use('/api/pm/medicines', require('./src/modules/PM/routes/medicines'));
  console.log('✅ Mounted PM routes');
} catch (error) {
  console.error('❌ Failed to mount PM routes:', error.message);
}

// ============================================
// MOUNT IM MODULE ROUTES
// ============================================
try {
  app.use('/api/im/auth', require('./src/modules/IM/routes/auth.js'));
  app.use('/api/im/users', require('./src/modules/IM/routes/users.js'));
  app.use('/api/im/medicines', require('./src/modules/IM/routes/medicines.js'));
  app.use('/api/im/inventory', require('./src/modules/IM/routes/inventory.js'));
  app.use('/api/im/stocks', require('./src/modules/IM/routes/stocks.js'));
  console.log('✅ Mounted IM routes');
} catch (error) {
  console.error('❌ Failed to mount IM routes:', error.message);
}

// =====================
// API ALIASES / REDIRECTS (FIX FOR FRONTEND)
// =====================
app.get('/api/medicines', (req, res) => {
  const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
  res.redirect(307, '/api/ims/medicines' + query);
});
app.get('/api/inventory', (req, res) => {
  const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
  res.redirect(307, '/api/im/inventory' + query);
});
app.use('/api/suppliers', require('./src/modules/SM/routes/supplierRoutes'));
app.get('/api/sales', (req, res) => {
  const query = req.url.includes('?') ? '?' + req.url.split('?')[1] : '';
  res.redirect(307, '/api/pm/sales' + query);
});

// ============================================
// MOUNT REPORTS AND REVIEWS ROUTES
// ============================================
try {
  app.use('/api/reports', require('./src/modules/Reports/routes/reportRoutes'));
  app.use('/api/reviews', require('./src/modules/Reviews/routes/reviewRoutes'));
  console.log('✅ Mounted Reports and Reviews routes');
} catch (error) {
  console.error('❌ Failed to mount Reports/Reviews routes:', error.message);
}

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Integrated Pharmacy Management API is running',
    database: mongoose.connection?.name || 'disconnected'
  });
});

// Debug endpoint to quickly verify where writes are happening.
app.get('/api/debug/counts', async (req, res) => {
  try {
    const db = mongoose.connection.db;
    const names = ['users', 'medicines', 'sales', 'suppliers', 'purchases'];
    const counts = {};

    for (const name of names) {
      try {
        counts[name] = await db.collection(name).countDocuments();
      } catch (_) {
        counts[name] = null;
      }
    }

    res.json({
      success: true,
      database: mongoose.connection?.name || 'disconnected',
      counts
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// RAW TEST ROUTE (Bypass router)
app.get('/api/raw-medicines', async (req, res) => {
  try {
    const Medicine = require('./src/modules/IMS/models/Medicine');
    const data = await Medicine.find().limit(10).lean();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/realmedicinedb';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log(`🚀 Connected to MongoDB database: ${mongoose.connection.name}`);
    app.listen(PORT, () => {
      console.log(`🚀 Unified API Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Failed to connect to MongoDB', error);
  });

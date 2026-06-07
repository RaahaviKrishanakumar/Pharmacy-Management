// ════════════════════════════════════════════════════════
//  MediPredict Pro — Express Backend  (src/index.js)
// ════════════════════════════════════════════════════════
import 'dotenv/config';
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth.js');
const userRoutes = require('./routes/users.js');
const medicineRoutes = require('./routes/medicines.js');
const inventoryRoutes = require('./routes/inventory.js');
const stockRoutes = require('./routes/stocks.js');


const app = express();
const PORT = process.env.PORT || 5000;

/* ── Middleware ─────────────────────────────────────── */
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.use(morgan('dev'));

/* ── Health ─────────────────────────────────────────── */
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', time: new Date().toISOString() })
);

/* ── Routes ─────────────────────────────────────────── */
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/stocks', stockRoutes);


/* ── 404 ─────────────────────────────────────────────── */
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

/* ── Error handler ───────────────────────────────────── */
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

/* ── DB + Start ──────────────────────────────────────── */
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => { console.error('❌ DB connection failed:', err); process.exit(1); });


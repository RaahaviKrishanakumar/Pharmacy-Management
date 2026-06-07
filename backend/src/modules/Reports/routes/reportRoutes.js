const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getForecastMedicineOptions,
  getArimaForecast,
  getReports, getReport, createReport, updateReport, deleteReport,
  scanAlerts, getAlerts, createAlert, updateAlert, deleteAlert
} = require('../controllers/reportController');

// Dashboard aggregation (must be before /:id)
router.get('/dashboard', getDashboard);

// ARIMA forecast endpoint
router.get('/forecast/medicines', getForecastMedicineOptions);
router.get('/forecast', getArimaForecast);

// Alert endpoints (must be before /:id to avoid route conflicts)
router.post('/alerts/scan', scanAlerts);
router.route('/alerts')
  .get(getAlerts)
  .post(createAlert);
router.route('/alerts/:id')
  .put(updateAlert)
  .delete(deleteAlert);

// Report CRUD
router.route('/')
  .get(getReports)
  .post(createReport);

router.route('/:id')
  .get(getReport)
  .put(updateReport)
  .delete(deleteReport);

module.exports = router;

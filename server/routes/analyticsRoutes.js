const express = require('express');
const router = express.Router();
const { getDashboardStats, exportReport } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/report', exportReport);

module.exports = router;

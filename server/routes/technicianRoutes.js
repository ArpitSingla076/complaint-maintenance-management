const express = require('express');
const router = express.Router();
const {
  acceptTask,
  updateProgress,
  resolveComplaint,
  getAssignedComplaints,
} = require('../controllers/technicianController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

router.use(protect, authorize('technician'));

router.get('/complaints', getAssignedComplaints);
router.put('/complaints/:id/accept', acceptTask);
router.put('/complaints/:id/progress', updateProgress);
router.put('/complaints/:id/resolve', upload.array('images', 5), resolveComplaint);

module.exports = router;

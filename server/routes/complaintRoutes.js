const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  assignTechnician,
  updatePriority,
  submitFeedback,
  deleteComplaint,
} = require('../controllers/complaintController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

router.use(protect); // every complaint route requires login

router
  .route('/')
  .post(authorize('user'), upload.array('images', 5), createComplaint)
  .get(getComplaints); // scoped inside controller by role

router
  .route('/:id')
  .get(getComplaintById)
  .delete(authorize('admin'), deleteComplaint);

router.put('/:id/assign', authorize('admin'), assignTechnician);
router.put('/:id/priority', authorize('admin'), updatePriority);
router.post('/:id/feedback', authorize('user'), submitFeedback);

module.exports = router;

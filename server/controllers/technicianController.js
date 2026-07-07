const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const { uploadToCloudinary } = require('../config/cloudinary');
const { emitToUser } = require('../config/socket');
const notify = require('../utils/notify');

const assertOwnership = (complaint, technicianId) => {
  if (
    !complaint.assignedTechnician ||
    complaint.assignedTechnician.toString() !== technicianId.toString()
  ) {
    const err = new Error('This complaint is not assigned to you');
    err.status = 403;
    throw err;
  }
};

// @desc    Technician accepts an assigned task, moving it into progress
// @route   PUT /api/technician/complaints/:id/accept
// @access  Private/Technician
const acceptTask = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }
  assertOwnership(complaint, req.user._id);

  if (complaint.status !== 'assigned') {
    res.status(400);
    throw new Error(`Cannot accept a complaint with status "${complaint.status}"`);
  }

  complaint.status = 'in-progress';
  complaint.timeline.push({
    status: 'in-progress',
    updatedBy: req.user._id,
    note: 'Technician accepted the task and started work',
  });
  await complaint.save();

  await notify({
    userId: complaint.createdBy,
    type: 'status_update',
    message: `Work has started on your complaint: "${complaint.title}"`,
    complaintId: complaint._id,
  });
  emitToUser(complaint.createdBy.toString(), 'complaint:statusUpdate', complaint);

  res.json({ success: true, complaint });
});

// @desc    Technician posts a progress note (does not change status)
// @route   PUT /api/technician/complaints/:id/progress
// @access  Private/Technician
const updateProgress = asyncHandler(async (req, res) => {
  const { note } = req.body;
  if (!note) {
    res.status(400);
    throw new Error('A progress note is required');
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }
  assertOwnership(complaint, req.user._id);

  complaint.timeline.push({
    status: complaint.status,
    updatedBy: req.user._id,
    note,
  });
  await complaint.save();

  emitToUser(complaint.createdBy.toString(), 'complaint:statusUpdate', complaint);

  res.json({ success: true, complaint });
});

// @desc    Technician uploads completion images and marks the complaint resolved
// @route   PUT /api/technician/complaints/:id/resolve
// @access  Private/Technician
const resolveComplaint = asyncHandler(async (req, res) => {
  const { note } = req.body;

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }
  assertOwnership(complaint, req.user._id);

  if (complaint.status !== 'in-progress') {
    res.status(400);
    throw new Error('Only complaints in progress can be marked resolved');
  }

  let completionImages = complaint.completionImages;
  if (req.files && req.files.length > 0) {
    const uploads = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file.buffer, 'completion-proofs'))
    );
    completionImages = [...completionImages, ...uploads];
  }

  complaint.completionImages = completionImages;
  complaint.status = 'resolved';
  complaint.resolvedAt = new Date();
  complaint.timeline.push({
    status: 'resolved',
    updatedBy: req.user._id,
    note: note || 'Issue resolved by technician',
  });
  await complaint.save();
  await complaint.populate('createdBy', 'name email');

  await notify({
    userId: complaint.createdBy._id,
    type: 'complaint_resolved',
    message: `Your complaint "${complaint.title}" has been resolved. Please share your feedback.`,
    complaintId: complaint._id,
    email: {
      to: complaint.createdBy.email,
      subject: 'Your complaint has been resolved',
      html: `<p>Hi ${complaint.createdBy.name},</p><p>Your complaint "<strong>${complaint.title}</strong>" has been marked as resolved. Please log in to confirm and share your feedback.</p>`,
    },
  });
  emitToUser(complaint.createdBy._id.toString(), 'complaint:statusUpdate', complaint);

  res.json({ success: true, complaint });
});

// @desc    Get complaints assigned to the logged-in technician
// @route   GET /api/technician/complaints
// @access  Private/Technician
const getAssignedComplaints = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { assignedTechnician: req.user._id };
  if (status) filter.status = status;

  const complaints = await Complaint.find(filter)
    .populate('createdBy', 'name email phone')
    .sort({ priority: -1, createdAt: -1 });

  res.json({ success: true, count: complaints.length, complaints });
});

module.exports = { acceptTask, updateProgress, resolveComplaint, getAssignedComplaints };

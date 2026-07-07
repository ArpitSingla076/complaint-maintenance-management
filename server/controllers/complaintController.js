const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { uploadToCloudinary } = require('../config/cloudinary');
const { emitToRole, emitToUser } = require('../config/socket');
const notify = require('../utils/notify');

// @desc    Create a new complaint (user)
// @route   POST /api/complaints
// @access  Private/User
const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, location, priority } = req.body;

  if (!title || !description || !category || !location) {
    res.status(400);
    throw new Error('Title, description, category and location are required');
  }

  let images = [];
  if (req.files && req.files.length > 0) {
    const uploads = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file.buffer, 'complaints'))
    );
    images = uploads;
  }

  const complaint = await Complaint.create({
    title,
    description,
    category,
    location,
    priority: priority || 'medium',
    images,
    createdBy: req.user._id,
    timeline: [{ status: 'pending', updatedBy: req.user._id, note: 'Complaint submitted' }],
  });

  // Notify all admins in real time so they can triage/assign immediately
  await notify({
    role: 'admin',
    type: 'complaint_created',
    message: `New complaint: "${complaint.title}" (${complaint.category}) submitted by ${req.user.name}`,
    complaintId: complaint._id,
  });

  emitToRole('admin', 'complaint:new', complaint);

  res.status(201).json({ success: true, complaint });
});

// @desc    Get complaints - scoped by role (user sees own, technician sees assigned, admin sees all)
// @route   GET /api/complaints
// @access  Private
const getComplaints = asyncHandler(async (req, res) => {
  const { status, category, priority, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (req.user.role === 'user') {
    filter.createdBy = req.user._id;
  } else if (req.user.role === 'technician') {
    filter.assignedTechnician = req.user._id;
  }
  // admin: no restriction, sees everything

  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;

  const skip = (Number(page) - 1) * Number(limit);

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('createdBy', 'name email phone')
      .populate('assignedTechnician', 'name email department')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Complaint.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: complaints.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    complaints,
  });
});

// @desc    Get single complaint by id
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('createdBy', 'name email phone')
    .populate('assignedTechnician', 'name email department')
    .populate('timeline.updatedBy', 'name role')
    .populate('feedback');

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  // Ownership check: users can only view their own; technicians only assigned ones
  const isOwner = complaint.createdBy._id.toString() === req.user._id.toString();
  const isAssignedTech =
    complaint.assignedTechnician &&
    complaint.assignedTechnician._id.toString() === req.user._id.toString();

  if (req.user.role === 'user' && !isOwner) {
    res.status(403);
    throw new Error('You are not authorized to view this complaint');
  }
  if (req.user.role === 'technician' && !isAssignedTech) {
    res.status(403);
    throw new Error('You are not authorized to view this complaint');
  }

  res.json({ success: true, complaint });
});

// @desc    Assign a technician to a complaint + optionally set priority
// @route   PUT /api/complaints/:id/assign
// @access  Private/Admin
const assignTechnician = asyncHandler(async (req, res) => {
  const { technicianId, priority } = req.body;

  if (!technicianId) {
    res.status(400);
    throw new Error('technicianId is required');
  }

  const technician = await User.findOne({ _id: technicianId, role: 'technician' });
  if (!technician) {
    res.status(404);
    throw new Error('Technician not found');
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  complaint.assignedTechnician = technician._id;
  complaint.assignedBy = req.user._id;
  complaint.status = 'assigned';
  if (priority) complaint.priority = priority;
  complaint.timeline.push({
    status: 'assigned',
    updatedBy: req.user._id,
    note: `Assigned to ${technician.name}`,
  });

  await complaint.save();

  await notify({
    userId: technician._id,
    type: 'complaint_assigned',
    message: `You have been assigned a new complaint: "${complaint.title}"`,
    complaintId: complaint._id,
    email: {
      to: technician.email,
      subject: 'New complaint assigned to you',
      html: `<p>Hi ${technician.name},</p><p>A new complaint titled "<strong>${complaint.title}</strong>" (location: ${complaint.location}) has been assigned to you. Please log in to view details and update its progress.</p>`,
    },
  });

  emitToUser(complaint.createdBy.toString(), 'complaint:statusUpdate', complaint);

  res.json({ success: true, complaint });
});

// @desc    Update complaint priority (admin only, independent of assignment)
// @route   PUT /api/complaints/:id/priority
// @access  Private/Admin
const updatePriority = asyncHandler(async (req, res) => {
  const { priority } = req.body;
  if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
    res.status(400);
    throw new Error('Invalid priority value');
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  complaint.priority = priority;
  await complaint.save();

  res.json({ success: true, complaint });
});

// @desc    User submits feedback after resolution
// @route   POST /api/complaints/:id/feedback
// @access  Private/User
const submitFeedback = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('Rating must be between 1 and 5');
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  if (complaint.createdBy.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Only the complaint owner can submit feedback');
  }

  if (!['resolved', 'closed'].includes(complaint.status)) {
    res.status(400);
    throw new Error('Feedback can only be submitted after the complaint is resolved');
  }

  const existing = await Feedback.findOne({ complaint: complaint._id });
  if (existing) {
    res.status(400);
    throw new Error('Feedback has already been submitted for this complaint');
  }

  const feedback = await Feedback.create({
    complaint: complaint._id,
    submittedBy: req.user._id,
    rating,
    comment,
  });

  complaint.feedback = feedback._id;
  complaint.status = 'closed';
  complaint.timeline.push({
    status: 'closed',
    updatedBy: req.user._id,
    note: `Feedback submitted (rating: ${rating}/5)`,
  });
  await complaint.save();

  if (complaint.assignedTechnician) {
    await notify({
      userId: complaint.assignedTechnician,
      type: 'feedback_received',
      message: `Feedback received for "${complaint.title}": ${rating}/5`,
      complaintId: complaint._id,
    });
  }

  res.status(201).json({ success: true, feedback });
});

// @desc    Delete a complaint (admin only, e.g. spam/duplicate)
// @route   DELETE /api/complaints/:id
// @access  Private/Admin
const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }
  await complaint.deleteOne();
  res.json({ success: true, message: 'Complaint deleted successfully' });
});

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  assignTechnician,
  updatePriority,
  submitFeedback,
  deleteComplaint,
};

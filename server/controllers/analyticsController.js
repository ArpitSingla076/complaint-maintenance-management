const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');

// @desc    Dashboard summary stats for admin analytics
// @route   GET /api/analytics/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalComplaints,
    statusBreakdown,
    categoryBreakdown,
    priorityBreakdown,
    avgResolutionTimeAgg,
    monthlyTrend,
    technicianPerformance,
    avgRatingAgg,
  ] = await Promise.all([
    Complaint.countDocuments(),

    Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    Complaint.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),

    // Average resolution time in hours, for complaints that have been resolved
    Complaint.aggregate([
      { $match: { resolvedAt: { $ne: null } } },
      {
        $project: {
          resolutionHours: {
            $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60],
          },
        },
      },
      { $group: { _id: null, avgHours: { $avg: '$resolutionHours' } } },
    ]),

    // Complaints created per month, last 6 months
    Complaint.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 },
    ]),

    // Per-technician: total assigned, resolved, avg resolution hours
    Complaint.aggregate([
      { $match: { assignedTechnician: { $ne: null } } },
      {
        $group: {
          _id: '$assignedTechnician',
          totalAssigned: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $in: ['$status', ['resolved', 'closed']] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'technician',
        },
      },
      { $unwind: '$technician' },
      {
        $project: {
          _id: 0,
          technicianId: '$_id',
          name: '$technician.name',
          department: '$technician.department',
          totalAssigned: 1,
          resolved: 1,
        },
      },
      { $sort: { totalAssigned: -1 } },
    ]),

    Feedback.aggregate([{ $group: { _id: null, avgRating: { $avg: '$rating' } } }]),
  ]);

  res.json({
    success: true,
    totalComplaints,
    statusBreakdown,
    categoryBreakdown,
    priorityBreakdown,
    avgResolutionHours: avgResolutionTimeAgg[0]?.avgHours || 0,
    monthlyTrend,
    technicianPerformance,
    avgFeedbackRating: avgRatingAgg[0]?.avgRating || 0,
  });
});

// @desc    Export complaints as CSV report (optionally filtered by date range/status)
// @route   GET /api/analytics/report
// @access  Private/Admin
const exportReport = asyncHandler(async (req, res) => {
  const { from, to, status } = req.query;
  const filter = {};

  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  if (status) filter.status = status;

  const complaints = await Complaint.find(filter)
    .populate('createdBy', 'name email')
    .populate('assignedTechnician', 'name')
    .sort({ createdAt: -1 });

  const header = [
    'ID',
    'Title',
    'Category',
    'Priority',
    'Status',
    'Location',
    'Submitted By',
    'Assigned Technician',
    'Created At',
    'Resolved At',
  ];

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = complaints.map((c) =>
    [
      c._id,
      c.title,
      c.category,
      c.priority,
      c.status,
      c.location,
      c.createdBy?.name || 'N/A',
      c.assignedTechnician?.name || 'Unassigned',
      c.createdAt.toISOString(),
      c.resolvedAt ? c.resolvedAt.toISOString() : '',
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [header.join(','), ...rows].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="complaints_report.csv"');
  res.status(200).send(csv);
});

module.exports = { getDashboardStats, exportReport };

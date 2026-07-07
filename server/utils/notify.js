const Notification = require('../models/Notification');
const { emitToUser, emitToRole } = require('../config/socket');
const sendEmail = require('./sendEmail');

/**
 * Creates a persisted notification, pushes it in real time via Socket.io,
 * and optionally fires an email. Never throws - notification failures
 * should never break the primary request (e.g. creating a complaint).
 *
 * @param {Object} opts
 * @param {string} opts.userId - recipient user id (omit if targeting a role)
 * @param {string} opts.role - recipient role, e.g. 'admin' (omit if targeting a user)
 * @param {string} opts.type
 * @param {string} opts.message
 * @param {string} [opts.complaintId]
 * @param {Object} [opts.email] - { to, subject, html } to also send an email
 */
const notify = async ({ userId, role, type, message, complaintId, email }) => {
  try {
    if (userId) {
      const record = await Notification.create({
        user: userId,
        type,
        message,
        relatedComplaint: complaintId || null,
      });
      emitToUser(userId, 'notification:new', record);
    }

    if (role) {
      // Role-wide notifications (e.g. "new complaint" to all admins) are pushed
      // live but not persisted per-user to avoid duplicate-record bloat.
      emitToRole(role, 'notification:new', {
        type,
        message,
        relatedComplaint: complaintId || null,
        createdAt: new Date(),
      });
    }

    if (email?.to) {
      await sendEmail(email);
    }
  } catch (err) {
    console.error('notify() failed:', err.message);
  }
};

module.exports = notify;

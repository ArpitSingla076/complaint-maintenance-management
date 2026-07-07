const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

// @desc    Admin creates a technician (or another admin) account
// @route   POST /api/users
// @access  Private/Admin
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, department, specialization } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error('A user with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    department,
    specialization,
    role: role && ['user', 'technician', 'admin'].includes(role) ? role : 'user',
  });

  sendEmail({
    to: user.email,
    subject: 'Your account has been created',
    html: `<p>Hi ${user.name},</p><p>An administrator has created a <strong>${user.role}</strong> account for you. Temporary password: <strong>${password}</strong>. Please log in and change it as soon as possible.</p>`,
  });

  res.status(201).json({ success: true, user: user.toSafeObject() });
});

// @desc    List all users, optionally filtered by role
// @route   GET /api/users?role=technician
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive) filter.isActive = req.query.isActive === 'true';

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
});

// @desc    Get single user by id
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json({ success: true, user });
});

// @desc    Update a user's details/role/active status
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  const { name, phone, department, specialization, role, isActive } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (department !== undefined) user.department = department;
  if (specialization !== undefined) user.specialization = specialization;
  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();

  res.json({ success: true, user: user.toSafeObject() });
});

// @desc    Deactivate (soft-delete) a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deactivateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isActive = false;
  await user.save();

  res.json({ success: true, message: 'User deactivated successfully' });
});

module.exports = { createUser, getUsers, getUserById, updateUser, deactivateUser };

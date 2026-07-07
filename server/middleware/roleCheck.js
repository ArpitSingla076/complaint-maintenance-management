/**
 * Restricts a route to specific roles.
 * Usage: router.get('/admin-only', protect, authorize('admin'), handler)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized, please log in');
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403);
      throw new Error(
        `Access denied. Role '${req.user.role}' is not permitted to perform this action`
      );
    }

    next();
  };
};

module.exports = { authorize };

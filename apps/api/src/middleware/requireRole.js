export function requireRole(...allowedRoles) {
  return function checkRole(req, res, next) {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.sendError(403, 'Forbidden.', 'FORBIDDEN');
    }

    return next();
  };
}

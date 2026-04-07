import { verifyAccessToken } from '../core/auth.js';

export function createRequireAuth(dataStore) {
  return function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const session = verifyAccessToken(token);

    if (!session) {
      return res.sendError(401, 'Authentication required.', 'AUTH_REQUIRED');
    }

    const persistedSession = dataStore.get('sessions', session.sessionId);
    if (!persistedSession || persistedSession.revokedAt || new Date(persistedSession.expiresAt).getTime() <= Date.now()) {
      return res.sendError(401, 'Session expired. Please sign in again.', 'SESSION_EXPIRED');
    }

    req.user = session;
    req.session = persistedSession;
    return next();
  };
}

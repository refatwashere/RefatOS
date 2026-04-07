import express from 'express';
import { createAccessToken, createRefreshToken, hashRefreshToken, verifyPassword } from '../core/auth.js';
import { ensureObject, ensureTrimmedString } from '../core/validation.js';

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

function createSessionBundle(dataStore, runtimeEnv, user, existingSessionId = null) {
  const refreshToken = createRefreshToken();
  const expiresAt = new Date(Date.now() + runtimeEnv.refreshTokenTtlDays * 24 * 60 * 60 * 1000).toISOString();
  const tokenHash = hashRefreshToken(refreshToken, runtimeEnv);

  const session = existingSessionId
    ? dataStore.update('sessions', existingSessionId, {
      tokenHash,
      expiresAt,
      revokedAt: null,
      lastUsedAt: new Date().toISOString()
    })
    : dataStore.create('sessions', {
      userId: user.id,
      tokenHash,
      expiresAt,
      revokedAt: null,
      lastUsedAt: new Date().toISOString()
    });

  return {
    accessToken: createAccessToken(user, session.id, runtimeEnv),
    refreshToken,
    refreshExpiresAt: session.expiresAt,
    sessionId: session.id
  };
}

function findSessionByRefreshToken(dataStore, runtimeEnv, refreshToken) {
  const tokenHash = hashRefreshToken(refreshToken, runtimeEnv);
  return dataStore.listWhere('sessions', (item) => item.tokenHash === tokenHash && !item.revokedAt);
}

export function createAuthRouter({ dataStore, runtimeEnv, requireAuth, authRateLimit }) {
  const router = express.Router();

  router.post('/login', authRateLimit, (req, res) => {
    const body = ensureObject(req.body);
    const email = ensureTrimmedString(body.email, 'Email', { maxLength: 120 }).toLowerCase();
    const password = ensureTrimmedString(body.password, 'Password', { maxLength: 120 });
    const user = dataStore.list('users').find((item) => item.email?.toLowerCase() === email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.sendError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const sessionBundle = createSessionBundle(dataStore, runtimeEnv, user);
    return res.sendOk({
      user: serializeUser(user),
      ...sessionBundle
    });
  });

  router.post('/refresh', authRateLimit, (req, res) => {
    const body = ensureObject(req.body);
    const refreshToken = ensureTrimmedString(body.refreshToken, 'Refresh token', { maxLength: 500 });
    const session = findSessionByRefreshToken(dataStore, runtimeEnv, refreshToken)[0];

    if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
      return res.sendError(401, 'Invalid refresh token.', 'INVALID_REFRESH_TOKEN');
    }

    const user = dataStore.get('users', session.userId);
    if (!user) {
      return res.sendError(401, 'Session user no longer exists.', 'INVALID_SESSION_USER');
    }

    const sessionBundle = createSessionBundle(dataStore, runtimeEnv, user, session.id);
    return res.sendOk({
      user: serializeUser(user),
      ...sessionBundle
    });
  });

  router.get('/me', requireAuth, (req, res) => {
    res.sendOk({ user: serializeUser(req.user) });
  });

  router.post('/logout', requireAuth, (req, res) => {
    const session = dataStore.update('sessions', req.user.sessionId, {
      revokedAt: new Date().toISOString()
    });

    return res.sendOk({
      message: 'Logged out successfully.',
      sessionId: session?.id || req.user.sessionId
    });
  });

  return router;
}

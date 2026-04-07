import crypto from 'node:crypto';
import { createEnv } from '../config/env.js';

const PASSWORD_KEY_LENGTH = 64;

function toBase64Url(value) {
  return Buffer.from(value).toString('base64url');
}

function fromBase64Url(value) {
  return Buffer.from(value, 'base64url').toString('utf-8');
}

function signPayload(payload, secret) {
  const data = JSON.stringify(payload);
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

function createSignedToken(payload, secret) {
  const encoded = toBase64Url(JSON.stringify(payload));
  const signature = signPayload(payload, secret);
  return `${encoded}.${signature}`;
}

function verifySignedToken(token, secret) {
  if (!token || !token.includes('.')) return null;

  try {
    const [encoded, signature] = token.split('.');
    const payload = JSON.parse(fromBase64Url(encoded));
    const expectedSignature = signPayload(payload, secret);
    const expectedBuffer = Buffer.from(expectedSignature);
    const providedBuffer = Buffer.from(signature || '');

    if (expectedBuffer.length !== providedBuffer.length) return null;
    if (!crypto.timingSafeEqual(providedBuffer, expectedBuffer)) return null;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, PASSWORD_KEY_LENGTH).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password, passwordHash) {
  if (!passwordHash || typeof passwordHash !== 'string' || !passwordHash.includes(':')) {
    return false;
  }

  const [salt, storedKey] = passwordHash.split(':');
  const derivedKey = crypto.scryptSync(password, salt, PASSWORD_KEY_LENGTH);
  const storedBuffer = Buffer.from(storedKey, 'hex');

  if (storedBuffer.length !== derivedKey.length) {
    return false;
  }

  return crypto.timingSafeEqual(storedBuffer, derivedKey);
}

export function createAccessToken(user, sessionId, runtimeEnv = createEnv()) {
  return createSignedToken(
    {
      kind: 'access',
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      sessionId,
      exp: Date.now() + runtimeEnv.accessTokenTtlMinutes * 60 * 1000
    },
    runtimeEnv.authSecret
  );
}

export function verifyAccessToken(token, runtimeEnv = createEnv()) {
  const payload = verifySignedToken(token, runtimeEnv.authSecret);
  return payload?.kind === 'access' ? payload : null;
}

export function createRefreshToken() {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashRefreshToken(refreshToken, runtimeEnv = createEnv()) {
  return crypto.createHmac('sha256', runtimeEnv.refreshTokenSecret).update(refreshToken).digest('hex');
}

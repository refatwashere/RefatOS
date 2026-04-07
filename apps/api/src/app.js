import express from 'express';
import cors from 'cors';
import { createEnv, env as defaultEnv } from './config/env.js';
import { createDataStore } from './core/dataStore.js';
import { attachResponseHelpers } from './core/apiResponse.js';
import { getModuleManifests, registerModules } from './core/moduleRegistry.js';
import { ModuleEventBus } from './events/eventBus.js';
import { registerNotificationHandlers } from './events/registerNotificationHandlers.js';
import { requestLogger } from './middleware/requestLogger.js';
import { createRateLimit } from './middleware/rateLimit.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createRequireAuth } from './middleware/requireAuth.js';
import { createAuthRouter } from './routes/auth.js';
import { createHealthRouter, createPlatformRouter } from './routes/platform.js';

function normalizeOriginValue(value) {
  if (!value) return '';

  try {
    const parsed = new URL(value);
    return parsed.hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return String(value)
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./i, '')
      .replace(/\/.*$/, '')
      .toLowerCase();
  }
}

function createCorsOptions(runtimeEnv) {
  const allowedOriginHosts = new Set(runtimeEnv.corsOrigins.map((origin) => normalizeOriginValue(origin)).filter(Boolean));

  return runtimeEnv.corsOrigins.length
    ? {
      origin(origin, callback) {
        const normalizedOrigin = normalizeOriginValue(origin);
        if (!origin || runtimeEnv.corsOrigins.includes(origin) || allowedOriginHosts.has(normalizedOrigin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} is not allowed by CORS.`));
      }
    }
    : {};
}

export function createApp(options = {}) {
  const runtimeEnv = options.env ? createEnv(options.env) : defaultEnv;
  const eventBus = options.eventBus ?? new ModuleEventBus();
  const dataStore = options.dataStore ?? createDataStore(runtimeEnv);
  const app = express();
  const requireAuth = createRequireAuth(dataStore);
  const authRateLimit = createRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    scope: 'auth'
  });

  app.use(cors(createCorsOptions(runtimeEnv)));
  app.use(express.json());
  app.use(attachResponseHelpers);
  app.use(requestLogger);
  app.use('/uploads', express.static(runtimeEnv.uploadDir));

  registerNotificationHandlers({ eventBus, dataStore });

  app.use('/api/auth', createAuthRouter({
    dataStore,
    runtimeEnv,
    requireAuth,
    authRateLimit
  }));

  app.use('/api', createHealthRouter({
    dataStore,
    runtimeEnv,
    getModuleManifests
  }));

  app.use('/api', requireAuth);
  app.use('/api', createPlatformRouter({
    dataStore,
    eventBus,
    runtimeEnv,
    getModuleManifests
  }));
  registerModules({ app, eventBus, dataStore });
  app.use(notFound);
  app.use(errorHandler);

  return { app, dataStore, eventBus, env: runtimeEnv };
}

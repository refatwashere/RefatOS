import express from 'express';
import { ensureObject, ensureTrimmedString } from '../core/validation.js';

function ensureMissedTaskNotifications(dataStore) {
  const overdueReminders = dataStore.listWhere('reminders', (item) => item.status === 'pending' && new Date(item.dueAt).getTime() < Date.now());

  for (const reminder of overdueReminders) {
    const alreadyTracked = dataStore.listWhere('notifications', (item) => item.linkedTo === reminder.id && item.type === 'missed-task').length > 0;
    if (!alreadyTracked) {
      dataStore.create('notifications', {
        userId: 'users-1',
        type: 'missed-task',
        title: 'Missed task',
        message: `${reminder.title} is now overdue.`,
        status: 'unread',
        linkedTo: reminder.id,
        scheduledFor: reminder.dueAt,
        readAt: null
      });
    }
  }
}

export function createPlatformRouter({ dataStore, eventBus, runtimeEnv, getModuleManifests }) {
  const router = express.Router();

  router.get('/modules', (req, res) => {
    res.sendOk({ items: getModuleManifests() });
  });

  router.get('/templates', (req, res) => {
    const moduleId = req.query.moduleId;
    const items = moduleId ? dataStore.listWhere('templates', (item) => item.moduleId === moduleId) : dataStore.list('templates');
    res.sendOk({ items });
  });

  router.post('/templates', (req, res) => {
    const body = ensureObject(req.body);
    const item = dataStore.create('templates', {
      moduleId: ensureTrimmedString(body.moduleId, 'Module ID', { maxLength: 80 }),
      name: ensureTrimmedString(body.name, 'Template name', { maxLength: 120 }),
      payload: ensureObject(body.payload, 'Template payload must be an object.')
    });
    eventBus.emitEvent('template.created', { item });
    res.sendOk(item, 201);
  });

  router.put('/templates/:id', (req, res) => {
    const body = ensureObject(req.body);
    const updates = {};

    if (body.moduleId !== undefined) {
      updates.moduleId = ensureTrimmedString(body.moduleId, 'Module ID', { maxLength: 80 });
    }
    if (body.name !== undefined) {
      updates.name = ensureTrimmedString(body.name, 'Template name', { maxLength: 120 });
    }
    if (body.payload !== undefined) {
      updates.payload = ensureObject(body.payload, 'Template payload must be an object.');
    }

    const item = dataStore.update('templates', req.params.id, updates);
    if (!item) return res.sendError(404, 'Template not found.', 'TEMPLATE_NOT_FOUND');
    eventBus.emitEvent('template.updated', { item });
    return res.sendOk(item);
  });

  router.delete('/templates/:id', (req, res) => {
    const item = dataStore.remove('templates', req.params.id);
    if (!item) return res.sendError(404, 'Template not found.', 'TEMPLATE_NOT_FOUND');
    eventBus.emitEvent('template.deleted', { item });
    return res.sendOk({ success: true, item });
  });

  router.get('/notifications', (req, res) => {
    ensureMissedTaskNotifications(dataStore);
    const items = dataStore.listWhere('notifications', (item) => item.userId === req.user.sub);
    return res.sendOk({ items });
  });

  router.post('/notifications/:id/read', (req, res) => {
    const item = dataStore.update('notifications', req.params.id, {
      status: 'read',
      readAt: new Date().toISOString()
    });
    if (!item) return res.sendError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
    return res.sendOk({ item });
  });

  return router;
}

export function createHealthRouter({ dataStore, runtimeEnv, getModuleManifests }) {
  const router = express.Router();

  router.get('/health', (req, res) => {
    res.sendOk({
      app: runtimeEnv.appName,
      version: runtimeEnv.apiVersion,
      status: 'ok',
      environment: runtimeEnv.nodeEnv,
      modulesLoaded: getModuleManifests().length,
      storage: dataStore.adapter
    });
  });

  return router;
}

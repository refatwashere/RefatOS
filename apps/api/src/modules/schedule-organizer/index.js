import express from 'express';
import { buildManifest } from '@refatos/shared';
import { ensureIsoDate, ensureObject, ensureTrimmedString, ensureTimeString, optionalTrimmedString } from '../../core/validation.js';
import { requireRole } from '../../middleware/requireRole.js';

const manifest = buildManifest({
  id: 'schedule-organizer',
  name: 'Schedule Organizer',
  category: 'planning',
  routesBasePath: '/api/modules/schedule-organizer'
});

function dateFromDayName(dayName) {
  const targetDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const now = new Date();
  const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const delta = (targetDays.indexOf(dayName) - base.getUTCDay() + 7) % 7;
  base.setUTCDate(base.getUTCDate() + delta);
  return base.toISOString().slice(0, 10);
}

function hasClash(dataStore, incomingItem, currentId = null) {
  const items = dataStore.list('scheduleItems');
  const startA = new Date(incomingItem.startsAt).getTime();
  const endA = new Date(incomingItem.endsAt).getTime();

  return items.some((item) => {
    if (currentId && item.id === currentId) return false;
    const startB = new Date(item.startsAt).getTime();
    const endB = new Date(item.endsAt).getTime();
    return startA < endB && endA > startB;
  });
}

function sanitizeSchedulePayload(payload) {
  const body = ensureObject(payload);
  const date = body.date ? ensureTrimmedString(body.date, 'Date', { maxLength: 10 }) : null;
  const day = body.day ? ensureTrimmedString(body.day, 'Day', { maxLength: 20 }) : null;
  const startTime = body.startTime ? ensureTimeString(body.startTime, 'Start time') : null;
  const endTime = body.endTime ? ensureTimeString(body.endTime, 'End time') : null;
  const startsAt = body.startsAt
    ? ensureIsoDate(body.startsAt, 'Start date/time')
    : date
      ? `${date}T${startTime}:00.000Z`
      : `${dateFromDayName(day)}T${startTime}:00.000Z`;
  const endsAt = body.endsAt
    ? ensureIsoDate(body.endsAt, 'End date/time')
    : date
      ? `${date}T${endTime}:00.000Z`
      : `${dateFromDayName(day)}T${endTime}:00.000Z`;

  if (!startsAt || !endsAt) {
    const error = new Error('Schedule entries require either startsAt/endsAt or date + start/end time.');
    error.status = 400;
    throw error;
  }

  if (startsAt >= endsAt) {
    const error = new Error('End time must be later than start time.');
    error.status = 400;
    throw error;
  }

  const subject = ensureTrimmedString(body.subject, 'Subject', { maxLength: 120 });
  const className = ensureTrimmedString(body.className, 'Class', { maxLength: 80 });

  return {
    title: optionalTrimmedString(body.title, { label: 'Title', maxLength: 160 }) || `${subject} | ${className}`,
    subject,
    className,
    room: optionalTrimmedString(body.room, { label: 'Room', maxLength: 80 }),
    note: optionalTrimmedString(body.note, { label: 'Note', maxLength: 500 }),
    startsAt,
    endsAt,
    linkedLessonId: optionalTrimmedString(body.linkedLessonId, { label: 'Linked lesson ID', maxLength: 120 }) || null,
    calendarView: optionalTrimmedString(body.calendarView, { label: 'Calendar view', maxLength: 20 }) || 'week'
  };
}

export const moduleDefinition = {
  manifest,
  register({ app, eventBus, dataStore }) {
    const router = express.Router();
    router.use(requireRole('teacher', 'admin'));

    router.get('/', (req, res) => {
      res.sendOk({ items: dataStore.list('scheduleItems') });
    });

    router.post('/', express.json(), (req, res) => {
      const payload = sanitizeSchedulePayload(req.body);
      if (hasClash(dataStore, payload)) {
        return res.sendError(409, 'This time slot clashes with an existing class.', 'SCHEDULE_CLASH');
      }

      const item = dataStore.create('scheduleItems', payload);
      eventBus.emitEvent('schedule.created', { moduleId: manifest.id, item });
      return res.sendOk(item, 201);
    });

    router.put('/:id', express.json(), (req, res) => {
      const payload = sanitizeSchedulePayload(req.body);
      if (hasClash(dataStore, payload, req.params.id)) {
        return res.sendError(409, 'Updated slot clashes with another class.', 'SCHEDULE_CLASH');
      }

      const item = dataStore.update('scheduleItems', req.params.id, payload);
      if (!item) {
        return res.sendError(404, 'Schedule item not found.', 'SCHEDULE_NOT_FOUND');
      }

      eventBus.emitEvent('schedule.updated', { moduleId: manifest.id, item });
      return res.sendOk(item);
    });

    router.delete('/:id', (req, res) => {
      const item = dataStore.remove('scheduleItems', req.params.id);
      if (!item) {
        return res.sendError(404, 'Schedule item not found.', 'SCHEDULE_NOT_FOUND');
      }

      eventBus.emitEvent('schedule.deleted', { moduleId: manifest.id, item });
      return res.sendOk({ success: true, item });
    });

    app.use(manifest.routesBasePath, router);
  }
};

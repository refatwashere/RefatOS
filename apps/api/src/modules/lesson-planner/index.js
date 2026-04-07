import express from 'express';
import { buildManifest } from '@refatos/shared';
import { ensureObject, ensureStringArray, ensureTrimmedString, optionalTrimmedString } from '../../core/validation.js';
import { requireRole } from '../../middleware/requireRole.js';

const manifest = buildManifest({
  id: 'lesson-planner',
  name: 'Lesson Planner',
  category: 'planning',
  routesBasePath: '/api/modules/lesson-planner'
});

function buildDefaultSteps(topic, existingSteps = []) {
  if (Array.isArray(existingSteps) && existingSteps.length) {
    return existingSteps.map((step, index) => ({
      id: step.id || `step-${index + 1}`,
      title: step.title || `Step ${index + 1}`,
      description: step.description || '',
      resourceIds: Array.isArray(step.resourceIds) ? step.resourceIds : []
    }));
  }

  return [
    { id: 'step-1', title: 'Starter', description: `Hook students into ${topic}.`, resourceIds: [] },
    { id: 'step-2', title: 'Main activity', description: `Guide the class through the main learning activity for ${topic}.`, resourceIds: [] },
    { id: 'step-3', title: 'Assessment', description: `Check understanding before closing the lesson on ${topic}.`, resourceIds: [] }
  ];
}

function createDraftFromLesson(item) {
  return {
    title: `${item.topic} - Auto Worksheet`,
    className: item.className,
    format: 'O-Level structured',
    topic: item.topic,
    marks: 15,
    duration: item.duration || '35 min',
    instructions: 'Answer all questions. Show all working. Use dotted answer spaces and blank space for diagrams.',
    questionCount: 4,
    generatedFromLessonId: item.id,
    resourceIds: item.resourceIds || [],
    questionItems: [
      { number: 1, type: 'short', prompt: `State one fact about ${item.topic}.`, marks: 2, lines: 2, diagramSpace: false },
      {
        number: 2,
        type: 'structured',
        prompt: item.objective || `Explain the main idea of ${item.topic}.`,
        marks: 5,
        lines: 4,
        parts: [
          { label: 'a', prompt: `Define the main concept in ${item.topic}.`, marks: 2, lines: 2 },
          { label: 'b', prompt: 'Give one clear classroom example.', marks: 3, lines: 2 }
        ]
      },
      { number: 3, type: 'diagram', prompt: `Draw and label a diagram related to ${item.topic}.`, marks: 4, lines: 1, diagramSpace: true },
      { number: 4, type: 'mcq', prompt: `Choose the best statement about ${item.topic}.`, marks: 4, options: ['Option A', 'Option B', 'Option C', 'Option D'] }
    ]
  };
}

function sanitizeLessonPayload(payload) {
  const body = ensureObject(payload);
  return {
    topic: ensureTrimmedString(body.topic, 'Topic', { maxLength: 160 }),
    className: ensureTrimmedString(body.className, 'Class', { maxLength: 80 }),
    objective: ensureTrimmedString(body.objective, 'Objective', { maxLength: 800 }),
    duration: ensureTrimmedString(body.duration, 'Duration', { maxLength: 40 }),
    materials: optionalTrimmedString(body.materials, { label: 'Materials', maxLength: 800 }),
    starter: optionalTrimmedString(body.starter, { label: 'Starter', maxLength: 800 }),
    mainActivity: optionalTrimmedString(body.mainActivity, { label: 'Main activity', maxLength: 1200 }),
    assessment: optionalTrimmedString(body.assessment, { label: 'Assessment', maxLength: 800 }),
    resourceIds: ensureStringArray(body.resourceIds, 'Resource IDs'),
    steps: buildDefaultSteps(body.topic, body.steps)
  };
}

export const moduleDefinition = {
  manifest,
  register({ app, eventBus, dataStore }) {
    const router = express.Router();
    router.use(requireRole('teacher', 'admin'));

    router.get('/', (req, res) => {
      res.sendOk({ items: dataStore.list('lessonPlans') });
    });

    router.post('/', express.json(), (req, res) => {
      const item = dataStore.create('lessonPlans', sanitizeLessonPayload(req.body));
      eventBus.emitEvent('lesson.plan.created', { moduleId: manifest.id, item });
      res.sendOk(item, 201);
    });

    router.put('/:id', express.json(), (req, res) => {
      const item = dataStore.update('lessonPlans', req.params.id, sanitizeLessonPayload(req.body));
      if (!item) return res.sendError(404, 'Lesson plan not found.', 'LESSON_NOT_FOUND');
      eventBus.emitEvent('lesson.plan.updated', { moduleId: manifest.id, item });
      return res.sendOk(item);
    });

    router.post('/:id/generate-worksheet-draft', (req, res) => {
      const lesson = dataStore.get('lessonPlans', req.params.id);
      if (!lesson) return res.sendError(404, 'Lesson plan not found.', 'LESSON_NOT_FOUND');
      const payload = createDraftFromLesson(lesson);
      const draft = dataStore.create('worksheetDrafts', payload);
      eventBus.emitEvent('worksheet.draft.created', { moduleId: 'worksheet-designer', item: draft, sourceLesson: lesson });
      return res.sendOk(draft, 201);
    });

    router.delete('/:id', (req, res) => {
      const item = dataStore.remove('lessonPlans', req.params.id);
      if (!item) return res.sendError(404, 'Lesson plan not found.', 'LESSON_NOT_FOUND');
      eventBus.emitEvent('lesson.plan.deleted', { moduleId: manifest.id, item });
      return res.sendOk({ success: true, item });
    });

    app.use(manifest.routesBasePath, router);
  }
};

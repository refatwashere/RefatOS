import fs from 'node:fs';
import path from 'node:path';
import { env as defaultEnv } from '../config/env.js';
import { hashPassword } from './auth.js';
import { createStorageAdapter } from './storage/createAdapter.js';

const tableConfigs = {
  users: {
    name: 'users',
    columns: {
      name: 'TEXT NOT NULL',
      email: 'TEXT NOT NULL',
      passwordHash: 'TEXT NOT NULL',
      role: 'TEXT NOT NULL'
    }
  },
  sessions: {
    name: 'sessions',
    columns: {
      userId: 'TEXT NOT NULL',
      tokenHash: 'TEXT NOT NULL',
      expiresAt: 'TEXT NOT NULL',
      revokedAt: 'TEXT',
      lastUsedAt: 'TEXT'
    }
  },
  notifications: {
    name: 'notifications',
    columns: {
      userId: 'TEXT NOT NULL',
      type: 'TEXT NOT NULL',
      title: 'TEXT NOT NULL',
      message: 'TEXT NOT NULL',
      status: 'TEXT NOT NULL',
      linkedTo: 'TEXT',
      scheduledFor: 'TEXT',
      readAt: 'TEXT'
    }
  },
  scheduleItems: {
    name: 'scheduleItems',
    columns: {
      title: 'TEXT NOT NULL',
      subject: 'TEXT NOT NULL',
      className: 'TEXT NOT NULL',
      room: 'TEXT',
      note: 'TEXT',
      startsAt: 'TEXT NOT NULL',
      endsAt: 'TEXT NOT NULL',
      linkedLessonId: 'TEXT',
      calendarView: 'TEXT NOT NULL'
    }
  },
  reminders: {
    name: 'reminders',
    columns: {
      title: 'TEXT NOT NULL',
      dueAt: 'TEXT NOT NULL',
      priority: 'TEXT NOT NULL',
      status: 'TEXT NOT NULL',
      linkedTo: 'TEXT',
      source: 'TEXT',
      recurrence: 'TEXT NOT NULL',
      recurrenceInterval: 'INTEGER NOT NULL',
      parentReminderId: 'TEXT'
    }
  },
  lessonPlans: {
    name: 'lessonPlans',
    columns: {
      topic: 'TEXT NOT NULL',
      className: 'TEXT NOT NULL',
      objective: 'TEXT NOT NULL',
      duration: 'TEXT NOT NULL',
      materials: 'TEXT',
      starter: 'TEXT',
      mainActivity: 'TEXT',
      assessment: 'TEXT',
      resourceIds: 'TEXT NOT NULL',
      steps: 'TEXT NOT NULL'
    },
    jsonColumns: ['resourceIds', 'steps']
  },
  worksheetDrafts: {
    name: 'worksheetDrafts',
    columns: {
      title: 'TEXT NOT NULL',
      className: 'TEXT NOT NULL',
      format: 'TEXT NOT NULL',
      topic: 'TEXT NOT NULL',
      marks: 'INTEGER NOT NULL',
      duration: 'TEXT NOT NULL',
      instructions: 'TEXT',
      questionCount: 'INTEGER NOT NULL',
      questionItems: 'TEXT NOT NULL',
      generatedFromLessonId: 'TEXT',
      resourceIds: 'TEXT NOT NULL'
    },
    jsonColumns: ['questionItems', 'resourceIds']
  },
  resources: {
    name: 'resources',
    columns: {
      title: 'TEXT NOT NULL',
      originalName: 'TEXT NOT NULL',
      mimeType: 'TEXT NOT NULL',
      tags: 'TEXT NOT NULL',
      moduleLinks: 'TEXT NOT NULL',
      linkedTo: 'TEXT NOT NULL',
      previewKind: 'TEXT NOT NULL',
      path: 'TEXT',
      sizeBytes: 'INTEGER'
    },
    jsonColumns: ['tags', 'moduleLinks', 'linkedTo']
  },
  templates: {
    name: 'templates',
    columns: {
      moduleId: 'TEXT NOT NULL',
      name: 'TEXT NOT NULL',
      payload: 'TEXT NOT NULL'
    },
    jsonColumns: ['payload']
  }
};

const storeKeys = Object.keys(tableConfigs);

function safeJsonParse(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function ensureDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function ensureDirectories(runtimeEnv) {
  ensureDirectory(path.dirname(runtimeEnv.sqlitePath));
  ensureDirectory(runtimeEnv.uploadDir);
  ensureDirectory(runtimeEnv.exportDir);
}

function getNextWeekDate(dayName) {
  const targetDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const now = new Date();
  const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const delta = (targetDays.indexOf(dayName) - base.getUTCDay() + 7) % 7;
  base.setUTCDate(base.getUTCDate() + delta);
  return base;
}

function buildScheduleIso(dayName, timeValue) {
  const date = getNextWeekDate(dayName);
  const [hours, minutes] = timeValue.split(':').map(Number);
  date.setUTCHours(hours, minutes, 0, 0);
  return date.toISOString();
}

function loosenColumnDefinition(type) {
  return type.replace(/\s+NOT NULL/gi, '');
}

function buildLessonSteps(topic) {
  return [
    { id: 'step-1', title: 'Starter', description: `Open the lesson with a quick recall about ${topic}.`, resourceIds: [] },
    { id: 'step-2', title: 'Main task', description: `Guide students through the core activity for ${topic}.`, resourceIds: [] },
    { id: 'step-3', title: 'Assessment', description: `Close with a short check for understanding on ${topic}.`, resourceIds: [] }
  ];
}

function createSeedData(runtimeEnv) {
  return {
    users: [
      {
        id: 'users-1',
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z',
        name: 'Refat Teacher',
        email: 'refat@local.test',
        passwordHash: hashPassword(runtimeEnv.demoPassword),
        role: 'teacher'
      }
    ],
    sessions: [],
    notifications: [
      {
        id: 'notifications-1',
        userId: 'users-1',
        type: 'reminder',
        title: 'Class reminder',
        message: 'You have a Physics class coming up soon.',
        status: 'unread',
        linkedTo: 'scheduleItems-1',
        scheduledFor: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        readAt: null,
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z'
      }
    ],
    scheduleItems: [
      {
        id: 'scheduleItems-1',
        title: 'Physics | STD IX',
        subject: 'Physics',
        className: 'STD IX',
        room: 'Room 3',
        note: 'Pendulum practical prep',
        startsAt: buildScheduleIso('Sunday', '08:00'),
        endsAt: buildScheduleIso('Sunday', '08:40'),
        linkedLessonId: null,
        calendarView: 'week',
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z'
      },
      {
        id: 'scheduleItems-2',
        title: 'Mathematics | STD VI',
        subject: 'Mathematics',
        className: 'STD VI',
        room: 'Room 1',
        note: 'Revision on fractions',
        startsAt: buildScheduleIso('Monday', '10:00'),
        endsAt: buildScheduleIso('Monday', '10:40'),
        linkedLessonId: null,
        calendarView: 'week',
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z'
      }
    ],
    reminders: [
      {
        id: 'reminders-1',
        title: 'Prepare CT paper for STD IX Physics',
        dueAt: '2026-04-06T18:00:00.000Z',
        priority: 'high',
        status: 'pending',
        linkedTo: null,
        source: 'manual',
        recurrence: 'weekly',
        recurrenceInterval: 1,
        parentReminderId: null,
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z'
      }
    ],
    lessonPlans: [
      {
        id: 'lessonPlans-1',
        topic: 'Simple Pendulum',
        className: 'STD VI',
        objective: 'Explain oscillation and time period.',
        duration: '35 min',
        materials: 'String, bob, stopwatch, metre rule',
        starter: 'Ask students what makes swings go faster or slower.',
        mainActivity: 'Measure time for 10 oscillations for different lengths.',
        assessment: 'Exit ticket on time period and oscillation.',
        resourceIds: [],
        steps: buildLessonSteps('Simple Pendulum'),
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z'
      }
    ],
    worksheetDrafts: [
      {
        id: 'worksheetDrafts-1',
        title: 'Electricity & Magnetism Practice',
        className: 'STD IX',
        format: 'O-Level structured',
        topic: 'Current electricity',
        marks: 25,
        duration: '40 min',
        instructions: 'Show all working. Use dotted answer spaces.',
        questionCount: 3,
        questionItems: [
          { number: 1, type: 'mcq', prompt: 'Choose the correct unit of current.', marks: 2, options: ['Volt', 'Ampere', 'Ohm', 'Watt'], answer: 'Ampere' },
          { number: 2, type: 'structured', prompt: 'Explain Newton’s Second Law', marks: 5, lines: 4, parts: [{ label: 'a', prompt: 'State the law.', marks: 2 }, { label: 'b', prompt: 'Give one example.', marks: 3 }] },
          { number: 3, type: 'diagram', prompt: 'Draw a simple circuit diagram.', marks: 3, lines: 1, diagramSpace: true }
        ],
        generatedFromLessonId: null,
        resourceIds: [],
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z'
      }
    ],
    resources: [
      {
        id: 'resources-1',
        title: 'Pendulum Investigation Notes',
        originalName: 'pendulum-investigation-notes.pdf',
        mimeType: 'application/pdf',
        tags: ['science', 'pendulum', 'std-vi'],
        moduleLinks: ['lesson-planner'],
        linkedTo: [],
        previewKind: 'document',
        path: '',
        sizeBytes: 0,
        createdAt: '2026-04-05T00:00:00.000Z',
        updatedAt: '2026-04-05T00:00:00.000Z'
      }
    ],
    templates: [
      {
        id: 'templates-1',
        createdAt: '2026-04-01T12:00:00.000Z',
        updatedAt: '2026-04-01T12:00:00.000Z',
        moduleId: 'lesson-planner',
        name: 'Theory Lesson Starter',
        payload: {
          duration: '35 min',
          starter: 'Quick recall quiz from last class.',
          mainActivity: 'Board explanation, guided examples, and pair discussion.',
          assessment: 'Short exit ticket with 3 questions.'
        }
      },
      {
        id: 'templates-2',
        createdAt: '2026-04-01T12:05:00.000Z',
        updatedAt: '2026-04-01T12:05:00.000Z',
        moduleId: 'worksheet-designer',
        name: 'CT O-Level Short Paper',
        payload: {
          format: 'O-Level structured',
          marks: 15,
          duration: '35 min',
          questionCount: 5,
          instructions: 'Answer all questions. Use dotted answer lines. Leave blank space for diagrams where necessary.'
        }
      }
    ]
  };
}

function createInsertStatement(config) {
  const fields = ['id', 'createdAt', 'updatedAt', ...Object.keys(config.columns)];
  const placeholders = fields.map((field) => `@${field}`).join(', ');
  return `INSERT INTO ${config.name} (${fields.join(', ')}) VALUES (${placeholders})`;
}

function createUpdateStatement(config) {
  const assignments = Object.keys(config.columns)
    .map((field) => `${field} = @${field}`)
    .concat('updatedAt = @updatedAt')
    .join(', ');
  return `UPDATE ${config.name} SET ${assignments} WHERE id = @id`;
}

function derivePreviewKind(mimeType = '') {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.includes('pdf')) return 'document';
  if (mimeType.startsWith('video/')) return 'video';
  return 'file';
}

function normalizeStoredItem(key, item) {
  const config = tableConfigs[key];
  if (!config) return item;
  const normalized = { ...item };

  if (key === 'users' && normalized.password && !normalized.passwordHash) {
    normalized.passwordHash = hashPassword(normalized.password);
    delete normalized.password;
  }

  for (const column of config.jsonColumns || []) {
    if (normalized[column] === undefined || normalized[column] === null || normalized[column] === '') {
      normalized[column] = column === 'payload' ? {} : [];
    }
  }

  if (key === 'scheduleItems') {
    if (!normalized.startsAt && normalized.day && normalized.startTime) {
      normalized.startsAt = buildScheduleIso(normalized.day, normalized.startTime);
    }
    if (!normalized.endsAt && normalized.day && normalized.endTime) {
      normalized.endsAt = buildScheduleIso(normalized.day, normalized.endTime);
    }
    if (!normalized.title) {
      normalized.title = `${normalized.subject} | ${normalized.className}`;
    }
    normalized.calendarView = normalized.calendarView || 'week';
  }

  if (key === 'resources') {
    normalized.linkedTo = Array.isArray(normalized.linkedTo) ? normalized.linkedTo : [];
    normalized.previewKind = normalized.previewKind || derivePreviewKind(normalized.mimeType);
    normalized.sizeBytes = Number(normalized.sizeBytes || 0);
  }

  if (key === 'notifications') {
    normalized.status = normalized.status || 'unread';
  }

  if (key === 'lessonPlans') {
    normalized.steps = Array.isArray(normalized.steps) ? normalized.steps : buildLessonSteps(normalized.topic || 'Lesson');
  }

  if (key === 'reminders' && normalized.parentReminderId === undefined) {
    normalized.parentReminderId = null;
  }

  if (key === 'sessions') {
    normalized.revokedAt = normalized.revokedAt || null;
    normalized.lastUsedAt = normalized.lastUsedAt || null;
  }

  return normalized;
}

function serializeItem(key, item) {
  const config = tableConfigs[key];
  const normalized = normalizeStoredItem(key, item);
  const row = {
    id: normalized.id,
    createdAt: normalized.createdAt,
    updatedAt: normalized.updatedAt
  };

  for (const field of Object.keys(config.columns)) {
    const value = normalized[field];
    row[field] = (config.jsonColumns || []).includes(field) ? JSON.stringify(value ?? (field === 'payload' ? {} : [])) : value ?? null;
  }

  return row;
}

function deserializeRow(key, row) {
  if (!row) return null;
  const config = tableConfigs[key];
  const item = { ...row };

  for (const field of config.jsonColumns || []) {
    item[field] = safeJsonParse(item[field], field === 'payload' ? {} : []);
  }

  if (key === 'scheduleItems') {
    if (!item.startsAt && item.day && item.startTime) {
      item.startsAt = buildScheduleIso(item.day, item.startTime);
    }
    if (!item.endsAt && item.day && item.endTime) {
      item.endsAt = buildScheduleIso(item.day, item.endTime);
    }
    item.title = item.title || `${item.subject} | ${item.className}`;
    item.calendarView = item.calendarView || 'week';

    const startDate = new Date(item.startsAt);
    const endDate = new Date(item.endsAt);
    item.day = startDate.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
    item.date = item.startsAt.slice(0, 10);
    item.startTime = startDate.toISOString().slice(11, 16);
    item.endTime = endDate.toISOString().slice(11, 16);
  }

  return item;
}

function ensureSchema(adapter) {
  adapter.exec(`
    CREATE TABLE IF NOT EXISTS app_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  for (const [key, config] of Object.entries(tableConfigs)) {
    const columnDefinitions = Object.entries(config.columns)
      .map(([field, type]) => `${field} ${type}`)
      .join(', ');
    adapter.exec(`
      CREATE TABLE IF NOT EXISTS ${key} (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        ${columnDefinitions}
      );
    `);

    const existingColumns = adapter.prepare(`PRAGMA table_info(${key})`).all().map((column) => column.name);
    for (const [field, type] of Object.entries(config.columns)) {
      if (!existingColumns.includes(field)) {
        adapter.exec(`ALTER TABLE ${key} ADD COLUMN ${field} ${loosenColumnDefinition(type)};`);
      }
    }
  }
}

function isStoreEmpty(adapter) {
  return storeKeys.every((key) => {
    const result = adapter.prepare(`SELECT COUNT(*) AS count FROM ${key}`).get();
    return Number(result.count) === 0;
  });
}

function readLegacyStore(runtimeEnv) {
  if (!fs.existsSync(runtimeEnv.legacyDataFile)) {
    return null;
  }

  try {
    const store = JSON.parse(fs.readFileSync(runtimeEnv.legacyDataFile, 'utf-8'));
    const hasData = storeKeys.some((key) => Array.isArray(store[key]) && store[key].length > 0);
    return hasData ? store : null;
  } catch {
    return null;
  }
}

function payloadFromStore(store) {
  return storeKeys.reduce((accumulator, key) => {
    accumulator[key] = (store[key] || []).map((item) => normalizeStoredItem(key, item));
    return accumulator;
  }, {});
}

function importStore(adapter, store) {
  const insertions = storeKeys.map((key) => {
    const statement = adapter.prepare(createInsertStatement(tableConfigs[key]));
    return { key, statement };
  });

  const insertTransaction = adapter.transaction((payload) => {
    for (const { key, statement } of insertions) {
      const items = Array.isArray(payload[key]) ? payload[key] : [];
      for (const item of items) {
        statement.run(serializeItem(key, item));
      }
    }
  });

  insertTransaction(payloadFromStore(store));
}

function setMetadata(adapter, key, value) {
  adapter.prepare(`
    INSERT INTO app_metadata (key, value)
    VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `).run(key, String(value));
}

function getMetadata(adapter, key) {
  const result = adapter.prepare('SELECT value FROM app_metadata WHERE key = ?').get(key);
  return result?.value ?? null;
}

function bootstrapDatabase(adapter, runtimeEnv) {
  if (!isStoreEmpty(adapter)) {
    return;
  }

  const legacyStore = readLegacyStore(runtimeEnv);
  if (legacyStore) {
    importStore(adapter, legacyStore);
    setMetadata(adapter, 'bootstrapSource', 'legacy-import');
    setMetadata(adapter, 'legacyImportComplete', 'true');
    return;
  }

  importStore(adapter, createSeedData(runtimeEnv));
  setMetadata(adapter, 'bootstrapSource', 'seed');
}

function generateId(key) {
  return `${key}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getComparableTime(item) {
  return item.updatedAt || item.createdAt || '';
}

function sortByCreatedDesc(items) {
  return [...items].sort((a, b) => (getComparableTime(a) < getComparableTime(b) ? 1 : -1));
}

export function createDataStore(runtimeEnv = defaultEnv) {
  ensureDirectories(runtimeEnv);
  const adapterBundle = createStorageAdapter(runtimeEnv);
  const adapter = adapterBundle.runtime;
  ensureSchema(adapter);
  bootstrapDatabase(adapter, runtimeEnv);

  const listStatements = Object.fromEntries(
    storeKeys.map((key) => [
      key,
      adapter.prepare(`SELECT * FROM ${key}`)
    ])
  );

  const getStatements = Object.fromEntries(
    storeKeys.map((key) => [
      key,
      adapter.prepare(`SELECT * FROM ${key} WHERE id = ?`)
    ])
  );

  const removeStatements = Object.fromEntries(
    storeKeys.map((key) => [
      key,
      adapter.prepare(`DELETE FROM ${key} WHERE id = ?`)
    ])
  );

  const insertStatements = Object.fromEntries(
    storeKeys.map((key) => [
      key,
      adapter.prepare(createInsertStatement(tableConfigs[key]))
    ])
  );

  const updateStatements = Object.fromEntries(
    storeKeys.map((key) => [
      key,
      adapter.prepare(createUpdateStatement(tableConfigs[key]))
    ])
  );

  return {
    adapter: {
      runtime: adapter.type,
      postgresContract: adapterBundle.contract
    },

    list(key) {
      return sortByCreatedDesc(listStatements[key].all().map((row) => deserializeRow(key, row)));
    },

    listWhere(key, predicate) {
      return this.list(key).filter(predicate);
    },

    get(key, id) {
      return deserializeRow(key, getStatements[key].get(id));
    },

    create(key, value) {
      const timestamp = new Date().toISOString();
      const item = normalizeStoredItem(key, {
        id: generateId(key),
        createdAt: timestamp,
        updatedAt: timestamp,
        ...value
      });
      insertStatements[key].run(serializeItem(key, item));
      return item;
    },

    update(key, id, updates) {
      const currentItem = this.get(key, id);
      if (!currentItem) return null;
      const updatedItem = normalizeStoredItem(key, {
        ...currentItem,
        ...updates,
        id,
        updatedAt: new Date().toISOString()
      });
      updateStatements[key].run(serializeItem(key, updatedItem));
      return updatedItem;
    },

    remove(key, id) {
      const item = this.get(key, id);
      if (!item) return null;
      removeStatements[key].run(id);
      return item;
    },

    snapshot() {
      return storeKeys.reduce((accumulator, key) => {
        accumulator[key] = this.list(key);
        return accumulator;
      }, {});
    },

    close() {
      adapter.close();
    },

    paths: {
      uploadDir: runtimeEnv.uploadDir,
      exportDir: runtimeEnv.exportDir,
      dataFile: runtimeEnv.sqlitePath,
      sqliteFile: runtimeEnv.sqlitePath,
      legacyDataFile: runtimeEnv.legacyDataFile
    },

    metadata: {
      get(key) {
        return getMetadata(adapter, key);
      },
      set(key, value) {
        return setMetadata(adapter, key, value);
      }
    }
  };
}

export const dataStore = createDataStore();

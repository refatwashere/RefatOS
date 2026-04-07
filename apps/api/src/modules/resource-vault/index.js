import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { buildManifest } from '@refatos/shared';
import { ensureObject, ensureStringArray, optionalTrimmedString } from '../../core/validation.js';
import { requireRole } from '../../middleware/requireRole.js';

const manifest = buildManifest({
  id: 'resource-vault',
  name: 'Resource Vault',
  category: 'library',
  routesBasePath: '/api/modules/resource-vault'
});

function parseLinkedTo(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function derivePreviewKind(mimeType = '') {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.includes('pdf')) return 'document';
  if (mimeType.startsWith('video/')) return 'video';
  return 'file';
}

export const moduleDefinition = {
  manifest,
  register({ app, eventBus, dataStore }) {
    const router = express.Router();
    router.use(requireRole('teacher', 'admin'));

    const storage = multer.diskStorage({
      destination: (req, file, cb) => cb(null, dataStore.paths.uploadDir),
      filename: (req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-z0-9._-]+/gi, '-').toLowerCase();
        cb(null, `${Date.now()}-${safeName}`);
      }
    });
    const upload = multer({ storage });

    router.get('/', (req, res) => {
      res.sendOk({ items: dataStore.list('resources') });
    });

    router.post('/upload', upload.single('file'), (req, res) => {
      if (!req.file) {
        return res.sendError(400, 'A file upload is required.', 'FILE_REQUIRED');
      }

      const body = ensureObject(req.body, 'Upload metadata is required.');
      const item = dataStore.create('resources', {
        title: optionalTrimmedString(body.title, { label: 'Title', maxLength: 160 }) || req.file.originalname,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        tags: ensureStringArray(body.tags, 'Tags'),
        moduleLinks: ensureStringArray(body.moduleLinks, 'Module links'),
        linkedTo: parseLinkedTo(body.linkedTo),
        previewKind: derivePreviewKind(req.file.mimetype),
        path: `/uploads/${path.basename(req.file.path)}`,
        sizeBytes: req.file.size
      });
      eventBus.emitEvent('resource.created', { moduleId: manifest.id, item });
      res.sendOk(item, 201);
    });

    router.put('/:id', express.json(), (req, res) => {
      const body = ensureObject(req.body);
      const updates = {};

      if (body.title !== undefined) {
        updates.title = optionalTrimmedString(body.title, { label: 'Title', maxLength: 160 });
      }
      if (body.tags !== undefined) {
        updates.tags = ensureStringArray(body.tags, 'Tags');
      }
      if (body.moduleLinks !== undefined) {
        updates.moduleLinks = ensureStringArray(body.moduleLinks, 'Module links');
      }
      if (body.linkedTo !== undefined) {
        updates.linkedTo = parseLinkedTo(body.linkedTo);
      }

      const item = dataStore.update('resources', req.params.id, updates);
      if (!item) return res.sendError(404, 'Resource not found.', 'RESOURCE_NOT_FOUND');
      eventBus.emitEvent('resource.updated', { moduleId: manifest.id, item });
      return res.sendOk(item);
    });

    router.delete('/:id', (req, res) => {
      const item = dataStore.remove('resources', req.params.id);
      if (!item) return res.sendError(404, 'Resource not found.', 'RESOURCE_NOT_FOUND');
      if (item.path) {
        const filePath = path.join(dataStore.paths.uploadDir, path.basename(item.path));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      eventBus.emitEvent('resource.deleted', { moduleId: manifest.id, item });
      return res.sendOk({ success: true, item });
    });

    app.use(manifest.routesBasePath, router);
  }
};

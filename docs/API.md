# API Guide

[Back to main README](../README.md)

## Base URLs

- Local API root: `http://localhost:4000/api`
- Uploads are served from: `http://localhost:4000/uploads/...`

## Response shape

Successful JSON responses now include `ok: true`.

Error responses now use:

```json
{
  "ok": false,
  "error": {
    "code": "REQUEST_ERROR",
    "message": "Human readable message",
    "path": "/api/example"
  }
}
```

## Health

- `GET /api/health`

## Auth

- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

`login` and `refresh` return:

- `accessToken`
- `refreshToken`
- `refreshExpiresAt`
- `sessionId`
- `user`

All `/api/*` routes except `/api/health`, `/api/auth/login`, and `/api/auth/refresh` require a bearer access token.

## Notifications

- `GET /api/notifications`
- `POST /api/notifications/:id/read`

## Modules

- `GET /api/modules`

## Templates

- `GET /api/templates`
- `GET /api/templates?moduleId=lesson-planner`
- `POST /api/templates`
- `PUT /api/templates/:id`
- `DELETE /api/templates/:id`

## Schedule Organizer

- `GET /api/modules/schedule-organizer`
- `POST /api/modules/schedule-organizer`
- `PUT /api/modules/schedule-organizer/:id`
- `DELETE /api/modules/schedule-organizer/:id`

Notes:

- Supports `startsAt` and `endsAt`
- Also accepts `date` + `startTime` + `endTime` for easier form submissions
- Returns derived `date`, `day`, `startTime`, and `endTime` fields for UI rendering

## Reminder Center

- `GET /api/modules/reminder-center`
- `POST /api/modules/reminder-center`
- `PUT /api/modules/reminder-center/:id`
- `DELETE /api/modules/reminder-center/:id`
- `POST /api/modules/reminder-center/:id/complete`

## Lesson Planner

- `GET /api/modules/lesson-planner`
- `POST /api/modules/lesson-planner`
- `PUT /api/modules/lesson-planner/:id`
- `DELETE /api/modules/lesson-planner/:id`
- `POST /api/modules/lesson-planner/:id/generate-worksheet-draft`

Notes:

- Lesson plans now persist `steps` alongside top-level fields
- Steps are intended to become resource-link targets

## Worksheet Designer

- `GET /api/modules/worksheet-designer`
- `POST /api/modules/worksheet-designer`
- `PUT /api/modules/worksheet-designer/:id`
- `DELETE /api/modules/worksheet-designer/:id`
- `GET /api/modules/worksheet-designer/:id/export/spec`
- `GET /api/modules/worksheet-designer/:id/export/preview`
- `GET /api/modules/worksheet-designer/:id/export/docx`
- `GET /api/modules/worksheet-designer/:id/export/pdf`

Notes:

- Question types supported: `mcq`, `short`, `structured`, `diagram`
- Structured questions can include `parts`
- MCQ questions can include `options`

## Resource Vault

- `GET /api/modules/resource-vault`
- `POST /api/modules/resource-vault/upload`
- `PUT /api/modules/resource-vault/:id`
- `DELETE /api/modules/resource-vault/:id`

Notes:

- Resources now support `linkedTo` metadata for lesson-step and worksheet-question attachments
- Upload responses include `previewKind` and `sizeBytes`

## Notes

- SQLite is still the live runtime storage backend
- The storage layer now exposes a PostgreSQL-ready contract, but PostgreSQL runtime support is not implemented yet
- Auth routes are rate-limited
- The current regression suite covers auth, CRUD behavior, migration/bootstrap, worksheet generation, reminder recurrence, and resource cleanup

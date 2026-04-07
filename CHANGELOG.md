# Changelog

This file serves two audiences:

- A short public changelog for release readers
- A deeper engineering log for project tracking

## Public Changelog

### Unreleased

- Added a deployment-status warning to the main README so hosting limits are visible from the repo front page
- Added a root `AGENTS.md` rule to keep `CHANGELOG.md` updated after substantive repo changes
- Implemented the v1.4 upgrade branch with access/refresh token auth, session persistence, role middleware, auth rate limiting, request logging, and standardized API errors
- Added a SQLite-backed storage adapter boundary plus PostgreSQL-ready contract notes for future runtime expansion
- Added persisted notifications plus in-app notification routes and dashboard/topbar surfaces
- Upgraded the scheduler to date-based calendar entries with week/month frontend views
- Upgraded worksheet drafting to support MCQ, short, structured, and diagram question types with structured parts
- Expanded Resource Vault metadata to support explicit attachment targets and preview information
- Integrated the SimplerOS-style section architecture into a real pre-login landing shell for RefatOS
- Added frontend compatibility for legacy v1.3-style login responses so deployed demo login does not break against the older backend contract
- Refined frontend project organization by moving page-level and shell-level UI out of generic `components/` and reducing `App.jsx` sprawl
- Refined backend project organization by extracting auth/platform routes and shared notification event wiring out of `app.js`

### v1.3 Complete

RefatOS v1.3 closed with the project moving from a local prototype direction into a usable modular teacher workspace.

Key outcomes:

- Added demo authentication and protected API routes
- Added recurring reminders with next-occurrence automation
- Added lesson-to-worksheet draft generation
- Added worksheet export support for preview HTML, DOCX, and PDF
- Added the Resource Vault module
- Replaced file-backed JSON persistence with SQLite
- Added API regression tests for auth, CRUD, migration, automation, and uploads
- Added Resource Vault pickers inside lesson and worksheet flows
- Added editable worksheet question-item structure before export
- Cleaned up the repo docs into a GitHub-friendly README plus linked docs
- Prepared the project for InfinityFree frontend hosting and Render backend hosting

### Post-v1.3 deployment updates

- Added env-based frontend API URL configuration
- Added backend CORS allowlisting via environment variables
- Added a deployment guide for InfinityFree + Render
- Relaxed CORS hostname matching to better handle `http`/`https` and `www`/non-`www` differences

## Engineering Log

## Unreleased Working Notes

- Added a `Deployment Status` section to `README.md`
  - explains that static frontend hosting is easy
  - explains that the current backend still depends on Node hosting plus local disk for SQLite/uploads
  - links directly to the InfinityFree + Render guide
- Added root `AGENTS.md`
  - encodes a repo-local instruction that future substantive changes should also update `CHANGELOG.md`
- Created branch `feature/v1.4-full-upgrade`
  - carried forward the existing local working tree as requested
- Reworked backend auth in `apps/api/src/core/auth.js` and `apps/api/src/app.js`
  - replaced single demo bearer-token flow with access token + refresh token sessions
  - added persisted `sessions` records
  - added `/api/auth/refresh` and `/api/auth/logout`
  - kept password hashing with `scrypt`
- Added backend middleware and response support
  - `apps/api/src/core/apiResponse.js`
  - `apps/api/src/middleware/requestLogger.js`
  - `apps/api/src/middleware/rateLimit.js`
  - `apps/api/src/middleware/requireRole.js`
  - updated `errorHandler` and `notFound` to standardized error payloads
- Refactored storage in `apps/api/src/core/dataStore.js`
  - added adapter boundary with `core/storage/createAdapter.js`
  - added live SQLite adapter
  - added PostgreSQL contract placeholder
  - added forward-only SQLite schema migration for older local databases
  - added `sessions` and `notifications` tables
  - expanded `scheduleItems`, `lessonPlans`, `worksheetDrafts`, and `resources` records
- Updated backend module contracts
  - `schedule-organizer` now stores date-based calendar entries
  - `lesson-planner` now stores lesson `steps`
  - `worksheet-designer` now supports typed questions, parts, and richer export spec data
  - `resource-vault` now supports `linkedTo`, `previewKind`, and `sizeBytes`
- Updated frontend app/session flow
  - `apps/web/src/utils/api.js` now retries through refresh tokens
  - Zustand store now persists both access and refresh tokens
  - app shell now shows role and notification state
- Updated frontend module UX
  - schedule panel now renders week/month calendar views
  - resource panel now edits explicit attachment targets
  - worksheet panel now edits MCQ options and structured parts
- Updated signed-out frontend experience
  - integrated `apps/web/src/components/LandingPage.jsx` as the real pre-login shell
  - kept the existing demo login behavior, but moved it into the landing experience instead of showing a bare login screen first
- Added frontend compatibility fallback in auth loading
  - accepts legacy `token` login payloads in addition to v1.4 `accessToken`
  - falls back cleanly when `/api/notifications` is missing on an older backend
  - replaces raw network `TypeError` fetch failures with a clearer API reachability message
- Refined frontend organization
  - moved the pre-login page into `apps/web/src/features/landing/LandingPage.jsx`
  - extracted the authenticated workspace frame into `apps/web/src/features/app/AppShell.jsx`
  - reduced `apps/web/src/App.jsx` to composition/gating instead of keeping all top-level UI inline
- Refined backend organization
  - extracted auth/session routing into `apps/api/src/routes/auth.js`
  - extracted health/templates/notifications routing into `apps/api/src/routes/platform.js`
  - extracted shared notification event listeners into `apps/api/src/events/registerNotificationHandlers.js`
  - reduced `apps/api/src/app.js` to application assembly instead of keeping auth, platform, and event logic inline
- Refreshed packaging metadata
  - regenerated `package-lock.json` so workspace lockfile versions match the `0.4.0` package manifests before commit/push
- Updated docs
  - refreshed `README.md`, `docs/API.md`, and `docs/ARCHITECTURE.md` to reflect v1.4 behavior
- Verification
  - `npm run test:api`
  - `npm run build`

## Repository History

Tracked git commits currently in this repository:

1. `a5e324a` - `Initial v1.3 release`
2. `4cfc5f3` - `Prepare InfinityFree and Render deployment`
3. `987d811` - `Relax CORS origin hostname matching`

Important note:

- Git history starts after a substantial amount of work had already been completed.
- So this engineering log is exact for tracked repository history, and best-effort for earlier project evolution based on existing project notes and the current codebase.

## Commit: `a5e324a` - Initial v1.3 release

This commit introduced the full tracked baseline for the current application.

### Backend additions

- Added Express application factory in `apps/api/src/app.js`
- Added runtime server bootstrap in `apps/api/src/server.js`
- Added environment/config loader in `apps/api/src/config/env.js`
- Added auth token and password utilities in `apps/api/src/core/auth.js`
- Added centralized SQLite-backed storage in `apps/api/src/core/dataStore.js`
- Added backend module registry in `apps/api/src/core/moduleRegistry.js`
- Added validation helpers in `apps/api/src/core/validation.js`
- Added seeded legacy data in `apps/api/src/data/store.json`
- Added backend event bus in `apps/api/src/events/eventBus.js`
- Added `errorHandler`, `notFound`, and `requireAuth` middleware
- Added storage verification build script in `apps/api/src/scripts/verify-storage.js`
- Added API regression tests in `apps/api/test/api.test.js`

### Backend modules added

- `apps/api/src/modules/schedule-organizer/index.js`
- `apps/api/src/modules/reminder-center/index.js`
- `apps/api/src/modules/lesson-planner/index.js`
- `apps/api/src/modules/worksheet-designer/index.js`
- `apps/api/src/modules/resource-vault/index.js`

### Backend behavior added

- Demo login with signed bearer token
- Password hashing support
- Protected `/api/*` routes
- Template CRUD endpoints
- Reminder recurrence completion flow
- Lesson-created reminder automation
- Lesson-to-worksheet generation endpoint
- Worksheet export spec endpoint
- Worksheet preview HTML endpoint
- Worksheet DOCX export endpoint
- Worksheet PDF export endpoint
- Resource upload, metadata update, and deletion endpoints
- SQLite bootstrap from legacy `store.json`
- Seed fallback when no existing data source is present

### Frontend additions

- Added app shell in `apps/web/src/App.jsx`
- Added frontend entrypoint in `apps/web/src/main.jsx`
- Added reusable UI components:
  - `LoginCard.jsx`
  - `ModuleCard.jsx`
  - `StatCard.jsx`
  - `ResourcePicker.jsx`
- Added module panels:
  - `dashboard/DashboardPanel.jsx`
  - `lesson-planner/Panel.jsx`
  - `reminder-center/Panel.jsx`
  - `resource-vault/Panel.jsx`
  - `schedule-organizer/Panel.jsx`
  - `worksheet-designer/Panel.jsx`
- Added frontend module registry in `apps/web/src/features/modules/moduleRegistry.js`
- Added shared workspace loading/action hook in `apps/web/src/hooks/useWorkspaceData.js`
- Added Zustand app state in `apps/web/src/store/useAppStore.js`
- Added frontend API utility layer in `apps/web/src/utils/api.js`
- Added global styles in `apps/web/src/styles/global.css`
- Added Vite config in `apps/web/vite.config.js`

### Frontend behavior added

- Login flow
- Module switching from a shared app shell
- Workspace loading and refresh flow
- Flash/error/loading state handling
- Dashboard summary cards
- Schedule board view
- Reminder filtering and recurrence editing
- Lesson template support
- Worksheet template support
- Resource selection integrated into lesson flow
- Resource selection integrated into worksheet flow
- Editable worksheet question-item editor
- Cleaner UI strings and removal of mojibake issues

### Shared/workspace additions

- Added shared metadata helpers in `packages/shared/src/index.js`
- Added package manifests for root, api, web, and shared packages
- Added root `.gitignore`
- Added MIT `LICENSE`
- Added package lockfile

### Documentation additions

- Added root `README.md`
- Added `PROJECT_PLAN.md`
- Added `docs/SETUP.md`
- Added `docs/ARCHITECTURE.md`
- Added `docs/API.md`
- Added `docs/ROADMAP.md`

### Stats

- 52 files changed
- 10218 insertions

## Commit: `4cfc5f3` - Prepare InfinityFree and Render deployment

This commit prepared the app for split hosting with a static frontend and hosted backend.

### Changes

- Added frontend env example in `apps/web/.env.example`
- Added backend env example in `apps/api/.env.example`
- Changed frontend API base URL handling in `apps/web/src/utils/api.js`
  - moved from hardcoded localhost API to `VITE_API_BASE_URL`
- Extended backend env handling in `apps/api/src/config/env.js`
  - added `CORS_ORIGINS`
- Updated backend CORS setup in `apps/api/src/app.js`
  - origin allowlisting now comes from environment
- Added deployment guide in `docs/DEPLOY_INFINITYFREE_RENDER.md`
- Linked deployment guide from root `README.md`
- Updated `docs/SETUP.md` to document `CORS_ORIGINS`

### Stats

- 8 files changed
- 128 insertions
- 2 deletions

## Commit: `987d811` - Relax CORS origin hostname matching

This commit reduced deployment friction for hosted frontend domains.

### Changes

- Updated `apps/api/src/app.js`
- Added origin normalization helper
- Added fallback hostname-based CORS matching
- Allowed more tolerant matching across:
  - `http` and `https`
  - `www.domain` and `domain`

### Stats

- 1 file changed
- 18 insertions
- 1 deletion

## Functional Change Summary

Across the current tracked project history, the main delivered changes are:

- Authentication layer introduced
- Reminder recurrence introduced
- Lesson-to-worksheet automation introduced
- Export engine introduced
- Resource Vault introduced
- Storage migrated from JSON to SQLite
- API verification and test coverage introduced
- Lesson and worksheet resource pickers introduced
- Worksheet question editing introduced
- GitHub-ready docs structure introduced
- Git repo initialized and published
- InfinityFree + Render deployment support introduced
- CORS tolerance improved for deployed frontend domains

## Known Documentation Limits

This changelog includes:

- Everything available from current tracked git history
- Best-effort reconstruction from current repo state and project notes

This changelog does not guarantee:

- Every transient edit made before git was initialized
- Every pre-git deletion or rename
- Every intermediate state before the first tracked commit

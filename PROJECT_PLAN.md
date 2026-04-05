# RefatOS v1.3 Closeout Notes

## Goal of this version
Ship the first security layer and the first meaningful automation layer without touching the architectural core.

## What changed

### 1. Authentication
A lightweight token flow was added so the app can evolve into a real personal workspace. The current version uses a demo local teacher account stored in the JSON seed store.

### 2. Recurring reminders
Reminders now support recurrence metadata (`none`, `daily`, `weekly`, `monthly`) plus an interval. Completing a recurring reminder creates the next occurrence automatically.

### 3. Lesson-to-worksheet generation
Lesson plans can now spawn worksheet drafts directly. This proves cross-module automation without hard coupling.

### 4. Real export engine
Worksheet Designer now exposes real download endpoints for DOCX and PDF using backend generation libraries, while keeping the preview HTML path from v1.2.

### 5. Resource Vault
A new module was added for attachments and reusable files. It stores uploaded files separately from module logic and keeps metadata in the shared data store.

### 6. SQLite persistence
The JSON file store was replaced with centralized SQLite persistence, including first-boot import from the legacy `store.json` file when present.

### 7. Better teaching workflow polish
Lesson Planner and Worksheet Designer now use Resource Vault pickers directly, and worksheet drafts support editable question-level structure before export.

## Architectural wins

- New module added without structural rewrites
- Shared auth layer protects every module route uniformly
- Cross-module automation stays event/API driven
- Export logic stays isolated inside the Worksheet Designer module
- Resource files remain external to business logic data
- Persistence swapped from JSON to SQLite without breaking the existing HTTP contract
- Frontend workflow improved without changing backend route shapes
- API behavior is now covered by regression tests across auth, CRUD, migration, and automation

## What v1.4 should tackle next

- UI tests for the React workspace shell and module flows
- Route-based navigation and deeper workspace views
- Calendar month view + drag/drop scheduling
- Notification delivery channels (email/browser)
- Search across all modules from one command bar
- Proper auth hardening and user settings

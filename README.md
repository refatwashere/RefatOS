# RefatOS

RefatOS is a modular teacher workspace built as a monorepo. It combines lesson planning, reminders, scheduling, worksheet drafting, and resource storage in one local-first system without turning the codebase into one tangled app.

v1.3 is complete and stable. The repo is ready for v1.4 work.

## Highlights

- Modular frontend and backend structure
- React + Vite web app
- Express + SQLite API
- Demo authentication for local use
- Lesson-to-worksheet automation
- Resource Vault integration inside planning flows
- Editable worksheet question builder
- DOCX, PDF, and preview export support
- API regression tests for core flows

## Modules

- Schedule Organizer
- Reminder Center
- Lesson Planner
- Worksheet Designer
- Resource Vault

## Quick Start

```bash
npm install
npm run dev
```

Apps:

- Web: `http://localhost:5173`
- API: `http://localhost:4000`

Demo login:

- Email: `refat@local.test`
- Password: `refatos123`

## Repo Guide

Start here, then jump into the part you need:

- [Setup Guide](./docs/SETUP.md)
- [Architecture Notes](./docs/ARCHITECTURE.md)
- [API Guide](./docs/API.md)
- [Changelog](./CHANGELOG.md)
- [InfinityFree + Render Deploy Guide](./docs/DEPLOY_INFINITYFREE_RENDER.md)
- [Roadmap and Release Notes](./docs/ROADMAP.md)

## Project Structure

```text
RefatOS/
  apps/
    api/        Express API, module runtime, SQLite persistence
    web/        React + Vite frontend
  packages/
    shared/     Shared module metadata and helpers
  docs/         Setup, architecture, API, roadmap
```

## Tech Stack

- Frontend: React 19, Vite, Zustand
- Backend: Express 5, SQLite, `better-sqlite3`
- Exports: `docx`, `pdfkit`
- Uploads: `multer`
- Testing: Node test runner, `supertest`
- Tooling: npm workspaces, `npm-run-all`

## Current State

- v1.3 is feature-complete
- SQLite persistence is in place
- Legacy `store.json` can bootstrap into SQLite on first run
- Lesson and worksheet flows now use Resource Vault pickers
- Worksheet drafts support question-level editing before export

## Deployment Status

The project can be hosted with a split setup such as `InfinityFree + Render`, but there are important limits:

- The frontend is static and can be hosted on free static hosting
- The backend requires a real Node server, so it must run on a service like Render
- The current backend stores SQLite data and uploaded files on local disk
- That makes the current deployment suitable for demos, previews, and light testing, not for durable production use

If you use the InfinityFree + Render setup, follow:

- [InfinityFree + Render Deploy Guide](./docs/DEPLOY_INFINITYFREE_RENDER.md)

## Verification

```bash
npm run test:api
npm run build
```

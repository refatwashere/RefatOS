# RefatOS

RefatOS is a modular teacher workspace built as a monorepo. It combines lesson planning, reminders, scheduling, worksheet drafting, notifications, and resource storage in one local-first system without turning the codebase into one tangled app.

v1.4 is now implemented on the upgrade branch and focuses on hardening the app for stronger day-to-day use rather than pretending a demo stack is magically enterprise-ready.

## Highlights

- Modular frontend and backend structure
- React + Vite web app
- Express + SQLite API with an adapter boundary for future PostgreSQL work
- Access token + refresh token auth flow
- Public pre-login landing shell for demo/onboarding flow
- Role-aware backend middleware
- In-app notifications
- Calendar-style week/month scheduler
- Resource linking for lesson steps and worksheet questions
- Worksheet engine with MCQ, short, structured, and diagram question types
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
    api/        Express API, auth/session flow, SQLite persistence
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

- v1.4 auth now uses short-lived access tokens plus refresh tokens
- Signed-out users now land on a proper product shell instead of dropping straight into a bare login form
- The backend keeps SQLite as the live runtime but now has a storage adapter boundary
- Rate limiting, request logging, and standardized error payloads are in place
- Schedule entries are date-based and render in week/month calendar views
- Notifications are generated for reminder, lesson, schedule, and missed-task flows
- Worksheet drafts support richer question types and structured parts
- Resources can track explicit attachment targets, not just broad module tags

## Deployment Status

The project is stronger than the old demo build, but there are still real limits:

- The frontend is static and can be hosted on free static hosting
- The backend still requires a real Node server
- SQLite and uploaded files still live on local disk
- Refresh-token and session hardening are improved, but this is still best treated as a solid local/demo deployment target unless you add durable hosted storage

If you use the InfinityFree + Render setup, follow:

- [InfinityFree + Render Deploy Guide](./docs/DEPLOY_INFINITYFREE_RENDER.md)

## Verification

```bash
npm run test:api
npm run build
```

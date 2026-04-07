# Architecture Notes

[Back to main README](../README.md)

## Overview

RefatOS is a monorepo with a small shared package and two runnable apps:

- `apps/web`: React + Vite frontend
- `apps/api`: Express backend with SQLite persistence
- `packages/shared`: shared metadata and helpers

The core design goal is modular growth. Each feature area is treated as a module rather than adding all logic into one central app layer.

## Backend structure

Important backend areas:

- `apps/api/src/app.js`: app factory used by runtime and tests
- `apps/api/src/server.js`: server entrypoint
- `apps/api/src/core/dataStore.js`: centralized storage abstraction
- `apps/api/src/core/storage/*`: runtime storage adapter and PostgreSQL-ready contract
- `apps/api/src/core/auth.js`: password hashing plus access/refresh token helpers
- `apps/api/src/core/moduleRegistry.js`: backend module registration
- `apps/api/src/routes/*`: auth/session and shared platform routes
- `apps/api/src/events/eventBus.js`: event bus for cross-module automation
- `apps/api/src/events/registerNotificationHandlers.js`: shared notification event wiring
- `apps/api/src/modules/*`: feature modules
- `apps/api/src/middleware/*`: auth, role, rate-limit, request-logging, and error middleware

## Frontend structure

Important frontend areas:

- `apps/web/src/App.jsx`: app shell, notification surface, and active-module rendering
- `apps/web/src/features/app/AppShell.jsx`: authenticated workspace shell and top-level layout
- `apps/web/src/features/landing/LandingPage.jsx`: signed-out marketing/demo shell
- `apps/web/src/hooks/useWorkspaceData.js`: API loading, refresh, and action orchestration
- `apps/web/src/features/modules/moduleRegistry.js`: frontend module registry and role visibility
- `apps/web/src/features/*`: per-module panels
- `apps/web/src/components/*`: reusable UI pieces
- `apps/web/src/utils/api.js`: access/refresh token handling and request retry flow

## Auth model

v1.4 replaces the single long-lived bearer token with:

- short-lived access token for API requests
- long-lived refresh token for session renewal
- persisted session records in SQLite
- role-aware route middleware
- auth route rate limiting

This is still aimed at safer local/demo deployment, not a fully hosted production posture with durable shared storage.

## Module model

Current modules:

- Schedule Organizer
- Reminder Center
- Lesson Planner
- Worksheet Designer
- Resource Vault

Each module owns its own panel on the frontend and its own route registration on the backend.

Notifications are exposed as a shared API surface rather than a separate full module.

## Storage model

Runtime persistence is SQLite-based.

- Main DB: `apps/api/src/data/refatos.sqlite`
- Legacy JSON bootstrap source: `apps/api/src/data/store.json`

The storage layer now sits behind an adapter boundary:

- SQLite is the only live runtime backend
- a PostgreSQL-ready contract is defined but not yet implemented as a runtime adapter

The data store now persists:

- users
- sessions
- notifications
- schedule items
- reminders
- lesson plans
- worksheet drafts
- resources
- templates

## Cross-module behavior

Cross-module automation currently happens through backend events and API flows. Examples:

- creating a lesson creates reminder and notification context
- creating schedule entries can generate notifications
- reminder completion can spawn the next recurring reminder
- missed reminders can materialize into in-app notifications
- lessons can generate worksheet drafts

This keeps module boundaries clearer than hard-coding everything into one module.

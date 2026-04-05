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
- `apps/api/src/core/dataStore.js`: centralized SQLite-backed persistence
- `apps/api/src/core/moduleRegistry.js`: backend module registration
- `apps/api/src/events/eventBus.js`: event bus for cross-module automation
- `apps/api/src/modules/*`: feature modules

## Frontend structure

Important frontend areas:

- `apps/web/src/App.jsx`: app shell and active-module rendering
- `apps/web/src/hooks/useWorkspaceData.js`: API loading and action orchestration
- `apps/web/src/features/modules/moduleRegistry.js`: frontend module registry
- `apps/web/src/features/*`: per-module panels
- `apps/web/src/components/*`: reusable UI pieces

## Module model

Current modules:

- Schedule Organizer
- Reminder Center
- Lesson Planner
- Worksheet Designer
- Resource Vault

Each module owns its own panel on the frontend and its own route registration on the backend.

## Storage model

Runtime persistence is SQLite-based.

- Main DB: `apps/api/src/data/refatos.sqlite`
- Legacy JSON bootstrap source: `apps/api/src/data/store.json`

The storage layer keeps the existing high-level CRUD contract, so modules interact with storage through one central abstraction rather than direct SQL.

For v1.3, array-heavy fields are intentionally stored as JSON blobs inside SQLite to keep the migration simple.

## Cross-module behavior

Cross-module automation currently happens through backend events and API flows. Example:

- creating a lesson can create a related reminder
- a lesson can generate a worksheet draft

This keeps module boundaries clearer than hard-coding everything into one module.

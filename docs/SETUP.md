# Setup Guide

[Back to main README](../README.md)

## Requirements

- Node.js 20+ recommended
- npm

No external database or extra services are required for local development.

## Install

```bash
npm install
```

## Run the app

```bash
npm run dev
```

Default local URLs:

- Web: `http://localhost:5173`
- API: `http://localhost:4000`

## Test and build

Run API regression tests:

```bash
npm run test:api
```

Run the full build:

```bash
npm run build
```

## Demo login

- Email: `refat@local.test`
- Password: `refatos123`

## Data and files

- Runtime SQLite DB: `apps/api/src/data/refatos.sqlite`
- Legacy bootstrap source: `apps/api/src/data/store.json`
- Upload directory: `apps/api/src/uploads`
- Export directory: `apps/api/src/exports`

## Environment notes

The API can be configured with these environment variables:

- `PORT`
- `AUTH_SECRET`
- `DEMO_PASSWORD`
- `CORS_ORIGINS`
- `SQLITE_PATH`
- `DATABASE_URL`
- `UPLOAD_DIR`
- `EXPORT_DIR`
- `LEGACY_STORE_PATH`

`SQLITE_PATH` or `DATABASE_URL` can override the default SQLite file location.

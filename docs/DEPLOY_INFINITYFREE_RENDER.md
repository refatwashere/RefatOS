# Deploy Guide: InfinityFree + Render

[Back to main README](../README.md)

This setup is intended for a demo-style deployment:

- Frontend on `InfinityFree`
- Backend API on `Render`

## Important limitation

The backend currently uses:

- SQLite on local disk
- uploaded files on local disk

That means this hosting setup is fine for testing, demos, and small experiments, but it is not ideal for long-term reliable production use. Free hosting environments can have storage limits or persistence caveats.

## 1. Deploy the backend to Render

Create a new Web Service on Render from this repo.

Service settings:

- Root directory: `apps/api`
- Runtime: `Node`
- Build command: `npm install`
- Start command: `npm start`

Recommended environment variables:

- `NODE_ENV=production`
- `PORT=10000`
- `AUTH_SECRET=your-long-random-secret`
- `DEMO_PASSWORD=refatos123`
- `CORS_ORIGINS=https://your-infinityfree-domain`

Optional:

- `SQLITE_PATH=/opt/render/project/src/apps/api/src/data/refatos.sqlite`

After deploy, note the API URL, for example:

`https://refatos-api.onrender.com/api`

## 2. Build the frontend for your Render API

In `apps/web`, create a local `.env` file based on `.env.example`:

```bash
VITE_API_BASE_URL=https://your-render-service.onrender.com/api
```

Then build:

```bash
npm run build
```

Your frontend output will be in:

`apps/web/dist`

## 3. Upload the frontend to InfinityFree

Upload the contents of `apps/web/dist` to your InfinityFree site, usually inside the `htdocs` directory.

Important:

- Upload the files inside `dist`, not the `dist` folder itself
- `index.html` should end up at the site root

## 4. Verify CORS

If login or API requests fail from the deployed frontend, check:

- the Render environment variable `CORS_ORIGINS`
- your exact InfinityFree domain, including `https://`

Example:

```bash
CORS_ORIGINS=https://refatos.infinityfreeapp.com
```

## 5. Smoke test

After both are live:

- open the InfinityFree site
- log in with the demo account
- load modules
- create a lesson
- generate a worksheet
- open preview/docx/pdf export links

## Suggested next improvement

If you plan to keep the app online, move the backend storage away from local SQLite/filesystem persistence and into a managed database plus object storage.

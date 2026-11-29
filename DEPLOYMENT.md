# Deployment guide

The repository root is the Vite frontend. The Express backend is in
`backend/`. Both directories use npm and have a `package-lock.json`; do not
select Yarn for either service.

## Render: Express backend

Create a **Web Service** connected to this repository with these settings:

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Runtime | `Node` |
| Build Command | `npm ci` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

Set these environment variables in Render:

| Variable | Value |
| --- | --- |
| `MONGO_URI` | MongoDB Atlas connection string; enter it as a secret in Render, never in source control |
| `FRONTEND_URL` | Exact Vercel site origin, for example `https://your-project.vercel.app`, with no path or trailing slash |

For Vercel Preview deployments, append each permitted preview origin to
`FRONTEND_URL`, separated by commas. The API allows localhost origins only
outside production. Render supplies `PORT` and `NODE_ENV`; do not hardcode
either value in the dashboard. The server binds to `0.0.0.0`.

The `/health` endpoint returns HTTP 200 when MongoDB is connected and HTTP 503
otherwise. The existing `/` health/info response and `/api/students` CRUD routes
remain available.

### Why Render reported “error Command 'start' not found”

The repository has two package manifests:

- The root `package.json` is the Vite frontend and has no `start` script.
- `backend/package.json` has `"start": "node server.js"`.

That error is consistent with Render running `yarn start` from the repository
root, where no `start` script exists. The backend package uses npm lockfiles,
not Yarn. Set the Render Root Directory to `backend` and use `npm ci` /
`npm start`. The repository does not include the previous Render dashboard
settings or deploy logs, so those settings are needed to prove exactly what
caused the earlier attempt.

## Vercel: Vite frontend

Import the same GitHub repository as a separate Vercel project:

| Setting | Value |
| --- | --- |
| Root Directory | `.` (repository root) |
| Framework Preset | `Vite` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Use Node.js `22.x` for the Vercel build. The installed Vite version requires
Node.js `^20.19.0` or `>=22.12.0`.

Set this environment variable for Production and any Preview environments that
should use the backend:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | `https://<your-render-service>.onrender.com/api/students` |

Replace `<your-render-service>` with the actual Render service hostname after
Render creates it. `VITE_API_URL` is a public frontend setting; it must contain
only the API URL, never `MONGO_URI` or another credential. Redeploy the Vercel
project after changing this variable because Vite embeds it at build time.

The root `vercel.json` rewrites SPA routes such as `/students` and
`/student-dashboard` to `index.html`. In local development, Vite proxies `/api`
to `http://localhost:5000`; in production, the frontend requires
`VITE_API_URL` and does not fall back to localhost.

## Atlas and security

- Keep `backend/.env` local and enter `MONGO_URI` in Render's environment
  settings. The `.gitignore` excludes `.env` files, dependencies, and build
  output.
- In MongoDB Atlas, permit connections from the deployed Render service using
  the outbound IP ranges applicable to that service. Do not expose the Atlas
  URI in Vercel.
- No migration or database seeding is run during deployment; existing student
  records are not overwritten or deleted.
- This project does not implement login authentication.

## Verify a deployment

After manually deploying the backend, open:

1. `https://<your-render-service>.onrender.com/health` — expect HTTP 200 and
   `{"success":true,"status":"ok"}` when Atlas is connected.
2. `https://<your-render-service>.onrender.com/api/students` — expect HTTP 200
   with the API's `{ "success": true, "count": ..., "students": [...] }`
   response.
3. Open the Vercel site and navigate directly to `/students`,
   `/attendance`, `/progress`, and `/student-dashboard`. The API requests
   should succeed in the browser's Network panel and the pages should show the
   returned student data.

The existing GitHub Actions workflow also deploys to GitHub Pages when a commit
is pushed to `main`. It has not been changed as part of this guide. If you want
Vercel and Render to be the only deployment targets, review or disable that
workflow in GitHub before pushing.

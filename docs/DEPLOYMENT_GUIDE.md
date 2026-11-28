# Deployment Guide (free stack)

Target, all on free plans: **Vercel** (React site) → rewrites `/api/*` → **Render** (FastAPI web service) → **Neon** (PostgreSQL), media on **Cloudinary**, email via **Brevo SMTP**.

> Nothing in this guide has been executed against production. Do the steps in order and keep the current site running until step 7 passes.

Why this mix: Railway has no lasting free plan, and Render's own free Postgres is deleted 30 days after creation. Neon's free Postgres does not expire (1 GB per project, plenty for this CMS — images live on Cloudinary).

## 0. Before you start

- The repository layout changed: the site now lives in `frontend/`. Set the Vercel **Root Directory = `frontend`** *before* merging `feat/cms` to `main`, or the next production build will fail.
- Accounts needed (all free): Render, Neon, Cloudinary, Brevo. Vercel you already have.

## 1. Database (Neon)

1. Neon → **New project** → name `portfolio`, Postgres 17, region close to your Render region (Render `singapore` → Neon `AWS Asia Pacific (Singapore)`).
2. **Connect** → choose the **direct** connection (turn *Connection pooling* **off**) → copy the string. It looks like
   `postgresql://neondb_owner:<password>@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
   - Use the direct string, not the `-pooler` one: migrations and the app's own connection pool want a real session.
   - Keep `?sslmode=require` (add it if missing). `&channel_binding=require` is also fine.
3. Keep this string private — it is the `DATABASE_URL` for the next steps. Never commit it.

## 2. Cloudinary

1. Create a free account → Dashboard → **API Keys** → copy the *API environment variable* (`cloudinary://<key>:<secret>@<cloud>`).
2. Optional: Settings → Security → restrict *allowed fetch domains*; enable *strict transformations*.

## 3. Email (Brevo)

1. Verify a sender (*Senders, Domains & Dedicated IPs → Senders*) — this becomes `MAIL_FROM`.
2. *SMTP & API → SMTP* → note the **Login** (`xxxx@smtp-brevo.com` → `SMTP_USERNAME`) and **generate an SMTP key** (`SMTP_PASSWORD`).

Without SMTP the site still works, but enquiry notifications, password reset and invite emails are not sent (leads are still stored and visible in the admin).

## 4. API service (Render, free plan)

1. Render dashboard → **New → Blueprint** → connect GitHub → pick this repository and branch (`feat/cms` to test, `main` later).
2. Render reads `render.yaml` and creates the `portfolio-api` web service (free plan, region Singapore, root `backend`, Python 3.12). `SECRET_KEY` is generated for you.
3. It asks once for the secret values:

| Variable | Value |
|---|---|
| `DATABASE_URL` | the Neon direct string from step 1 |
| `PUBLIC_SITE_ORIGIN` | `https://<your-vercel-domain>` — exact, no trailing slash (e.g. `https://dileepkumar-dev.vercel.app`) |
| `CLOUDINARY_URL` | from step 2 |
| `SMTP_USERNAME`, `SMTP_PASSWORD`, `MAIL_FROM` | from step 3 |
| `CONTACT_RECEIVER_EMAIL` | the inbox that receives enquiries |

Everything else (`APP_ENV=production`, `COOKIE_SECURE=true`, `TRUSTED_PROXY_HOPS=2`, `STORAGE_BACKEND=cloudinary`, SMTP host/port…) is already set by the Blueprint.

4. **Create**. Each start runs `alembic upgrade head` (creates all tables and roles on the first run, a no-op afterwards) and then the API. When it is live, open
   `https://<your-service>.onrender.com/ready` → `{"status":"ready","schema":"0001"}`.

The API **refuses to start** in production with a weak/missing `SECRET_KEY`, non-https origins, insecure cookies or local file storage — check *Logs* in Render if it does not come up.

**Free-plan behaviour:** the service sleeps after 15 minutes without requests; the next request waits ~1 minute while it wakes. Only content from the API waits — the Vercel site shell is instant. Fix in step 6.

## 5. Seed content and create the first admin (one time, from your machine)

Render's free plan has no shell, so run the CLI locally against Neon:

```bash
cd backend
# PowerShell:  $env:DATABASE_URL="<neon direct string>"; $env:APP_ENV="development"
# bash:        export DATABASE_URL="<neon direct string>" APP_ENV=development
python -m app.cli seed            # loads the portfolio content (idempotent, never overwrites edits)
python -m app.cli create-admin --email you@example.com --name "Your Name"
# prompts for the password (12+ characters). There is no web sign-up.
```

(`APP_ENV=development` here only relaxes the production startup checks for this one-off local command; the data goes straight into Neon. If the deploy in step 4 has not run yet, run `alembic upgrade head` first.)

## 6. Keep the API awake (free)

Create a free monitor at **UptimeRobot** (or cron-job.org): HTTP(s) check of `https://<your-service>.onrender.com/health` every **5 minutes**. One always-on service fits inside Render's free monthly instance hours. Neon still sleeps when idle but wakes in under a second.

## 7. Frontend (Vercel)

1. Edit `frontend/vercel.json`: replace both `REPLACE-WITH-YOUR-RENDER-API.onrender.com` with your Render host (e.g. `portfolio-api-abcd.onrender.com`). Commit and push.
2. Vercel project → **Settings → General → Root Directory = `frontend`**, Framework = Vite. No environment variables are needed.
3. Push `feat/cms` → Vercel builds a **preview**. Test the public pages there. Admin sign-in only works on the origin set as `PUBLIC_SITE_ORIGIN` (by design), so test admin after step 8.
4. Merge `feat/cms` → `main` → production deploy.

## 8. Verify

- `https://<site>/` loads with content; `/projects/mrs-fashion-jewel` renders.
- `https://<site>/api/v1/public/site` returns JSON (rewrite works); `https://<site>/sitemap.xml` lists projects.
- `/admin/login` → sign in → **Security → turn on two-factor authentication**.
- Submit the contact form → lead appears in *Contact leads*; notification email arrives.
- Upload an image in *Media library* → it is served from `res.cloudinary.com`.
- Response headers on `/` include `Content-Security-Policy` and `Strict-Transport-Security`.
- Rate limits use the real client IP: submit the contact form 4 times quickly → the 4th is refused (429). If every visitor is limited together, adjust `TRUSTED_PROXY_HOPS`.

## 9. Monitoring and logs

- Health: Render health check on `/ready` (DB + migration version) plus the UptimeRobot check on `/health`.
- Logs: Render → service → *Logs*. One line per request with `rid=<request id>`, method, path, status, duration and user id. Error responses include `request_id` — search the logs for it.
- Error tracking hook: `backend/app/main.py` `unhandled()` — add Sentry (`sentry-sdk[fastapi]`, `SENTRY_DSN`) there if wanted; do not send request bodies.

## 10. Backup and restore

Neon's free plan keeps only a short point-in-time restore window, so take your own dumps (e.g. monthly, and before every migration):

```bash
# Backup (keep copies off-platform, encrypted)
pg_dump --format=custom --no-owner --no-privileges "$DATABASE_URL" > portfolio-$(date +%F).dump

# Restore into a NEW empty database (e.g. a Neon branch or new project) first, verify, then switch DATABASE_URL
pg_restore --clean --if-exists --no-owner --no-privileges -d "$TARGET_DATABASE_URL" portfolio-YYYY-MM-DD.dump
```

Neon *branches* (free: 10 per project) are also a quick way to snapshot before a risky change. Media lives in Cloudinary; the database stores only URLs and metadata.

## 11. Migrations and rollback

- Every start runs `alembic upgrade head`. A failed migration stops that deploy from going live; the previous deploy keeps serving.
- **Always back up before deploying a migration.** Roll back code: Render → service → *Events/Deploys* → **Rollback** to the previous deploy. Roll back schema: run `alembic downgrade -1` locally with `DATABASE_URL` pointing at Neon (only for non-destructive downgrades; otherwise restore the backup).
- Frontend rollback: Vercel → Deployments → *Promote to production* on the previous deployment.

## 12. Moving off the free plan later

Upgrading Render to a paid instance removes the sleep; nothing in the code changes. Neon paid plans add storage and longer restore windows. To use a different host for the API, the same commands apply: build `pip install -r requirements.txt`, start `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

## 13. Local development

```bash
docker run -d --name portfolio-pg -e POSTGRES_USER=portfolio -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=portfolio -p 127.0.0.1:5544:5432 postgres:17-alpine
cd backend && python -m venv .venv && .venv/Scripts/activate   # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # set APP_ENV=development, SECRET_KEY, DATABASE_URL=postgresql+psycopg://portfolio:dev@127.0.0.1:5544/portfolio,
                       # PUBLIC_SITE_ORIGIN=http://localhost:5173, COOKIE_SECURE=false, TRUSTED_PROXY_HOPS=0, STORAGE_BACKEND=local
alembic upgrade head && python -m app.cli seed && python -m app.cli create-admin --email you@example.com
uvicorn app.main:app --reload --port 8000
cd ../frontend && npm install && npm run dev        # http://localhost:5173 (proxies /api to :8000)
```

Tests: `cd backend && pytest` (needs a `portfolio_test` database; set `TEST_DATABASE_URL`), `cd frontend && npm test`, `npx playwright test` (needs a `portfolio_e2e` database; set `E2E_DATABASE_URL`).

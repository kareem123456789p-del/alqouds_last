# Al-Quds Medical ERP — Database Deployment Guide (Render + Render MCP)

This `db/` folder contains the complete local PostgreSQL schema, seeded data, and migration history exported from the local `alquods_db` database so you can deploy an identical database to Render.

## Contents
- `full_dump.sql` — Complete PostgreSQL schema + seeded data + `schema_migrations` (21 migrations), sanitized for PostgreSQL 14–18 and `pg` / `psql`.
- `schema.sql` — Schema-only DDL (`--no-owner --no-privileges`).
- `seed.sql` — Data-only `INSERT` statements (`--data-only --inserts --no-owner --no-privileges`).
- `deploy.js` — Node.js script to push `full_dump.sql` to Render PostgreSQL over SSL.
- `export.js` — Node.js script to refresh `schema.sql`, `seed.sql`, and `full_dump.sql` from your local PostgreSQL DB.
- `render.env.example` — Required environment variables for Render Web Service & local `.env`.

---

## Deploying to Render Using Render MCP

### 1. Create the PostgreSQL Database on Render
Ask your AI assistant with **Render MCP** connected (or use the Render Dashboard):
- Create a new PostgreSQL instance (e.g., `alquods-db`, PostgreSQL 16/17/18, Free or Starter plan).
- Retrieve both:
  - **External Database URL** (for seeding from your local machine)
  - **Internal Database URL** (for the Render Web Service `DATABASE_URL` env var)

### 2. Seed the Render Database
From the repository root, run:

```bash
# Option A: Using Node.js (works on Windows/macOS/Linux, no psql required)
DATABASE_URL="<RENDER_EXTERNAL_DATABASE_URL>" npm run db:deploy

# Option B: Using psql directly
psql "<RENDER_EXTERNAL_DATABASE_URL>" -f db/full_dump.sql
```

### 3. Configure the Render Web Service
In Render Dashboard → Your Web Service → **Environment**, set:
- `DATABASE_URL` = `<RENDER_INTERNAL_DATABASE_URL>`
- `NODE_ENV` = `production`
- `PORT` = `3000` (or Render's default)

`db.js` automatically enables `ssl: { rejectUnauthorized: false }` for non-local `DATABASE_URL` connections.

### 4. Future Migrations
When new migrations are added to `migrations/`, run:
```bash
DATABASE_URL="<RENDER_EXTERNAL_DATABASE_URL>" npm run migrate
```
Or re-export your local DB anytime with:
```bash
npm run db:export
```

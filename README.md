# TimeOrbit

The Vanilla HTML, CSS, and JavaScript frontend remains in the project root. The Express API lives in `src/`.

## Requirements

- Node.js 20 or newer
- A Supabase project for the authenticated alarms, reminders, and preferences APIs

## Configure environment

From `D:\PROJECT\TimeOrbit`, copy `.env.example` to `.env`. Configure:

- `SUPABASE_URL`: the project URL from Supabase project settings
- `SUPABASE_PUBLISHABLE_KEY`: the project's publishable key (or legacy anon/public key)
- `CORS_ORIGINS`: comma-separated exact origins serving the frontend
- `PORT` and `HOST`: API bind address (defaults to `3000` and `127.0.0.1`)

Supabase values are needed only for authenticated resource APIs. Public health and time endpoints work without them. Keep `.env` private. Do not put a Supabase `secret` or `service_role` key in the backend configuration or frontend. The API uses the publishable key together with each verified user's access token; database requests remain subject to that user's RLS policies.

Serve the static frontend over HTTP (for example, VS Code Live Server on port 5500) and add its exact origin to `CORS_ORIGINS`. The frontend's `<meta name="timeorbit-api-base">` in `index.html` identifies the API origin used to synchronize the analog clock; update it when hosting the frontend elsewhere. Opening the HTML directly using `file://` is not a supported CORS origin.

## Install and start

In PowerShell:

```powershell
Set-Location 'D:\PROJECT\TimeOrbit'
Copy-Item .env.example .env
notepad .env
npm install
npm run dev
```

Use `npm start` for the non-watch start command.

## Test public endpoints

With the backend running:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/health' -Method Get
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/time' -Method Get
```

`/api/time` returns `iso` in UTC ISO-8601 format and `utcTimestamp` as Unix epoch milliseconds.

## API routes

Public:

- `GET /api/health`
- `GET /api/time`

Private routes require `Authorization: Bearer <Supabase access token>`:

- `GET`, `POST`, `GET /:id`, `PATCH /:id`, `DELETE /:id` on `/api/alarms`
- The same operations on `/api/reminders`
- `GET` and `PUT` on `/api/preferences`

Alarm request fields: `label`, `time_of_day` (`HH:mm`), optional `days_of_week` (integers 0–6), `timezone`, and `enabled`.

Reminder request fields: `title`, `remind_at` (ISO-8601 timestamp), optional `description` and `completed`.

Preferences `PUT` fields: `timezone`, `clock_format` (`12h` or `24h`), and `theme` (`system`, `light`, or `dark`).

Resource queries always filter by the verified user's ID, and the database schema also applies owner-only RLS policies.

## Supabase database setup

The schema is in `supabase/schema.sql`. Run it manually in the Supabase SQL Editor for your project. It creates `user_preferences`, `alarms`, and `reminders`, enables RLS, and installs ownership policies and `updated_at` triggers.

The SQL has **not** been executed by this project setup. Database-backed routes will not work until the schema is applied and valid Supabase environment values are configured.

## Remaining integration

The current frontend has no sign-in flow or Supabase session handling, so it does not yet obtain or send access tokens. Integrate Supabase Auth in the frontend separately, then attach the session's `access_token` as a bearer token when calling private API routes. The health and time endpoints can be called without authentication.

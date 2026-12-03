# TimeOrbit

TimeOrbit is a Vanilla HTML, CSS, and JavaScript clock with a small Express API. The frontend remains in the project root and the API source is in `src/`.

## Requirements

- Node.js 20 or newer

## Configuration

The backend uses `PORT`, `HOST`, and `CORS_ORIGINS`. Defaults are port `3000`, host `127.0.0.1`, and the localhost frontend origins on port `5500`. To override them locally, copy `.env.example` to `.env` and edit the values. The `.env` file is ignored by Git.

Serve the frontend over HTTP (for example, with VS Code Live Server on port 5500). Add its exact origin to `CORS_ORIGINS` if it differs from the defaults. The `<meta name="timeorbit-api-base">` setting in `index.html` identifies the API origin used to synchronize the clock.

## Install and start

In PowerShell:

```powershell
Set-Location 'D:\PROJECT\TimeOrbit'
npm install
npm run dev
```

Use `npm start` for a non-watch start.

## API

- `GET /api/health` returns the API health status.
- `GET /api/time` returns the current UTC ISO timestamp and Unix timestamp in milliseconds.

Test the endpoints while the backend is running:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/health' -Method Get
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/time' -Method Get
```

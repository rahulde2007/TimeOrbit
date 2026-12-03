# TimeOrbit

TimeOrbit is a Vanilla HTML, CSS, and JavaScript clock with a small Express API. The frontend lives in `frontend/` and the API source is in `src/`.

## Requirements

- Node.js 20 or newer

## Configuration

The backend uses `PORT`, `HOST`, and `CORS_ORIGINS`. Defaults are port `3000`, host `127.0.0.1`, and the localhost frontend origins on port `5500`. To override them locally, copy `.env.example` to `.env` and edit the values. The `.env` file is ignored by Git.

Serve `frontend/index.html` over HTTP (for example, with VS Code Live Server rooted at `frontend/` on port 5500). Add its exact origin to `CORS_ORIGINS` if it differs from the defaults. Local development uses the API at `http://127.0.0.1:3000`; deployed frontend code uses same-origin `/api/...` URLs.

Vercel uses `vercel.json` with the Other framework preset and `frontend/` as its static output directory. The `api/[...path].js` serverless function forwards API requests to the existing Express app. Vercel-provided deployment host variables are allowed by the existing CORS policy; no additional secrets or Vercel environment variables are required.

The weather widget requests the browser's current location once per page load (geolocation requires HTTPS or localhost). Coordinates stay in page memory, are sent to the weather API for the forecast, and are sent directly from the browser to BigDataCloud's client-side reverse-geocoding endpoint. The backend keeps successful weather responses in a five-minute in-memory cache keyed by rounded coordinates; no location is persisted. Weather data is provided by [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://open-meteo.com/en/licence). BigDataCloud's client-side endpoint is used according to its [fair-use policy](https://www.bigdatacloud.com/docs/article/fair-use-policy-for-free-client-side-reverse-geocoding-api).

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
- `GET /api/weather?latitude=<lat>&longitude=<lon>` returns current Celsius conditions and seven local-date daily forecasts. Latitude and longitude are range-validated; successful provider responses are cached in memory for five minutes.

Test the endpoints while the backend is running:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/health' -Method Get
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/time' -Method Get
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/weather?latitude=40.7128&longitude=-74.0060' -Method Get
```

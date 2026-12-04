<div align="center">
  <h1>TimeOrbit</h1>
  <p>A modern, responsive real-time clock and time dashboard with location-based weather.</p>
  <p><a href="https://time-orbit.vercel.app/">Live Website</a> · <a href="https://github.com/rahulde2007/TimeOrbit">GitHub Repository</a></p>
</div>

TimeOrbit combines an animated analog clock with circular weekday and month indicators, plus current local weather and a seven-day forecast. The clock reads the browser's local system time, and weather uses the visitor's location.

## Features

- **Live analog clock** with hour, minute, and second hands, continuously rendered from the browser's local system clock.
- **Weekday ring** highlights the current day of the week.
- **Month ring** highlights the current month.
- **Live weather information** based on the browser's current location.
- **Seven-day weather forecast** displayed as a temperature chart.
- **Responsive design** with layouts adapted for smaller screens.
- **Backend API integration** for weather data.

## Tech Stack

- HTML5, CSS3, and browser JavaScript
- Node.js and Express.js
- Vercel static hosting and serverless functions

The backend dependencies in `package.json` are `express`, `cors`, `helmet`, and `dotenv`.

## Project Structure

```text
TimeOrbit/
├── api/
│   └── [...path].js             # Vercel serverless API handler
├── assets/
│   ├── TimeOrbit Logo.jpeg      # Original logo image
│   ├── favicon-32.png           # Optimized browser icon images
│   ├── apple-touch-icon.png
│   ├── icon-192.png
│   └── icon-512.png
├── frontend/
│   ├── index.html               # Dashboard markup
│   ├── script.js                # Clock, calendar indicators, and weather UI
│   ├── site.webmanifest         # Browser app name and icon metadata
│   ├── style.css                # Responsive dashboard styles
│   └── assets/                  # Deployed logo and browser icon images
├── src/
│   ├── app.js                   # Express application and API middleware
│   ├── server.js                # Local HTTP server
│   ├── controllers/
│   │   ├── health.controller.js
│   │   ├── time.controller.js
│   │   └── weather.controller.js
│   ├── middleware/
│   │   ├── error-handler.js
│   │   └── http-error.js
│   ├── routes/
│   │   ├── health.routes.js
│   │   ├── time.routes.js
│   │   └── weather.routes.js
│   └── services/
│       └── weather.service.js
├── .env.example                 # Optional local backend settings
├── .gitignore
├── package-lock.json
├── package.json
├── vercel.json
└── README.md
```

## Local Setup

Requirements: Node.js 20 or newer, npm, and Visual Studio Code with the Live Server extension.

In PowerShell, clone the repository and install the backend dependencies:

```powershell
git clone https://github.com/rahulde2007/TimeOrbit.git
cd TimeOrbit
npm install
```

Start the backend from the project root:

```powershell
npm start
```

The Express API listens at **http://127.0.0.1:3000** by default. Keep it running in its own terminal.

To serve the frontend separately, open the `frontend/` directory in VS Code, then open `index.html` with Live Server. With its default port, the dashboard is available at **http://127.0.0.1:5500**. Keep the frontend server running in a separate terminal/window. The frontend uses the local Express API when opened on `localhost` or `127.0.0.1`; production uses same-origin `/api/...` requests.

## Environment Variables

No environment variables are required for the default local setup. The optional `.env.example` file documents these backend settings:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port for the Express server. |
| `HOST` | `127.0.0.1` | Host address for the local server. |
| `CORS_ORIGINS` | `http://localhost:5500,http://127.0.0.1:5500` | Comma-separated allowed browser origins. |

To override them, copy `.env.example` to `.env` and edit the values. If the frontend uses a different origin, include that exact origin in `CORS_ORIGINS`.

## API

All endpoints use **GET** and are available locally under `http://127.0.0.1:3000`.

| Endpoint | Purpose and response |
| --- | --- |
| `/api/health` | Health status: `{ "status": "ok", "service": "timeorbit-backend" }`. |
| `/api/time` | Current server time as an ISO timestamp (`iso`) and Unix timestamp in milliseconds (`utcTimestamp`). |
| `/api/weather?latitude=<lat>&longitude=<lon>` | Current conditions and a seven-day daily forecast. Latitude must be from -90 to 90 and longitude from -180 to 180. |

The weather response contains a `timezone`, current conditions (`time`, `temperatureC`, and `weatherCode`), and a `daily` array with seven dates and their weather codes and minimum/maximum Celsius temperatures. Weather data is provided by Open-Meteo.

Example PowerShell requests:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/health' -Method Get
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/time' -Method Get
Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/weather?latitude=40.7128&longitude=-74.0060' -Method Get
```

## Deployment

TimeOrbit is deployed on Vercel at [time-orbit.vercel.app](https://time-orbit.vercel.app/). The root `vercel.json` sets `frontend/` as the static output directory, so its `index.html`, stylesheet, script, manifest, and branding images are served from the site root. The original logo is kept in `assets/`; optimized browser icons are generated there and published, with an unchanged logo copy, from `frontend/assets/`. The root `api/[...path].js` handler forwards `/api/*` requests to the existing Express application in `src/app.js`. In production, the frontend calls the API using same-origin `/api/...` paths.

## Design and Credits

The dashboard uses a circular analog-clock and calendar-indicator design, styled with CSS and the Roboto Mono font from Google Fonts. Font Awesome supplies the weather icon. Weather forecasts come from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://open-meteo.com/en/licence); location names use BigDataCloud's [client-side reverse-geocoding service](https://www.bigdatacloud.com/docs/article/fair-use-policy-for-free-client-side-reverse-geocoding-api).

<div align="center">

<h2 align="center">Author</h2>

<p align="center"><strong>RAHUL DE</strong></p>

<p align="center"><strong>Created with ❤️ by RAHUL DE</strong></p>

</div>

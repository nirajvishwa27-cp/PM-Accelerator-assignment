# Skyward — MERN Weather App

A full-stack weather application built for the **PM Accelerator** Software Engineering Internship technical assessment, covering both:

- **Tech Assessment #1** (Frontend) — React (Vite) client with location search, current conditions, 5-day forecast, geolocation, and graceful error handling.
- **Tech Assessment #2** (Backend) — Express + MongoDB API with full CRUD on saved weather lookups, location/date validation, bonus YouTube + Google Maps integrations, and export to JSON/CSV/XML/Markdown/PDF.

## Project structure

```
weather-app/
├── client/      React frontend (Vite)
└── server/      Express + MongoDB backend
```

## Prerequisites

- Node.js 18+
- MongoDB running locally, or a free MongoDB Atlas cluster
- No API key is needed for core weather data. The app uses Open-Meteo for weather and geocoding.
- (Optional, for bonus features) A YouTube Data API v3 key and a Google Maps API key from Google Cloud Console

## Backend setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env and fill in MONGO_URI, and optionally YOUTUBE_API_KEY / GOOGLE_MAPS_API_KEY
npm run dev
```

The API runs on `http://localhost:4000` with the included `server/.env`. Health check: `GET /api/health`.

## Frontend setup

In a second terminal:

```bash
cd client
npm install
cp .env.example .env
# Defaults to http://localhost:4000/api — only change if your backend runs elsewhere
npm run dev
```

The app runs on `http://localhost:5173`.

## What's implemented

### Frontend (Tech Assessment #1)
- Location entry by city, postal/zip code, "lat,lon" coordinates, or landmark name
- "Use my current location" via the browser Geolocation API
- Current weather with temperature, feels-like, humidity, wind, pressure, sunrise/sunset, °C/°F toggle
- 5-day forecast grid
- A sky-gradient hero that visually reflects the actual condition and day/night state of the searched location
- Graceful error handling for not-found locations, network failures, and denied geolocation permission
- Fully responsive layout (mobile, tablet, desktop) using CSS Grid/Flexbox and a horizontally-scrollable forecast strip on small screens

### Backend (Tech Assessment #2)
- **CREATE** — `POST /api/records`: validates the date range and resolves/fuzzy-matches the location via Open-Meteo geocoding before persisting it along with real temperature data for the range.
- **READ** — `GET /api/records` (paginated list, filterable by location) and `GET /api/records/:id`. No row-level security, per the assessment spec — any user can view any record.
- **UPDATE** — `PUT /api/records/:id`: editable date range, notes, and author label, with the same validation as create.
- **DELETE** — `DELETE /api/records/:id`.
- **Export** — `GET /api/records/export/:format` where format is `json`, `csv`, `xml`, `markdown`, or `pdf`, for a single record (`?id=`) or a filtered list (`?location=`).
- **Bonus API integration** — `GET /api/weather/extras?location=`: YouTube travel videos and Google Maps data (embed + nearby points of interest) for a location.

## API reference (backend)

| Method | Route | Description |
|---|---|---|
| GET | `/api/weather/current?location=` or `?lat=&lon=` | Current conditions |
| GET | `/api/weather/forecast?location=` or `?lat=&lon=` | 5-day forecast |
| GET | `/api/weather/extras?location=` | YouTube + Google Maps bonus data |
| POST | `/api/records` | Create a saved weather record |
| GET | `/api/records` | List saved records (paginated) |
| GET | `/api/records/:id` | Get one record |
| PUT | `/api/records/:id` | Update a record |
| DELETE | `/api/records/:id` | Delete a record |
| GET | `/api/records/export/:format` | Export records (json/csv/xml/markdown/pdf) |

## Notes on data accuracy

Open-Meteo provides real forecast data for the near-term window used by this app. For date ranges in the CRUD "Trip Log" feature that extend beyond that window, days outside the live forecast are estimated from the nearest available forecast day and flagged `estimated: true` in the stored record (shown as an "est." badge in the UI) — the app never silently presents estimated data as a precise forecast.

## Before you submit

- Replace `[Your Name Here]` in `client/src/pages/AboutPage.jsx` with your actual name.
- Make sure `server/.env` and `client/.env` are **not** committed (they're gitignored already).
- Record your demo video and add the link to your submission.

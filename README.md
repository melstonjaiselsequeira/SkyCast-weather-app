# SkyCast — Atmospheric Intelligence Weather App

A modern full-stack weather application built with **React**, **Vite**, and **Node.js**, featuring a reactive atmospheric particle canvas, 24-hour spline telemetry charts, solar arc tracking, wind compass, air quality metrics, city comparison, and interactive showcase portals.

Deploys as a **single link on Vercel** (frontend + serverless API together) with zero database required.

## Features

- **Reactive Atmospheric Canvas**: Dynamic particle and lighting scenes that morph to match live conditions (Clear Day, Clear Night, Rain, Storm, Snow, Clouds, Mist)
- **Hero Telemetry & Atmospheric Brief**: Real-time local clock, coordinates, animated vector weather icons, comfort score, and outfit guidance
- **24-Hour Spline Curve**: Interactive hover scrubber with switchable Temperature, Precipitation, and Wind views
- **Telemetry Bento Grid**: Solar Arc (sunrise/sunset progress), Wind Vector Compass, Air Quality Index (AQI + PM2.5/PM10/O₃/NO₂), Humidity & Dew Point, Visibility, Pressure, and Cloud Cover
- **5-Day Outlook**: Proportional temperature range bars with expandable daily detail drawers
- **Multi-City Comparison**: Pin up to 3 cities side by side
- **Zero-Database Local Persistence**: Saved favorites, recent searches, and `°C / °F` preferences stored privately in browser `localStorage`
- **Interactive Showcase Mode**: Explore 6 curated global cities immediately even before configuring an API key

## Deploy on Vercel (Single Link — Recommended)

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import `SkyCast-weather-app`.
3. Keep the **Root Directory** as `./` (`vercel.json` automatically builds `frontend/` and deploys `api/` as serverless functions).
4. Add these 3 **Environment Variables** in Vercel:
   - `OPENWEATHER_API_KEY` = your API key from [openweathermap.org/api_keys](https://home.openweathermap.org/api_keys)
   - `OPENWEATHER_BASE_URL` = `https://api.openweathermap.org/data/2.5`
   - `OPENWEATHER_GEO_URL` = `https://api.openweathermap.org/geo/1.0`
5. Click **Deploy** — both the React UI and `/api/weather/*` run under your single `.vercel.app` link!

## Local Development

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Add your key to `backend/.env` and start the API:

```bash
npm run dev
```

### 2. Frontend

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/weather/:city` | Current weather, 24h hourly, 5-day forecast, and AQI |
| GET | `/api/weather/coords?lat=&lon=` | Weather bundle by coordinates |
| GET | `/api/weather/search?q=` | City autocomplete |

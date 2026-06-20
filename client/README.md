# Skyward — Frontend (React + TanStack Query + Tailwind)

React (Vite) client for the Skyward weather app, using:

- **TanStack Query** for data fetching/caching/mutations
- **Axios** as the HTTP client
- **Tailwind CSS** for styling (no separate CSS files per component)
- **React Hook Form** for form state/validation
- **React Router** for navigation
- **react-hot-toast** for error/success notifications
- **lucide-react** for icons
- **date-fns** for date formatting

Works against the Express + MongoDB backend from the `server/` project (see the main project README for backend setup).

## Setup

```bash
npm install
cp .env.example .env
# VITE_API_BASE_URL defaults to http://localhost:5000/api
npm run dev
```

Runs on `http://localhost:5173`. Requires the backend running separately.

## Structure

```
src/
├── api/          axios instance + TanStack Query hooks (weather.js, records.js)
├── components/   reusable UI pieces
├── pages/        ForecastPage, TripLogPage, AboutPage
├── lib/          weather display/formatting helpers
├── App.jsx        routes
└── main.jsx       entry, QueryClientProvider + Toaster
```

## Before you submit

Replace `[Your Name Here]` in `src/pages/AboutPage.jsx` with your name.

# GlobeTrotter

A beginner-friendly PostgreSQL travel-planning MVP. It includes a populated dashboard, trip creation, multi-city itinerary builder, activity selection, budget charts, timeline, and public sharing.

## Stack

React + Vite, Express, PostgreSQL (`pg`), Axios, Recharts, and Lucide React. No authentication or ORM is used: all requests use the demo user with ID `1`.

## Run locally

1. Create a PostgreSQL database named `globetrotter`.
2. Run `database/schema.sql`, then `database/seed.sql` against that database.
3. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`.
4. Run `npm install` in the project root.
5. Run `npm run db:check --workspace=backend` to verify PostgreSQL and its tables.
6. Run `npm run dev`.

Frontend: http://localhost:5173. API: http://localhost:5000/api.

## Demo flow

Start from the dashboard, create a trip, add stops and activities in the itinerary builder, then open the itinerary, budget dashboard, timeline, and share link.

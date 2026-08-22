# GLOBE TROTTER - FULL-STACK MERN APPLICATION WORKFLOW & EXECUTION PLAN

## Project Overview
Globe Trotter is a personalized, intelligent, and collaborative multi-city travel planning platform built using the MERN stack (MongoDB, Express.js, React.js with Vite, Node.js), styled with Tailwind CSS, using Lucide React for icons and Axios for HTTP requests.

---

## Architecture & Wireframe Specifications (12 Screens)

1. **Login Screen (Screen 1):** Email, Password, Login CTA, Signup link, "Forgot Password" modal/option, form validation.
2. **Registration Screen (Screen 2):** First Name, Last Name, Email, Password, Phone, City, Country, Profile Photo URL, Additional Info.
3. **Dashboard / Main Landing Page (Screen 3):** Hero banner, quick search, group/filter/sort options, regional highlights, recent trips preview, "Plan a New Trip" CTA.
4. **Create a New Trip Screen (Screen 4):** Trip Name, Start/End Dates, Description, Cover Image URL, budget field, place & activity suggestions.
5. **Itinerary Builder Screen (Screen 5):** Interactive day/section builder, hotel stops, activities, date ranges, section budgets, item reordering, "Add another Section" flow.
6. **User Trip Listing Screen (Screen 6):** Ongoing, Upcoming, Completed trip tabs with filter, search, and overview cards.
7. **User Profile & Settings Screen (Screen 7):** Profile details editing, saved destinations, preplanned trips list, trip archive.
8. **City & Activity Search Screen (Screen 8):** Top search bar, filter by cost index/category/duration, detailed results card with metadata.
9. **Itinerary View & Budget Screen (Screen 9):** Day-wise schedule with city headers, activity blocks with timing & cost, financial budget summary & progress bar.
10. **Community / Public Tab Screen (Screen 10):** Shared trips feed, copy trip feature, search & filter public plans.
11. **Calendar View Screen (Screen 11):** Sunday-Saturday monthly calendar matrix showing visual trip spans, month navigation.
12. **Admin Panel & Analytics Screen (Screen 12):** Manage Users, Popular Cities, Popular Activities, Visual Analytics (Charts for user trends & destination popularity).

---

## Complete Execution Phases

### Phase 1: Project Initialization & Directory Structure
- [x] Initialize Root directory with `WORKFLOW.md` and `.gitignore`.
- [x] Initialize `backend` directory (`npm init -y`) and install backend dependencies: `express`, `mongoose`, `dotenv`, `cors`, `jsonwebtoken`, `bcryptjs`, `nodemon`.
- [x] Initialize `frontend` directory using Vite React and install dependencies: `react-router-dom`, `axios`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `recharts`.
- [x] Create folder structure for backend (`models`, `routes`, `middleware`, `config`) and frontend (`src/components`, `src/pages`, `src/context`, `src/api`).

### Phase 2: Database Schemas, Server Connection & Seed Data
- [x] Create MongoDB Connection config in `backend/config/db.js` & `.env`.
- [x] Create `User` Mongoose Schema (`backend/models/User.js`).
- [x] Create `City` & Embedded `Activity` Mongoose Schema (`backend/models/City.js`).
- [x] Create `Trip` & Embedded `Stops`/`Expenses` Mongoose Schema (`backend/models/Trip.js`).
- [x] Implement `backend/seed.js` with demo user (`demo@globetrotter.com` / `password123`) and 10 core cities (Ahmedabad, Mumbai, Delhi, Jaipur, Goa, Udaipur, Bengaluru, Paris, London, Dubai) with pre-configured activities.
- [x] Execute `seed.js` to populate database `mongodb://localhost:27017/globetrotter`.

### Phase 3: Express Backend API Routes & Controllers
- [x] Auth Routes (`backend/routes/authRoutes.js`): Signup (`POST /api/auth/register`), Login (`POST /api/auth/login`), Profile (`GET /api/auth/profile`), Update Profile (`PUT /api/auth/profile`).
- [x] City Routes (`backend/routes/cityRoutes.js`): Filter/search cities (`GET /api/cities`), City Details (`GET /api/cities/:id`), Save Destination toggle (`POST /api/cities/:id/toggle-save`).
- [x] Trip Routes (`backend/routes/tripRoutes.js`): User trips listing (`GET /api/trips/user/:userId`), Create trip (`POST /api/trips`), Trip detail & budget analytics (`GET /api/trips/detail/:tripId`), Update stops/itinerary (`PUT /api/trips/:tripId`), Add/delete expenses (`POST /api/trips/:tripId/expenses`), Public trips (`GET /api/trips/public`), Copy trip (`POST /api/trips/copy/:tripId`).
- [x] Admin Analytics Routes (`backend/routes/adminRoutes.js`): Analytics metrics & charts (`GET /api/admin/analytics`), User management (`GET /api/admin/users`).
- [x] Express Entry Server (`backend/server.js`) with CORS, middleware, error handler, and route registration.

### Phase 4: Frontend Setup, Styling & State Management
- [x] Configure Tailwind CSS & Glassmorphic utilities in Vite (`frontend/src/index.css` & `vite.config.js`).
- [x] Create Auth Context (`frontend/src/context/AuthContext.jsx`) for managing user token, profile, login/logout, and destination saves.
- [x] Create API Helper / Axios Instance (`frontend/src/api/axios.js`).
- [x] Setup React Router (`frontend/src/App.jsx`) with Navbar, Footer, and page routing for all 12 wireframe screens.

### Phase 5: Implementation of 12 Wireframe Frontend Screens
- [x] **Screen 1: Login Screen** (`pages/Login.jsx`)
- [x] **Screen 2: Registration Screen** (`pages/Register.jsx`)
- [x] **Screen 3: Dashboard / Main Landing Page** (`pages/Dashboard.jsx`)
- [x] **Screen 4: Create a New Trip Screen** (`pages/CreateTrip.jsx`)
- [x] **Screen 5: Itinerary Builder Screen** (`pages/ItineraryBuilder.jsx`)
- [x] **Screen 6: User Trip Listing Screen** (`pages/TripListing.jsx`)
- [x] **Screen 7: User Profile & Settings Screen** (`pages/Profile.jsx`)
- [x] **Screen 8: City & Activity Search Screen** (`pages/CitySearch.jsx`)
- [x] **Screen 9: Itinerary View & Budget Screen** (`pages/ItineraryView.jsx`)
- [x] **Screen 10: Community / Public Tab Screen** (`pages/Community.jsx`)
- [x] **Screen 11: Calendar View Screen** (`pages/CalendarView.jsx`)
- [x] **Screen 12: Admin Panel & Analytics Screen** (`pages/AdminAnalytics.jsx`)

### Phase 6: Integration, Testing & Verification
- [x] Verify End-to-End API connections with MongoDB (`mongodb://localhost:27017/globetrotter`).
- [x] Verify Seed script execution and data integrity (10 cities, 3 trips, demo user).
- [x] Verify interactive flows across all 12 wireframe screens: Auth -> Create Trip -> Build Itinerary -> View Budget -> Calendar View -> Community Share -> Admin Analytics.
- [x] UI Polish with modern dark mode aesthetic, glassmorphism, responsive Tailwind CSS grid, Lucide icons, and Recharts graphs.

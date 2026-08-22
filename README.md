# 🌍 GlobeTrotter - Intelligent & Collaborative Multi-City Travel Planner

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v18.2-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-v5.2-purple.svg)](https://vitejs.dev/)
[![Express.js](https://img.shields.io/badge/Express-v4.19-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-v8.3-green.svg)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC.svg)](https://tailwindcss.com/)

**GlobeTrotter** is a personalized, intelligent, and collaborative multi-city travel planning web application built using the **MERN** stack (MongoDB, Express.js, React.js with Vite, Node.js). It offers multi-city itinerary building, real-time expense tracking, budget progress breakdown, interactive calendar matrices, public itinerary sharing, and visual admin analytics.

---

## ✨ Key Features

- **🔐 User & Admin Authentication**: JWT-based session security with role-based access control (`user` and `admin`).
- **🗺️ Multi-City Itinerary Builder**: Create multi-stop trips with day-by-day activity schedules, hotel stops, time slots, cost estimates, and custom notes.
- **💰 Real-Time Budgeting & Expense Tracking**: Dynamic expense logging categorized by transport, accommodation, food, and activities with automated progress bars.
- **📅 Monthly Calendar Matrix**: Interactive Sunday-to-Saturday monthly calendar view displaying color-coded trip spans and multi-day itineraries.
- **🔍 Intelligent City & Activity Search**: Search and filter global destinations by cost index (Low/Medium/High), region, duration, and popularity score. Bookmark saved destinations to user profile.
- **🌐 Community & Public Sharing**: Discover public itineraries, generate unique share codes, and clone community trips into your personal itinerary workspace with a single click.
- **📊 Admin Panel & Visual Analytics**: Interactive charts built with **Recharts** for managing users, tracking top destination trends, popular activities, and platform activity metrics.
- **🎨 Glassmorphic Dark Aesthetics**: Built with Tailwind CSS v4, custom glassmorphic cards, smooth micro-animations, and responsive layouts across desktop and mobile.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18.2 + Vite 5.2
- **Styling**: Tailwind CSS v4 (Glassmorphism, custom scrollbars, dark mode tokens)
- **Icons**: Lucide React
- **Data Visualization**: Recharts
- **HTTP Client**: Axios (configured with standard interceptors & base path)
- **Routing**: React Router DOM v6 (with Protected Guard & Admin Guard)

### Backend
- **Runtime**: Node.js
- **Server Framework**: Express.js
- **Database**: MongoDB (via Mongoose ODM v8.3)
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` for password hashing
- **Environment**: `dotenv` & CORS middleware

---

## 📁 Repository Structure

```text
GlobeTrotter/
├── backend/
│   ├── config/             # Database connection logic (db.js)
│   ├── middleware/         # Auth verification & Admin guards (authMiddleware.js)
│   ├── models/             # Mongoose schemas (User, City, Trip)
│   ├── routes/             # Express API routes (auth, city, trip, admin, community)
│   ├── seed.js             # Initial database seeder script
│   ├── server.js           # Express server entry point
│   ├── package.json        # Backend dependencies & scripts
│   └── .env                # Backend environment configuration
│
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios API helper client
│   │   ├── components/     # UI Components (Navbar, Footer, Modals, etc.)
│   │   ├── context/        # React Auth Context & Global State
│   │   ├── pages/          # 12 Core Wireframe Screens
│   │   │   ├── LandingPage.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateTrip.jsx
│   │   │   ├── ItineraryBuilder.jsx
│   │   │   ├── TripListing.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── CitySearch.jsx
│   │   │   ├── ItineraryView.jsx
│   │   │   ├── Community.jsx
│   │   │   ├── CalendarView.jsx
│   │   │   └── AdminAnalytics.jsx
│   │   ├── App.jsx         # Router configuration & Guards
│   │   └── index.css       # Tailwind CSS & custom styling rules
│   ├── vite.config.js      # Vite proxy server configuration
│   └── package.json        # Frontend dependencies & scripts
│
├── WORKFLOW.md             # Execution plan & feature progress document
└── README.md               # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18.0.0 or higher)
- **MongoDB** (Local instance running at `mongodb://localhost:27017` or MongoDB Atlas URI)
- **npm** (Node Package Manager)

---

### 1. Clone the Repository
```bash
git clone https://github.com/JAIVIK-chauhan/GlobeTrotter.git
cd GlobeTrotter
```

---

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables (`backend/.env`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/globetrotter
   JWT_SECRET=globetrotter_secret_key_2026_jwt_token_auth
   ```

4. Seed the Database with initial mock data (10 destination cities, activities, trips, demo & admin accounts):
   ```bash
   npm run seed
   ```

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   The backend API will run on `http://localhost:5000`.

---

### 3. Frontend Setup
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend application will run on `http://localhost:3000`.

---

## 🔑 Demo Login Credentials

The project comes pre-seeded with ready-to-use accounts for immediate testing:

| User Type | Email / Username | Password | Role | Access Level |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `jiniladmin` | `jinil1234` | `admin` | Full platform management & analytics dashboard |
| **Demo Traveler** | `demo@globetrotter.com` | `password123` | `user` | Full itinerary planning, saved cities & community features |

---

## 🔗 Live DevTunnel Remote Access

If hosting remotely via VS Code DevTunnels:
- **Frontend App**: `https://s50fv93l-3000.asse.devtunnels.ms`
- **Backend API**: `https://wjwbw61g-5000.asse.devtunnels.ms`

---

## 📡 API Endpoints Reference

### 🔐 Authentication Routes (`/api/auth`)
- `POST /api/auth/register` - Create a new user account
- `POST /api/auth/login` - Authenticate user and return JWT
- `GET /api/auth/profile` - Fetch authenticated user profile (Protected)
- `PUT /api/auth/profile` - Update profile information & avatar (Protected)

### 🏙️ City Routes (`/api/cities`)
- `GET /api/cities` - Get all cities with optional search & filters (`query`, `region`, `costIndex`)
- `GET /api/cities/:id` - Get detailed information & activities for a single city
- `POST /api/cities/:id/toggle-save` - Save/unsave a city to user favorites (Protected)

### 🧳 Trip & Itinerary Routes (`/api/trips`)
- `GET /api/trips/user/:userId` - Get all trips created by a user (Protected)
- `POST /api/trips` - Create a new trip (Protected)
- `GET /api/trips/detail/:tripId` - Get full details, stops, activities & expenses for a trip
- `PUT /api/trips/:tripId` - Update trip stops, activities, dates, and budget (Protected)
- `POST /api/trips/:tripId/expenses` - Add a new financial expense (Protected)
- `DELETE /api/trips/:tripId/expenses/:expenseId` - Delete an expense entry (Protected)
- `GET /api/trips/public` - Browse public community itineraries
- `POST /api/trips/copy/:tripId` - Clone a public trip into personal trips workspace (Protected)

### 📊 Admin Analytics Routes (`/api/admin`)
- `GET /api/admin/analytics` - System metrics, total users, popular cities & category breakdown (Admin Only)
- `GET /api/admin/users` - View and manage registered users list (Admin Only)

---

## 🖼️ Application Wireframe Screens Overview

1. **Screen 1 - Login Screen**: Email/Username authentication with input validation and toggleable passkeys.
2. **Screen 2 - Registration Screen**: Complete profile registration with profile picture preview.
3. **Screen 3 - Dashboard**: Hero banner, quick city search, trip status summaries, and regional highlights.
4. **Screen 4 - Create Trip**: Define trip names, cover images, date ranges, and allocated budget.
5. **Screen 5 - Itinerary Builder**: Drag & drop day sections, add hotel stops, schedule activities, and set time slots.
6. **Screen 6 - Trip Listing**: Tabbed overview of Ongoing, Upcoming, and Completed journeys.
7. **Screen 7 - User Profile**: Edit personal details, manage saved favorite destinations, and view preplanned archives.
8. **Screen 8 - City Search**: Filter cities by cost index, region, and browse activity details.
9. **Screen 9 - Itinerary View & Financial Budget**: Comprehensive daily schedule with real-time budget progress charts.
10. **Screen 10 - Community Tab**: Shared public itineraries feed with single-click trip cloning.
11. **Screen 11 - Calendar View**: Interactive monthly matrix visualizing multi-day trip timelines.
12. **Screen 12 - Admin Panel & Analytics**: Recharts-powered analytics for destination popularity and user growth.

---

## 📜 License

This project is licensed under the **MIT License**. See the `LICENSE` file for details.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to open a pull request or submit an issue.

Made with ❤️ by the **GlobeTrotter Team**.

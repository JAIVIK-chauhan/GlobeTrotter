import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// 12 Screen Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateTrip from './pages/CreateTrip';
import ItineraryBuilder from './pages/ItineraryBuilder';
import TripListing from './pages/TripListing';
import Profile from './pages/Profile';
import CitySearch from './pages/CitySearch';
import ItineraryView from './pages/ItineraryView';
import Community from './pages/Community';
import CalendarView from './pages/CalendarView';
import AdminAnalytics from './pages/AdminAnalytics';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/create-trip" element={<CreateTrip />} />
              <Route path="/builder/:tripId" element={<ItineraryBuilder />} />
              <Route path="/trips" element={<TripListing />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/search" element={<CitySearch />} />
              <Route path="/itinerary/:tripId" element={<ItineraryView />} />
              <Route path="/community" element={<Community />} />
              <Route path="/calendar" element={<CalendarView />} />
              <Route path="/admin" element={<AdminAnalytics />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

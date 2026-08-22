import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import {
  Compass,
  Sparkles,
  ArrowRight,
  Globe,
  MapPin,
  Calendar,
  DollarSign,
  Users,
  Shield,
  CheckCircle,
  TrendingUp,
  LogIn,
  UserPlus,
} from 'lucide-react';

const LandingPage = () => {
  const [publicTrips, setPublicTrips] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const [tripsRes, citiesRes] = await Promise.all([
          api.get('/trips/public'),
          api.get('/cities'),
        ]);
        setPublicTrips(tripsRes.data.slice(0, 3));
        setCities(citiesRes.data.slice(0, 4));
      } catch (err) {
        console.error('Error loading landing page data:', err);
      }
    };
    fetchLandingData();
  }, []);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Banner Section */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 sm:p-16 shadow-2xl">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80')`,
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/95 to-slate-950/80"></div>

        <div className="relative z-10 max-w-3xl space-y-6 text-left">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Personalized Travel Planning Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white leading-tight tracking-tight">
            Dream, Design & Experience <span className="gradient-text">Multi-City Travel</span>
          </h1>

          <p className="text-slate-300 text-base sm:text-xl leading-relaxed">
            Globe Trotter empowers global travelers to organize multi-city itineraries, track real-time budgets, build day-by-day activity timetables, and share plans with the community.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/register"
              className="gradient-button text-white px-8 py-4 rounded-2xl font-bold text-base flex items-center space-x-2 shadow-xl shadow-indigo-600/30 hover:scale-105 transition-transform"
            >
              <UserPlus className="w-5 h-5" />
              <span>Get Started Free</span>
            </Link>

            <Link
              to="/login"
              className="bg-slate-900/90 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-bold text-base border border-slate-700 flex items-center space-x-2 transition-colors"
            >
              <LogIn className="w-5 h-5 text-indigo-400" />
              <span>Sign In to Account</span>
            </Link>

            <Link
              to="/community"
              className="text-slate-400 hover:text-indigo-300 px-4 py-4 font-semibold text-sm flex items-center space-x-1"
            >
              <span>Explore Public Community Feed</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Feature Pillars Grid */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-white">Why Travelers Choose Globe Trotter</h2>
          <p className="text-sm text-slate-400">Everything you need for multi-city travel, organized in one seamless platform</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Multi-City Itinerary Builder</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Organize sequential destination stops, hotel stays, activity schedules, and custom notes for every day of your trip.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Financial Budget Tracking</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Set total budget caps, log expenses across transport, food, accommodation, and activities with automated breakdown analytics.
            </p>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Community & Trip Cloning</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Publish public travel plans, browse community itineraries, and clone itineraries directly into your dashboard.
            </p>
          </div>
        </div>
      </div>

      {/* Featured Cities Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
              <Globe className="w-6 h-6 text-indigo-400" />
              <span>Explore Top Global Destinations</span>
            </h2>
            <p className="text-sm text-slate-400">Curated cities with activities and budget index metadata</p>
          </div>
          <Link to="/search" className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1">
            <span>Browse All Cities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {cities.map((city) => (
            <div key={city._id} className="glass-card rounded-2xl overflow-hidden border border-slate-800">
              <div className="h-40 relative">
                <img src={city.image} alt={city.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                <div className="absolute bottom-3 left-3">
                  <h4 className="font-bold text-lg text-white">{city.name}</h4>
                  <p className="text-xs text-slate-300">{city.country}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Public Community Feed Read-Only Preview */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
              <Users className="w-6 h-6 text-purple-400" />
              <span>Public Community Plans (Read-Only Preview)</span>
            </h2>
            <p className="text-sm text-slate-400">Discover itineraries shared by fellow travelers</p>
          </div>
          <Link to="/community" className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1">
            <span>View Full Feed</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {publicTrips.map((trip) => (
            <div key={trip._id} className="glass-card rounded-2xl p-5 border border-slate-800 space-y-3">
              <h3 className="font-bold text-lg text-white line-clamp-1">{trip.name}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{trip.description}</p>
              <div className="flex items-center justify-between pt-2 text-xs border-t border-slate-800">
                <span className="text-slate-300 font-semibold">{trip.stops?.length || 0} Cities</span>
                <span className="text-emerald-400 font-bold">${trip.budget || 0}</span>
              </div>
              <Link
                to={`/itinerary/${trip._id}`}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-1"
              >
                <span>Read Public Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900 border border-indigo-500/30 text-center space-y-4 shadow-2xl">
        <h2 className="text-3xl font-extrabold text-white">Start Planning Your Next Adventure</h2>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">
          Join thousands of travelers using Globe Trotter for personalized, multi-city travel planning.
        </p>
        <div className="pt-2 flex justify-center space-x-4">
          <Link
            to="/register"
            className="gradient-button text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/30"
          >
            Create Free Account
          </Link>
          <Link
            to="/login"
            className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3.5 rounded-xl font-bold text-sm border border-slate-700"
          >
            Login Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;

import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  Compass,
  Search,
  PlusCircle,
  MapPin,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Globe,
  Filter,
  DollarSign,
  Heart,
  ChevronRight,
  Clock,
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [cities, setCities] = useState([]);
  const [trips, setTrips] = useState({ ongoing: [], upcoming: [], completed: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedCost, setSelectedCost] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch top cities
        const citiesRes = await api.get('/cities');
        setCities(citiesRes.data);

        // Fetch user's trips if logged in
        if (user) {
          try {
            const tripsRes = await api.get(`/trips/user/${user._id}`);
            setTrips(tripsRes.data);
          } catch (e) {
            // Fallback cleanly
          }
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [user]);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (searchQuery) {
      navigate(`/search?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Filtered Cities list for Dashboard Regional Highlights
  const filteredCities = cities.filter((city) => {
    const matchesRegion = selectedRegion === 'All' || city.region === selectedRegion;
    const matchesCost = selectedCost === 'All' || city.costIndex === selectedCost;
    const matchesSearch =
      !searchQuery ||
      city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.country.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesCost && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full space-y-12 pb-12">
      {/* Hero Banner Section */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80')`,
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent"></div>

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Personalized Multi-City Itinerary Planner</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
            Where will your next adventure take you,{' '}
            <span className="gradient-text">{user ? user.firstName : 'Traveler'}</span>?
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Dream, design, and organize multi-city travel with real-time budget tracking, day-by-day activity schedules, and social sharing.
          </p>

          {/* Quick Search Bar */}
          <form onSubmit={handleQuickSearch} className="flex items-center bg-slate-900/90 p-2 rounded-2xl border border-slate-700/80 shadow-xl max-w-2xl">
            <div className="flex items-center space-x-3 px-3 flex-1">
              <Search className="w-5 h-5 text-indigo-400 shrink-0" />
              <input
                type="text"
                placeholder="Search cities, countries, or activities (e.g. Paris, Goa, Eiffel Tower)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-white placeholder-slate-400 text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="gradient-button text-white px-6 py-3 rounded-xl text-sm font-semibold flex items-center space-x-2 shrink-0 shadow-md"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Stats Banner */}
          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span>10+ Global Destinations</span>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Real-Time Budget Analytics</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              <span>Day-Wise Schedule Matrix</span>
            </div>
          </div>
        </div>
      </div>

      {/* Prominent CTA Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-slate-900 border border-indigo-500/30 shadow-xl">
        <div className="space-y-1 mb-4 sm:mb-0">
          <h3 className="text-xl font-bold text-white flex items-center space-x-2">
            <PlusCircle className="w-5 h-5 text-indigo-400" />
            <span>Ready to curate a new journey?</span>
          </h3>
          <p className="text-sm text-slate-300">Set start dates, choose city stops, and build custom activity timetables.</p>
        </div>
        <Link
          to="/create-trip"
          className="gradient-button text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center space-x-2 shadow-lg shadow-indigo-600/30 whitespace-nowrap hover:scale-105 transition-transform"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Plan a New Trip</span>
        </Link>
      </div>

      {/* Recent Trips Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
              <Compass className="w-6 h-6 text-indigo-400" />
              <span>Your Active & Recent Trips</span>
            </h2>
            <p className="text-sm text-slate-400">Quick view of your upcoming and ongoing travel plans</p>
          </div>
          <Link to="/trips" className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1">
            <span>View All Trips</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-2xl bg-slate-900/60 animate-pulse border border-slate-800"></div>
            ))}
          </div>
        ) : trips.all && trips.all.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trips.all.slice(0, 3).map((trip) => (
              <div
                key={trip._id}
                className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between border border-slate-800 hover:border-indigo-500/40"
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={trip.coverImage}
                    alt={trip.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                  <span
                    className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      trip.status === 'ongoing'
                        ? 'bg-emerald-500/90 text-white shadow-md shadow-emerald-500/20'
                        : trip.status === 'upcoming'
                        ? 'bg-indigo-600/90 text-white shadow-md shadow-indigo-500/20'
                        : 'bg-purple-600/90 text-white'
                    }`}
                  >
                    {trip.status}
                  </span>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                      {trip.name}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">{trip.description}</p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1 text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Dates</span>
                      </span>
                      <span>
                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1 text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Stops</span>
                      </span>
                      <span className="font-semibold text-white">
                        {trip.stops ? trip.stops.length : 0} Cities
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center space-x-1 text-slate-400">
                        <DollarSign className="w-3.5 h-3.5 text-purple-400" />
                        <span>Budget</span>
                      </span>
                      <span className="font-bold text-emerald-400">${trip.budget || 0}</span>
                    </div>
                  </div>

                  <Link
                    to={`/itinerary/${trip._id}`}
                    className="w-full py-2.5 bg-slate-800 hover:bg-indigo-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-colors mt-2"
                  >
                    <span>View Itinerary & Budget</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center glass-panel rounded-2xl space-y-3">
            <p className="text-slate-400 text-sm">No active trips found. Start by planning your first multi-city trip!</p>
            <Link to="/create-trip" className="inline-flex items-center space-x-2 text-indigo-400 hover:text-indigo-300 font-semibold text-sm">
              <PlusCircle className="w-4 h-4" />
              <span>Create New Trip Now</span>
            </Link>
          </div>
        )}
      </div>

      {/* Top Regional Selections & Filter Tools */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
              <Globe className="w-6 h-6 text-indigo-400" />
              <span>Top Regional Destinations</span>
            </h2>
            <p className="text-sm text-slate-400">Discover popular travel hubs around the globe</p>
          </div>

          {/* Filters & Sorting Tools */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Region Filter */}
            <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
              {['All', 'Asia', 'Europe', 'Middle East'].map((reg) => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    selectedRegion === reg
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>

            {/* Cost Filter */}
            <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
              {['All', 'Low', 'Medium', 'High'].map((cost) => (
                <button
                  key={cost}
                  onClick={() => setSelectedCost(cost)}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    selectedCost === cost
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cost}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCities.slice(0, 8).map((city) => (
            <div
              key={city._id}
              className="glass-card rounded-2xl overflow-hidden group border border-slate-800 flex flex-col justify-between"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>

                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] font-medium text-slate-300 border border-slate-700/50">
                  {city.region}
                </div>

                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-[11px] font-semibold text-emerald-400 border border-slate-700/50">
                  {city.costIndex} Cost
                </div>

                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {city.name}
                  </h3>
                  <p className="text-xs text-slate-300 flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-indigo-400" />
                    <span>{city.country}</span>
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{city.description}</p>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    <strong className="text-white">{city.activities ? city.activities.length : 0}</strong> Activities
                  </span>
                  <Link
                    to={`/search?query=${encodeURIComponent(city.name)}`}
                    className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

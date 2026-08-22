import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  Compass,
  Calendar,
  MapPin,
  Search,
  Filter,
  ArrowUpDown,
  PlusCircle,
  Clock,
  CheckCircle,
  PlayCircle,
  DollarSign,
  Share2,
  Trash2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const TripListing = () => {
  const { user } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState('all');
  const [tripsData, setTripsData] = useState({ all: [], ongoing: [], upcoming: [], completed: [] });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('startDate');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserTrips = async () => {
      try {
        setLoading(true);
        const targetUserId = user ? user._id : '6a894a6da1ab3bc204cc6aa8';
        const { data } = await api.get(`/trips/user/${targetUserId}`);
        setTripsData(data);
      } catch (err) {
        console.error('Error fetching trips:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserTrips();
  }, [user]);

  const handleDeleteTrip = async (tripId) => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      try {
        await api.delete(`/trips/${tripId}`);
        // Refresh local list
        const targetUserId = user ? user._id : '6a894a6da1ab3bc204cc6aa8';
        const { data } = await api.get(`/trips/user/${targetUserId}`);
        setTripsData(data);
      } catch (err) {
        console.error('Delete trip error:', err);
      }
    }
  };

  const getFilteredTrips = () => {
    let list = tripsData.all || [];
    if (activeTab === 'ongoing') list = tripsData.ongoing || [];
    if (activeTab === 'upcoming') list = tripsData.upcoming || [];
    if (activeTab === 'completed') list = tripsData.completed || [];

    if (search) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(search.toLowerCase()) ||
          t.description?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'budget') {
      list = [...list].sort((a, b) => (b.budget || 0) - (a.budget || 0));
    } else {
      list = [...list].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    }

    return list;
  };

  const filteredTrips = getFilteredTrips();

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Top Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2 border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Screen 6: User Trip Listing</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Your Travel Portfolio</h1>
          <p className="text-sm text-slate-400 mt-1">
            Categorized overview of your ongoing, upcoming, and completed multi-city itineraries.
          </p>
        </div>

        <Link
          to="/create-trip"
          className="gradient-button text-white px-6 py-3.5 rounded-2xl font-bold text-sm flex items-center space-x-2 shadow-lg shadow-indigo-600/30 shrink-0"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Plan New Trip</span>
        </Link>
      </div>

      {/* Controls & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex items-center space-x-1 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 text-xs font-semibold">
          {[
            { id: 'all', label: 'All Trips', count: tripsData.all?.length || 0, icon: Compass },
            { id: 'ongoing', label: 'Ongoing', count: tripsData.ongoing?.length || 0, icon: PlayCircle },
            { id: 'upcoming', label: 'Upcoming', count: tripsData.upcoming?.length || 0, icon: Clock },
            { id: 'completed', label: 'Completed', count: tripsData.completed?.length || 0, icon: CheckCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${
                    active ? 'bg-indigo-800 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search trips..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center space-x-2 bg-slate-900 px-3 py-2 rounded-xl border border-slate-800 text-xs text-slate-400 w-full sm:w-auto">
            <ArrowUpDown className="w-4 h-4 text-indigo-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-white focus:outline-none cursor-pointer"
            >
              <option value="startDate" className="bg-slate-900">Sort by Date</option>
              <option value="name" className="bg-slate-900">Sort by Name</option>
              <option value="budget" className="bg-slate-900">Sort by Budget</option>
            </select>
          </div>
        </div>
      </div>

      {/* Trip Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-slate-900/60 animate-pulse border border-slate-800"></div>
          ))}
        </div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip) => (
            <div
              key={trip._id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between border border-slate-800 hover:border-indigo-500/40"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={trip.coverImage || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'}
                  alt={trip.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

                <span
                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md ${
                    trip.status === 'ongoing'
                      ? 'bg-emerald-500 text-white'
                      : trip.status === 'upcoming'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-purple-600 text-white'
                  }`}
                >
                  {trip.status}
                </span>

                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="font-bold text-xl text-white line-clamp-1">{trip.name}</h3>
                  <p className="text-xs text-slate-300 flex items-center space-x-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    <span>
                      {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                    </span>
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{trip.description}</p>

                {/* Cities preview */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="flex items-center space-x-1 text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Destinations</span>
                    </span>
                    <span className="font-semibold text-white">
                      {trip.stops ? trip.stops.length : 0} Cities
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {trip.stops &&
                      trip.stops.map((stop, idx) => {
                        const cityName = stop.city ? (typeof stop.city === 'object' ? stop.city.name : 'City') : 'City';
                        return (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-slate-900 text-[11px] text-indigo-300 border border-slate-800"
                          >
                            {cityName}
                          </span>
                        );
                      })}
                  </div>

                  <div className="flex items-center justify-between pt-1 text-slate-300">
                    <span className="flex items-center space-x-1 text-slate-400">
                      <DollarSign className="w-3.5 h-3.5 text-purple-400" />
                      <span>Allocated Budget</span>
                    </span>
                    <span className="font-bold text-emerald-400">${trip.budget || 0}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2 pt-2">
                  <Link
                    to={`/itinerary/${trip._id}`}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-indigo-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <span>View Itinerary</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <Link
                    to={`/builder/${trip._id}`}
                    className="p-2.5 bg-slate-900 hover:bg-slate-800 text-indigo-400 rounded-xl text-xs font-semibold border border-slate-800"
                    title="Edit Stops"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDeleteTrip(trip._id)}
                    className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl"
                    title="Delete Trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center glass-panel rounded-3xl space-y-4">
          <Compass className="w-12 h-12 text-indigo-400 mx-auto opacity-50" />
          <h3 className="text-xl font-bold text-white">No Trips Found</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            You don't have any trips under the selected category right now. Start building a multi-city plan!
          </p>
          <Link
            to="/create-trip"
            className="inline-flex items-center space-x-2 gradient-button text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Trip</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default TripListing;

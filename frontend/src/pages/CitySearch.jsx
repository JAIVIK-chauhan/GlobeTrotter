import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  Search,
  Filter,
  MapPin,
  DollarSign,
  Star,
  Clock,
  Bookmark,
  PlusCircle,
  Sparkles,
  Tag,
  ArrowRight,
  Globe,
} from 'lucide-react';

const CitySearch = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || '';

  const { user, toggleSaveDestination } = useContext(AuthContext);

  const [search, setSearch] = useState(initialQuery);
  const [region, setRegion] = useState('All');
  const [costIndex, setCostIndex] = useState('All');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('popularity');

  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFilteredCities = async () => {
      try {
        setLoading(true);
        const params = {
          search,
          region: region !== 'All' ? region : undefined,
          costIndex: costIndex !== 'All' ? costIndex : undefined,
          category: category !== 'All' ? category : undefined,
          sort,
        };
        const { data } = await api.get('/cities', { params });
        setCities(data);
      } catch (err) {
        console.error('Error searching cities:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredCities();
  }, [search, region, costIndex, category, sort]);

  const handleToggleSave = async (cityId) => {
    await toggleSaveDestination(cityId);
    const params = { search, region, costIndex, category, sort };
    const { data } = await api.get('/cities', { params });
    setCities(data);
  };

  const isCitySaved = (cityId) => {
    return user?.savedDestinations?.some((id) => (typeof id === 'object' ? id._id : id) === cityId);
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Top Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2 border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Screen 8: City & Activity Search</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Explore Destinations & Experiences</h1>
            <p className="text-sm text-slate-400 mt-1">
              Find multi-city travel destinations by region, cost index, and top attraction activities.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-indigo-400 absolute left-4 top-3.5" />
          <input
            type="text"
            placeholder="Search by city name, country, or keyword (e.g., Paris, Temple, Beach)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 shadow-inner"
          />
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {/* Region Filter */}
            <div className="flex items-center space-x-1.5 bg-slate-900 px-3 py-2 rounded-xl border border-slate-800">
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-slate-400">Region:</span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Regions</option>
                <option value="Asia" className="bg-slate-900">Asia</option>
                <option value="Europe" className="bg-slate-900">Europe</option>
                <option value="Middle East" className="bg-slate-900">Middle East</option>
              </select>
            </div>

            {/* Cost Index Filter */}
            <div className="flex items-center space-x-1.5 bg-slate-900 px-3 py-2 rounded-xl border border-slate-800">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">Cost:</span>
              <select
                value={costIndex}
                onChange={(e) => setCostIndex(e.target.value)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Costs</option>
                <option value="Low" className="bg-slate-900">Low Cost</option>
                <option value="Medium" className="bg-slate-900">Medium Cost</option>
                <option value="High" className="bg-slate-900">High Cost</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-1.5 bg-slate-900 px-3 py-2 rounded-xl border border-slate-800">
              <Tag className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-slate-400">Category:</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                <option value="All" className="bg-slate-900">All Categories</option>
                <option value="Culture" className="bg-slate-900">Culture</option>
                <option value="History" className="bg-slate-900">History</option>
                <option value="Sightseeing" className="bg-slate-900">Sightseeing</option>
                <option value="Food" className="bg-slate-900">Food</option>
                <option value="Adventure" className="bg-slate-900">Adventure</option>
              </select>
            </div>
          </div>

          {/* Sort By */}
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <span>Sort By:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="popularity">Popularity (High to Low)</option>
              <option value="name">Name (A-Z)</option>
              <option value="popularity_asc">Popularity (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-80 bg-slate-900/60 rounded-3xl animate-pulse border border-slate-800"></div>
          ))}
        </div>
      ) : cities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cities.map((city) => {
            const saved = isCitySaved(city._id);
            return (
              <div
                key={city._id}
                className="glass-card rounded-3xl overflow-hidden border border-slate-800 flex flex-col justify-between"
              >
                {/* Header Image */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={city.image}
                    alt={city.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

                  <button
                    onClick={() => handleToggleSave(city._id)}
                    className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md transition-colors ${
                      saved
                        ? 'bg-rose-600 text-white shadow-lg'
                        : 'bg-slate-950/70 text-slate-300 hover:text-white border border-slate-700'
                    }`}
                    title={saved ? 'Saved' : 'Save Destination'}
                  >
                    <Bookmark className={`w-4 h-4 ${saved ? 'fill-white' : ''}`} />
                  </button>

                  <div className="absolute top-4 left-4 flex items-center space-x-2">
                    <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-xs font-semibold text-indigo-300 border border-slate-700">
                      {city.region}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-xs font-semibold text-emerald-400 border border-slate-700">
                      {city.costIndex} Cost
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{city.name}</h3>
                      <p className="text-xs text-slate-300 flex items-center space-x-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{city.country}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{city.popularity}/100</span>
                    </div>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-300 leading-relaxed">{city.description}</p>

                  {/* Activities List preview */}
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Featured Activities ({city.activities?.length || 0})
                    </h4>
                    <div className="space-y-2">
                      {city.activities && city.activities.length > 0 ? (
                        city.activities.slice(0, 2).map((act, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 flex items-center justify-between text-xs"
                          >
                            <div>
                              <span className="font-semibold text-white">{act.name}</span>
                              <span className="ml-2 text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                                {act.category}
                              </span>
                            </div>
                            <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
                              <span className="flex items-center space-x-1">
                                <Clock className="w-3 h-3 text-slate-500" />
                                <span>{act.duration}</span>
                              </span>
                              <span className="font-bold text-emerald-400">${act.estimatedCost}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 italic">No activity details listed.</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between gap-3">
                    <Link
                      to="/create-trip"
                      className="flex-1 gradient-button text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Add to New Trip</span>
                    </Link>

                    <button
                      onClick={() => handleToggleSave(city._id)}
                      className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold border border-slate-800"
                    >
                      {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center glass-panel rounded-3xl space-y-3">
          <Search className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Cities Match Your Query</h3>
          <p className="text-xs text-slate-400">Try clearing filters or searching for another destination.</p>
        </div>
      )}
    </div>
  );
};

export default CitySearch;

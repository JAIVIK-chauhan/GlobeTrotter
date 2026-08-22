import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  Compass,
  Calendar,
  DollarSign,
  MapPin,
  Plus,
  Sparkles,
  Check,
  ArrowRight,
  AlertCircle,
  Image as ImageIcon,
  CheckCircle,
} from 'lucide-react';

const COVER_PRESETS = [
  { id: 1, name: 'Paris Eiffel', url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80' },
  { id: 2, name: 'Jaipur Fort', url: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80' },
  { id: 3, name: 'Tropical Sunset', url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80' },
  { id: 4, name: 'Dubai Skyline', url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80' },
  { id: 5, name: 'Mountain Odyssey', url: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80' },
  { id: 6, name: 'Udaipur Palace', url: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80' },
];

const CreateTrip = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    budget: 1500,
    coverImage: COVER_PRESETS[0].url,
    isPublic: true,
  });

  const [cities, setCities] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const { data } = await api.get('/cities');
        setCities(data);
      } catch (err) {
        console.error('Error fetching cities:', err);
      }
    };
    fetchCities();
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const toggleSelectCity = (city) => {
    let updated;
    if (selectedCities.some((c) => c._id === city._id)) {
      updated = selectedCities.filter((c) => c._id !== city._id);
    } else {
      updated = [...selectedCities, city];
    }
    setSelectedCities(updated);

    // Auto-update cover image to the first selected city's image if available
    if (updated.length > 0 && updated[0].image) {
      setFormData((prev) => ({ ...prev, coverImage: updated[0].image }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.startDate || !formData.endDate) {
      setError('Please provide a Trip Name, Start Date, and End Date.');
      return;
    }

    try {
      setLoading(true);

      const stops = selectedCities.map((city, idx) => ({
        city: city._id,
        startDate: formData.startDate,
        endDate: formData.endDate,
        stopOrder: idx + 1,
        budget: Math.floor((formData.budget || 1000) / (selectedCities.length || 1)),
        activities: city.activities
          ? city.activities.map((a) => ({
              activityId: a._id,
              name: a.name,
              time: '10:00 AM',
              cost: a.estimatedCost || 0,
              notes: a.description || '',
            }))
          : [],
      }));

      const payload = {
        ...formData,
        userId: user ? user._id : '6a8966151869cd6c6abed7e0',
        stops,
      };

      const { data } = await api.post('/trips', payload);
      navigate(`/builder/${data._id}`);
    } catch (err) {
      console.error('Create trip error:', err);
      setError(err.response?.data?.message || 'Failed to create trip.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="glass-panel p-8 rounded-3xl shadow-2xl space-y-8">
        {/* Header */}
        <div className="border-b border-slate-800 pb-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-3 border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Screen 4: Create a New Trip</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Start Your Journey</h1>
          <p className="text-sm text-slate-400 mt-1">Configure trip details, assign budget limits, and select places to visit.</p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Trip General Info */}
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Trip Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Summer European Odyssey 2026"
                required
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-base focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Start Date <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-5 h-5 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  End Date <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-5 h-5 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Total Budget ($)</label>
                <div className="relative">
                  <DollarSign className="w-5 h-5 text-emerald-400 absolute left-3 top-3.5" />
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    placeholder="1500"
                    className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 font-semibold text-emerald-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Trip Description</label>
              <textarea
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your travel goals, highlights, or group expectations..."
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
              ></textarea>
            </div>

            {/* Predefined Cover Photo Picker */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Select Cover Header Preset
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {COVER_PRESETS.map((preset) => {
                  const isSelected = formData.coverImage === preset.url;
                  return (
                    <div
                      key={preset.id}
                      onClick={() => setFormData({ ...formData, coverImage: preset.url })}
                      className={`relative h-20 rounded-xl overflow-hidden cursor-pointer border transition-all ${
                        isSelected
                          ? 'border-indigo-500 ring-2 ring-indigo-500/50 scale-105'
                          : 'border-slate-800 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-slate-950/40"></div>
                      <span className="absolute bottom-1.5 left-1.5 text-[10px] font-bold text-white truncate max-w-[90%]">
                        {preset.name}
                      </span>
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center text-white">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
              <input
                type="checkbox"
                id="isPublic"
                name="isPublic"
                checked={formData.isPublic}
                onChange={handleChange}
                className="w-4 h-4 text-indigo-600 bg-slate-800 border-slate-700 rounded focus:ring-indigo-500"
              />
              <label htmlFor="isPublic" className="text-xs text-slate-300 cursor-pointer">
                Make this trip public on the <strong className="text-indigo-300">Community Feed</strong> for other travelers to view and clone.
              </label>
            </div>
          </div>

          {/* Visual Suggestions for Places to Visit */}
          <div className="space-y-4 pt-6 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <MapPin className="w-5 h-5 text-indigo-400" />
                  <span>Suggested Destinations to Include</span>
                </h3>
                <p className="text-xs text-slate-400">Click to select cities for your itinerary stops</p>
              </div>
              <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
                {selectedCities.length} Selected
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {cities.map((city) => {
                const isSelected = selectedCities.some((c) => c._id === city._id);
                return (
                  <div
                    key={city._id}
                    onClick={() => toggleSelectCity(city)}
                    className={`relative rounded-2xl overflow-hidden cursor-pointer border transition-all duration-200 ${
                      isSelected
                        ? 'border-indigo-500 ring-2 ring-indigo-500/50 scale-[1.02]'
                        : 'border-slate-800 opacity-70 hover:opacity-100 hover:border-slate-700'
                    }`}
                  >
                    <div className="h-28 relative">
                      <img
                        src={city.image}
                        alt={city.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=500&q=80';
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

                      <div className="absolute top-2 right-2">
                        {isSelected ? (
                          <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-slate-900/80 flex items-center justify-center text-slate-400">
                            <Plus className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      <div className="absolute bottom-2 left-2">
                        <p className="font-bold text-sm text-white">{city.name}</p>
                        <p className="text-[10px] text-slate-300">{city.country}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="gradient-button text-white px-8 py-3.5 rounded-2xl font-bold text-sm flex items-center space-x-2 shadow-xl shadow-indigo-600/30"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Continue to Itinerary Builder</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTrip;

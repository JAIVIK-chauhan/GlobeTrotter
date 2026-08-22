import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Globe,
  Image as ImageIcon,
  Save,
  Bookmark,
  Compass,
  Sparkles,
  Trash2,
  ExternalLink,
  CheckCircle,
  Clock,
  Archive,
} from 'lucide-react';

const Profile = () => {
  const { user, updateUserProfile } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    city: '',
    country: '',
    profileImage: '',
    additionalInfo: '',
  });

  const [savedDestinations, setSavedDestinations] = useState([]);
  const [userTrips, setUserTrips] = useState([]);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        city: user.city || '',
        country: user.country || '',
        profileImage: user.profileImage || '',
        additionalInfo: user.additionalInfo || '',
      });
      setSavedDestinations(user.savedDestinations || []);
    }

    const fetchTripsAndProfile = async () => {
      try {
        const targetUserId = user ? user._id : '6a894a6da1ab3bc204cc6aa8';
        const { data } = await api.get(`/trips/user/${targetUserId}`);
        setUserTrips(data.all || []);
      } catch (err) {
        console.error('Error loading profile data:', err);
      }
    };

    fetchTripsAndProfile();
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    try {
      setSaving(true);
      await updateUserProfile(formData);
      setSuccessMessage('Profile details updated successfully!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      console.error('Profile update error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSavedCity = async (cityId) => {
    try {
      const { data } = await api.post(`/cities/${cityId}/toggle-save`);
      setSavedDestinations(savedDestinations.filter((c) => (c._id || c) !== cityId));
    } catch (err) {
      console.error('Remove saved city error:', err);
    }
  };

  const completedTrips = userTrips.filter((t) => t.status === 'completed');
  const activeTrips = userTrips.filter((t) => t.status !== 'completed');

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-10">
      {/* Header Profile Card */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
        <div className="relative">
          <img
            src={formData.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80'}
            alt="Profile Avatar"
            className="w-28 h-28 rounded-full object-cover ring-4 ring-indigo-500/30 shadow-xl"
          />
          <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-emerald-500 border-2 border-slate-950 flex items-center justify-center text-white" title="Verified Traveler">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>

        <div className="text-center md:text-left space-y-2 flex-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Screen 7: User Profile & Settings</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            {formData.firstName} {formData.lastName}
          </h1>
          <p className="text-sm text-slate-400 flex items-center justify-center md:justify-start space-x-2">
            <Mail className="w-4 h-4 text-indigo-400" />
            <span>{user ? user.email : 'demo@globetrotter.com'}</span>
            <span className="text-slate-600">•</span>
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>{formData.city || 'San Francisco'}, {formData.country || 'USA'}</span>
          </p>
        </div>

        <div className="flex items-center space-x-4 text-center">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 min-w-[90px]">
            <p className="text-2xl font-extrabold text-indigo-400">{userTrips.length}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Total Trips</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 min-w-[90px]">
            <p className="text-2xl font-extrabold text-emerald-400">{savedDestinations.length}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Saved Places</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Editable Details Form */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <UserIcon className="w-5 h-5 text-indigo-400" />
            <span>Edit Profile Details</span>
          </h2>

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Country</label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Profile Image URL</label>
              <input
                type="url"
                name="profileImage"
                value={formData.profileImage}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Bio & Additional Info</label>
              <textarea
                name="additionalInfo"
                rows="3"
                value={formData.additionalInfo}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="gradient-button text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center space-x-2 shadow-lg shadow-indigo-600/30"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Saved Destinations Sidebar */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Bookmark className="w-5 h-5 text-emerald-400" />
            <span>Saved Destinations</span>
          </h3>

          <div className="space-y-3">
            {savedDestinations.length > 0 ? (
              savedDestinations.map((c) => {
                const cityObj = typeof c === 'object' ? c : { _id: c, name: 'Saved City', country: 'Global' };
                return (
                  <div
                    key={cityObj._id}
                    className="p-3 bg-slate-900/90 rounded-2xl border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      {cityObj.image && (
                        <img src={cityObj.image} alt={cityObj.name} className="w-10 h-10 rounded-xl object-cover" />
                      )}
                      <div>
                        <h4 className="font-bold text-sm text-white">{cityObj.name}</h4>
                        <p className="text-[11px] text-slate-400">{cityObj.country}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1">
                      <Link
                        to={`/search?query=${encodeURIComponent(cityObj.name)}`}
                        className="p-1.5 text-indigo-400 hover:text-indigo-300"
                        title="View City"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleRemoveSavedCity(cityObj._id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500 italic">No saved destinations yet. Explore cities to save favorites!</p>
            )}
          </div>

          <Link
            to="/search"
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-indigo-400 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 border border-slate-800"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Destinations</span>
          </Link>
        </div>
      </div>

      {/* Preplanned & Previous Trips Archive Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-800">
        {/* Preplanned Active Trips */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            <span>Preplanned Trips</span>
          </h3>

          <div className="space-y-3">
            {activeTrips.length > 0 ? (
              activeTrips.map((t) => (
                <div
                  key={t._id}
                  className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-sm text-white">{t.name}</h4>
                    <p className="text-xs text-slate-400">
                      {new Date(t.startDate).toLocaleDateString()} • {t.stops ? t.stops.length : 0} Cities
                    </p>
                  </div>
                  <Link
                    to={`/itinerary/${t._id}`}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl"
                  >
                    View Plan
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic">No upcoming preplanned trips.</p>
            )}
          </div>
        </div>

        {/* Previous Trips Archive */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Archive className="w-5 h-5 text-purple-400" />
            <span>Previous Trips Archive</span>
          </h3>

          <div className="space-y-3">
            {completedTrips.length > 0 ? (
              completedTrips.map((t) => (
                <div
                  key={t._id}
                  className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-sm text-white">{t.name}</h4>
                    <p className="text-xs text-slate-400">
                      Completed on {new Date(t.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Link
                    to={`/itinerary/${t._id}`}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl"
                  >
                    Archive Details
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic">No completed trip archives yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
